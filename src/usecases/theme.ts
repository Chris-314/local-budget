export type ThemePreference = "light" | "dark";

export function getInitialTheme(storage: Pick<Storage, "getItem"> | undefined, prefersDark: boolean): ThemePreference {
  const stored = storage?.getItem("budget-theme");
  if (stored === "light" || stored === "dark") return stored;
  return prefersDark ? "dark" : "light";
}
