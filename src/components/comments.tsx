"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Send } from "lucide-react";
import { timeAgo } from "@/lib/time";
import { cn } from "@/lib/utils";

export interface CommentRow {
  id: number;
  chapterId: string;
  author: string;
  body: string;
  createdAt: string;
}

const AVATAR_HUES = [
  "#4F46E5",
  "#7C3AED",
  "#0F766E",
  "#D97706",
  "#B45309",
  "#BE185D",
  "#4D7C0F",
  "#0E7490",
];

function hueFromString(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_HUES[hash % AVATAR_HUES.length];
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function Avatar({ name, hue }: { name: string; hue: string }) {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white"
      style={{ backgroundColor: hue }}
      aria-hidden="true"
    >
      {initialsOf(name)}
    </span>
  );
}

function CommentSkeleton() {
  return (
    <div className="flex gap-3 px-4 py-4" aria-hidden="true">
      <span className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-surface2" />
      <div className="w-full max-w-lg flex-1 space-y-2">
        <div className="h-3 w-32 animate-pulse rounded bg-surface2" />
        <div className="h-3 w-full animate-pulse rounded bg-surface2" />
        <div className="h-3 w-2/3 animate-pulse rounded bg-surface2" />
      </div>
    </div>
  );
}

/**
 * Per-chapter discussion thread. Loads from GET /api/comments, posts new
 * comments optimistically (with inline error + restore on failure).
 */
export function Comments({ chapterId }: { chapterId: string }) {
  const [comments, setComments] = useState<CommentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);
  const [, forceTick] = useState(0);
  const mountedRef = useRef(true);
  const bodyRef = useRef<HTMLTextAreaElement | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch(
        `/api/comments?chapterId=${encodeURIComponent(chapterId)}`,
        { cache: "no-store" },
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }
      const data = (await res.json()) as { comments: CommentRow[] };
      if (mountedRef.current) setComments(data.comments);
    } catch (err) {
      if (mountedRef.current) {
        setLoadError(err instanceof Error ? err.message : "Could not load comments.");
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [chapterId]);

  useEffect(() => {
    mountedRef.current = true;
    void load();
    return () => {
      mountedRef.current = false;
    };
  }, [load]);

  // Refresh relative timestamps every 30s while the tab is open.
  useEffect(() => {
    const t = window.setInterval(() => forceTick((n) => n + 1), 30_000);
    return () => window.clearInterval(t);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAuthor = author.trim().slice(0, 60);
    const trimmedBody = body.trim();
    if (trimmedBody.length < 1) {
      setPostError("Write a comment first.");
      return;
    }
    if (trimmedBody.length > 2000) {
      setPostError("Comments are limited to 2000 characters.");
      return;
    }

    const optimistic: CommentRow = {
      id: -Date.now(),
      chapterId,
      author: trimmedAuthor.length > 0 ? trimmedAuthor : "Guest",
      body: trimmedBody,
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => [optimistic, ...prev]);
    setBody("");
    setPostError(null);
    setPosting(true);

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId,
          author: trimmedAuthor,
          body: trimmedBody,
        }),
      });
      const data = (await res.json().catch(() => null)) as
        | { comment?: CommentRow; error?: string }
        | null;
      if (!res.ok || !data?.comment) {
        throw new Error(data?.error ?? `Request failed (${res.status})`);
      }
      setComments((prev) => [data.comment as CommentRow, ...prev.filter((c) => c.id !== optimistic.id)]);
    } catch (err) {
      setComments((prev) => prev.filter((c) => c.id !== optimistic.id));
      setPostError(
        err instanceof Error
          ? `${err.message} — your comment was not posted.`
          : "Could not post the comment.",
      );
      setBody(trimmedBody);
      bodyRef.current?.focus();
    } finally {
      setPosting(false);
    }
  };

  return (
    <section aria-label="Discussion" className="mt-14">
      <h2 className="font-serif text-xl font-semibold text-text">
        Discussion{" "}
        <span className="align-middle text-sm font-medium text-muted tabular-nums">
          ({comments.length})
        </span>
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 rounded-xl border border-border bg-surface p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            maxLength={60}
            placeholder="Name (optional)"
            aria-label="Name (optional)"
            className="w-full max-w-56 rounded-lg border border-border bg-bg px-3 py-2 text-sm text-text placeholder:text-muted focus-visible:outline-2"
          />
          <textarea
            ref={bodyRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            maxLength={2100}
            placeholder="Add a note for other readers — questions, corrections and war stories all welcome."
            aria-label="Write a comment"
            className="gw-scroll w-full resize-y rounded-lg border border-border bg-bg px-3 py-2 text-sm leading-relaxed text-text placeholder:text-muted focus-visible:outline-2"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted">
              {body.length > 2000 ? (
                <span className="text-red">{body.length - 2000} characters over the limit</span>
              ) : (
                <>Be kind. No accounts, no emails — just a name.</>
              )}
            </p>
            <button
              type="submit"
              disabled={posting}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2",
                posting
                  ? "cursor-not-allowed bg-primary/60 text-primary-fg"
                  : "bg-primary text-primary-fg hover:bg-primary-hover",
              )}
            >
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
              {posting ? "Posting…" : "Post comment"}
            </button>
          </div>
          {postError !== null && (
            <p className="rounded-lg border border-red/30 bg-red/5 px-3 py-2 text-[13px] text-red" role="alert">
              {postError}
            </p>
          )}
        </div>
      </form>

      <div className="mt-5 overflow-hidden rounded-xl border border-border bg-surface shadow-card">
        {loading ? (
          <>
            <CommentSkeleton />
            <div className="border-t border-border" />
            <CommentSkeleton />
          </>
        ) : loadError !== null ? (
          <div className="flex flex-col items-start gap-3 px-4 py-6">
            <p className="text-sm text-red">{loadError}</p>
            <button
              type="button"
              onClick={() => void load()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-1.5 text-[13px] font-medium text-muted transition-colors duration-150 hover:text-text focus-visible:outline-2"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : comments.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted">
            No comments yet. Say something useful and be the first.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {comments.map((c) => (
              <li key={c.id} className={cn("flex gap-3 px-4 py-4", c.id < 0 && "opacity-60")}>
                <Avatar name={c.author} hue={hueFromString(c.author)} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <p className="text-sm font-semibold text-text">{c.author}</p>
                    <p className="text-xs text-muted">{timeAgo(c.createdAt)}</p>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-text/90">
                    {c.body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
