import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  chapterId,
  getAllSeries,
  getChapter,
  getNeighbors,
  getSeries,
} from "@/lib/content";
import { formatPublishedDate } from "@/lib/time";
import { ChapterContent } from "@/components/chapter-content";
import { ChapterChecklist } from "@/components/chapter-checklist";
import { MarkComplete } from "@/components/mark-complete";
import { ReadingProgress } from "@/components/reading-progress";
import { Celebration } from "@/components/celebration";
import { Comments } from "@/components/comments";
import { Toc, TocInline, type TocHeading } from "@/components/toc";
import { LevelChip } from "@/components/series-card";

interface PageProps {
  params: Promise<{ slug: string; chapterSlug: string }>;
}

export function generateStaticParams() {
  return getAllSeries().flatMap((series) =>
    series.chapters.map((chapter) => ({
      slug: series.id,
      chapterSlug: chapter.slug,
    })),
  );
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, chapterSlug } = await params;
  const chapter = getChapter(slug, chapterSlug);
  if (!chapter) {
    return { title: "Chapter not found" };
  }
  const series = getSeries(slug);
  return {
    title: `${chapter.title} — ${series?.title ?? "Groundwork"}`,
    description: chapter.excerpt,
  };
}

export default async function ChapterPage({ params }: PageProps) {
  const { slug, chapterSlug } = await params;
  const series = getSeries(slug);
  const chapter = getChapter(slug, chapterSlug);
  if (!series || !chapter) notFound();

  const { prev, next } = getNeighbors(series, chapter);
  const id = chapterId(series.id, chapter.slug);
  const seriesChapterIds = series.chapters.map((c) =>
    chapterId(series.id, c.slug),
  );
  const nextHref = next ? `/series/${series.id}/${next.slug}` : null;

  const headings: TocHeading[] = chapter.blocks
    .filter((b): b is Extract<typeof b, { type: "h2" }> => b.type === "h2")
    .map((b) => ({ id: b.id, text: b.text }));

  const checklistData = series.chapters.map((c) => ({
    slug: c.slug,
    number: c.number,
    title: c.title,
    minutes: c.minutes,
  }));

  return (
    <>
      <ReadingProgress
        chapterId={id}
        seriesTitle={series.title}
        seriesChapterIds={seriesChapterIds}
        nextHref={nextHref}
      />
      <Celebration />

      <div className="mx-auto w-full max-w-[88rem] px-4 pb-16 pt-8 sm:px-6 lg:pt-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-[13px] text-muted">
            <li>
              <Link
                href="/series"
                className="transition-colors duration-150 hover:text-text focus-visible:outline-2"
              >
                Series
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/series/${series.id}`}
                className="transition-colors duration-150 hover:text-text focus-visible:outline-2"
              >
                {series.title}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-medium text-text">
              Chapter {chapter.number}
            </li>
          </ol>
        </nav>

        {/* Mobile chapter checklist disclosure */}
        <details className="mb-6 rounded-xl border border-border bg-surface lg:hidden">
          <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-text focus-visible:outline-2">
            Chapters in this series
          </summary>
          <div className="px-4 pb-4">
            <ChapterChecklist
              seriesId={series.id}
              chapters={checklistData}
              currentSlug={chapter.slug}
            />
          </div>
        </details>

        {/* Three-column layout */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_220px] xl:gap-10">
          {/* Left: series progress checklist */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <ChapterChecklist
                seriesId={series.id}
                chapters={checklistData}
                currentSlug={chapter.slug}
              />
            </div>
          </aside>

          {/* Center: the article */}
          <div className="min-w-0">
            <TocInline headings={headings} />

            <article
              id="chapter-article"
              className="mx-auto max-w-[66ch]"
              aria-label={chapter.title}
            >
              <header>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: series.hue }}
                >
                  Chapter {chapter.number} of {series.chapters.length}
                </p>
                <h1 className="mt-3 font-serif text-[2.1rem] font-semibold leading-[1.15] tracking-tight text-text sm:text-4xl">
                  {chapter.title}
                </h1>
                <p className="mt-4 font-serif text-lg italic leading-relaxed text-muted">
                  {chapter.excerpt}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border pb-6 text-[13px] text-muted">
                  <span>{chapter.minutes} min read</span>
                  <span aria-hidden="true">·</span>
                  <span>Published {formatPublishedDate(chapter.publishedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <LevelChip level={series.level} />
                </div>
              </header>

              <ChapterContent blocks={chapter.blocks} />

              {/* End of prose: completion + prev/next */}
              <div className="mt-14 border-t border-border pt-8">
                <MarkComplete
                  chapterId={id}
                  seriesTitle={series.title}
                  seriesChapterIds={seriesChapterIds}
                  nextHref={nextHref}
                />
              </div>
            </article>

            <div className="mx-auto mt-12 grid max-w-[66ch] grid-cols-1 gap-4 sm:grid-cols-2">
              {prev ? (
                <Link
                  href={`/series/${series.id}/${prev.slug}`}
                  className="group flex flex-col rounded-xl border border-border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-2"
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Previous
                  </span>
                  <span className="mt-1.5 font-serif text-[15px] font-semibold leading-snug text-text transition-colors duration-150 group-hover:text-primary">
                    Chapter {prev.number}. {prev.title}
                  </span>
                </Link>
              ) : (
                <span aria-hidden="true" className="hidden sm:block" />
              )}

              {next ? (
                <Link
                  href={`/series/${series.id}/${next.slug}`}
                  className="group flex flex-col items-end rounded-xl border border-border bg-surface p-4 text-right transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-2"
                >
                  <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
                    Next
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 font-serif text-[15px] font-semibold leading-snug text-text transition-colors duration-150 group-hover:text-primary">
                    Chapter {next.number}. {next.title}
                  </span>
                </Link>
              ) : (
                <span
                  className="flex flex-col items-end rounded-xl border border-dashed border-border bg-surface/50 p-4 text-right"
                >
                  <span className="text-xs font-medium text-muted">
                    End of the series
                  </span>
                  <span className="mt-1.5 font-serif text-[15px] font-semibold text-text">
                    You made it.
                  </span>
                </span>
              )}
            </div>

            <div className="mx-auto mt-16 max-w-[66ch]">
              <Comments chapterId={id} />
            </div>
          </div>

          {/* Right: sticky TOC */}
          <aside className="hidden xl:block">
            <Toc headings={headings} />
          </aside>
        </div>
      </div>
    </>
  );
}
