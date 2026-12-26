"use client";

import Link from "next/link";
import type { ChapterIndexEntry } from "@/content/types";
import { daysSince } from "@/lib/content";
import { formatPublishedDate } from "@/lib/time";
import { useIsClient } from "@/hooks/use-is-client";

function recentChapters(chapters: ChapterIndexEntry[]): ChapterIndexEntry[] {
  const now = new Date();
  return chapters
    .filter((c) => daysSince(c.publishedAt, now) <= 7)
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
}

/**
 * "New chapters this week" list for the home hero. Recency (published within
 * the last 7 days) and the "N days ago" label are computed client-side only;
 * before mount the component renders nothing, so hydration never mismatches.
 */
export function NewChapters({ chapters }: { chapters: ChapterIndexEntry[] }) {
  const isClient = useIsClient();
  if (!isClient) return null;

  const now = new Date();
  const recent = recentChapters(chapters);

  if (recent.length === 0) return null;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-card sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
        Fresh from the workshop
      </p>
      <h2 className="mt-1.5 font-serif text-xl font-semibold text-text">
        New chapters this week
      </h2>

      <ul className="mt-4 flex flex-col">
        {recent.map((c) => {
          const d = daysSince(c.publishedAt, now);
          const label = d === 0 ? "today" : `${d} day${d === 1 ? "" : "s"} ago`;
          return (
            <li
              key={`${c.seriesId}/${c.slug}`}
              className="border-b border-border/70 py-3 last:border-0 last:pb-0 first:pt-0"
            >
              <Link
                href={`/series/${c.seriesId}/${c.slug}`}
                className="group flex items-start gap-3 rounded-lg py-0.5 focus-visible:outline-2"
              >
                <span
                  className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: c.hue }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-text transition-colors duration-150 group-hover:text-primary">
                    <span className="text-muted">
                      {c.seriesTitle} · Chapter {c.number}
                    </span>
                    <br />
                    {c.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted">
                    {c.minutes} min · {label} ({formatPublishedDate(c.publishedAt)})
                  </span>
                </span>
                <span className="mt-0.5 shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] font-medium text-muted">
                  new
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
