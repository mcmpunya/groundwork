"use client";

import { Moon, Sun } from "lucide-react";

/**
 * Light/dim theme toggle. The current theme is applied pre-paint by an inline
 * script (layout.tsx), so the icon visibility is driven purely by CSS on the
 * `dim` class — no state, no hydration mismatch.
 */
export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement;
    const isDim = root.classList.contains("dim");
    root.classList.toggle("dim", !isDim);
    try {
      localStorage.setItem("gw:theme", isDim ? "light" : "dim");
    } catch {
      // storage unavailable: theme lasts for this page only
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle dim mode"
      title="Toggle dim mode"
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-surface2 hover:text-text focus-visible:outline-2"
    >
      <Sun
        className="h-[18px] w-[18px] hidden [.dim_&]:block"
        aria-hidden="true"
      />
      <Moon
        className="h-[18px] w-[18px] [.dim_&]:hidden"
        aria-hidden="true"
      />
    </button>
  );
}
