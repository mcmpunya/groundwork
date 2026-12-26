"use client";

import { seriesStats } from "@/lib/progress";
import { useProgress } from "@/hooks/use-progress";
import { ProgressRing } from "@/components/progress-ring";

/**
 * Live progress readout for a series page header: ring + "n of m chapters
 * complete" (+ percentage).
 */
export function SeriesProgress({
  chapterIds,
}: {
  chapterIds: string[];
}) {
  const { mounted, map } = useProgress();
  const stats = seriesStats(map, chapterIds);
  const pct = mounted ? stats.pct : 0;

  return (
    <div className="flex items-center gap-3.5">
      <ProgressRing pct={pct} size={58} strokeWidth={5} />
      <div>
        <p className="text-sm font-semibold text-text">
          {mounted ? `${stats.done} of ${stats.total} chapters complete` : "…"}
        </p>
        <p className="text-xs text-muted">
          {mounted && stats.done > 0
            ? `${stats.pct}% — keep going, the playgrounds are warm.`
            : "Your progress appears here as you read."}
        </p>
      </div>
    </div>
  );
}
