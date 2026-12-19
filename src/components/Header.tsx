import "./Header.css";
import { SettingToolbar } from "./SettingToolbar";
import { useLanguage } from "../i18n";

export function Header({ month, year, setDate, onSettings }: { month: number, year: number; setDate: (date: Date) => void; onSettings: () => void }) {
  const { t } = useLanguage();
  const monthStr = `${year.toString().padStart(4, "0")}-${(month + 1).toString().padStart(2, "0")}`;
  return (
    <header className="topbar">
      <div className="settings">
        <SettingToolbar onSettings={onSettings} />
      </div>
      <div className="branding">
        <p className="eyebrow">{t.app.eyebrow}</p>
        <h1>{t.app.title} <span>✳</span></h1>
      </div>
      <div className="controls">
        <label>{t.app.month} <input id="month" type="month" value={monthStr} onChange={e => setDate(new Date(e.target.value))} /></label>
      </div>
    </header>
  );
}
