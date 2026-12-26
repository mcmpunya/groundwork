"use client";

import { allChaptersIndex } from "@/lib/content";
import { seriesStats } from "@/lib/progress";
import { useProgress } from "@/hooks/use-progress";

/**
 * Nav chip with overall reading progress ("7/15" + gold tick).
 * Renders a neutral placeholder until mounted to avoid hydration mismatch.
 */
export function ProgressChip() {
  const { mounted, map } = useProgress();
  const ids = allChaptersIndex().map((c) => `${c.seriesId}/${c.slug}`);
  const stats = seriesStats(map, ids);

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted"
      aria-label={`Overall progress: ${stats.done} of ${stats.total} chapters complete`}
      title={
        mounted
          ? `${stats.done} of ${stats.total} chapters complete`
          : "Overall progress"
      }
    >
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M5 12.5l4.5 4.5L19 7.5"
          stroke="var(--gold)"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {mounted ? (
        <span className="tabular-nums">
          {stats.done}/{stats.total}
        </span>
      ) : (
        <span className="tabular-nums" aria-hidden="true">
          –
        </span>
      )}
    </span>
  );
}
