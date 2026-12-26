import { tokenize } from "@/lib/highlight";
import { cn } from "@/lib/utils";

/**
 * Static, syntax-highlighted code block (server-safe: the tokenizer is pure).
 */
export function CodeBlock({
  code,
  lang,
  title,
  className,
}: {
  code: string;
  lang: string;
  title?: string;
  className?: string;
}) {
  const tokens = tokenize(code);
  const header = title ?? `snippet.${lang === "typescript" ? "ts" : lang}`;

  return (
    <figure
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-code-bg shadow-card",
        className,
      )}
    >
      <figcaption className="flex items-center gap-2 border-b border-border bg-surface2/60 px-4 py-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-border" />
          <span className="h-2 w-2 rounded-full bg-border" />
        </span>
        <span className="truncate font-mono text-xs text-muted">{header}</span>
      </figcaption>
      <pre className="gw-scroll overflow-x-auto px-4 py-3.5 leading-[1.7]">
        <code className="font-mono text-[13px] text-text">
          {tokens.map((tok, i) => (
            <span key={i} className={`hl-${tok.kind === "txt" ? "txt" : tok.kind}`}>
              {tok.text}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
