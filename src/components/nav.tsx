"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProgressChip } from "@/components/progress-chip";
import { LogoMark } from "@/components/nav-mark";
import { cn } from "@/lib/utils";

export function Nav() {
  const pathname = usePathname();
  const onSeries = pathname.startsWith("/series");

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-md">
      <nav
        className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4 sm:px-6"
        aria-label="Main"
      >
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg py-1 pr-1 focus-visible:outline-2"
          aria-label="Groundwork home"
        >
          <LogoMark />
          <span className="font-serif text-[19px] font-semibold leading-none tracking-tight text-text">
            Groundwork
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          <Link
            href="/series"
            className={cn(
              "rounded-lg px-2 py-1.5 text-sm font-medium transition-colors duration-150 hover:text-text focus-visible:outline-2",
              onSeries ? "text-text" : "text-muted",
            )}
            aria-current={onSeries ? "page" : undefined}
          >
            Series
          </Link>
          <ProgressChip />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
