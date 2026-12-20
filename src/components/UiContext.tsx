"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type UiMode = "v2" | "classic";
export type ThemeMode = "dark" | "light";

interface UiContextValue {
  uiMode: UiMode;
  setUiMode: (mode: UiMode) => void;
  toggleUiMode: () => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  hydrated: boolean;
}

const DEFAULT_UI_MODE: UiMode =
  process.env.NEXT_PUBLIC_UI_V2 === "false" ? "classic" : "v2";

const UiContext = createContext<UiContextValue>({
  uiMode: DEFAULT_UI_MODE,
  setUiMode: () => {},
  toggleUiMode: () => {},
  theme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
  hydrated: false,
});

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [uiMode, setUiModeState] = useState<UiMode>(DEFAULT_UI_MODE);
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const paramMode = params.get("ui");
      if (paramMode === "classic" || paramMode === "v2") {
        setUiModeState(paramMode);
        window.localStorage.setItem("sentinel_ui_mode", paramMode);
      } else {
        const storedMode = window.localStorage.getItem("sentinel_ui_mode");
        if (storedMode === "classic" || storedMode === "v2") {
          setUiModeState(storedMode);
        }
      }

      const storedTheme = window.localStorage.getItem("sentinel_theme");
      if (storedTheme === "light" || storedTheme === "dark") {
        setThemeState(storedTheme);
      } else if (window.matchMedia?.("(prefers-color-scheme: light)").matches) {
        setThemeState("dark"); // Preserve SOC dark default unless toggled
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-ui-mode", uiMode);
    if (uiMode === "classic") {
      root.setAttribute("data-theme", "dark");
      root.classList.add("dark");
    } else {
      root.setAttribute("data-theme", theme);
      root.classList.toggle("dark", theme === "dark");
    }
  }, [uiMode, theme]);

  const setUiMode = useCallback((mode: UiMode) => {
    setUiModeState(mode);
    try {
      window.localStorage.setItem("sentinel_ui_mode", mode);
    } catch {
      // ignore
    }
  }, []);

  const toggleUiMode = useCallback(() => {
    setUiMode(uiMode === "v2" ? "classic" : "v2");
  }, [uiMode, setUiMode]);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    const root = document.documentElement;
    root.classList.add("theme-switching");
    setThemeState(nextTheme);
    root.setAttribute("data-theme", nextTheme);
    root.classList.toggle("dark", nextTheme === "dark");
    try {
      window.localStorage.setItem("sentinel_theme", nextTheme);
    } catch {
      // ignore
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        root.classList.remove("theme-switching");
      });
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <UiContext.Provider
      value={{
        uiMode,
        setUiMode,
        toggleUiMode,
        theme,
        setTheme,
        toggleTheme,
        hydrated,
      }}
    >
      {children}
    </UiContext.Provider>
  );
}

export function useUiFlag() {
  return useContext(UiContext);
}
