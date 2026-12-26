"use client";

import Link from "next/link";
import type { Level, Series } from "@/content/types";
import { seriesTotalMinutes } from "@/lib/content";
import { seriesStats } from "@/lib/progress";
import { useProgress } from "@/hooks/use-progress";
import { ProgressRing } from "@/components/progress-ring";

const LEVEL_STYLES: Record<Level, { label: Level; tint: string }> = {
  Foundations: { label: "Foundations", tint: "#0F766E" },
  Intermediate: { label: "Intermediate", tint: "#4F46E5" },
  Advanced: { label: "Advanced", tint: "#7C3AED" },
};

/** Subtle tinted chip for a series level. Shared by cards and page headers. */
export function LevelChip({ level, className }: { level: Level; className?: string }) {
  const style = LEVEL_STYLES[level];
  return (
    <span
      className={`gw-chip gw-chip-${style.label.toLowerCase()} inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4 ${className ?? ""}`}
      style={{
        color: style.tint,
        borderColor: `color-mix(in srgb, ${style.tint} 35%, transparent)`,
        background: `color-mix(in srgb, ${style.tint} 9%, transparent)`,
      }}
    >
      {style.label}
    </span>
  );
}

export function SeriesCard({ series }: { series: Series }) {
  const { mounted, map } = useProgress();
  const ids = series.chapters.map((c) => `${series.id}/${c.slug}`);
  const stats = seriesStats(map, ids);
  const minutes = seriesTotalMinutes(series);

  return (
    <Link
      href={`/series/${series.id}`}
      className="group block overflow-hidden rounded-xl border border-border bg-surface shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-2"
      aria-label={`${series.title} — ${series.chapters.length} chapters, ${minutes} minutes`}
    >
      <div className="h-1 w-full" style={{ backgroundColor: series.hue }} aria-hidden="true" />
      <div className="flex h-full flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-serif text-xl font-semibold leading-snug text-text transition-colors duration-150 group-hover:text-primary">
            {series.title}
          </h3>
          <LevelChip level={series.level} />
        </div>

        <p className="text-sm leading-relaxed text-muted">{series.tagline}</p>

        <p className="text-xs font-medium text-muted">
          {series.chapters.length} chapter{series.chapters.length === 1 ? "" : "s"} ·{" "}
          {minutes} min
        </p>

        <div className="mt-auto flex items-center gap-3 border-t border-border pt-4">
          <ProgressRing
            pct={mounted ? stats.pct : 0}
            size={42}
          />
          <div className="min-w-0">
            {mounted ? (
              stats.done > 0 ? (
                <>
                  <p className="text-sm font-medium text-text">
                    {stats.pct}% complete
                  </p>
                  <p className="text-xs text-muted">
                    {stats.done} of {stats.total} chapters done
                  </p>
                </>
              ) : (
                <p className="text-sm text-muted">Not started yet</p>
              )
            ) : (
              <p className="text-sm text-muted" aria-hidden="true">
                Not started yet
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
