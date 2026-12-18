"""Бот расписания: читает команды из Telegram-группы и обновляет data.json.
Запускается по расписанию в GitHub Actions (см. .github/workflows/bot.yml)."""
import json, os, re, sys, urllib.request, urllib.parse
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DATA = os.path.join(ROOT, "data.json")
STATE = os.path.join(ROOT, "bot", "state.json")
TZ = ZoneInfo("Europe/Minsk")
WD = {"пн":1,"вт":2,"ср":3,"чт":4,"пт":5,"сб":6,"вс":7}
WD_FULL = {"понедельник":1,"вторник":2,"среда":3,"среду":3,"четверг":4,"пятница":5,"пятницу":5,"суббота":6,"субботу":6,"воскресенье":7}
ALIASES = {"физра":"Физическая культура","физкультура":"Физическая культура","физо":"Физическая культура"}
TYPES = {"net":"нет пары","kr":"КР","test":"тест"}
SITE = "https://lenchrek-ops.github.io/raspisnaiye/"
PUSH_TITLE = {"net":"🚫 Пары не будет","kr":"📝 Контрольная","test":"✅ Тест"}
OUTBOX = []   # что надо разослать пушем после обработки сообщений

HELP = """Команды (писать в группе):

/net завтра математика — пары не будет
/net 25.12 — не будет всех пар в этот день
/net 25.12-31.12 — не будет пар в эти дни
/kr 15.01 механика материалов — контрольная
/test через неделю философия — тест
Дату можно писать так: завтра, послезавтра, через неделю, пн, 25.12, 25.12.2027.
Предмет можно сокращать: мат, мех мат, теор мех, физра.

/list — что записано сейчас
/del 3 — удалить запись №3, /del all — удалить все

/raspisanie — новое расписание пар (пришлю шаблон, если написать команду без текста)
/exams — расписание экзаменов
/credits — расписание зачётов
/id — узнать свой Telegram ID"""

TPL_SCHED = """Шаблон. Скопируйте, заполните и отправьте одним сообщением:

/raspisanie
старт 01.02.2027
Пн
08:00-09:35 | Математика | лекция | ауд. 466, корпус 1 | доц. Гундина М. А. | 0
09:55-11:30 | Педагогика | практика | ауд. 308, корпус 20 | пр. Саврас А. Р. | 1
Вт
...

Строка «старт» — понедельник любой «1 недели» (можно не писать, тогда останется прежняя).
Последнее поле: 0 — каждую неделю, 1 — только 1 неделя, 2 — только 2 неделя. Тип, аудитория и преподаватель можно оставить пустыми."""

TPL_EXAMS = """Шаблон. Скопируйте, заполните и отправьте одним сообщением:

{cmd}
09.01 08:30 | Психология | ауд. 401, корпус 20 | доц. Шершнёва Т. В. | 08.01 14:15 | ауд. 401, корпус 20
13.01 | Математика | ауд. 201, корпус 17 | доц. Гундина М. А.

Время можно не указывать. Консультация (последние два поля) необязательна."""

def norm(s): return s.lower().replace("ё","е")
def now_local(): return datetime.now(TZ)

# ---------- даты ----------
def mk(d, m, y, today):
    try:
        if y:
            y = int(y); y = y + 2000 if y < 100 else y
            return date(y, int(m), int(d))
        c = date(today.year, int(m), int(d))
        return c if c >= today - timedelta(days=60) else date(today.year + 1, int(m), int(d))
    except ValueError:
        return None

DATE_RE = r"(\d{1,2})\.(\d{1,2})(?:\.(\d{2,4}))?"
def take_date(t, today):
    """Читает одну дату или диапазон в начале строки. Возвращает (список дат, остаток) или None."""
    t = t.lstrip()
    m = re.match(DATE_RE + r"\s*[-–—]\s*" + DATE_RE, t)
    if m:
        a, b = mk(m[1], m[2], m[3], today), mk(m[4], m[5], m[6], today)
        if not a or not b or b < a or (b - a).days > 60: return "bad", t
        return [a + timedelta(days=i) for i in range((b - a).days + 1)], t[m.end():]
    m = re.match(DATE_RE, t)
    if m:
        a = mk(m[1], m[2], m[3], today)
        return ([a] if a else "bad"), t[m.end():]
    low = norm(t)
    for word, off in (("послезавтра", 2), ("завтра", 1), ("сегодня", 0)):
        if low.startswith(word): return [today + timedelta(days=off)], t[len(word):]
    m = re.match(r"через\s+(неделю|(\d{1,2})\s+(?:дн\w+|день))", low)
    if m: return [today + timedelta(days=7 if m[1] == "неделю" else int(m[2]))], t[m.end():]
    m = re.match(r"(?:в|во|на)?\s*([а-я]+)", low)
    if m:
        w = WD.get(m[1]) or WD_FULL.get(m[1])
        if w and (m[1] in WD or m[1] in WD_FULL):
            cur = today.isoweekday()
            return [today + timedelta(days=(w - cur) % 7 or 7)], t[m.end():]
    return None, t

def take_dates(t, today):
    out = []
    while True:
        r, rest = take_date(t, today)
        if r is None: break
        if r == "bad": return "bad", t
        out += r; t = rest
        m = re.match(r"\s*(?:,|\bи\b)", t)
        if not m: break
        t = t[m.end():]
    return (out or None), t.strip()

# ---------- предметы ----------
def resolve(q, subjects):
    q = q.strip(" .,:;-")
    if not q: return None, None
    if norm(q) in ALIASES: return ALIASES[norm(q)], None
    toks = re.findall(r"\w+", norm(q))
    cand = []
    for s in subjects:
        words = re.findall(r"\w+", norm(s))
        if all(any(w.startswith(t) for w in words) for t in toks): cand.append(s)
    if len(cand) == 1: return cand[0], None
    ex = [s for s in subjects if norm(s) == norm(q)]
    if ex: return ex[0], None
    if not cand: return None, f"Не нашёл предмет «{q}». Есть такие:\n• " + "\n• ".join(sorted(subjects))
    return None, f"«{q}» подходит сразу к нескольким:\n• " + "\n• ".join(cand) + "\nНапишите точнее."

def known_subjects(data):
    """Предметы: из data.json, а если там пока пусто, из index.html."""
    if data.get("lessons"):
        return sorted({x["s"] for k in ("lessons", "exams", "credits") for x in data.get(k, [])})
    try:
        html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
        return sorted(set(re.findall(r'\bs:"([^"]+)"', html)))
    except OSError:
        return []

# ---------- команды ----------
def fmt_d(iso):
    d = date.fromisoformat(iso)
    return f"{d.day:02d}.{d.month:02d} ({['пн','вт','ср','чт','пт','сб','вс'][d.weekday()]})"

def cmd_note(kind, args, data, today):
    dates, rest = take_dates(args, today)
    if dates == "bad": return "Не понял дату. Примеры: завтра, 25.12, 25.12-31.12, через неделю, пн."
    if not dates: return f"Напишите дату, например: /{kind} завтра математика\n(команда /help покажет все примеры)"
    subject, err = resolve(rest, known_subjects(data))
    if err: return err
    notes = data.setdefault("notes", [])
    added = []
    for d in dates:
        iso = d.isoformat()
        if any(n["type"] == kind and n["date"] == iso and n.get("subject") == subject for n in notes): continue
        data["next_id"] = data.get("next_id", 0) + 1
        notes.append({"id": data["next_id"], "type": kind, "date": iso, "subject": subject})
        added.append(iso)
    notes.sort(key=lambda n: (n["date"], n["id"]))
    what = subject or "весь день"
    if not added: return "Такая запись уже есть."
    OUTBOX.append((PUSH_TITLE[kind], ", ".join(fmt_d(x) for x in added[:3]) + (f" и ещё {len(added)-3}" if len(added) > 3 else "") + " · " + what))
    days = ", ".join(fmt_d(x) for x in added[:8]) + (f" и ещё {len(added)-8}" if len(added) > 8 else "")
    return f"✅ Записал: {TYPES[kind]} · {what}\n{days}"

def cmd_list(data, today):
    notes = [n for n in data.get("notes", []) if n["date"] >= today.isoformat()]
    if not notes: return "Записей нет."
    return "\n".join(f"#{n['id']} {fmt_d(n['date'])} · {TYPES[n['type']]} · {n.get('subject') or 'весь день'}" for n in notes)

def cmd_del(args, data):
    a = args.strip().lstrip("#")
    notes = data.get("notes", [])
    if a == "all":
        data["notes"] = []; return f"🗑 Удалил все записи ({len(notes)})."
    if not a.isdigit(): return "Напишите номер из /list: /del 3 — или /del all"
    keep = [n for n in notes if n["id"] != int(a)]
    if len(keep) == len(notes): return "Нет записи с таким номером."
    data["notes"] = keep; return f"🗑 Удалил запись #{a}."

def time_ok(t):
    m = re.fullmatch(r"(\d{1,2})[:.](\d{2})", t.strip())
    return f"{int(m[1]):02d}:{m[2]}" if m and int(m[1]) < 24 and int(m[2]) < 60 else None

def cmd_sched(body, data, today):
    lines = [l.strip() for l in body.splitlines() if l.strip()]
    if not lines: return TPL_SCHED
    day, lessons, errs, start = 0, [], [], None
    for l in lines:
        low = norm(l).rstrip(":")
        if low.startswith("старт"):
            r, _ = take_date(l[5:], today)
            if not r or r == "bad": errs.append(f"Не понял дату в строке «{l}»"); continue
            start = r[0] - timedelta(days=r[0].weekday())  # всегда понедельник
            continue
        w = WD.get(low) or WD_FULL.get(low)
        if w and (low in WD or low in WD_FULL):
            day = w; continue
        f = [x.strip() for x in l.split("|")]
        m = re.fullmatch(r"(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})", f[0])
        if not day: errs.append(f"Перед строкой «{l}» нет дня недели (Пн, Вт…)"); continue
        if not m or len(f) < 2 or not f[1] or not time_ok(m[1]) or not time_ok(m[2]): errs.append(f"Не понял строку «{l}» (нужно: 08:00-09:35 | Предмет | …)"); continue
        f += [""] * (6 - len(f))
        wk = 0
        if re.match(r"[12]\b", f[5]): wk = int(f[5][0])
        elif f[5] not in ("", "0") and not norm(f[5]).startswith("кажд"): errs.append(f"В строке «{l}» неделя должна быть 0, 1 или 2"); continue
        lessons.append({"d": day, "a": time_ok(m[1]), "b": time_ok(m[2]), "s": f[1], "k": f[2], "r": f[3], "t": f[4], "wk": wk})
    if errs: return "❌ Расписание не обновил:\n" + "\n".join("• " + e for e in errs[:10])
    if not lessons: return "❌ Не нашёл ни одной пары."
    data["lessons"] = lessons
    if start: data["semester_start"] = start.isoformat()
    n = len({(x["d"], x["a"], x["s"], x["wk"]) for x in lessons})
    return f"✅ Расписание обновлено: {n} пар." + (f"\n1 неделя начинается с {fmt_d(start.isoformat())}." if start else "")

def cmd_exams(key, cmd, body, data, today):
    lines = [l.strip() for l in body.splitlines() if l.strip()]
    if not lines: return TPL_EXAMS.format(cmd=cmd)
    out, errs = [], []
    for l in lines:
        f = [x.strip() for x in l.split("|")] + [""] * 6
        d, rest = take_date(f[0], today)
        if not d or d == "bad" or len(d) != 1 or not f[1]: errs.append(f"Не понял строку «{l}»"); continue
        t = rest.strip()
        if t and not time_ok(t): errs.append(f"Не понял время в «{l}»"); continue
        item = {"s": f[1], "date": d[0].isoformat(), "time": time_ok(t) or "", "r": f[2], "t": f[3]}
        if f[4]:
            cd, crest = take_date(f[4], today)
            ct = crest.strip()
            if not cd or cd == "bad" or len(cd) != 1 or (ct and not time_ok(ct)): errs.append(f"Не понял консультацию в «{l}»"); continue
            item["c"] = {"date": cd[0].isoformat(), "time": time_ok(ct) or "", "r": f[5] or f[2]}
        out.append(item)
    if errs: return "❌ Не обновил:\n" + "\n".join("• " + e for e in errs[:10])
    out.sort(key=lambda x: x["date"])
    data[key] = out
    return f"✅ Обновил ({len(out)}): " + ", ".join(f"{x['s']} {fmt_d(x['date'])[:5]}" for x in out)

def handle(text, uid, data, today, allowed):
    """Возвращает ответ бота или None, если сообщение не для него."""
    m = re.match(r"/([a-zA-Z_]+)(?:@\w+)?[ \t]*(.*)", text, re.S)
    if not m: return None
    cmd, body = m[1].lower(), m[2]
    if cmd == "id": return f"Ваш Telegram ID: {uid}"
    if cmd in ("start", "help"): return HELP
    if cmd not in ("net", "kr", "test", "list", "del", "raspisanie", "exams", "credits"): return None
    if uid not in allowed: return "Менять расписание может только староста 🙂"
    if cmd in TYPES: return cmd_note(cmd, body, data, today)
    if cmd == "list": return cmd_list(data, today)
    if cmd == "del": return cmd_del(body, data)
    reply = cmd_sched(body, data, today) if cmd == "raspisanie" else cmd_exams(cmd, "/" + cmd, body, data, today)
    if reply.startswith("✅"):
        OUTBOX.append(("🗓 Расписание обновлено", {"raspisanie":"Новые пары в расписании","exams":"Обновлено расписание экзаменов","credits":"Обновлено расписание зачётов"}[cmd]))
    return reply

# ---------- Telegram ----------
def api(method, **params):
    token = os.environ["BOT_TOKEN"]
    req = urllib.request.Request(f"https://api.telegram.org/bot{token}/{method}",
                                 data=urllib.parse.urlencode(params).encode())
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)["result"]

def push(title, text):
    """Пуш-уведомление всем, кто включил их в приложении (OneSignal). Без ключей ничего не делает."""
    app, key = os.environ.get("ONESIGNAL_APP_ID", "").strip(), os.environ.get("ONESIGNAL_KEY", "").strip()
    if not app or not key: return
    # в разных версиях OneSignal сегменты называются по-разному, поэтому пробуем варианты по очереди
    targets = [{"included_segments": [s]} for s in ("Total Subscriptions", "Subscribed Users", "Active Subscriptions", "Engaged Subscriptions", "All")]
    targets.append({"filters": [{"field": "last_session", "relation": ">", "hours_ago": "8760"}]})
    for target in targets:
        body = json.dumps({"app_id": app, "target_channel": "push", **target,
                           "headings": {"en": title, "ru": title}, "contents": {"en": text, "ru": text}, "url": SITE}).encode()
        req = urllib.request.Request("https://api.onesignal.com/notifications?c=push", data=body,
                                     headers={"Authorization": "Key " + key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=30) as r: raw = r.read().decode("utf-8", "replace"); code = r.status
        except urllib.error.HTTPError as e:
            raw, code = e.read().decode("utf-8", "replace"), e.code
        except Exception as e:
            print("push failed:", e, file=sys.stderr); return
        print(f"push {json.dumps(target, ensure_ascii=False)[:60]}: {code} {raw[:200]}")
        try: d = json.loads(raw); ok = bool(d.get("id")) and not d.get("errors")
        except ValueError: ok = False
        if ok: return

def load(path, default):
    try:
        with open(path, encoding="utf-8") as f: return json.load(f)
    except (OSError, ValueError): return default

def save(path, obj):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, indent=1); f.write("\n")

def main():
    allowed = {int(x) for x in re.split(r"[,\s]+", os.environ.get("ALLOWED_IDS", "")) if x.isdigit()}
    chat = os.environ.get("CHAT_ID", "").strip()
    state, data = load(STATE, {"offset": 0}), load(DATA, {})
    today = now_local().date()
    before = json.dumps(data, sort_keys=True)
    updates = api("getUpdates", offset=state["offset"], timeout=0, allowed_updates=json.dumps(["message"]))
    for u in updates:
        state["offset"] = u["update_id"] + 1
        msg = u.get("message") or {}
        text = msg.get("text") or ""
        if not text.startswith("/"): continue
        if chat and str(msg["chat"]["id"]) != chat and not text.startswith("/id"): continue
        try:
            reply = handle(text, msg.get("from", {}).get("id"), data, today, allowed)
        except Exception as e:  # не падаем из-за одного кривого сообщения
            reply = "Что-то пошло не так, сообщение не обработано."; print("error:", e, file=sys.stderr)
        if reply:
            try: api("sendMessage", chat_id=msg["chat"]["id"], text=reply, reply_to_message_id=msg["message_id"])
            except Exception as e: print("send failed:", e, file=sys.stderr)
    for title, text in OUTBOX[:5]: push(title, text)
    # старые записи (старше 14 дней) убираем
    old = (today - timedelta(days=14)).isoformat()
    data["notes"] = [n for n in data.get("notes", []) if n["date"] >= old]
    if json.dumps(data, sort_keys=True) != before:
        data["updated"] = now_local().strftime("%Y-%m-%dT%H:%M")
        save(DATA, data)
    save(STATE, state)

if __name__ == "__main__":
    main()
