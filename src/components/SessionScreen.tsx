import { useState, type CSSProperties } from "react";
import { cn } from "@/utils/cn";
import {
  EXAM_HUES,
  EXAMS,
  GROUP,
  MONTHS_SHORT,
  WEEKDAYS_SHORT,
  buildIcs,
  daysUntil,
  examStatus,
  formatDate,
  nextExam,
  parseDate,
  plural,
  type Exam,
} from "@/data";
import type { Theme } from "@/hooks";
import { Footer } from "./Chrome";
import {
  ArrowLeftIcon,
  CalendarIcon,
  ClockIcon,
  DownloadIcon,
  MoonIcon,
  PinIcon,
  RefreshIcon,
  SparkIcon,
  SunIcon,
  UserIcon,
} from "./Icons";

const vars = (o: Record<string, string | number>) =>
  o as CSSProperties;

interface SessionScreenProps {
  now: Date;
  theme: Theme;
  onBack: () => void;
  onToggleTheme: () => void;
  onToast: (message: string) => void;
  onLoveTap: () => void;
}

function ExamCard({
  exam,
  index,
  now,
  isNext,
}: {
  exam: Exam;
  index: number;
  now: Date;
  isNext: boolean;
}) {
  const date = parseDate(exam.date);
  const status = examStatus(exam, now);

  return (
    <article
      className={cn(
        "exam",
        isNext && "next",
        status.tone === "past" && "past",
      )}
      style={vars({
        "--ch": EXAM_HUES[index % EXAM_HUES.length],
        "--n": index,
      })}
    >
      <div className="exam-row">
        <div className="exam-date">
          <b>{date.getDate()}</b>
          {MONTHS_SHORT[date.getMonth()]}
          <small>{WEEKDAYS_SHORT[date.getDay()]}</small>
        </div>
        <div className="min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="exam-name">{exam.s}</h3>
            <span
              className={cn(
                "status-pill",
                status.tone === "today" && "today",
                status.tone === "past" && "past",
              )}
            >
              {status.label}
            </span>
          </div>
          <div className="exam-meta">
            <span>
              <ClockIcon size={14} />
              {exam.time ? `Начало в ${exam.time}` : "Время уточняется"}
            </span>
            <span>
              <PinIcon size={14} />
              {exam.r}
            </span>
            <span>
              <UserIcon size={14} />
              {exam.t}
            </span>
          </div>
        </div>
      </div>
      <div className="cons">
        <CalendarIcon size={16} />
        <span>
          <b>Консультация:</b> {formatDate(parseDate(exam.c.date))},{" "}
          {exam.c.time} · {exam.c.r}
        </span>
      </div>
    </article>
  );
}

export function SessionScreen({
  now,
  theme,
  onBack,
  onToggleTheme,
  onToast,
  onLoveTap,
}: SessionScreenProps) {
  const [tab, setTab] = useState<"exams" | "credits">("exams");
  const next = nextExam(now);
  const days = next
    ? Math.max(0, daysUntil(parseDate(next.date), now))
    : 0;

  const handleExport = () => {
    try {
      const blob = new Blob([buildIcs()], {
        type: "text/calendar;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "session.ics";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      onToast("Файл .ics скачан");
    } catch {
      onToast("Не удалось скачать файл");
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <button type="button" className="btn-ghost" onClick={onBack}>
          <ArrowLeftIcon size={16} />
          Назад
        </button>
        <div className="brand-actions">
          <button
            type="button"
            className="btn-icon"
            onClick={onToggleTheme}
            aria-label="Сменить тему"
            title="Сменить тему"
          >
            {theme === "dark" ? (
              <SunIcon size={19} />
            ) : (
              <MoonIcon size={19} />
            )}
          </button>
        </div>
      </header>

      <div className="page-head">
        <div className="min-w-0">
          <p className="eyebrow">{GROUP}</p>
          <h1 className="page-title">Сессия</h1>
          <p className="day-sub">
            Экзамены и консультации · зимняя сессия
          </p>
        </div>
        <button
          type="button"
          className="btn-ghost"
          onClick={handleExport}
          title="Скачать экзамены в календарь"
        >
          <DownloadIcon size={16} />
          В календарь
        </button>
      </div>

      {next ? (
        <div className="session-summary">
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="hero-pill">
              <SparkIcon size={12} />
              {days === 0 ? "Экзамен сегодня" : "Ближайший экзамен"}
            </span>
            <span className="text-[11.5px] font-medium opacity-85">
              {formatDate(parseDate(next.date))}
            </span>
          </div>
          <div className="relative z-10 mt-3 flex items-end gap-3">
            {days > 0 && <span className="summary-number">{days}</span>}
            <div className="pb-1">
              <p className="text-sm font-bold">
                {days === 0
                  ? "Сегодня — удачи!"
                  : `${plural(days, ["день", "дня", "дней"])} до экзамена`}
              </p>
              <p className="text-[11.5px] opacity-80">
                {next.s} · {next.r}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="session-summary">
          <div className="relative z-10">
            <span className="hero-pill">
              <SparkIcon size={12} />
              Сессия закрыта
            </span>
            <p className="mt-3 font-display text-lg font-semibold">
              Все экзамены позади 🎉
            </p>
            <p className="mt-1 text-xs opacity-80">
              Можно выдохнуть и жить спокойно.
            </p>
          </div>
        </div>
      )}

      <div className="seg seg-tabs mt-4" role="tablist" aria-label="Сессия">
        <span
          className="seg-indicator"
          style={vars({ "--i": tab === "exams" ? 0 : 1 })}
          aria-hidden="true"
        />
        <button
          type="button"
          role="tab"
          aria-selected={tab === "exams"}
          onClick={() => setTab("exams")}
        >
          Экзамены
          <span className="tab-count">{EXAMS.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "credits"}
          onClick={() => setTab("credits")}
        >
          Зачёты
        </button>
      </div>

      {tab === "exams" ? (
        <div className="mt-3">
          {EXAMS.map((exam, index) => (
            <ExamCard
              key={exam.s}
              exam={exam}
              index={index}
              now={now}
              isNext={next?.s === exam.s}
            />
          ))}
        </div>
      ) : (
        <div className="shrug mt-3">
          <span className="shrug-emoji" role="img" aria-label="Пожимает плечами">
            🤷
          </span>
          <h2 className="shrug-title">Зачёты пока не объявлены</h2>
          <p className="shrug-sub">
            Как только кафедра опубликует список, он появится здесь. А пока
            можно выдохнуть.
          </p>
          <button
            type="button"
            className="btn-ghost mt-4"
            onClick={() => onToast("Пока тихо — зачётов нет 😅")}
          >
            <RefreshIcon size={15} />
            Проверить ещё раз
          </button>
        </div>
      )}

      <Footer onLoveTap={onLoveTap} />
    </div>
  );
}
