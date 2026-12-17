import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/utils/cn";
import {
  DAYS_FULL,
  DAYS_SHORT,
  GROUP,
  HUES,
  currentLesson,
  formatDate,
  formatDuration,
  getDayDates,
  lessonsFor,
  minutesOf,
  daysUntil,
  nextExam,
  nextLesson,
  parseDate,
  plural,
  referenceDate,
  typeHue,
  weekOfDate,
  type Lesson,
  type Week,
} from "@/data";
import type { Theme } from "@/hooks";
import {
  ArrowUpRightIcon,
  CalendarIcon,
  CapIcon,
  ChevronRightIcon,
  ClockIcon,
  CopyIcon,
  MoonIcon,
  MuteIcon,
  PinIcon,
  SunIcon,
  TargetIcon,
  UserIcon,
  VolumeIcon,
} from "./Icons";

const vars = (o: Record<string, string | number>) => o as CSSProperties;

/* ------------------------------- header ------------------------------- */

interface HeaderProps {
  now: Date;
  theme: Theme;
  soundOn: boolean;
  themeSpin: boolean;
  onToggleTheme: () => void;
  onToggleSound: () => void;
}

export function Header({
  now,
  theme,
  soundOn,
  themeSpin,
  onToggleTheme,
  onToggleSound,
}: HeaderProps) {
  const currentWeek = weekOfDate(referenceDate(now));
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">
          <CalendarIcon size={22} />
        </span>
        <div className="min-w-0">
          <h1 className="brand-title">Расписание</h1>
          <p className="brand-sub">
            {GROUP} · {currentWeek}-я неделя
          </p>
        </div>
      </div>
      <div className="brand-actions">
        <button
          type="button"
          className="btn-icon"
          onClick={onToggleSound}
          aria-label={soundOn ? "Выключить звук" : "Включить звук"}
          title={soundOn ? "Выключить звук" : "Включить звук"}
        >
          {soundOn ? <VolumeIcon size={19} /> : <MuteIcon size={19} />}
        </button>
        <button
          type="button"
          className={cn("btn-icon", themeSpin && "spin")}
          onClick={onToggleTheme}
          aria-label="Сменить тему"
          title="Сменить тему"
        >
          {theme === "dark" ? <SunIcon size={19} /> : <MoonIcon size={19} />}
        </button>
      </div>
    </header>
  );
}

/* -------------------------------- hero -------------------------------- */

interface HeroProps {
  now: Date;
  onOpenLesson: (day: number, week: Week) => void;
}

export function HeroCard({ now, onOpenLesson }: HeroProps) {
  const current = currentLesson(now);
  const next = nextLesson(now);
  const cur = now.getHours() * 60 + now.getMinutes();

  const target = current
    ? { day: now.getDay(), week: weekOfDate(now) }
    : next
      ? { day: next.date.getDay(), week: next.week }
      : null;

  let label = "Свободно";
  let date = formatDate(now);
  let title = "Пар впереди нет";
  let meta: string[] = ["Можно отдыхать 🌴"];
  let body: ReactNode = null;

  if (current) {
    const a = minutesOf(current.a);
    const b = minutesOf(current.b);
    const pct = Math.max(2, Math.min(100, ((cur - a) / (b - a)) * 100));
    label = "Идёт сейчас";
    title = current.s;
    meta = [current.r, current.t].filter(Boolean);
    body = (
      <>
        <span className="hero-progress">
          <i style={{ width: `${pct}%` }} />
        </span>
        <span className="hero-foot">
          <span>{current.a}</span>
          <b>ещё {formatDuration(b - cur)}</b>
          <span>{current.b}</span>
        </span>
      </>
    );
  } else if (next) {
    const a = minutesOf(next.lesson.a);
    label =
      next.offset === 0
        ? "Сегодня"
        : next.offset === 1
          ? "Завтра"
          : DAYS_FULL[next.date.getDay()];
    date = formatDate(next.date);
    title = next.lesson.s;
    meta = [next.lesson.r, next.lesson.t].filter(Boolean);
    const when =
      next.offset === 0
        ? `через ${formatDuration(a - cur)}`
        : next.offset === 1
          ? `завтра в ${next.lesson.a}`
          : `${DAYS_SHORT[next.date.getDay()]}, ${next.lesson.a}`;
    body = (
      <span className="hero-next">
        <u>{when}</u>
        <span>
          {next.lesson.a} – {next.lesson.b}
        </span>
      </span>
    );
  }

  return (
    <button
      type="button"
      className="hero"
      onClick={() => target && onOpenLesson(target.day, target.week)}
      disabled={!target}
      aria-live="polite"
      aria-label={
        target
          ? `Открыть расписание: ${title}, ${date}`
          : "Свободное время"
      }
    >
      <span className="flex items-center justify-between gap-2">
        <span className="hero-pill">
          {current && <span className="pulse-dot" />}
          {label}
        </span>
        <span className="flex items-center gap-2">
          <span className="hero-date">{date}</span>
          {target && (
            <span className="hero-arrow">
              <ArrowUpRightIcon size={14} />
            </span>
          )}
        </span>
      </span>
      <span className="hero-title">{title}</span>
      <span className="hero-meta">
        {meta.map((m) => (
          <span key={m}>{m}</span>
        ))}
      </span>
      {body}
    </button>
  );
}

/* ------------------------------ day picker ------------------------------ */

interface DayPickerProps {
  day: number;
  week: Week;
  now: Date;
  onSelect: (day: number) => void;
}

export function DayPicker({ day, week, now, onSelect }: DayPickerProps) {
  const dates = getDayDates(week, now);
  const currentWeek = weekOfDate(referenceDate(now));
  const showToday = week === currentWeek;
  const today = now.getDay();

  return (
    <div className="day-picker card" role="tablist" aria-label="День недели">
      <span
        className="day-indicator"
        style={vars({ "--i": day - 1 })}
        aria-hidden="true"
      />
      {[1, 2, 3, 4, 5, 6].map((d) => {
        const date = dates[d - 1];
        const count = Math.min(5, lessonsFor(d, week).length);
        return (
          <button
            key={d}
            type="button"
            role="tab"
            aria-selected={d === day}
            aria-label={`${DAYS_FULL[d]}, ${date.getDate()} ${formatDate(date).split(" ")[1]}`}
            className={cn(
              "day",
              showToday && d === today && "today",
            )}
            onClick={() => onSelect(d)}
          >
            <small>{DAYS_SHORT[d]}</small>
            <b>{date.getDate()}</b>
            <span className="day-dots" aria-hidden="true">
              {Array.from({ length: count }).map((_, i) => (
                <i key={i} style={{ animationDelay: `${i * 50}ms` }} />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------ week toggle ------------------------------ */

interface WeekToggleProps {
  week: Week;
  currentWeek: Week;
  onChange: (week: Week) => void;
  onCurrentWeek: () => void;
}

export function WeekToggle({
  week,
  currentWeek,
  onChange,
  onCurrentWeek,
}: WeekToggleProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="eyebrow">Неделя</span>
        <span
          className="text-[11px] font-semibold"
          style={{ color: "var(--muted)" }}
        >
          {week === currentWeek ? "текущая" : "просмотр"}
        </span>
      </div>
      <div className="seg seg-weeks" role="group" aria-label="Чётность недели">
        <span
          className="seg-indicator"
          style={vars({ "--i": week - 1 })}
          aria-hidden="true"
        />
        <button
          type="button"
          aria-pressed={week === 1}
          onClick={() => onChange(1)}
        >
          1 неделя
        </button>
        <button
          type="button"
          aria-pressed={week === 2}
          onClick={() => onChange(2)}
        >
          2 неделя
        </button>
      </div>
      {week !== currentWeek && (
        <button
          type="button"
          className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-semibold"
          style={{ color: "var(--accent)" }}
          onClick={onCurrentWeek}
        >
          <TargetIcon size={13} />
          Вернуться к текущей
        </button>
      )}
    </div>
  );
}

/* ------------------------------ session cta ------------------------------ */

export function SessionCTA({
  now,
  onOpen,
}: {
  now: Date;
  onOpen: () => void;
}) {
  const next = nextExam(now);
  const days = next ? Math.max(0, daysUntil(parseDate(next.date), now)) : 0;

  return (
    <button type="button" className="session-cta" onClick={onOpen}>
      <span className="session-cta-icon">
        <CapIcon size={20} />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-sm font-bold">Сессия</span>
        <span
          className="block truncate text-[11.5px]"
          style={{ color: "var(--muted)" }}
        >
          {next
            ? days === 0
              ? "Экзамен сегодня"
              : `Экзамен через ${days} ${plural(days, ["день", "дня", "дней"])}`
            : "Все экзамены позади"}
        </span>
      </span>
      <ChevronRightIcon size={18} className="session-cta-arrow" />
    </button>
  );
}

/* ------------------------------ lesson card ------------------------------ */

interface LessonCardProps {
  lesson: Lesson;
  index: number;
  now: Date;
  isToday: boolean;
}

export function LessonCard({ lesson, index, now, isToday }: LessonCardProps) {
  const a = minutesOf(lesson.a);
  const b = minutesOf(lesson.b);
  const cur = now.getHours() * 60 + now.getMinutes();
  const isNow = isToday && cur >= a && cur < b;
  const isPast = isToday && cur >= b;
  const pct = Math.max(2, Math.min(100, ((cur - a) / (b - a)) * 100));

  return (
    <div
      className={cn("lesson", isPast && "past")}
      style={vars({ "--ch": typeHue(lesson), "--n": index })}
    >
      <div className="lesson-time">
        <b>{lesson.a}</b>
        <span>{lesson.b}</span>
      </div>
      <div className="lesson-rail" aria-hidden="true">
        <span className="lesson-dot" />
      </div>
      <article className={cn("lesson-card", isNow && "now")}>
        {isNow && (
          <div className="now-badge">
            <span className="pulse-dot" />
            идёт сейчас
          </div>
        )}
        <div className="lesson-head">
          <h3 className="lesson-name">{lesson.s}</h3>
          {lesson.k && <span className="chip">{lesson.k}</span>}
        </div>
        <div className="lesson-meta">
          {lesson.r && (
            <span className="room">
              <PinIcon size={14} />
              {lesson.r}
            </span>
          )}
          {lesson.t && (
            <span>
              <UserIcon size={14} />
              {lesson.t}
            </span>
          )}
        </div>
        {isNow && (
          <>
            <div className="now-bar">
              <i style={{ width: `${pct}%` }} />
            </div>
            <div className="now-left">ещё {formatDuration(b - cur)}</div>
          </>
        )}
      </article>
    </div>
  );
}

/* -------------------------------- empty -------------------------------- */

interface EmptyProps {
  day: number;
  week: Week;
  onSelectDay: (day: number) => void;
}

export function EmptyState({ day, week, onSelectDay }: EmptyProps) {
  const nextDay = [1, 2, 3, 4, 5, 6]
    .map((i) => ((day - 1 + i) % 6) + 1)
    .find((d) => lessonsFor(d, week).length > 0);

  return (
    <div className="empty">
      <span className="empty-emoji" role="img" aria-label="Пальма">
        🌴
      </span>
      <p className="empty-title">В этот день пар нет</p>
      <p className="empty-sub">
        Можно отдохнуть. Или посмотреть, что там в другой день.
      </p>
      {nextDay && (
        <button
          type="button"
          className="btn-primary mt-4"
          onClick={() => onSelectDay(nextDay)}
        >
          <ClockIcon size={15} />
          Ближайшие пары — {DAYS_FULL[nextDay].toLowerCase()}
        </button>
      )}
    </div>
  );
}

/* ------------------------------- lesson list ------------------------------- */

interface LessonListProps {
  day: number;
  week: Week;
  now: Date;
  direction: "left" | "right" | "fade";
  onSelectDay: (day: number) => void;
}

export function LessonList({
  day,
  week,
  now,
  direction,
  onSelectDay,
}: LessonListProps) {
  const items = lessonsFor(day, week);
  const currentWeek = weekOfDate(referenceDate(now));
  const isToday = day === now.getDay() && week === currentWeek;

  if (!items.length) {
    return <EmptyState day={day} week={week} onSelectDay={onSelectDay} />;
  }

  return (
    <div
      key={`${day}-${week}`}
      className={cn("lesson-list", `slide-${direction}`)}
    >
      {items.map((lesson, index) => (
        <LessonCard
          key={`${lesson.s}-${lesson.a}-${lesson.wk}`}
          lesson={lesson}
          index={index}
          now={now}
          isToday={isToday}
        />
      ))}
    </div>
  );
}

/* ------------------------------ day header ------------------------------ */

interface DayHeadProps {
  day: number;
  week: Week;
  now: Date;
  count: number;
  isToday: boolean;
  onGoToday: () => void;
  onCopy: () => void;
}

export function DayHead({
  day,
  week,
  now,
  count,
  isToday,
  onGoToday,
  onCopy,
}: DayHeadProps) {
  const date = getDayDates(week, now)[day - 1];
  const timeRange =
    count > 0
      ? `${lessonsFor(day, week)[0].a}–${lessonsFor(day, week)[count - 1].b}`
      : null;

  return (
    <div className="day-head">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="eyebrow">
            {isToday ? "Сегодня" : "Расписание"}
          </span>
          {isToday && (
            <span className="today-pill">
              <span className="pulse-dot" />
              сейчас
            </span>
          )}
        </div>
        <h2 className="day-title">{DAYS_FULL[day]}</h2>
        <p className="day-sub">
          {formatDate(date)} · {week}-я неделя
          {count > 0
            ? ` · ${count} ${plural(count, ["пара", "пары", "пар"])}${timeRange ? ` · ${timeRange}` : ""}`
            : " · свободный день"}
        </p>
      </div>
      <div className="flex flex-none items-center gap-2">
        {!isToday && (
          <button
            type="button"
            className="btn-icon"
            onClick={onGoToday}
            aria-label="Перейти к сегодняшнему дню"
            title="Сегодня"
          >
            <TargetIcon size={18} />
          </button>
        )}
        <button
          type="button"
          className="btn-icon"
          onClick={onCopy}
          aria-label="Скопировать расписание дня"
          title="Скопировать"
        >
          <CopyIcon size={18} />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------ hue helper ------------------------------ */

export function hueForDay(day: number): number {
  return HUES[day] ?? 236;
}
