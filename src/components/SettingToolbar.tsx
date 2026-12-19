import { useTheme } from "../theme";
import "./SettingToolbar.css";
import { ToggleSwitch } from "./ToggleSwitch";
import { useLanguage } from "../i18n";
import { Button } from "./Button";

export function SettingToolbar({ onSettings }: { onSettings: () => void }) {
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className="setting-toolbar">
      <ToggleSwitch checked={theme === "dark"} onChange={dark => setTheme(dark ? "dark" : "light")} label="" icon={theme === "dark" ? "🌙" : "☀"} iconPosition="after" checkedLabel={language === "fr" ? "Passer au thème clair" : "Switch to light theme"} uncheckedLabel={language === "fr" ? "Passer au thème sombre" : "Switch to dark theme"} />
      <ToggleSwitch checked={language === "en"} onChange={english => setLanguage(english ? "en" : "fr")} label="" icon={language === "en" ? "🇬🇧" : "🇫🇷"} iconPosition="after" checkedLabel="Switch to French" uncheckedLabel="Passer à l’anglais" />
      <Button variant="icon" className="header-settings-button" onClick={onSettings} aria-label={t.app.settings} title={t.app.settings}>⚙</Button>
    </div>
  );
}
