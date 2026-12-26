// Playground executor. Runs JavaScript in the page via AsyncFunction, so
// top-level await works, with a per-run console shim that captures
// log/info/warn/error entries (including ones emitted later by timers) and
// catches both compile-time and runtime errors.

export type ConsoleLevel = "log" | "info" | "warn" | "error";

export interface ConsoleEntry {
  level: ConsoleLevel;
  text: string;
}

export interface RunHandle {
  /** Live array — callbacks in user code can push into it after the run settles. */
  entries: ConsoleEntry[];
  /** Compile-time error (syntax) if the code could not be built. */
  compileError: string | null;
  /** Runtime error thrown by the invocation, once settled. */
  runtimeError: string | null;
  /** True once the main script has finished (timers may still be pending). */
  settled: boolean;
  /** Milliseconds the main script took. Valid once settled. */
  durationMs: number;
}

export interface RunEvents {
  /** Called whenever a console method fires (possibly after settling). */
  onEntry?: () => void;
  /** Called once, when the main script resolves or rejects. */
  onSettle?: (handle: RunHandle) => void;
}

// new AsyncFunction(...) — obtained from an async function's prototype chain,
// so we never need a direct import of an unsafe global.
type AsyncFunctionType = new (
  ...args: string[]
) => (sandboxConsole: Record<string, (...args: unknown[]) => void>) => Promise<unknown>;

const AsyncFunction = (async function () {
  /* prototype carrier */
}).constructor as unknown as AsyncFunctionType;

const MAX_DEPTH = 3;
const MAX_ITEMS = 8;

function serialize(value: unknown, depth = 0, seen = new Set<unknown>()): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  const t = typeof value;

  if (t === "string") {
    return depth === 0 ? (value as string) : JSON.stringify(value);
  }
  if (t === "number" || t === "boolean" || t === "bigint") {
    return String(value);
  }
  if (t === "symbol") return String(value);
  if (t === "function") {
    const name = (value as { name?: string }).name || "(anonymous)";
    return `[Function: ${name}]`;
  }
  if (value instanceof Error) {
    return value.name === "Error" ? `Error: ${value.message}` : `${value.name}: ${value.message}`;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? String(value) : value.toISOString();
  }
  if (typeof Element !== "undefined" && value instanceof Element) {
    return `<${value.tagName.toLowerCase()}>`;
  }

  if (seen.has(value)) return "[Circular]";
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      if (depth >= MAX_DEPTH) return `Array(${value.length})`;
      const parts = value
        .slice(0, MAX_ITEMS)
        .map((v) => serialize(v, depth + 1, seen));
      if (value.length > MAX_ITEMS) {
        parts.push(`... ${value.length - MAX_ITEMS} more`);
      }
      return `[${parts.join(", ")}]`;
    }
    if (t === "object") {
      if (depth >= MAX_DEPTH) return "{...}";
      const keys = Object.keys(value as object);
      const parts = keys
        .slice(0, MAX_ITEMS)
        .map(
          (k) =>
            `${k}: ${serialize((value as Record<string, unknown>)[k], depth + 1, seen)}`,
        );
      if (keys.length > MAX_ITEMS) {
        parts.push(`... ${keys.length - MAX_ITEMS} more`);
      }
      const name = (value as { constructor?: { name?: string } }).constructor
        ?.name;
      const prefix = name && name !== "Object" ? `${name} ` : "";
      return `${prefix}{ ${parts.join(", ")} }`;
    }
  } finally {
    seen.delete(value);
  }
  return String(value);
}

function formatArgs(args: unknown[]): string {
  return args.map((a) => serialize(a, 0)).join(" ");
}

function makeConsole(
  entries: ConsoleEntry[],
  onEntry: () => void,
): Record<string, (...args: unknown[]) => void> {
  const emit = (level: ConsoleLevel, args: unknown[]) => {
    entries.push({ level, text: formatArgs(args) });
    onEntry();
  };
  const timers = new Map<string, number>();

  return {
    log: (...args) => emit("log", args),
    info: (...args) => emit("info", args),
    warn: (...args) => emit("warn", args),
    error: (...args) => emit("error", args),
    debug: (...args) => emit("log", args),
    trace: (...args) => emit("log", args),
    dir: (...args) => emit("log", args),
    table: (...args) => emit("log", args),
    group: (...args) => emit("log", args),
    groupCollapsed: (...args) => emit("log", args),
    groupEnd: () => {},
    clear: () => {
      entries.length = 0;
      onEntry();
    },
    time: (...args) => {
      const label = args.length > 0 && typeof args[0] === "string" ? args[0] : "default";
      timers.set(label, performance.now());
    },
    timeLog: (...args) => {
      const label = args.length > 0 && typeof args[0] === "string" ? args[0] : "default";
      const t0 = timers.get(label);
      if (t0 === undefined) {
        emit("warn", [`Timer '${label}' does not exist`]);
        return;
      }
      emit("log", [`${label}: ${Math.round((performance.now() - t0) * 100) / 100}ms`]);
    },
    timeEnd: (...args) => {
      const label = args.length > 0 && typeof args[0] === "string" ? args[0] : "default";
      const t0 = timers.get(label);
      if (t0 === undefined) {
        emit("warn", [`Timer '${label}' does not exist`]);
        return;
      }
      timers.delete(label);
      emit("log", [`${label}: ${Math.round((performance.now() - t0) * 100) / 100}ms`]);
    },
    count: (...args) => {
      const label = args.length > 0 && typeof args[0] === "string" ? args[0] : "default";
      const next = (timers.get(`count:${label}`) ?? 0) + 1;
      timers.set(`count:${label}`, next);
      emit("log", [`${label}: ${next}`]);
    },
    countReset: () => {},
    assert: (...args) => {
      if (args[0] !== true) {
        emit("error", ["Assertion failed:", ...args.slice(1)]);
      }
    },
  };
}

/**
 * Execute `code` in the current realm with a fresh console. Returns a live
 * handle: user code with timers keeps appending to `entries` after settle.
 */
export function runJavaScript(code: string, events: RunEvents = {}): RunHandle {
  const entries: ConsoleEntry[] = [];
  const handle: RunHandle = {
    entries,
    compileError: null,
    runtimeError: null,
    settled: false,
    durationMs: 0,
  };

  const sandboxConsole = makeConsole(entries, () => {
    events.onEntry?.();
  });

  let fn: (sandboxConsole: Record<string, (...args: unknown[]) => void>) => Promise<unknown>;
  try {
    fn = new AsyncFunction("console", code);
  } catch (e) {
    handle.compileError =
      e instanceof Error ? `Syntax error: ${e.message}` : `Syntax error: ${String(e)}`;
    handle.settled = true;
    events.onSettle?.(handle);
    return handle;
  }

  const startedAt = performance.now();
  fn(sandboxConsole)
    .catch((e: unknown) => {
      handle.runtimeError =
        e instanceof Error
          ? e.name === "Error"
            ? `Error: ${e.message}`
            : `${e.name}: ${e.message}`
          : String(e);
    })
    .finally(() => {
      handle.durationMs = Math.round((performance.now() - startedAt) * 100) / 100;
      handle.settled = true;
      events.onSettle?.(handle);
    });

  return handle;
}
