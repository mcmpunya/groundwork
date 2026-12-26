import { SquareTerminal, ListChecks, FileDiff } from "lucide-react";

const FEATURES = [
  {
    icon: SquareTerminal,
    title: "Playgrounds that react as you type",
    text: "Every sample runs live in the page. Edit it, and the console answers within milliseconds.",
  },
  {
    icon: ListChecks,
    title: "Progress that tracks itself",
    text: "Chapters check themselves off as you read, and series percentages follow you everywhere.",
  },
  {
    icon: FileDiff,
    title: "Diffs you can flip through",
    text: "Every refactor is a before/after you can animate line by line, not a wall of prose.",
  },
];

export function FeatureStrip() {
  return (
    <section aria-label="What Groundwork is like" className="border-y border-border bg-surface">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-3 sm:px-6">
        {FEATURES.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface2 text-primary">
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-text">{title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
