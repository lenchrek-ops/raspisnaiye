import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type TouchEvent,
} from "react";
import { Bunny } from "@/components/Bunny";
import { Background, Splash, Toast } from "@/components/Chrome";
import { hueForDay } from "@/components/ScheduleParts";
import { ScheduleScreen } from "@/components/ScheduleScreen";
import { SessionScreen } from "@/components/SessionScreen";
import {
  DAYS_FULL,
  formatDate,
  getDayDates,
  lessonsFor,
  referenceDate,
  weekOfDate,
  type Week,
} from "@/data";
import { useNow, useSound, useTheme } from "@/hooks";

type Direction = "left" | "right" | "fade";
type View = "schedule" | "session";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.focus();
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

export default function App() {
  const now = useNow();
  const { theme, toggle: toggleTheme } = useTheme();
  const { enabled: soundOn, toggle: toggleSound, play } = useSound();

  const [day, setDay] = useState(() => {
    const d = now.getDay();
    return d === 0 ? 1 : d;
  });
  const [week, setWeek] = useState<Week>(() =>
    weekOfDate(referenceDate(now)),
  );
  const [direction, setDirection] = useState<Direction>("fade");
  const [view, setView] = useState<View>("schedule");
  const [toast, setToast] = useState<string | null>(null);
  const [bunny, setBunny] = useState(0);
  const [themeSpin, setThemeSpin] = useState(false);

  const toastTimer = useRef<number | null>(null);
  const spinTimer = useRef<number | null>(null);
  const loveTaps = useRef({ count: 0, last: 0 });
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  /* Цвет приложения плавно переезжает вместе с выбранным днём */
  useEffect(() => {
    const hue = hueForDay(day);
    document.documentElement.style.setProperty("--h", String(hue));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", `hsl(${hue} 70% 46%)`);
  }, [day]);

  useEffect(
    () => () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      if (spinTimer.current) window.clearTimeout(spinTimer.current);
    },
    [],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2400);
  }, []);

  const changeDay = (next: number) => {
    if (next < 1 || next > 6 || next === day) return;
    setDirection(next > day ? "right" : "left");
    setDay(next);
  };

  const changeWeek = (next: Week) => {
    if (next === week) return;
    setDirection("fade");
    setWeek(next);
  };

  const goCurrentWeek = () => {
    setDirection("fade");
    setWeek(weekOfDate(referenceDate(now)));
  };

  const goToday = () => {
    const target = now.getDay() === 0 ? 1 : now.getDay();
    const targetWeek = weekOfDate(referenceDate(now));
    setDirection(target >= day ? "right" : "left");
    setDay(target);
    setWeek(targetWeek);
  };

  const openLesson = (targetDay: number, targetWeek: Week) => {
    if (targetWeek !== week) {
      setDirection("fade");
      setWeek(targetWeek);
    } else if (targetDay !== day) {
      setDirection(targetDay > day ? "right" : "left");
    }
    setDay(targetDay);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCopy = async () => {
    const date = getDayDates(week, now)[day - 1];
    const items = lessonsFor(day, week);
    const lines = [
      `${DAYS_FULL[day]}, ${formatDate(date)} · ${week}-я неделя`,
      "",
      ...(items.length
        ? items.map(
            (l) =>
              `${l.a}–${l.b}  ${l.s}${l.k ? ` (${l.k})` : ""}${
                l.r ? `\n${l.r}` : ""
              }${l.t ? `\n${l.t}` : ""}`,
          )
        : ["Пар нет — можно отдыхать 🌴"]),
    ];
    const ok = await copyText(lines.join("\n"));
    showToast(ok ? "Расписание дня скопировано" : "Не удалось скопировать");
  };

  const handleLove = () => {
    const t = Date.now();
    const taps = loveTaps.current;
    taps.count = t - taps.last < 900 ? taps.count + 1 : 1;
    taps.last = t;
    if (taps.count >= 5) {
      taps.count = 0;
      setBunny((v) => v + 1);
      play();
    }
  };

  const handleTheme = () => {
    toggleTheme();
    setThemeSpin(true);
    if (spinTimer.current) window.clearTimeout(spinTimer.current);
    spinTimer.current = window.setTimeout(() => setThemeSpin(false), 620);
  };

  const openSession = () => {
    setView("session");
    window.scrollTo(0, 0);
  };

  const closeSession = () => {
    setView("schedule");
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (view !== "session") return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setView("schedule");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 1) {
      touchStart.current = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
      };
    }
  };

  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const next = day + (dx < 0 ? 1 : -1);
    if (next < 1 || next > 6) return;
    changeDay(next);
    play();
  };

  return (
    <>
      <Background />

      {view === "schedule" ? (
        <div onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <ScheduleScreen
            now={now}
            day={day}
            week={week}
            direction={direction}
            theme={theme}
            soundOn={soundOn}
            themeSpin={themeSpin}
            onDayChange={changeDay}
            onWeekChange={changeWeek}
            onCurrentWeek={goCurrentWeek}
            onGoToday={goToday}
            onCopy={handleCopy}
            onOpenSession={openSession}
            onToggleTheme={handleTheme}
            onToggleSound={toggleSound}
            onLoveTap={handleLove}
            onOpenLesson={openLesson}
          />
        </div>
      ) : (
        <SessionScreen
          now={now}
          theme={theme}
          onBack={closeSession}
          onToggleTheme={handleTheme}
          onToast={showToast}
          onLoveTap={handleLove}
        />
      )}

      <Toast message={toast} />

      {bunny > 0 && (
        <div
          key={bunny}
          className="egg-runner"
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) setBunny(0);
          }}
          aria-hidden="true"
        >
          <Bunny className="egg-bunny" />
        </div>
      )}

      <Splash />
    </>
  );
}
