"use client";

import { useMemo, useState } from "react";
import { ArrowRightLeft } from "lucide-react";
import { diffCounts, diffLines } from "@/lib/diff";
import { cn } from "@/lib/utils";

const LINE_MAX_H = "26px";

/**
 * A flip-through diff: shows the before code; on toggle animates to the after
 * code — removed lines fade/collapse in red, added lines expand in green —
 * using a real LCS line diff (src/lib/diff.ts). Staggers 20ms per line.
 */
export function DiffWidget({
  title,
  before,
  after,
}: {
  title: string;
  before: string;
  after: string;
}) {
  const [applied, setApplied] = useState(false);
  const tokens = useMemo(() => diffLines(before, after), [before, after]);
  const counts = useMemo(() => diffCounts(tokens), [tokens]);

  return (
    <section
      className="my-7 overflow-hidden rounded-xl border border-border bg-surface shadow-card"
      aria-label={`Diff: ${title}`}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-surface2/60 px-4 py-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-text">{title}</p>
          <div className="mt-0.5 flex items-center gap-2">
            <span
              className="rounded-full px-1.5 py-0.5 font-mono text-[10px] font-medium text-green"
              style={{ background: "var(--diff-add-bg)" }}
            >
              +{counts.added}
            </span>
            <span
              className="rounded-full px-1.5 py-0.5 font-mono text-[10px] font-medium text-red"
              style={{ background: "var(--diff-del-bg)" }}
            >
              −{counts.removed}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setApplied((v) => !v)}
          aria-pressed={applied}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-semibold transition-colors duration-150 focus-visible:outline-2",
            applied
              ? "border border-border bg-surface text-muted hover:text-text"
              : "bg-primary text-primary-fg hover:bg-primary-hover",
          )}
        >
          <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {applied ? "Revert" : "Apply the change"}
        </button>
      </header>

      <div className="gw-scroll overflow-x-auto bg-code-bg/60">
        <div role="table" aria-label="Diff lines">
          {tokens.map((tok, i) => {
            const isAdd = tok.type === "add";
            const isDel = tok.type === "del";
            const visible =
              tok.type === "same" || (applied ? isAdd : isDel);
            const showTint = applied ? isAdd : isDel;

            return (
              <div
                key={i}
                className={cn(
                  "grid overflow-hidden font-mono text-[12.5px] leading-[26px] transition-all duration-300 ease-out",
                  !visible && "select-none pointer-events-none",
                )}
                style={{
                  gridTemplateColumns: "2.6rem 2.6rem minmax(0, 1fr)",
                  maxHeight: visible ? LINE_MAX_H : "0px",
                  opacity: visible ? 1 : 0,
                  transitionDelay: `${i * 20}ms`,
                  background: showTint
                    ? isAdd
                      ? "var(--diff-add-bg)"
                      : "var(--diff-del-bg)"
                    : undefined,
                }}
                aria-hidden={!visible}
              >
                <span
                  className="select-none border-r border-border/60 px-2 text-right text-[10px] text-muted"
                  aria-hidden="true"
                >
                  {tok.aLine ?? ""}
                </span>
                <span
                  className="select-none border-r border-border/60 px-2 text-right text-[10px] text-muted"
                  aria-hidden="true"
                >
                  {tok.bLine ?? ""}
                </span>
                <span className="flex min-w-0 items-start px-3">
                  <span
                    className={cn(
                      "select-none pr-2",
                      isAdd && "text-green",
                      isDel && "text-red",
                    )}
                    aria-hidden="true"
                  >
                    {isAdd ? "+" : isDel ? "−" : " "}
                  </span>
                  <span className="min-w-0 whitespace-pre-wrap break-words">
                    {tok.text.length > 0 ? tok.text : "\u00A0"}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <footer className="border-t border-border bg-surface2/40 px-4 py-2">
        <p className="font-mono text-[11px] text-muted">
          {applied
            ? "Showing the after code — Revert to go back."
            : "Showing the before code — Apply to see the change."}
        </p>
      </footer>
    </section>
  );
}
