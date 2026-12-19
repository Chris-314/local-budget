import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { LabelRule } from "../label-rules";
import { Button } from "./Button";
import type { CategorySetting, KindSetting } from "../models/settings";

interface SortableRuleRowProps {
  rule: LabelRule;
  onEdit: () => void;
  onDelete: () => void;
  isOverlay?: boolean;
  isEditing?: boolean;
  hasEditingRule?: boolean;
  categories?: readonly CategorySetting[];
  kinds?: readonly KindSetting[];
}

export function SortableRuleRow({ rule, onEdit, onDelete, isOverlay, isEditing, hasEditingRule, categories = [], kinds = [] }: SortableRuleRowProps) {
  const id = rule.id ?? "";
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: isOverlay });
  return <div
    ref={setNodeRef}
    className={`rule-item${isDragging ? " is-dragging" : ""}${hasEditingRule && !isEditing ? " is-dimmed" : ""}${isEditing ? " is-editing" : ""}`}
    style={{ transform: CSS.Transform.toString(transform), transition }}
  >
    <span className="drag-handle" {...attributes} {...listeners} role="button" tabIndex={0} title="Glisser pour réordonner" aria-label="Glisser pour réordonner">⠿</span>
    <div className="rule-summary">
      <strong>{rule.tag || "Règle sans label"}</strong>
      <span className="hint">/{rule.pattern || "motif vide"}/{rule.flags || "i"}</span>
      <span>{categories.find(category => category.value === rule.category)?.label ?? rule.category}</span>
      <span>{kinds.find(kind => kind.value === rule.kind)?.label ?? rule.kind}</span>
    </div>
    <div className="rule-row-actions">
      <Button type="button" variant="icon" onClick={onEdit} aria-label="Modifier la règle" title="Modifier">✎</Button>
      <Button type="button" variant="danger" className="icon-button" onClick={onDelete} aria-label="Supprimer la règle" title="Supprimer">×</Button>
    </div>
  </div>;
}
