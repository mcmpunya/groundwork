import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { getAllSeries, getSeries, seriesTotalMinutes } from "@/lib/content";
import { ChapterRow } from "@/components/chapter-row";
import { PrereqMap } from "@/components/prereq-map";
import { SeriesProgress } from "@/components/series-progress";
import { LevelChip } from "@/components/series-card";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllSeries().map((s) => ({ slug: s.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const series = getSeries(slug);
  if (!series) {
    return { title: "Series not found" };
  }
  return {
    title: series.title,
    description: series.tagline,
  };
}

export default async function SeriesPage({ params }: PageProps) {
  const { slug } = await params;
  const series = getSeries(slug);
  if (!series) notFound();

  const minutes = seriesTotalMinutes(series);
  const chapterIds = series.chapters.map((c) => `${series.id}/${c.slug}`);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {/* Series header */}
      <header
        className="rounded-2xl border border-border bg-surface px-6 py-8 shadow-card sm:px-10 sm:py-10"
        style={{
          borderTop: `3px solid ${series.hue}`,
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em]"
            style={{ color: series.hue }}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: series.hue }}
              aria-hidden="true"
            />
            Series
          </span>
          <LevelChip level={series.level} />
        </div>

        <h1 className="mt-3 font-serif text-4xl font-semibold leading-tight tracking-tight text-text sm:text-[2.75rem]">
          {series.title}
        </h1>
        <p className="mt-3 max-w-2xl font-serif text-lg italic leading-relaxed text-muted">
          {series.tagline}
        </p>
        <p className="mt-4 max-w-2xl font-serif text-[1.05rem] leading-[1.75] text-text/90">
          {series.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-6 border-t border-border pt-6">
          <p className="text-sm font-medium text-muted">
            {series.chapters.length} chapters · {minutes} min total
          </p>
          <SeriesProgress chapterIds={chapterIds} />
        </div>
      </header>

      {/* Prerequisite map — full width so the graph renders at a readable size */}
      <section aria-label="Prerequisite map" className="mt-10">
        <PrereqMap
          seriesId={series.id}
          hue={series.hue}
          chapters={series.chapters.map((c) => ({
            slug: c.slug,
            number: c.number,
            title: c.title,
            minutes: c.minutes,
            prereqSlugs: c.prereqSlugs,
          }))}
        />
      </section>

      {/* Chapters */}
      <section aria-label="Chapters" className="mt-10">
        <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
          Chapters — read in order
        </h2>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {series.chapters.map((chapter) => (
            <li
              key={chapter.slug}
              className="overflow-hidden rounded-xl border border-border bg-surface shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <ChapterRow seriesId={series.id} chapter={chapter} />
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-12 border-t border-border pt-6">
        <Link
          href="/series"
          className="text-sm font-medium text-primary transition-colors duration-150 hover:text-primary-hover focus-visible:outline-2"
        >
          ← All series
        </Link>
      </div>
    </div>
  );
}
