import type { Metadata } from "next";
import {
  getAllSeries,
  allChaptersIndex,
  interactiveCount,
  seriesTotalMinutes,
} from "@/lib/content";
import { FeatureStrip } from "@/components/feature-strip";
import { NewChapters } from "@/components/new-chapters";
import { FeaturedCard } from "@/components/featured-card";
import { SeriesCard } from "@/components/series-card";

export const metadata: Metadata = {
  title: "Groundwork — learn it properly, in order",
  description:
    "Multi-part tutorial series on JavaScript, TypeScript and UI state — live playgrounds, flip-through diffs, and progress that tracks itself.",
};

export default function HomePage() {
  const series = getAllSeries();
  const featured = series.find((s) => s.featured) ?? series[0];
  const chapters = allChaptersIndex();
  const totalMinutes = series.reduce(
    (n, s) => n + seriesTotalMinutes(s),
    0,
  );
  const widgets = interactiveCount();

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-12 lg:py-20">
          <div className="flex flex-col">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
              A field guide, in order
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-text sm:text-5xl">
              Learn it properly. In order, with your hands on the keyboard.
            </h1>
            <p className="mt-5 max-w-xl font-serif text-lg leading-relaxed text-muted">
              Groundwork is a library of multi-part series on JavaScript,
              TypeScript and UI state. Chapters build on each other on
              purpose — and every idea comes with a runnable playground, so
              you type it out instead of just nodding along.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#series"
                className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-fg transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2"
              >
                Browse the series
              </a>
              <a
                href={`/series/${featured.id}/${featured.chapters[0].slug}`}
                className="inline-flex items-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface2 focus-visible:outline-2"
              >
                Start chapter 1
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-border pt-6 sm:max-w-md">
              <div>
                <p className="font-serif text-[1.65rem] font-semibold leading-none text-text">
                  {chapters.length}
                </p>
                <p className="mt-1.5 text-xs font-medium text-muted">
                  chapters, in order
                </p>
              </div>
              <div>
                <p className="font-serif text-[1.65rem] font-semibold leading-none text-text">
                  {widgets}
                </p>
                <p className="mt-1.5 text-xs font-medium text-muted">
                  playgrounds & diffs
                </p>
              </div>
              <div>
                <p className="font-serif text-[1.65rem] font-semibold leading-none text-text">
                  {Math.round(totalMinutes / 60)}h
                </p>
                <p className="mt-1.5 text-xs font-medium text-muted">
                  of hands-on reading
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <FeaturedCard
              id={featured.id}
              title={featured.title}
              tagline={featured.tagline}
              level={featured.level}
              hue={featured.hue}
              totalMinutes={seriesTotalMinutes(featured)}
              chapters={featured.chapters.map((c) => ({
                slug: c.slug,
                number: c.number,
              }))}
            />
            <NewChapters chapters={chapters} />
          </div>
        </div>
      </section>

      <FeatureStrip />

      {/* Series grid */}
      <section id="series" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="mb-8 flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-3xl font-semibold text-text">
            The series
          </h2>
          <p className="hidden text-sm text-muted sm:block">
            {chapters.length} chapters across {series.length} series
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {series.map((s) => (
            <SeriesCard key={s.id} series={s} />
          ))}
        </div>
      </section>
    </>
  );
}
