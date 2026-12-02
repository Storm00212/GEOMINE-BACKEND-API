"use client";

import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light" | "system";

const STORAGE_KEY = "geomine-theme";

const ThemeContext = createContext<{
  theme: Theme;
  resolvedTheme: "dark" | "light";
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
} | null>(null);

function getSystemTheme(): "dark" | "light" {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const storedTheme = localStorage.getItem(STORAGE_KEY) as Theme | null;
    const initialTheme = storedTheme ?? "system";
    setTheme(initialTheme);

    const resolved = initialTheme === "system" ? getSystemTheme() : initialTheme;
    document.documentElement.dataset.theme = resolved;
    setResolvedTheme(resolved);
  }, []);

  // Listen for system theme changes when in "system" mode
  useEffect(() => {
    if (theme !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (e: MediaQueryListEvent) => {
      const resolved = e.matches ? "dark" : "light";
      document.documentElement.dataset.theme = resolved;
      setResolvedTheme(resolved);
    };
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme]);

  function setThemeValue(t: Theme) {
    setTheme(t);
    localStorage.setItem(STORAGE_KEY, t);
    const resolved = t === "system" ? getSystemTheme() : t;
    document.documentElement.dataset.theme = resolved;
    setResolvedTheme(resolved);
  }

  function toggleTheme() {
    const order: Theme[] = ["light", "dark", "system"];
    const currentIndex = order.indexOf(theme);
    const nextTheme = order[(currentIndex + 1) % order.length];
    setThemeValue(nextTheme);
  }

  // Always provide context, even during SSR (mounted=false)
  // During SSR, resolvedTheme defaults to "dark", theme defaults to "system"
  const contextValue = {
    theme,
    resolvedTheme,
    setTheme: setThemeValue,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, resolvedTheme, toggleTheme } = useTheme();

  const icons = {
    light: (
      <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="10" cy="10" r="3.2" />
        <path d="M10 1.8v2M10 16.2v2M18.2 10h-2M3.8 10h-2m14-5.8-1.4 1.4M5.6 14.4l-1.4 1.4m11.6 0-1.4-1.4M5.6 5.6 4.2 4.2" />
      </svg>
    ),
    dark: (
      <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M16.6 12.1A7 7 0 0 1 7.9 3.4a7.1 7.1 0 1 0 8.7 8.7Z" />
      </svg>
    ),
    system: (
      <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <rect x="2" y="4" width="16" height="12" rx="2" />
        <path d="M6 8h8M6 12h8M6 16h5" strokeLinecap="round" />
      </svg>
    ),
  };

  const labels = {
    light: "Light mode",
    dark: "Dark mode",
    system: "System mode",
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Current: ${labels[theme]}. Click to cycle.`}
      title={`Current: ${labels[theme]}. Click to cycle.`}
      className={
        "inline-flex items-center justify-center gap-2 rounded-md border border-line bg-panel px-3 py-2 text-[11px] font-medium text-ink-dim transition hover:border-cyan hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan " +
        className
      }
    >
      {icons[theme]}
      <span>{labels[theme]}</span>
    </button>
  );
}