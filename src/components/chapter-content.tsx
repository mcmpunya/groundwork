import Link from "next/link";
import type { Block } from "@/content/types";
import { CodeBlock } from "@/components/code-block";
import { Callout } from "@/components/callout";
import { Playground } from "@/components/playground";
import { DiffWidget } from "@/components/diff-widget";

/**
 * Inline text: `code` spans, **bold** and [link](/path) — parsed with a tiny
 * scanner into React nodes. Links are restricted to relative paths.
 */
const INLINE_PATTERN = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const match of text.matchAll(INLINE_PATTERN)) {
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    i += 1;
    const key = `${keyPrefix}-${i}`;
    if (match[1] !== undefined) {
      nodes.push(
        <code
          key={key}
          className="rounded-md border border-border/70 bg-code-bg px-1.5 py-[0.08em] font-mono text-[0.86em] text-text"
        >
          {match[1]}
        </code>,
      );
    } else if (match[2] !== undefined) {
      nodes.push(
        <strong key={key} className="font-semibold text-text">
          {match[2]}
        </strong>,
      );
    } else if (match[3] !== undefined && match[4] !== undefined) {
      const href = match[4];
      if (href.startsWith("/")) {
        nodes.push(
          <Link
            key={key}
            href={href}
            className="font-medium text-primary underline decoration-primary/30 underline-offset-2 transition-colors duration-150 hover:decoration-primary"
          >
            {match[3]}
          </Link>,
        );
      } else {
        nodes.push(match[0]);
      }
    }
    last = start + match[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Renders a chapter's typed block array as serif prose + interactive widgets. */
export function ChapterContent({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((block, i) => {
        const key = `block-${i}`;
        switch (block.type) {
          case "p":
            return (
              <p
                key={key}
                className="my-5 font-serif text-[1.08rem] leading-[1.78] text-text/90"
              >
                {renderInline(block.text, key)}
              </p>
            );

          case "h2":
            return (
              <h2
                key={key}
                id={block.id}
                className="mb-5 mt-12 font-serif text-[1.7rem] font-semibold leading-tight text-text"
              >
                {block.text}
              </h2>
            );

          case "code":
            return (
              <CodeBlock
                key={key}
                code={block.code}
                lang={block.lang}
                title={block.title}
                className="my-7"
              />
            );

          case "playground":
            return (
              <Playground
                key={key}
                id={block.id}
                title={block.title}
                initialCode={block.initialCode}
                height={block.height}
              />
            );

          case "diff":
            return (
              <DiffWidget
                key={key}
                title={block.title}
                before={block.before}
                after={block.after}
              />
            );

          case "callout":
            return (
              <Callout
                key={key}
                kind={block.kind}
                title={block.title}
                text={block.text}
              />
            );

          case "list":
            return (
              <ul key={key} className="my-6 space-y-3">
                {block.items.map((item, j) => (
                  <li
                    key={`${key}-${j}`}
                    className="relative pl-6 font-serif text-[1.05rem] leading-[1.72] text-text/90"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0.5 top-[0.62em] h-2 w-2 rounded-full border-2 border-gold/70"
                    />
                    {renderInline(item, `${key}-${j}`)}
                  </li>
                ))}
              </ul>
            );

          default:
            return null;
        }
      })}
    </>
  );
}
