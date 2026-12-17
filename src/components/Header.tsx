import React from "react";
import { useTheme } from "../theme";

export function Header({ month, setMonth }: { month: string; setMonth: (m: string) => void }) {
  const { theme, setTheme } = useTheme();
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">VOTRE BUDGET, EN LOCAL</p>
        <h1>Mes finances <span>✳</span></h1>
      </div>
      <div className="controls">
      <button
        className="button secondary"
        style={{ marginLeft: 16 }}
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        aria-label="Changer le thème"
      >
        {theme === "light" ? "🌞" : "🌙"}
      </button>
      <label>Mois <input id="month" type="month" value={month} onChange={e => setMonth(e.target.value)} /></label>
      </div>
    </header>
  );
}
