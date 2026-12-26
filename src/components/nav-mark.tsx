/** The Groundwork mark: three stacked strata. Presentational, no directive. */
export function LogoMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <rect x="5" y="7" width="22" height="5.5" rx="1.75" fill="var(--primary)" />
      <rect x="8" y="14.5" width="16" height="4.5" rx="1.5" fill="var(--gold)" />
      <rect x="11" y="21.5" width="10" height="4" rx="1.25" fill="var(--muted)" />
    </svg>
  );
}
