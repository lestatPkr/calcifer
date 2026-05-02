"use client";

import { useTheme } from "@/providers/ThemeProvider";
import { THEMES } from "@/lib/constants";

export default function ThemeToggle() {
  const { themeIndex, cycleTheme } = useTheme();
  return (
    <button
      id="theme-toggle"
      className="theme-toggle"
      onClick={cycleTheme}
    >
      THEME: {THEMES[themeIndex].label}
    </button>
  );
}
