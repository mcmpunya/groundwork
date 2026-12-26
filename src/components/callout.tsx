import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { CalloutKind } from "@/content/types";
import { cn } from "@/lib/utils";

const CALLOUT_STYLES: Record<
  CalloutKind,
  { icon: typeof Info; accent: string; label: string }
> = {
  note: {
    icon: Info,
    accent: "var(--primary)",
    label: "Note",
  },
  tip: {
    icon: Lightbulb,
    accent: "var(--green)",
    label: "Tip",
  },
  warning: {
    icon: TriangleAlert,
    accent: "var(--gold)",
    label: "Warning",
  },
};

export function Callout({
  kind,
  title,
  text,
}: {
  kind: CalloutKind;
  title?: string;
  text: string;
}) {
  const { icon: Icon, accent, label } = CALLOUT_STYLES[kind];
  const heading = title ?? label;

  return (
    <aside
      className={cn(
        "my-6 rounded-xl border border-border bg-surface",
      )}
      style={{
        borderLeft: `3px solid ${accent}`,
        background: `color-mix(in srgb, ${accent} 6%, var(--surface))`,
      }}
      role="note"
      aria-label={`${heading} callout`}
    >
      <div className="flex gap-3 px-4 py-3.5 sm:px-5">
        <Icon
          className="mt-0.5 h-[18px] w-[18px] shrink-0"
          style={{ color: accent }}
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="text-[13px] font-semibold tracking-wide text-text" style={{ color: accent }}>
            {heading}
          </p>
          <p className="mt-1 font-serif text-[0.95rem] leading-[1.65] text-text/90">
            {text}
          </p>
        </div>
      </div>
    </aside>
  );
}
