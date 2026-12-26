"use client";

import { useEffect, useRef, useState } from "react";
import {
  getDoneMap,
  isChapterDone,
  markDone,
  seriesStats,
} from "@/lib/progress";

export interface ReadingProgressProps {
  /** full chapter id: "seriesSlug/chapterSlug" */
  chapterId: string;
  seriesTitle: string;
  /** ids of every chapter in this series (for the celebration subline) */
  seriesChapterIds: string[];
  /** href of the next chapter, if any */
  nextHref: string | null;
}

/**
 * Fixed 2px reading-progress bar under the nav (width = article scroll %).
 * Also watches for >= 80% read: once, it marks the chapter complete and
 * dispatches the celebration event. rAF-throttled; cleans up after itself.
 */
export function ReadingProgress({
  chapterId,
  seriesTitle,
  seriesChapterIds,
  nextHref,
}: ReadingProgressProps) {
  const [pct, setPct] = useState(0);
  const firedRef = useRef(false);

  useEffect(() => {
    let raf = 0;

    const complete = () => {
      const wasDone = isChapterDone(getDoneMap(), chapterId);
      if (wasDone || firedRef.current) return;
      firedRef.current = true;
      markDone(chapterId);
      const stats = seriesStats(getDoneMap(), seriesChapterIds);
      window.dispatchEvent(
        new CustomEvent("gw:celebrate", {
          detail: {
            chapterId,
            seriesTitle,
            done: stats.done,
            total: stats.total,
            nextHref,
          },
        }),
      );
    };

    const measure = () => {
      const article = document.getElementById("chapter-article");
      if (!article) return;

      const rect = article.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const height = article.offsetHeight;
      // Progress = how far the article has been scrolled THROUGH, starting at 0
      // at the top of the page and reaching 1 when its end hits the viewport
      // bottom. If the article is shorter than the viewport, it is fully read.
      const scrollable = height - window.innerHeight;
      const p =
        scrollable > 0
          ? Math.max(0, Math.min(1, (window.scrollY - top) / scrollable))
          : window.scrollY + window.innerHeight >= top
            ? 1
            : 0;

      // Width = current article scroll percentage, clamped to [0, 1].
      setPct(p);

      if (p >= 0.8) complete();
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapterId, seriesChapterIds, seriesTitle, nextHref]);

  return (
    <div
      className="fixed left-0 top-14 z-40 h-0.5 w-full bg-transparent"
      aria-hidden="true"
    >
      <div
        className="h-full rounded-r-full transition-[width] duration-150 ease-linear"
        style={{
          width: `${Math.round(pct * 100)}%`,
          background:
            "linear-gradient(90deg, var(--primary), var(--gold))",
        }}
      />
    </div>
  );
}
