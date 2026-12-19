import type React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CategorySetting, KindSetting } from "../models/settings";
import { useLanguage } from "../i18n";

type Setting = KindSetting | CategorySetting;

interface SettingRowProps<T extends Setting> {
  title: string;
  type: "kind" | "category";
  item: T;
  reserved: string;
  onLabelChange: (label: string) => void;
  onColorChange: (color: string) => void;
  onDelete: () => void;
  isOverlay?: boolean;
}

export function SettingRow<T extends Setting>({ title, type, item, reserved, onLabelChange, onColorChange, onDelete, isOverlay }: SettingRowProps<T>) {
  const settingId = `${type}:${item.value}`;
  const isLocked = item.value === reserved;
  const { t } = useLanguage();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: item.value, disabled: isOverlay });

  return <div
    className={`setting-row${isDragging ? " is-dragging" : ""}`}
    data-locked={isLocked || undefined}
    ref={setNodeRef}
    style={{ transform: CSS.Transform.toString(transform), transition }}
  >
    <span className="setting-drag-handle" {...attributes} {...listeners} role="button" tabIndex={0} title={`Glisser pour réordonner les ${title.toLowerCase()}`} aria-label={`Glisser pour réordonner les ${title.toLowerCase()}`}>⠿</span>
    <input aria-label={`${title} ${t.settings.label}`} placeholder={t.settings.label} value={item.label} onChange={event => onLabelChange(event.target.value)} />
    <input aria-label={`${title} color`} type="color" value={item.color} disabled={isLocked} onChange={event => onColorChange(event.target.value)} />
    {!isLocked && <button type="button" className="icon-button danger-icon" title={t.actions.delete} aria-label={t.actions.delete} onClick={onDelete}>×</button>}
  </div>;
}
