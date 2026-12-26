"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Level } from "@/content/types";
import { seriesStats } from "@/lib/progress";
import { useProgress } from "@/hooks/use-progress";
import { ProgressRing } from "@/components/progress-ring";

export interface FeaturedCardProps {
  id: string;
  title: string;
  tagline: string;
  level: Level;
  hue: string;
  totalMinutes: number;
  /** ordered chapter list: slug + number */
  chapters: { slug: string; number: number }[];
}

/**
 * Home hero card for the featured series: accent header band, live progress
 * ring and a "Continue reading" CTA to the first unfinished chapter.
 */
export function FeaturedCard({
  id,
  title,
  tagline,
  level,
  hue,
  totalMinutes,
  chapters,
}: FeaturedCardProps) {
  const { mounted, map } = useProgress();
  const ids = chapters.map((c) => `${id}/${c.slug}`);
  const stats = seriesStats(map, ids);
  const pct = mounted ? stats.pct : 0;

  const firstUnfinished =
    chapters.find((c) => mounted && !Object.prototype.hasOwnProperty.call(map, `${id}/${c.slug}`)) ??
    chapters[chapters.length - 1];
  const allDone = mounted && stats.done >= stats.total;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-card">
      <div
        className="px-6 py-6 sm:px-8"
        style={{
          background: `linear-gradient(135deg, color-mix(in srgb, ${hue} 16%, var(--surface)), color-mix(in srgb, ${hue} 5%, var(--surface)))`,
          borderBottom: `1px solid color-mix(in srgb, ${hue} 25%, transparent)`,
        }}
      >
        <p
          className="text-[11px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: hue }}
        >
          Featured series
        </p>
        <h2 className="mt-2 font-serif text-2xl font-semibold leading-tight text-text sm:text-[1.9rem]">
          {title}
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
          {tagline}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
          <span
            className="rounded-full border px-2 py-0.5"
            style={{
              color: hue,
              borderColor: `color-mix(in srgb, ${hue} 35%, transparent)`,
              background: `color-mix(in srgb, ${hue} 9%, transparent)`,
            }}
          >
            {level}
          </span>
          <span>
            {chapters.length} chapters · {totalMinutes} min
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 px-6 py-5 sm:px-8">
        <ProgressRing pct={pct} size={52} strokeWidth={5} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-text">
            {mounted ? (stats.done > 0 ? `${stats.pct}% complete` : "Not started yet") : "—"}
          </p>
          <p className="text-xs text-muted">
            {mounted && stats.done > 0
              ? `${stats.done} of ${stats.total} chapters done`
              : `Start with Chapter 1 and check things off as you read.`}
          </p>
        </div>
        <Link
          href={`/series/${id}/${firstUnfinished.slug}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-semibold text-primary-fg transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2"
        >
          {allDone ? "Review the series" : "Continue reading"}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
