"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { playChime } from "@/lib/chime";
import { usePrefersReducedMotion } from "@/hooks/use-progress";

export interface CelebrateDetail {
  chapterId: string;
  seriesTitle: string;
  done: number;
  total: number;
  nextHref: string | null;
}

interface ConfettiParticle {
  dx: string;
  dy: string;
  rot: string;
  color: string;
  left: string;
  delay: string;
  w: number;
  h: number;
  radius: number;
}

const CONFETTI_COLORS = ["#D97706", "#F7D070", "#E9B44C", "#4F46E5", "#F59E0B"];
const AUTO_DISMISS_MS = 3500;

function makeParticles(): ConfettiParticle[] {
  return Array.from({ length: 13 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 13 + Math.random() * 0.6;
    const distance = 90 + Math.random() * 110;
    return {
      dx: `${Math.round(Math.cos(angle) * distance)}px`,
      dy: `${Math.round(Math.sin(angle) * distance - 40)}px`,
      rot: `${Math.round((Math.random() - 0.5) * 540)}deg`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      left: `${10 + Math.random() * 80}%`,
      delay: `${Math.round(Math.random() * 120)}ms`,
      w: 6 + Math.round(Math.random() * 4),
      h: 10 + Math.round(Math.random() * 6),
      radius: Math.random() > 0.5 ? 3 : 1,
    };
  });
}

/**
 * Chapter-completion celebration: gold tick draw animation, a small confetti
 * burst, and a soft synthesized chime. Listens for the "gw:celebrate" event so
 * any completion path (scroll watcher, manual button) triggers it.
 */
export function Celebration() {
  const [detail, setDetail] = useState<CelebrateDetail | null>(null);
  const [particles, setParticles] = useState<ConfettiParticle[]>([]);
  const timerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const close = useCallback(() => {
    clearTimer();
    setDetail(null);
    setParticles([]);
  }, []);

  useEffect(() => {
    const onCelebrate = (e: Event) => {
      const d = (e as CustomEvent<CelebrateDetail>).detail;
      if (!d) return;
      setDetail(d);
      setParticles(reducedMotion ? [] : makeParticles());
      playChime();

      clearTimer();
      timerRef.current = window.setTimeout(() => close(), AUTO_DISMISS_MS);

      // Move focus into the dialog for keyboard users.
      window.setTimeout(() => cardRef.current?.focus(), 50);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && detail) close();
    };

    window.addEventListener("gw:celebrate", onCelebrate);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("gw:celebrate", onCelebrate);
      window.removeEventListener("keydown", onKey);
      clearTimer();
    };
  }, [close, detail, reducedMotion]);

  if (!detail) return null;

  const allDone = detail.done >= detail.total;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{
        backgroundColor: "rgb(15 14 12 / 0.45)",
        animation: "gw-overlay-in 200ms ease-out",
      }}
      onClick={close}
      role="presentation"
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-label="Chapter complete"
        tabIndex={-1}
        className="relative w-full max-w-md overflow-visible rounded-2xl border border-border bg-surface px-8 pb-7 pt-9 text-center shadow-pop focus:outline-none"
        style={{ animation: "gw-card-in 320ms cubic-bezier(0.34, 1.56, 0.64, 1)" }}
        onClick={(e) => e.stopPropagation()}
        onMouseEnter={clearTimer}
        onMouseLeave={() => {
          clearTimer();
          timerRef.current = window.setTimeout(() => close(), 1600);
        }}
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close celebration"
          className="absolute right-3 top-3 rounded-lg p-1.5 text-muted transition-colors duration-150 hover:bg-surface2 hover:text-text focus-visible:outline-2"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {particles.length > 0 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2 h-0 w-0"
          >
            {particles.map((p, i) => (
              <span
                key={i}
                className="absolute block"
                style={
                  {
                    left: p.left,
                    width: p.w,
                    height: p.h,
                    borderRadius: p.radius,
                    backgroundColor: p.color,
                    animation: `gw-confetti 950ms cubic-bezier(0.16, 0.84, 0.44, 1) ${p.delay} forwards`,
                    "--dx": p.dx,
                    "--dy": p.dy,
                    "--rot": p.rot,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}

        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center">
          <svg
            width="80"
            height="80"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="gwGoldGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F7D070" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            <circle
              cx="32"
              cy="32"
              r="28"
              stroke="url(#gwGoldGradient)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="176"
              strokeDashoffset="176"
              style={{ animation: "gw-tick-circle 550ms ease-out forwards" }}
            />
            <path
              d="M20 33.5 28.5 42 45 24"
              stroke="url(#gwGoldGradient)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="44"
              strokeDashoffset="44"
              style={{
                animation: "gw-tick-check 400ms ease-out 380ms forwards",
              }}
            />
          </svg>
        </div>

        <h2 className="font-serif text-2xl font-semibold text-text">
          Chapter complete.
        </h2>
        <p className="mt-2 text-sm text-muted">
          {allDone
            ? `You have finished every chapter in ${detail.seriesTitle}.`
            : `${detail.done} of ${detail.total} chapters in ${detail.seriesTitle}.`}
        </p>

        <div className="mt-6 flex flex-col-reverse items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={close}
            className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-muted transition-colors duration-150 hover:text-text focus-visible:outline-2 sm:w-auto"
          >
            Stay here
          </button>
          {detail.nextHref && (
            <Link
              href={detail.nextHref}
              onClick={close}
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-fg transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2 sm:w-auto"
            >
              Next chapter →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
