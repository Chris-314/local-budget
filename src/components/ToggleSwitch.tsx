import type { ReactNode } from "react";

interface ToggleSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  icon?: ReactNode;
  iconPosition?: "before" | "after";
  checkedLabel?: string;
  uncheckedLabel?: string;
  className?: string;
}

export function ToggleSwitch({ checked, onChange, label, icon, iconPosition = "before", checkedLabel, uncheckedLabel, className }: ToggleSwitchProps) {
  const iconElement = icon && <span className="toggle-switch-icon" aria-hidden="true">{icon}</span>;
  return <label className={["toggle-switch", `toggle-switch-${iconPosition}`, className].filter(Boolean).join(" ")}>
    {iconPosition === "before" && iconElement}
    {label && <span>{label}</span>}
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={checked ? checkedLabel ?? label : uncheckedLabel ?? label}
      className="toggle-switch-control"
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-switch-track"><span className="toggle-switch-thumb" /></span>
    </button>
    {iconPosition === "after" && iconElement}
  </label>;
}
