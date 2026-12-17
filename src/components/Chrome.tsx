import { useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { Bunny } from "./Bunny";

export function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <span className="bg-blob bg-blob-1" />
      <span className="bg-blob bg-blob-2" />
      <span className="bg-blob bg-blob-3" />
      <span className="bg-grid" />
    </div>
  );
}

/** Короткая заставка с пробегающим зайцем. Кликом можно пропустить. */
export function Splash() {
  const [phase, setPhase] = useState<"in" | "out" | "gone">("in");
  const outTimer = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("gone");
      return;
    }
    const timer = window.setTimeout(() => setPhase("out"), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase !== "out") return;
    outTimer.current = window.setTimeout(() => setPhase("gone"), 340);
    return () => {
      if (outTimer.current) window.clearTimeout(outTimer.current);
    };
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      className={cn("splash", phase === "out" && "is-out")}
      onClick={() => setPhase("out")}
      aria-hidden="true"
    >
      <div className="splash-runner">
        <div className="splash-cloud">petrick</div>
        <Bunny className="splash-bunny" />
      </div>
      <div className="splash-caption">
        <b>Расписание</b>
        <div className="splash-dots">
          <i />
          <i />
          <i />
        </div>
      </div>
    </div>
  );
}

export function Footer({ onLoveTap }: { onLoveTap: () => void }) {
  return (
    <footer className="footer">
      <button
        type="button"
        className="love"
        onClick={onLoveTap}
        aria-label="fedaruk1love — пасхалка"
        title="Пять быстрых нажатий…"
      >
        fedaruk1love
      </button>
      <p className="by">by cecuxo</p>
    </footer>
  );
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div
      className={cn("toast", message && "is-visible")}
      role="status"
      aria-live="polite"
    >
      {message}
    </div>
  );
}
