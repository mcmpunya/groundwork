"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import type { Chapter } from "@/content/types";
import { formatPublishedDate } from "@/lib/time";
import { isChapterDone } from "@/lib/progress";
import { useProgress } from "@/hooks/use-progress";
import { cn } from "@/lib/utils";

/**
 * A chapter row in a series page list: number circle (gold tick when done),
 * title, excerpt and reading time. Live-updates from progress events.
 */
export function ChapterRow({
  seriesId,
  chapter,
}: {
  seriesId: string;
  chapter: Chapter;
}) {
  const { mounted, map } = useProgress();
  const id = `${seriesId}/${chapter.slug}`;
  const done = mounted && isChapterDone(map, id);

  return (
    <Link
      href={`/series/${seriesId}/${chapter.slug}`}
      className={cn(
        "group flex h-full items-start gap-4 rounded-xl px-4 py-4 transition-colors duration-150",
        "hover:bg-surface2/60 focus-visible:outline-2",
        done && "bg-gold/[0.04]",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[13px] font-medium transition-colors duration-150",
          done
            ? "border-gold/50 text-gold"
            : "border-border text-muted group-hover:border-primary/40 group-hover:text-primary",
        )}
        style={done ? { background: "color-mix(in srgb, var(--gold) 12%, transparent)" } : undefined}
        aria-hidden="true"
      >
        {done ? (
          <Check className="h-4 w-4" strokeWidth={3} />
        ) : (
          chapter.number
        )}
      </span>

      <span className="flex h-full min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span
            className={cn(
              "font-serif text-[17px] font-semibold leading-snug text-text transition-colors duration-150",
              done && "text-text",
              "group-hover:text-primary",
            )}
          >
            <span className="text-muted font-normal text-sm mr-1.5">
              Chapter {chapter.number}.
            </span>
            {chapter.title}
          </span>
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-muted">
          {chapter.excerpt}
        </span>
        <span className="mt-auto flex items-center gap-2 pt-2 text-xs text-muted">
          <span>{chapter.minutes} min</span>
          <span aria-hidden="true">·</span>
          <span>{formatPublishedDate(chapter.publishedAt)}</span>
          {chapter.prereqSlugs.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {chapter.prereqSlugs.length} prerequisite
                {chapter.prereqSlugs.length === 1 ? "" : "s"}
              </span>
            </>
          )}
        </span>
      </span>

      {done && (
        <span
          className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full border border-gold/40 px-2 py-0.5 text-[11px] font-medium text-gold"
          style={{ background: "color-mix(in srgb, var(--gold) 10%, transparent)" }}
        >
          <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
          Done
        </span>
      )}
    </Link>
  );
}
