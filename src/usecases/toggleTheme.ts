// Pure function to toggle theme
import type { Theme } from "../theme";
export function toggleTheme(current: Theme): Theme {
  return current === "light" ? "dark" : "light";
}
