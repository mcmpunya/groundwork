import { allSeries } from "@/content";
import type { Chapter, ChapterIndexEntry, Series } from "@/content/types";
import { chapterId } from "@/content/types";

// ---------------------------------------------------------------------------
// Content getters and helpers. Everything a page needs to find content lives
// here so route files stay thin.
// ---------------------------------------------------------------------------

export function getAllSeries(): Series[] {
  return allSeries;
}

export function getSeries(slug: string): Series | undefined {
  return allSeries.find((s) => s.id === slug);
}

export function getChapter(
  seriesSlug: string,
  chapterSlug: string,
): Chapter | undefined {
  return getSeries(seriesSlug)?.chapters.find((c) => c.slug === chapterSlug);
}

/** Flat index of every chapter across every series (for nav chips, recents, comments validation). */
export function allChaptersIndex(): ChapterIndexEntry[] {
  return allSeries.flatMap((series) =>
    series.chapters.map((chapter) => ({
      seriesId: series.id,
      seriesTitle: series.title,
      hue: series.hue,
      level: series.level,
      slug: chapter.slug,
      number: chapter.number,
      title: chapter.title,
      excerpt: chapter.excerpt,
      minutes: chapter.minutes,
      publishedAt: chapter.publishedAt,
      prereqSlugs: chapter.prereqSlugs,
    })),
  );
}

export function isKnownChapterId(id: string): boolean {
  const [seriesSlug, chapterSlug] = id.split("/");
  if (!seriesSlug || !chapterSlug) return false;
  return getChapter(seriesSlug, chapterSlug) !== undefined;
}

export function totalChapters(): number {
  return allSeries.reduce((n, s) => n + s.chapters.length, 0);
}

/** Every runnable playground and flip-through diff across all chapters. */
export function interactiveCount(): number {
  return allSeries.reduce(
    (n, s) =>
      n +
      s.chapters.reduce(
        (m, c) =>
          m +
          c.blocks.filter(
            (b) => b.type === "playground" || b.type === "diff",
          ).length,
        0,
      ),
    0,
  );
}

export function seriesTotalMinutes(series: Series): number {
  return series.chapters.reduce((n, c) => n + c.minutes, 0);
}

export function chapterHref(seriesId: string, chapterSlug: string): string {
  return `/series/${seriesId}/${chapterSlug}`;
}

export function seriesHref(seriesId: string): string {
  return `/series/${seriesId}`;
}

/** Previous and next chapter within a series, by chapter number. */
export function getNeighbors(
  series: Series,
  chapter: Chapter,
): { prev: Chapter | null; next: Chapter | null } {
  const idx = series.chapters.findIndex((c) => c.slug === chapter.slug);
  return {
    prev: idx > 0 ? series.chapters[idx - 1] : null,
    next: idx >= 0 && idx < series.chapters.length - 1 ? series.chapters[idx + 1] : null,
  };
}

/** First chapter (by number) not yet done — the "Continue reading" target. */
export function firstUnfinished(
  series: Series,
  doneIds: Set<string>,
): Chapter {
  return (
    series.chapters.find((c) => !doneIds.has(chapterId(series.id, c.slug))) ??
    series.chapters[series.chapters.length - 1]
  );
}

/** Parse "YYYY-MM-DD" into a UTC date, avoiding timezone drift when formatting. */
export function parsePublishedDate(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
}

/** Chapters published within `days` of `ref` (default: now). */
export function chaptersPublishedWithin(
  days: number,
  ref: Date = new Date(),
): ChapterIndexEntry[] {
  const cutoff = ref.getTime() - days * 86_400_000;
  return allChaptersIndex()
    .filter((c) => parsePublishedDate(c.publishedAt).getTime() >= cutoff)
    .sort(
      (a, b) =>
        parsePublishedDate(b.publishedAt).getTime() -
        parsePublishedDate(a.publishedAt).getTime(),
    );
}

/** Whole days between a published date and `ref`, rounded down. */
export function daysSince(publishedAt: string, ref: Date = new Date()): number {
  return Math.max(
    0,
    Math.floor(
      (ref.getTime() - parsePublishedDate(publishedAt).getTime()) / 86_400_000,
    ),
  );
}

export { chapterId };
