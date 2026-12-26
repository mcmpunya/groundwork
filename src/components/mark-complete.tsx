"use client";

import { Check } from "lucide-react";
import { getDoneMap, isChapterDone, markDone, seriesStats } from "@/lib/progress";
import { useProgress } from "@/hooks/use-progress";

export interface MarkCompleteProps {
  chapterId: string;
  seriesTitle: string;
  seriesChapterIds: string[];
  nextHref: string | null;
}

/**
 * Manual completion button at the end of a chapter. Disabled once the chapter
 * is done (shows "Completed" with a gold tick); completing fires the shared
 * celebration event so the ReadingProgress watcher and this button behave
 * identically.
 */
export function MarkComplete({
  chapterId,
  seriesTitle,
  seriesChapterIds,
  nextHref,
}: MarkCompleteProps) {
  const { mounted, map } = useProgress();
  const done = mounted && isChapterDone(map, chapterId);

  const handleMark = () => {
    if (isChapterDone(getDoneMap(), chapterId)) return;
    markDone(chapterId);
    const stats = seriesStats(getDoneMap(), seriesChapterIds);
    window.dispatchEvent(
      new CustomEvent("gw:celebrate", {
        detail: {
          chapterId,
          seriesTitle,
          done: stats.done,
          total: stats.total,
          nextHref,
        },
      }),
    );
  };

  if (done) {
    return (
      <div
        className="inline-flex items-center gap-2 rounded-lg border border-gold/40 bg-gold/10 px-4 py-2.5 text-sm font-semibold text-gold"
        role="status"
        aria-label="Chapter completed"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="var(--gold)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Completed
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleMark}
      className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-fg transition-all duration-150 hover:bg-primary-hover hover:shadow-lift focus-visible:outline-2"
    >
      <Check className="h-4 w-4" aria-hidden="true" />
      Mark chapter as complete
    </button>
  );
}
