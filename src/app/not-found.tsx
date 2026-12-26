import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start px-4 py-24 sm:px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">
        404 — off the map
      </p>
      <h1 className="mt-4 font-serif text-4xl font-semibold tracking-tight text-text sm:text-5xl">
        This page is not in the groundwork.
      </h1>
      <p className="mt-5 font-serif text-lg leading-relaxed text-muted">
        The chapter or series you were looking for does not exist — perhaps a
        prerequisite you have not met yet, or just a mistyped path. Nothing
        here is broken; the library is one click away.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/series"
          className="inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-fg transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2"
        >
          Browse the series
        </Link>
        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-text transition-colors duration-150 hover:bg-surface2 focus-visible:outline-2"
        >
          Back to the home page
        </Link>
      </div>
    </div>
  );
}
