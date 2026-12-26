import Link from "next/link";
import { LogoMark } from "@/components/nav-mark";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <LogoMark />
            <span className="font-serif text-base font-semibold text-text">
              Groundwork
            </span>
          </div>
          <p className="max-w-md text-xs leading-relaxed text-muted">
            All playgrounds run locally in your browser. Progress is stored on
            this device.
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 md:items-end">
          <nav className="flex items-center gap-5" aria-label="Footer">
            <Link
              href="/series"
              className="rounded font-medium text-muted transition-colors duration-150 hover:text-text focus-visible:outline-2"
            >
              Series
            </Link>
            <Link
              href="/"
              className="rounded font-medium text-muted transition-colors duration-150 hover:text-text focus-visible:outline-2"
            >
              Home
            </Link>
          </nav>
          <p className="text-xs text-muted">© 2026 Groundwork</p>
        </div>
      </div>
    </footer>
  );
}
