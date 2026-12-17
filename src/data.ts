export type Week = 1 | 2;

export interface Lesson {
  /** 1 = Пн … 6 = Сб */
  d: number;
  /** начало */
  a: string;
  /** конец */
  b: string;
  /** предмет */
  s: string;
  /** тип занятия */
  k: string;
  /** аудитория */
  r: string;
  /** преподаватель */
  t: string;
  /** 0 — каждую неделю, 1 — 1 неделя, 2 — 2 неделя */
  wk: 0 | Week;
}

export interface Consultation {
  date: string;
  time: string;
  r: string;
}

export interface Exam {
  s: string;
  date: string;
  time: string;
  r: string;
  t: string;
  c: Consultation;
}

export const GROUP = "Гр. 10903125";
export const SEMESTER_START = "2026-08-31";
export const TZ = "Europe/Minsk";

export const DAYS_SHORT = ["", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];
export const DAYS_FULL = [
  "",
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
];

/** У каждого дня свой оттенок приложения */
export const HUES = [236, 236, 274, 164, 24, 334, 198];
export const EXAM_HUES = [255, 160, 28, 330];

export const MONTHS_GEN = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

export const MONTHS_SHORT = [
  "янв",
  "фев",
  "мар",
  "апр",
  "мая",
  "июн",
  "июл",
  "авг",
  "сен",
  "окт",
  "ноя",
  "дек",
];

export const WEEKDAYS_SHORT = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
export const WEEKDAYS_FULL = [
  "воскресенье",
  "понедельник",
  "вторник",
  "среда",
  "четверг",
  "пятница",
  "суббота",
];

export const LESSONS: Lesson[] = [
  { d: 5, a: "08:00", b: "09:35", s: "Политология", k: "лекция", r: "ауд. 466, корпус 1", t: "доц. Панченко А. В.", wk: 1 },
  { d: 5, a: "09:55", b: "11:30", s: "Политология", k: "практика", r: "ауд. 424, корпус 1", t: "доц. Панченко А. В.", wk: 1 },
  { d: 6, a: "08:00", b: "09:35", s: "Философия", k: "практика", r: "ауд. 363, корпус 1", t: "доц. Мушинский Н. И.", wk: 1 },
  { d: 6, a: "08:00", b: "09:35", s: "Теоретическая механика", k: "практика", r: "ауд. 19, корпус 1", t: "пр. Тульев В. В.", wk: 2 },
  { d: 6, a: "09:55", b: "11:30", s: "Механика материалов", k: "практика", r: "ауд. 19, корпус 1", t: "ст. пр. Хвасько В. М.", wk: 0 },
  { d: 6, a: "11:40", b: "13:15", s: "Механика материалов", k: "лекция", r: "ауд. 446, корпус 1", t: "ст. пр. Хвасько В. М.", wk: 0 },
  { d: 4, a: "08:00", b: "09:35", s: "Философия", k: "лекция", r: "ауд. 402, корпус 1", t: "доц. Мушинский Н. И.", wk: 0 },
  { d: 4, a: "09:55", b: "11:30", s: "Психология", k: "лекция", r: "ауд. 601, корпус 20", t: "доц. Шершнёва Т. В.", wk: 0 },
  { d: 4, a: "11:40", b: "13:15", s: "Физическая культура", k: "", r: "", t: "ст. пр. Анципорович И. П., ст. пр. Миклашевич Е. Ю.", wk: 0 },
  { d: 4, a: "13:55", b: "15:30", s: "Психология", k: "лаб., ½ группы", r: "ауд. 212, корпус 20", t: "ст. пр. Лямин Д. П.", wk: 0 },
  { d: 3, a: "08:00", b: "17:15", s: "Производственное обучение", k: "6 часов", r: "ул. Ваупшасова 23/2", t: "ст. пр. Игнаткович И. В.", wk: 0 },
  { d: 2, a: "08:00", b: "09:35", s: "Математика", k: "практика", r: "ауд. 202, корпус 17", t: "доц. Гундина М. А.", wk: 0 },
  { d: 2, a: "09:55", b: "11:30", s: "Теоретическая механика", k: "лекция", r: "ауд. 446, корпус 1", t: "ст. пр. Доронина А. В.", wk: 0 },
  { d: 2, a: "11:40", b: "13:15", s: "Социология", k: "лекция", r: "ауд. 402, корпус 1", t: "ст. пр. Комиссарова Е. А.", wk: 1 },
  { d: 2, a: "11:40", b: "13:15", s: "Механика материалов", k: "лекция", r: "ауд. 437, корпус 1", t: "ст. пр. Хвасько В. М.", wk: 2 },
  { d: 1, a: "08:00", b: "09:35", s: "Педагогика", k: "лекция", r: "ауд. 466, корпус 1", t: "доц. Евсеева О. П.", wk: 0 },
  { d: 1, a: "09:55", b: "11:30", s: "Математика", k: "лекция", r: "ауд. 466, корпус 1", t: "доц. Гундина М. А.", wk: 0 },
  { d: 1, a: "11:40", b: "13:15", s: "Физическая культура", k: "", r: "", t: "ст. пр. Анципорович И. П., ст. пр. Миклашевич Е. Ю.", wk: 0 },
  { d: 1, a: "13:55", b: "15:30", s: "Педагогика", k: "практика", r: "ауд. 308, корпус 20", t: "пр. Саврас А. Р.", wk: 1 },
  { d: 5, a: "08:00", b: "09:35", s: "Коррупция и её общественная опасность", k: "лекция", r: "ауд. 466, корпус 1", t: "доц. Панченко А. В.", wk: 2 },
  { d: 5, a: "09:55", b: "11:30", s: "Социология", k: "практика", r: "ауд. 438, корпус 1", t: "ст. пр. Комиссарова Е. А.", wk: 2 },
];

export const EXAMS: Exam[] = [
  { s: "Психология", date: "2027-01-09", time: "08:30", r: "ауд. 401, корпус 20", t: "доц. Шершнёва Т. В.", c: { date: "2027-01-08", time: "14:15", r: "ауд. 401, корпус 20" } },
  { s: "Математика", date: "2027-01-13", time: "", r: "ауд. 201, корпус 17", t: "доц. Гундина М. А.", c: { date: "2027-01-11", time: "15:40", r: "ауд. 201, корпус 17" } },
  { s: "Механика материалов", date: "2027-01-18", time: "", r: "ауд. 19, корпус 1", t: "ст. пр. Хвасько В. М.", c: { date: "2027-01-16", time: "13:55", r: "ауд. 19, корпус 1" } },
  { s: "Философия", date: "2027-01-22", time: "", r: "ауд. 449, корпус 1", t: "доц. Мушинский Н. И.", c: { date: "2027-01-21", time: "13:55", r: "ауд. 449, корпус 1" } },
];

/* ------------------------------- время ------------------------------- */

const DAY_MS = 86_400_000;
const pad = (n: number) => String(n).padStart(2, "0");

/** Текущее время по Минску в виде локального Date (поля = минское время) */
export function nowInTZ(): Date {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(new Date());
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return new Date(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
}

export function minutesOf(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export function midnight(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

export function addMinutes(d: Date, n: number): Date {
  const r = new Date(d);
  r.setMinutes(r.getMinutes() + n);
  return r;
}

export function weekOfDate(d: Date): Week {
  const start = new Date(SEMESTER_START + "T00:00:00");
  const days = Math.round((midnight(d).getTime() - start.getTime()) / DAY_MS);
  return (Math.floor(days / 7) + 1) % 2 === 1 ? 1 : 2;
}

/** В воскресенье расписание уже показывает следующую неделю */
export function referenceDate(now: Date): Date {
  return now.getDay() === 0 ? addDays(now, 1) : now;
}

export function getDayDates(week: Week, now: Date): Date[] {
  const ref = referenceDate(now);
  const current = weekOfDate(ref);
  const monday = addDays(ref, -((ref.getDay() + 6) % 7));
  const mondayOfWeek = addDays(monday, (week - current) * 7);
  return [1, 2, 3, 4, 5, 6].map((i) => addDays(mondayOfWeek, i - 1));
}

export function lessonsFor(d: number, w: Week): Lesson[] {
  return LESSONS.filter((l) => l.d === d && (l.wk === 0 || l.wk === w)).sort(
    (x, y) => minutesOf(x.a) - minutesOf(y.a),
  );
}

export function typeHue(lesson: Lesson): number {
  const k = lesson.k.toLowerCase();
  if (k.includes("лекц")) return 255;
  if (k.includes("практ")) return 160;
  if (k.includes("лаб")) return 28;
  return 330;
}

export function formatDuration(mins: number): string {
  if (mins < 60) return `${mins} мин`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} ч ${m} мин` : `${h} ч`;
}

export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

export function formatDate(d: Date): string {
  return `${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}

export function formatWeekday(d: Date, short = false): string {
  return short ? WEEKDAYS_SHORT[d.getDay()] : WEEKDAYS_FULL[d.getDay()];
}

export function formatClock(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function currentLesson(now: Date): Lesson | null {
  const wd = now.getDay();
  if (!wd) return null;
  const cur = now.getHours() * 60 + now.getMinutes();
  return (
    lessonsFor(wd, weekOfDate(now)).find(
      (l) => cur >= minutesOf(l.a) && cur < minutesOf(l.b),
    ) ?? null
  );
}

export interface NextLesson {
  lesson: Lesson;
  offset: number;
  week: Week;
  date: Date;
}

export function nextLesson(now: Date): NextLesson | null {
  const cur = now.getHours() * 60 + now.getMinutes();
  for (let offset = 0; offset < 14; offset += 1) {
    const date = addDays(now, offset);
    const wd = date.getDay();
    if (!wd) continue;
    const week = weekOfDate(date);
    const items = lessonsFor(wd, week).filter(
      (l) => offset > 0 || minutesOf(l.a) > cur,
    );
    if (items.length) return { lesson: items[0], offset, week, date };
  }
  return null;
}

export function parseDate(iso: string): Date {
  return new Date(iso + "T00:00:00");
}

export function daysUntil(date: Date, now: Date): number {
  return Math.round((midnight(date).getTime() - midnight(now).getTime()) / DAY_MS);
}

export function nextExam(now: Date): Exam | null {
  const today = midnight(now).getTime();
  return EXAMS.find((e) => parseDate(e.date).getTime() >= today) ?? null;
}

export type ExamTone = "past" | "today" | "soon" | "later";

export function examStatus(
  exam: Exam,
  now: Date,
): { label: string; tone: ExamTone; days: number } {
  const days = daysUntil(parseDate(exam.date), now);
  if (days < 0) return { label: "Прошёл", tone: "past", days };
  if (days === 0) return { label: "Сегодня", tone: "today", days };
  if (days === 1) return { label: "Завтра", tone: "soon", days };
  return {
    label: `через ${days} ${plural(days, ["день", "дня", "дней"])}`,
    tone: "later",
    days,
  };
}

/* ------------------------------- .ics ------------------------------- */

function icsEscape(s: string): string {
  return s
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function icsDate(d: Date): string {
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
}

function icsDateTime(d: Date): string {
  return `${icsDate(d)}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
}

export function buildIcs(): string {
  const stamp = `${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`;
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Raspisanie//Group//RU",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${icsEscape(`Сессия — ${GROUP}`)}`,
  ];

  EXAMS.forEach((exam, i) => {
    const examDate = parseDate(exam.date);
    lines.push(
      "BEGIN:VEVENT",
      `UID:exam-${i}-${exam.date}@raspisanie`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${icsDate(examDate)}`,
      `DTEND;VALUE=DATE:${icsDate(addDays(examDate, 1))}`,
      `SUMMARY:${icsEscape(`Экзамен: ${exam.s}`)}`,
      `LOCATION:${icsEscape(exam.r)}`,
      `DESCRIPTION:${icsEscape(
        `Преподаватель: ${exam.t}\n${exam.time ? `Начало: ${exam.time}` : "Время уточняется"}`,
      )}`,
      "END:VEVENT",
    );

    if (exam.c.time) {
      const cons = new Date(`${exam.c.date}T${exam.c.time}:00`);
      lines.push(
        "BEGIN:VEVENT",
        `UID:consult-${i}-${exam.c.date}@raspisanie`,
        `DTSTAMP:${stamp}`,
        `DTSTART;TZID=${TZ}:${icsDateTime(cons)}`,
        `DTEND;TZID=${TZ}:${icsDateTime(addMinutes(cons, 60))}`,
        `SUMMARY:${icsEscape(`Консультация: ${exam.s}`)}`,
        `LOCATION:${icsEscape(exam.c.r)}`,
        `DESCRIPTION:${icsEscape(`Перед экзаменом ${icsDate(examDate)}`)}`,
        "END:VEVENT",
      );
    }
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
