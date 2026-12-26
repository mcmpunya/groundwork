"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { isChapterDone, seriesStats } from "@/lib/progress";
import { useProgress } from "@/hooks/use-progress";
import { cn } from "@/lib/utils";

export interface ChecklistChapter {
  slug: string;
  number: number;
  title: string;
  minutes: number;
}

/**
 * Series-progress sidebar on chapter pages: "n of m complete" + a mini bar,
 * then one row per chapter with a number circle (gold tick when done).
 * Live-updates via the progress event.
 */
export function ChapterChecklist({
  seriesId,
  chapters,
  currentSlug,
}: {
  seriesId: string;
  chapters: ChecklistChapter[];
  currentSlug: string;
}) {
  const { mounted, map } = useProgress();
  const ids = chapters.map((c) => `${seriesId}/${c.slug}`);
  const stats = seriesStats(map, ids);
  const pct = mounted ? stats.pct : 0;

  return (
    <aside
      className="rounded-xl border border-border bg-surface p-4 shadow-card"
      aria-label="Series progress"
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
        Series progress
      </p>
      <p className="mt-1.5 text-sm font-medium text-text">
        <span className="tabular-nums">{mounted ? stats.done : 0}</span> of{" "}
        <span className="tabular-nums">{stats.total}</span> complete
      </p>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface2"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label="Percent complete"
      >
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-500 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>

      <nav className="mt-4 flex flex-col gap-1" aria-label="Chapters in this series">
        {chapters.map((c) => {
          const id = `${seriesId}/${c.slug}`;
          const done = mounted && isChapterDone(map, id);
          const isCurrent = c.slug === currentSlug;
          return (
            <Link
              key={c.slug}
              href={`/series/${seriesId}/${c.slug}`}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors duration-150",
                isCurrent
                  ? "bg-primary/10 font-semibold text-primary"
                  : "text-muted hover:bg-surface2 hover:text-text",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium transition-colors duration-150",
                  done
                    ? "border-gold bg-gold/20 text-gold"
                    : isCurrent
                      ? "border-primary/50 text-primary"
                      : "border-border text-muted",
                )}
                aria-hidden="true"
              >
                {done ? <Check className="h-3 w-3" strokeWidth={3} /> : c.number}
              </span>
              <span className="min-w-0 flex-1 leading-snug line-clamp-2">{c.title}</span>
              {done && (
                <span className="sr-only">completed</span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
