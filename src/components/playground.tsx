"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ChevronRight,
  Info,
  Play,
  RotateCcw,
  SquareX,
  TriangleAlert,
} from "lucide-react";
import { runJavaScript, type ConsoleEntry, type RunHandle } from "@/lib/run";
import { cn } from "@/lib/utils";

const PlaygroundEditor = dynamic(
  () => import("@/components/playground-editor").then((m) => m.PlaygroundEditor),
  {
    ssr: false,
    loading: () => (
      <div
        className="flex items-center justify-center bg-code-bg font-mono text-xs text-muted"
        style={{ height: "100%" }}
      >
        Loading editor…
      </div>
    ),
  },
);

const LEVEL_ICON: Record<ConsoleEntry["level"], typeof ChevronRight> = {
  log: ChevronRight,
  info: Info,
  warn: TriangleAlert,
  error: SquareX,
};

const LEVEL_TEXT: Record<ConsoleEntry["level"], string> = {
  log: "text-text",
  info: "text-[#0969DA] dim:text-[#58A6FF]",
  warn: "text-gold",
  error: "text-red",
};

export function Playground({
  id,
  title,
  initialCode,
  height = 240,
}: {
  id: string;
  title: string;
  initialCode: string;
  height?: number;
}) {
  const [code, setCode] = useState(initialCode);
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const [compileError, setCompileError] = useState<string | null>(null);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);

  const tokenRef = useRef(0);
  const timerRef = useRef<number | null>(null);
  const codeRef = useRef(code);
  const skipAutoRunRef = useRef(false);

  const run = useCallback((source: string) => {
    const token = ++tokenRef.current;
    setEntries([]);
    setCompileError(null);
    setRuntimeError(null);
    setDuration(null);

    // The handle is only assigned once runJavaScript returns, but onEntry can
    // fire synchronously *during* that call (user code logging before its
    // first await), so callbacks read it through a pre-initialized container.
    const container: { current: RunHandle | null } = { current: null };

    container.current = runJavaScript(source, {
      onEntry: () => {
        if (tokenRef.current !== token) return;
        if (container.current) setEntries([...container.current.entries]);
      },
      onSettle: (h) => {
        if (tokenRef.current !== token) return;
        setEntries([...h.entries]);
        setCompileError(h.compileError);
        setRuntimeError(h.runtimeError);
        setDuration(h.durationMs);
      },
    });

    const handle = container.current;
    if (handle.compileError) {
      setCompileError(handle.compileError);
      setDuration(0);
    }
  }, []);

  // Auto-run on mount and on every change, debounced ~250ms. The effect only
  // schedules a timer; all state updates happen in the timer callback.
  useEffect(() => {
    codeRef.current = code;
    if (skipAutoRunRef.current) {
      skipAutoRunRef.current = false;
      return;
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => run(codeRef.current), 250);
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [code, run]);

  const handleRun = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    run(codeRef.current);
  };

  const handleReset = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    skipAutoRunRef.current = true;
    setCode(initialCode);
    codeRef.current = initialCode;
    run(initialCode);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleRun();
    }
  };

  const hasError = compileError !== null || runtimeError !== null;
  const fileName = `playground/${id}.js`;

  return (
    <section
      className="not-prose my-7 overflow-hidden rounded-xl border border-border bg-surface shadow-card"
      aria-label={`Playground: ${title}`}
      onKeyDown={onKeyDown}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-surface2/60 px-4 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-red/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-green/70" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text">{title}</p>
            <p className="truncate font-mono text-[11px] text-muted">{fileName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-[13px] font-semibold text-primary-fg transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-2"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            Run
            <kbd className="ml-1 hidden rounded border border-primary-fg/30 px-1 font-mono text-[10px] font-normal opacity-80 sm:inline">
              ⌘/Ctrl + ⏎
            </kbd>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[13px] font-medium text-muted transition-colors duration-150 hover:text-text focus-visible:outline-2"
            aria-label="Reset playground code"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        </div>
      </header>

      <div style={{ height }} className="overflow-hidden">
        <PlaygroundEditor
          value={code}
          height={height}
          onChange={(next) => setCode(next)}
        />
      </div>

      <div className="border-t border-border">
        <div className="flex items-center justify-between gap-2 bg-surface2/40 px-4 py-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Console
          </span>
          {duration !== null && (
            <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] text-muted">
              ran in {duration} ms
            </span>
          )}
        </div>

        <div
          className="gw-scroll max-h-64 overflow-y-auto bg-code-bg/60 px-4 py-2"
          role="log"
          aria-live="polite"
          aria-label="Playground output"
        >
          {compileError !== null && (
            <p className="flex items-start gap-2 py-1 font-mono text-[12.5px] leading-relaxed text-red">
              <SquareX className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{compileError}</span>
            </p>
          )}

          {entries.map((entry, i) => {
            const Icon = LEVEL_ICON[entry.level];
            return (
              <p
                key={i}
                className={cn(
                  "flex items-start gap-2 py-0.5 font-mono text-[12.5px] leading-relaxed break-words whitespace-pre-wrap",
                  LEVEL_TEXT[entry.level],
                )}
              >
                <Icon
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-70"
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">{entry.text}</span>
              </p>
            );
          })}

          {runtimeError !== null && (
            <p className="flex items-start gap-2 py-1 font-mono text-[12.5px] leading-relaxed text-red">
              <SquareX className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Uncaught {runtimeError}</span>
            </p>
          )}

          {entries.length === 0 && !hasError && (
            <p className="py-0.5 font-mono text-[12.5px] italic text-muted">
              Output appears here as you type…
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
