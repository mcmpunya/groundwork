// Content model for Groundwork. Chapters are authored as typed block arrays —
// no MDX, no CMS: everything is plain TypeScript so the type system and the
// bundler both keep it honest.

export type Level = "Foundations" | "Intermediate" | "Advanced";

export type CalloutKind = "note" | "tip" | "warning";

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; id: string; text: string }
  | { type: "code"; lang: string; code: string; title?: string }
  | {
      type: "playground";
      id: string;
      title: string;
      initialCode: string;
      height?: number;
    }
  | { type: "diff"; title: string; before: string; after: string }
  | { type: "callout"; kind: CalloutKind; title?: string; text: string }
  | { type: "list"; items: string[] };

export interface Chapter {
  /** owning series slug, e.g. "async-js" */
  seriesId: string;
  /** chapter slug, unique within its series, e.g. "the-call-stack" */
  slug: string;
  /** 1-based display number within the series */
  number: number;
  title: string;
  excerpt: string;
  /** estimated reading time in minutes (prose only) */
  minutes: number;
  /** publish date, "YYYY-MM-DD" */
  publishedAt: string;
  /** slugs of chapters (same series) that should be read first */
  prereqSlugs: string[];
  blocks: Block[];
}

export interface Series {
  /** slug used as id, e.g. "async-js" */
  id: string;
  title: string;
  tagline: string;
  /** one or two sentences shown on the series page hero */
  description: string;
  level: Level;
  /** accent hue for cards, chips and the prerequisite map */
  hue: string;
  featured: boolean;
  chapters: Chapter[];
}

/** Flatten helper used everywhere a chapter is shown outside its series page. */
export interface ChapterIndexEntry {
  seriesId: string;
  seriesTitle: string;
  hue: string;
  level: Level;
  slug: string;
  number: number;
  title: string;
  excerpt: string;
  minutes: number;
  publishedAt: string;
  prereqSlugs: string[];
}

export const chapterId = (seriesId: string, chapterSlug: string) =>
  `${seriesId}/${chapterSlug}`;
