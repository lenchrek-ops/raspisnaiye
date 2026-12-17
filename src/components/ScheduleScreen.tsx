import {
  lessonsFor,
  referenceDate,
  weekOfDate,
  type Week,
} from "@/data";
import type { Theme } from "@/hooks";
import { Footer } from "./Chrome";
import {
  DayHead,
  DayPicker,
  Header,
  HeroCard,
  LessonList,
  SessionCTA,
  WeekToggle,
} from "./ScheduleParts";

interface ScheduleScreenProps {
  now: Date;
  day: number;
  week: Week;
  direction: "left" | "right" | "fade";
  theme: Theme;
  soundOn: boolean;
  themeSpin: boolean;
  onDayChange: (day: number) => void;
  onWeekChange: (week: Week) => void;
  onCurrentWeek: () => void;
  onGoToday: () => void;
  onCopy: () => void;
  onOpenSession: () => void;
  onToggleTheme: () => void;
  onToggleSound: () => void;
  onLoveTap: () => void;
  onOpenLesson: (day: number, week: Week) => void;
}

export function ScheduleScreen({
  now,
  day,
  week,
  direction,
  theme,
  soundOn,
  themeSpin,
  onDayChange,
  onWeekChange,
  onCurrentWeek,
  onGoToday,
  onCopy,
  onOpenSession,
  onToggleTheme,
  onToggleSound,
  onLoveTap,
  onOpenLesson,
}: ScheduleScreenProps) {
  const currentWeek = weekOfDate(referenceDate(now));
  const isToday = day === now.getDay() && week === currentWeek;
  const count = lessonsFor(day, week).length;

  return (
    <div className="app-shell">
      <Header
        now={now}
        theme={theme}
        soundOn={soundOn}
        themeSpin={themeSpin}
        onToggleTheme={onToggleTheme}
        onToggleSound={onToggleSound}
      />

      <div className="layout">
        <aside className="aside">
          <HeroCard now={now} onOpenLesson={onOpenLesson} />
          <DayPicker day={day} week={week} now={now} onSelect={onDayChange} />
          <WeekToggle
            week={week}
            currentWeek={currentWeek}
            onChange={onWeekChange}
            onCurrentWeek={onCurrentWeek}
          />
          <SessionCTA now={now} onOpen={onOpenSession} />
        </aside>

        <section aria-label="Расписание на день">
          <DayHead
            day={day}
            week={week}
            now={now}
            count={count}
            isToday={isToday}
            onGoToday={onGoToday}
            onCopy={onCopy}
          />
          <LessonList
            day={day}
            week={week}
            now={now}
            direction={direction}
            onSelectDay={onDayChange}
          />
          <Footer onLoveTap={onLoveTap} />
        </section>
      </div>
    </div>
  );
}
