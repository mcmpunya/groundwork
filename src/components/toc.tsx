"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export interface TocHeading {
  id: string;
  text: string;
}

/** Scroll-based active-heading detection: last heading whose top is above the fold line. */
function useActiveHeading(headings: TocHeading[]): string {
  const [active, setActive] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    let raf = 0;

    const measure = () => {
      const line = window.scrollY + 100;
      let current = headings[0]?.id ?? "";
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (top <= line) current = h.id;
        else break;
      }
      setActive(current);
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  return active;
}

function scrollToHeading(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function TocList({
  headings,
  active,
  onNavigate,
}: {
  headings: TocHeading[];
  active: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <ol className="flex flex-col gap-0.5" role="list">
      {headings.map((h) => {
        const isActive = h.id === active;
        return (
          <li key={h.id} className="relative">
            <span
              aria-hidden="true"
              className={cn(
                "absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full bg-primary transition-opacity duration-150",
                isActive ? "opacity-100" : "opacity-0",
              )}
            />
            <a
              href={`#${h.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(h.id);
                scrollToHeading(h.id);
              }}
              className={cn(
                "block rounded py-1 pl-3 pr-1 text-[13px] leading-snug transition-colors duration-150",
                isActive
                  ? "font-medium text-primary"
                  : "text-muted hover:text-text",
              )}
              aria-current={isActive ? "location" : undefined}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Sticky sidebar table of contents (xl+). Active heading is highlighted by a
 * left accent bar and primary color; clicks smooth-scroll (headings carry
 * scroll-margin-top for the sticky nav).
 */
export function Toc({ headings }: { headings: TocHeading[] }) {
  const active = useActiveHeading(headings);

  return (
    <nav aria-label="On this page" className="sticky top-20">
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted">
        On this page
      </p>
      <TocList headings={headings} active={active} onNavigate={() => {}} />
    </nav>
  );
}

/**
 * Compact "On this page" disclosure used above the prose on screens narrower
 * than the three-column layout.
 */
export function TocInline({ headings }: { headings: TocHeading[] }) {
  const active = useActiveHeading(headings);

  return (
    <details className="group mb-6 rounded-xl border border-border bg-surface xl:hidden">
      <summary className="flex cursor-pointer select-none items-center justify-between px-4 py-3 text-sm font-semibold text-text focus-visible:outline-2">
        On this page
        <span
          aria-hidden="true"
          className="text-muted transition-transform duration-150 group-open:rotate-180"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </summary>
      <div className="border-t border-border px-4 py-2">
        <TocList headings={headings} active={active} onNavigate={() => {}} />
      </div>
    </details>
  );
}
