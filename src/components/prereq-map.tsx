"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useProgress } from "@/hooks/use-progress";
import { isChapterDone } from "@/lib/progress";

export interface PrereqNode {
  slug: string;
  number: number;
  title: string;
  minutes: number;
  prereqSlugs: string[];
}

interface PositionedNode extends PrereqNode {
  x: number;
  y: number;
  depth: number;
}

interface Edge {
  from: PositionedNode;
  to: PositionedNode;
}

const NODE_W = 172;
const NODE_H = 58;
const NODE_GAP_Y = 26;
const COL_GAP = 96;
const PAD = 36;

/** Wrap a title to at most two lines of ~19 chars, breaking at spaces. */
function titleLines(title: string): [string] | [string, string] {
  const MAX = 19;
  const words = title.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= MAX) cur = next;
    else {
      if (cur) lines.push(cur);
      cur = w.length > MAX ? w.slice(0, MAX - 1) + "…" : w;
    }
  }
  if (cur) lines.push(cur);
  if (lines.length <= 2) return [lines[0], lines[1] ?? ""];
  const rest = lines.slice(1).join(" ");
  return [lines[0], rest.length > MAX ? rest.slice(0, MAX - 1) + "…" : rest];
}

function layout(nodes: PrereqNode[]): {
  positioned: PositionedNode[];
  edges: Edge[];
  width: number;
  height: number;
} {
  const depthOf = (slug: string, seen = new Set<string>()): number => {
    const node = nodes.find((n) => n.slug === slug);
    if (!node || seen.has(slug)) return 0;
    seen.add(slug);
    if (node.prereqSlugs.length === 0) return 0;
    return 1 + Math.max(...node.prereqSlugs.map((p) => depthOf(p, seen)));
  };

  const bySlug = new Map<string, PositionedNode>();
  const depths = new Map<string, number>();
  for (const n of nodes) depths.set(n.slug, depthOf(n.slug));

  const maxDepth = Math.max(...depths.values());
  const width = PAD * 2 + (maxDepth + 1) * NODE_W + maxDepth * COL_GAP;

  const columns: PositionedNode[][] = Array.from({ length: maxDepth + 1 }, () => []);
  for (const n of nodes) {
    columns[depths.get(n.slug) ?? 0].push({ ...n, depth: depths.get(n.slug) ?? 0, x: 0, y: 0 });
  }

  const tallest = Math.max(
    ...columns.map((col) => col.length * NODE_H + Math.max(0, col.length - 1) * NODE_GAP_Y),
  );
  const height = Math.max(220, tallest + PAD * 2 + 12);

  const positioned: PositionedNode[] = [];
  columns.forEach((col, d) => {
    const colH = col.length * NODE_H + Math.max(0, col.length - 1) * NODE_GAP_Y;
    let y = (height - colH) / 2;
    for (const n of col) {
      const node: PositionedNode = { ...n, x: PAD + d * (NODE_W + COL_GAP), y };
      bySlug.set(n.slug, node);
      positioned.push(node);
      y += NODE_H + NODE_GAP_Y;
    }
  });

  const edges: Edge[] = [];
  for (const n of positioned) {
    for (const p of n.prereqSlugs) {
      const from = bySlug.get(p);
      if (from) edges.push({ from, to: n });
    }
  }

  return { positioned, edges, width, height };
}

/**
 * Interactive prerequisite map: chapters as nodes layered by prerequisite
 * depth, bezier edges with arrowheads, hover highlighting + tooltip, click to
 * navigate. Completed chapters turn gold; the current chapter pulses.
 */
export function PrereqMap({
  seriesId,
  hue,
  chapters,
  currentSlug,
}: {
  seriesId: string;
  hue: string;
  chapters: PrereqNode[];
  currentSlug?: string;
}) {
  const router = useRouter();
  const { mounted, map } = useProgress();
  const [hovered, setHovered] = useState<string | null>(null);

  const { positioned, edges, width, height } = useMemo(() => layout(chapters), [chapters]);

  const isDone = (slug: string) =>
    mounted && isChapterDone(map, `${seriesId}/${slug}`);

  const adjacent = useMemo(() => {
    if (!hovered) return new Set<string>();
    const set = new Set<string>();
    for (const e of edges) {
      if (e.from.slug === hovered || e.to.slug === hovered) {
        set.add(`${e.from.slug}->${e.to.slug}`);
      }
    }
    return set;
  }, [edges, hovered]);

  const hoverNode = positioned.find((n) => n.slug === hovered) ?? null;
  const anyDone = positioned.some((n) => isDone(n.slug));

  return (
    <div className="rounded-xl border border-border bg-surface p-4 shadow-card sm:p-5">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-text">Prerequisite map</h3>
      </div>
      <p className="mb-4 text-xs text-muted">
        Each arrow is a prerequisite. Completed chapters turn gold; hover a node to trace what it unlocks; click to jump in.
      </p>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full"
          role="group"
          aria-label={`Prerequisite map for this series`}
        >
          <defs>
            <marker
              id="gw-arrow"
              markerWidth="11"
              markerHeight="11"
              refX="8.5"
              refY="5.5"
              orient="auto"
            >
              <path d="M0,0 L11,5.5 L0,11 Z" fill="var(--muted)" />
            </marker>
            <marker
              id="gw-arrow-active"
              markerWidth="13"
              markerHeight="13"
              refX="10"
              refY="6.5"
              orient="auto"
            >
              <path d="M0,0 L13,6.5 L0,13 Z" fill={hue} />
            </marker>
          </defs>

          {edges.map((e) => {
            const x1 = e.from.x + NODE_W;
            const y1 = e.from.y + NODE_H / 2;
            const x2 = e.to.x - 7;
            const y2 = e.to.y + NODE_H / 2;
            const mid = (x1 + x2) / 2;
            const key = `${e.from.slug}->${e.to.slug}`;
            const active = hovered !== null && adjacent.has(key);
            const d = `M ${x1} ${y1} C ${mid + 14} ${y1}, ${mid - 14} ${y2}, ${x2} ${y2}`;

            return (
              <path
                key={key}
                d={d}
                fill="none"
                stroke={active ? hue : "var(--muted)"}
                strokeWidth={active ? 2.6 : 2}
                opacity={hovered === null || active ? 0.95 : 0.3}
                markerEnd={active ? "url(#gw-arrow-active)" : "url(#gw-arrow)"}
                className="transition-all duration-150"
              />
            );
          })}

          {positioned.map((n) => {
            const done = isDone(n.slug);
            const isCurrent = currentSlug === n.slug;
            const isHovered = hovered === n.slug;
            const dimmed = hovered !== null && !isHovered && !adjacentEdgesTouch(n.slug, edges, hovered);

            const fill = done
              ? "color-mix(in srgb, var(--gold) 14%, var(--surface))"
              : "var(--surface)";
            const stroke = done ? "var(--gold)" : hue;
            const tooltipX = n.x + NODE_W / 2;

            return (
              <g
                key={n.slug}
                transform={`translate(${n.x}, ${n.y})`}
                className="cursor-pointer transition-opacity duration-150"
                opacity={dimmed ? 0.45 : 1}
                onMouseEnter={() => setHovered(n.slug)}
                onMouseLeave={() => setHovered((h) => (h === n.slug ? null : h))}
                onClick={() => router.push(`/series/${seriesId}/${n.slug}`)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    router.push(`/series/${seriesId}/${n.slug}`);
                  }
                }}
                tabIndex={0}
                role="link"
                aria-label={`${done ? "Completed" : "Chapter"} ${n.number}: ${n.title}, ${n.minutes} minutes`}
                data-tip-x={tooltipX}
                data-tip-y={n.y}
              >
                {isCurrent && (
                  <rect
                    x={-5}
                    y={-5}
                    width={NODE_W + 10}
                    height={NODE_H + 10}
                    rx={16}
                    fill="none"
                    stroke={hue}
                    strokeWidth={2.5}
                    className="gw-pulse"
                  />
                )}
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx={10}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isHovered ? 2.2 : 1.4}
                  className="transition-all duration-150"
                />
                <circle
                  cx={22}
                  cy={NODE_H / 2}
                  r={12}
                  fill={done ? "var(--gold)" : `color-mix(in srgb, ${hue} 8%, var(--surface))`}
                  stroke={done ? "var(--gold)" : "var(--muted)"}
                  strokeWidth={1.4}
                  className="transition-all duration-150"
                />
                {done ? (
                  <path
                    d="M16.2 29.6 l4 4 7.6 -8"
                    fill="none"
                    stroke="var(--surface)"
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    transform="translate(0, 0)"
                  />
                ) : (
                  <text
                    x={22}
                    y={NODE_H / 2 + 4.5}
                    textAnchor="middle"
                    fontSize={13}
                    fontWeight={600}
                    fill="var(--text)"
                    className="font-sans select-none"
                  >
                    {n.number}
                  </text>
                )}
                {(() => {
                  const lines = titleLines(n.title);
                  if (lines.length === 1 || !lines[1]) {
                    return (
                      <text
                        x={40}
                        y={NODE_H / 2 + 4}
                        fontSize={12}
                        fontWeight={500}
                        fill="var(--text)"
                        className="font-sans select-none"
                      >
                        {lines[0]}
                      </text>
                    );
                  }
                  return (
                    <>
                      <text
                        x={40}
                        y={NODE_H / 2 - 4}
                        fontSize={12}
                        fontWeight={500}
                        fill="var(--text)"
                        className="font-sans select-none"
                      >
                        {lines[0]}
                      </text>
                      <text
                        x={40}
                        y={NODE_H / 2 + 11}
                        fontSize={12}
                        fontWeight={500}
                        fill="var(--text)"
                        className="font-sans select-none"
                      >
                        {lines[1]}
                      </text>
                    </>
                  );
                })()}
              </g>
            );
          })}
        </svg>

        {hoverNode && (
          <div
            className="pointer-events-none absolute z-10 w-48 -translate-x-1/2 -translate-y-full rounded-lg border border-border bg-surface px-3 py-2 shadow-pop"
            style={{
              left: `${((hoverNode.x + NODE_W / 2) / width) * 100}%`,
              top: `${(hoverNode.y / height) * 100}%`,
              marginTop: -10,
            }}
            role="tooltip"
          >
            <p className="text-[13px] font-semibold leading-snug text-text">
              Chapter {hoverNode.number}: {hoverNode.title}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {hoverNode.minutes} min ·{" "}
              {isDone(hoverNode.slug) ? (
                <span className="font-medium text-gold">completed</span>
              ) : (
                "not completed yet"
              )}
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-xs text-muted">
        <span className="inline-flex items-center gap-2">
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full"
            style={{ background: "var(--gold)" }}
            aria-hidden="true"
          >
            <Check className="h-3 w-3 text-surface" strokeWidth={3} aria-hidden="true" />
          </span>
          Done
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="flex h-5 w-5 items-center justify-center rounded-full border text-[10px] font-semibold"
            style={{
              borderColor: hue,
              color: "var(--text)",
              background: `color-mix(in srgb, ${hue} 8%, var(--surface))`,
            }}
            aria-hidden="true"
          >
            3
          </span>
          Remaining
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="h-5 w-5 rounded-full border-2"
            style={{ borderColor: hue }}
            aria-hidden="true"
          />
          {currentSlug ? "Your current chapter (pulsing)" : "Current chapter pulses"}
        </span>
        {!anyDone && (
          <span className="text-[11px] italic">
            Finish chapters to watch them turn gold.
          </span>
        )}
      </div>
    </div>
  );
}

function adjacentEdgesTouch(
  slug: string,
  edges: Edge[],
  hovered: string,
): boolean {
  return edges.some(
    (e) =>
      (e.from.slug === hovered && e.to.slug === slug) ||
      (e.to.slug === hovered && e.from.slug === slug) ||
      slug === hovered,
  );
}
