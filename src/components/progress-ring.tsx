import { cn } from "@/lib/utils";

/**
 * Small SVG progress ring with a percentage label (a gold tick at 100%).
 * Pure presentational — safe on the server and the client.
 */
export interface ProgressRingProps {
  /** 0..100 */
  pct: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  showLabel?: boolean;
}

export function ProgressRing({
  pct,
  size = 44,
  strokeWidth = 4,
  className,
  showLabel = true,
}: ProgressRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const complete = clamped >= 100;

  return (
    <div
      className={cn("relative inline-flex shrink-0 items-center justify-center", className)}
      role="img"
      aria-label={`${clamped}% complete`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          style={{ stroke: "color-mix(in srgb, var(--muted) 45%, transparent)" }}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="stroke-gold transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      {showLabel && (
        <span
          className="absolute inset-0 flex items-center justify-center text-[10px] font-medium tabular-nums text-muted"
          style={{ fontSize: Math.max(9, Math.round(size * 0.24)) }}
        >
          {complete ? (
            <svg
              width={size * 0.42}
              height={size * 0.42}
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="var(--gold)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            `${clamped}%`
          )}
        </span>
      )}
    </div>
  );
}
