import type { Metadata } from "next";
import { allChaptersIndex, getAllSeries, seriesTotalMinutes } from "@/lib/content";
import { SeriesCard } from "@/components/series-card";

export const metadata: Metadata = {
  title: "Series library",
  description:
    "Every Groundwork series: async JavaScript, TypeScript generics and state machines — with live playgrounds in every chapter.",
};

export default function SeriesLibraryPage() {
  const series = getAllSeries();
  const chapters = allChaptersIndex();
  const totalMinutes = series.reduce((n, s) => n + seriesTotalMinutes(s), 0);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
          The library
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-text">
          Series library
        </h1>
        <p className="mt-4 font-serif text-lg leading-relaxed text-muted">
          {series.length} complete series, {chapters.length} chapters,{" "}
          {totalMinutes} minutes of careful, sequential reading. Progress
          sticks to this device and follows you across every page.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {series.map((s) => (
          <SeriesCard key={s.id} series={s} />
        ))}
      </div>
    </div>
  );
}
