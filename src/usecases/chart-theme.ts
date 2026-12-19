export interface ChartTheme {
  text: string;
  muted: string;
  surface: string;
  border: string;
  primary: string;
  accent: string;
}

export function getChartTheme(): ChartTheme {
  if (typeof document === "undefined") {
    return { text: "#182435", muted: "#657386", surface: "#ffffff", border: "#dbe2ea", primary: "#3e6fe8", accent: "#e47b1f" };
  }
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => {
    const seen = new Set<string>();
    let value = styles.getPropertyValue(name).trim();
    while (value.startsWith("var(") && !seen.has(value)) {
      seen.add(value);
      const referencedName = value.match(/^var\((--[\w-]+)\)$/)?.[1];
      if (!referencedName) return fallback;
      value = styles.getPropertyValue(referencedName).trim();
    }
    if (!value) return fallback;
    const probe = document.createElement("span");
    probe.style.color = value;
    return probe.style.color ? value : fallback;
  };
  return {
    text: read("--text", "#182435"),
    muted: read("--muted", "#657386"),
    surface: read("--surface", "#ffffff"),
    border: read("--border", "#dbe2ea"),
    primary: read("--primary", "#3e6fe8"),
    accent: read("--accent", "#e47b1f"),
  };
}

export function chartPalette(theme: ChartTheme, seed?: string): string[] {
  return [seed || theme.primary, theme.accent, theme.primary, theme.muted, theme.border];
}
