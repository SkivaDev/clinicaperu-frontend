"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-2 rounded-lg px-3 py-2 bg-background text-secondary-foreground hover:bg-muted transition-colors cursor-pointer"
    >
      {theme === "dark" ? (
        <>
          <Sun className="h-5 w-5" /> Light
        </>
      ) : (
        <>
          <Moon className="h-5 w-5" /> Dark
        </>
      )}
    </button>
  );
}
