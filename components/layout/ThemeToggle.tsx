"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9 rounded-lg px-3 py-2 bg-background/50" />;
  }

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <button
      onClick={toggleTheme}
      className="flex items-center gap-2 rounded-lg px-3 py-2 bg-background text-secondary-foreground hover:bg-muted transition-colors cursor-pointer"
    >
      {resolvedTheme === "dark" ? (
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
