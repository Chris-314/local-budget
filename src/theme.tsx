import React, { createContext, useContext, useState, ReactNode } from "react";
import { getInitialTheme, type ThemePreference } from "./usecases/theme";

export type Theme = ThemePreference;

const ThemeContext = createContext<{
  theme: Theme;
  setTheme: (theme: Theme) => void;
}>({ theme: "light", setTheme: () => {} });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [hasExplicitTheme, setHasExplicitTheme] = useState(() => {
    if (typeof localStorage === "undefined") return false;
    const stored = localStorage.getItem("budget-theme");
    return stored === "light" || stored === "dark";
  });
  const [theme, setThemeState] = useState<Theme>(() => {
    return getInitialTheme(typeof localStorage !== "undefined" ? localStorage : undefined, typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches === true);
  });

  const setTheme = React.useCallback((nextTheme: Theme) => {
    setHasExplicitTheme(true);
    setThemeState(nextTheme);
    if (typeof localStorage !== "undefined") localStorage.setItem("budget-theme", nextTheme);
  }, []);

  React.useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
  }, [theme]);

  React.useEffect(() => {
    if (hasExplicitTheme || typeof window === "undefined" || !window.matchMedia) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateFromSystem = (event: MediaQueryListEvent) => setThemeState(event.matches ? "dark" : "light");
    media.addEventListener?.("change", updateFromSystem);
    return () => media.removeEventListener?.("change", updateFromSystem);
  }, [hasExplicitTheme]);
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
