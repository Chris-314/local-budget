import React, { useMemo, useState } from "react";
import { DndContext, DragOverlay, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import "./SettingsPanel.css";
import type { LabelRule } from "../label-rules";
import type { CategorySetting, KindSetting } from "../models/settings";
import type { Transaction } from "../models/transaction";
import { findTransactionsMatchingRule } from "../usecases/match-label-rule";
import { createCategorySetting, createKindSetting, DEFAULT_CATEGORY_SETTINGS, DEFAULT_KIND_SETTINGS, uniqueSettingLabels, UNCATEGORIZED } from "../models/settings";
import { validateLabelRule, validateLabelRules } from "../usecases/validate-label-rule";
import { SettingRow } from "./SettingRow";
import { useSortableList } from "../hooks/useSortableList";
import { SortableRuleRow } from "./SortableRuleRow";
import { RulePreview } from "./RulePreview";
import { AutocompleteInput } from "./AutocompleteInput";
import { settingOptions } from "./setting-options";
import { useConfirmDialog } from "./ConfirmDialog";
import { useLanguage } from "../i18n";
import { useAppDispatch } from "../store/hooks";
import { resetBudget } from "../store/transactions/slice";

interface SettingsPanelProps {
  kinds: KindSetting[];
  categories: CategorySetting[];
  rules: LabelRule[];
  transactions: Transaction[];
  onSave: (settings: { kinds: KindSetting[]; categories: CategorySetting[]; rules: LabelRule[] }) => void;
  onBack: () => void;
}

type RuleDraft = LabelRule & { id: string };

export function SettingsPanel({ kinds, categories, rules, transactions, onSave, onBack }: SettingsPanelProps) {
  const [kindDraft, setKindDraft] = useState(() => kinds.map(item => ({ ...item })));
  const [categoryDraft, setCategoryDraft] = useState(() => categories.map(item => ({ ...item })));
  const [ruleDraft, setRuleDraft] = useState<RuleDraft[]>(() => rules.map((rule, index) => ({ ...rule, id: rule.id ?? `rule-${index}` })));
  const [editingRule, setEditingRule] = useState<RuleDraft | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [activeRuleIndex, setActiveRuleIndex] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [settingsPage, setSettingsPage] = useState<"settings" | "rules">("settings");
  const [activeSettingType, setActiveSettingType] = useState<"kind" | "category" | null>(null);
  const { confirm } = useConfirmDialog();
  const { t } = useLanguage();
  const dispatch = useAppDispatch();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const ruleSortable = useSortableList({
    items: ruleDraft,
    getId: rule => rule.id,
    onReorder: (reordered, draggedId) => {
      setRuleDraft(reordered);
      const newIndex = reordered.findIndex(rule => rule.id === draggedId);
      if (editingRule?.id === draggedId) setEditingIndex(newIndex);
      if (activeRuleIndex !== null && ruleDraft[activeRuleIndex]?.id === draggedId) setActiveRuleIndex(newIndex);
    },
  });
  const kindSortable = useSortableList({ items: kindDraft, getId: item => item.value, onReorder: setKindDraft });
  const categorySortable = useSortableList({ items: categoryDraft, getId: item => item.value, onReorder: setCategoryDraft });
  const previewIndex = editingIndex;
  const previewTransactions = useMemo(() => {
    if (!editingRule || !editingRule.pattern.trim() || previewIndex === null) return [];
    const previewRules = [...ruleDraft];
    previewRules[previewIndex] = editingRule;
    return findTransactionsMatchingRule(transactions, previewRules, previewIndex);
  }, [editingRule, isCreating, previewIndex, ruleDraft, transactions]);
  const tagOptions = useMemo(() => [...new Set([
    ...ruleDraft.map(rule => rule.tag),
    ...transactions.map(transaction => transaction.tag ?? ""),
  ].filter(Boolean))].map(tag => ({ value: tag, label: tag })), [ruleDraft, transactions]);

  function saveDraft(rulesOverride = ruleDraft, allowDiscardedEditor = false): boolean {
    if (editingRule && !allowDiscardedEditor) {
      setError("Enregistrez ou annulez la règle en cours avant de quitter les paramètres.");
      return false;
    }
    const ruleError = validateLabelRules(rulesOverride, categoryDraft, kindDraft);
    if (ruleError) { setError(ruleError); return false; }
    const validSettings = (items: Array<KindSetting | CategorySetting>) => items.every(item => item.value.trim() && item.label.trim() && /^#[\da-f]{6}$/i.test(item.color)) && uniqueSettingLabels(items);
    if (!validSettings(kindDraft) || !validSettings(categoryDraft)) {
      setError("Les libellés doivent être renseignés et uniques. La couleur doit être au format #RRGGBB.");
      return false;
    }
    setError("");
    onSave({ kinds: kindDraft, categories: categoryDraft, rules: rulesOverride });
    return true;
  }

  function openCreate() {
    const rule: RuleDraft = { id: crypto.randomUUID(), pattern: "", flags: "i", tag: "", category: categoryDraft[0]?.value ?? UNCATEGORIZED, kind: kindDraft.find(kind => kind.value === "usual")?.value ?? kindDraft[0]?.value ?? UNCATEGORIZED };
    setRuleDraft(current => [...current, rule]);
    setEditingRule(rule); setEditingIndex(ruleDraft.length); setIsCreating(true); setError("");
  }

  function openEdit(index: number) {
    setEditingRule({ ...ruleDraft[index] }); setEditingIndex(index); setIsCreating(false); setError("");
  }

  function saveRule() {
    if (!editingRule) return;
    const ruleError = validateLabelRule(editingRule, categoryDraft, kindDraft);
    if (ruleError) { setError(ruleError); return; }
    setRuleDraft(current => current.map((rule, index) => index === editingIndex ? editingRule : rule));
    setActiveRuleIndex(isCreating ? ruleDraft.length : editingIndex);
    setEditingRule(null); setEditingIndex(null); setIsCreating(false); setError("");
  }

  async function leaveSettings() {
    if (editingRule) {
      if (!await confirm(t.settings.unsavedLeave)) return;
      let rulesToSave = ruleDraft;
      if (isCreating && editingIndex !== null) {
        rulesToSave = ruleDraft.filter((_, index) => index !== editingIndex);
        setRuleDraft(rulesToSave);
      }

      setEditingRule(null);
      setEditingIndex(null);
      setIsCreating(false);
      if (saveDraft(rulesToSave, true)) onBack();
      return;
    }
    if (saveDraft()) onBack();
  }

  async function resetAll() {
    if (!await confirm(t.settings.resetAllConfirm)) return;
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("budget-state-v1");
      localStorage.removeItem("budget-theme");
      localStorage.removeItem("budget-language");
    }
    setKindDraft(DEFAULT_KIND_SETTINGS.map(setting => ({ ...setting })));
    setCategoryDraft(DEFAULT_CATEGORY_SETTINGS.map(setting => ({ ...setting })));
    setRuleDraft([]);
    setEditingRule(null);
    setEditingIndex(null);
    setIsCreating(false);
    setError("");
    dispatch(resetBudget());
  }

  function renderSettings<T extends KindSetting | CategorySetting>(title: string, items: T[], setItems: (items: T[]) => void, reserved: string) {
    const type = title === "Natures" ? "kind" : "category";
    const sortable = type === "kind" ? kindSortable : categorySortable;
    return <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={event => { setActiveSettingType(type); sortable.startDrag(event); }} onDragEnd={event => { sortable.endDrag(event); setActiveSettingType(null); }} onDragCancel={() => { sortable.cancelDrag(); setActiveSettingType(null); }}>
      <section className="setting-list"><h2>{title}</h2><div className="setting-list-heading" aria-hidden="true"><span /><span>{t.settings.label}</span><span>{t.settings.color}</span><span /></div>
        <SortableContext items={sortable.itemIds} strategy={verticalListSortingStrategy}>{items.map((item, index) => <SettingRow key={item.value} title={title} type={type} item={item} reserved={reserved} onLabelChange={label => setItems(items.map((current, i) => i === index ? { ...current, label } : current))} onColorChange={color => setItems(items.map((current, i) => i === index ? { ...current, color } : current))} onDelete={() => setItems(items.filter((_, i) => i !== index))} />)}</SortableContext>
        <button type="button" className="secondary" onClick={() => setItems([...items, (type === "kind" ? createKindSetting() : createCategorySetting()) as T])}>{t.settings.add}</button>
      </section>
      <DragOverlay dropAnimation={null}>{activeSettingType === type && sortable.activeId ? <SettingRow title={title} type={type} item={items.find(item => item.value === sortable.activeId) ?? items[0]} reserved={reserved} onLabelChange={() => undefined} onColorChange={() => undefined} onDelete={() => undefined} isOverlay /> : null}</DragOverlay>
    </DndContext>;
  }

  return <>
    <button type="button" className="secondary" onClick={leaveSettings}>← Retour au budget</button>
    <form className="settings-page" onSubmit={event => { event.preventDefault(); saveDraft(); }}>
      <h1>{t.settings.title}</h1>
      <nav className="settings-tabs" aria-label="Sections des paramètres">
        <button type="button" className={settingsPage === "settings" ? "active" : "secondary"} onClick={() => setSettingsPage("settings")}>{t.settings.kindsCategories}</button>
        <button type="button" className={settingsPage === "rules" ? "active" : "secondary"} onClick={() => setSettingsPage("rules")}>{t.settings.rules}</button>
        <button type="button" className="settings-reset-button" onClick={resetAll}>⚠ {t.settings.resetAll}</button>
      </nav>
      {settingsPage === "settings" && <div className="settings-lists">{renderSettings("Natures", kindDraft, setKindDraft, UNCATEGORIZED)}{renderSettings("Catégories", categoryDraft, setCategoryDraft, UNCATEGORIZED)}</div>}
      {settingsPage === "rules" && <section className="rules-section">
        <h2>{t.settings.ruleHeading} <span className="hint">{t.settings.firstMatch}</span></h2>
        <div className="rule-list">
          <div className="rule-heading"><span>Règles</span><span>Actions</span></div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={ruleSortable.startDrag} onDragEnd={ruleSortable.endDrag} onDragCancel={ruleSortable.cancelDrag}>
            <SortableContext items={ruleSortable.itemIds} strategy={verticalListSortingStrategy}>{ruleDraft.map((rule, index) => <SortableRuleRow key={rule.id} rule={rule} categories={categoryDraft} kinds={kindDraft} isEditing={editingRule?.id === rule.id} hasEditingRule={editingRule !== null} onEdit={() => openEdit(index)} onDelete={() => setRuleDraft(current => current.filter((_, i) => i !== index))} />)}</SortableContext>
            <DragOverlay dropAnimation={null}>{ruleSortable.activeId ? <SortableRuleRow rule={ruleDraft.find(rule => rule.id === ruleSortable.activeId) ?? ruleDraft[0]} categories={categoryDraft} kinds={kindDraft} onEdit={() => undefined} onDelete={() => undefined} isOverlay /> : null}</DragOverlay>
          </DndContext>
        </div>
        <button type="button" className="secondary" onClick={openCreate}>{t.settings.add} {t.settings.rules.toLocaleLowerCase()}</button>
        {editingRule && <section className="rule-editor"><h3>{isCreating ? t.settings.createRule : t.settings.editRule}</h3><div>
          <div className="rule-form-row"><label>Label<AutocompleteInput value={editingRule.tag} options={tagOptions} onChange={tag => setEditingRule({ ...editingRule, tag })} required /></label><label>Catégorie<AutocompleteInput value={editingRule.category} options={settingOptions(categoryDraft)} onChange={category => setEditingRule({ ...editingRule, category })} /></label><label>Nature<AutocompleteInput value={editingRule.kind} options={settingOptions(kindDraft)} onChange={kind => setEditingRule({ ...editingRule, kind })} /></label></div>
          <div className="rule-form-row"><label>{t.settings.motif}<input value={editingRule.pattern} onChange={event => setEditingRule({ ...editingRule, pattern: event.target.value })} required /></label><label>{t.settings.flags}<input value={editingRule.flags ?? "i"} onChange={event => setEditingRule({ ...editingRule, flags: event.target.value })} /></label></div>
          <div className="actions"><button type="button" className="secondary" onClick={() => { if (isCreating && editingIndex !== null) setRuleDraft(current => current.filter((_, index) => index !== editingIndex)); setEditingRule(null); setEditingIndex(null); setIsCreating(false); setError(""); }}>Annuler</button><button type="button" onClick={saveRule}>Enregistrer</button></div>
        </div>{editingRule.pattern.trim() && <RulePreview transactions={previewTransactions} isCreation={isCreating} />}</section>}
        {activeRuleIndex !== null && !editingRule && <RulePreview transactions={findTransactionsMatchingRule(transactions, ruleDraft, activeRuleIndex)} isCreation={false} />}
      </section>}
      <div className="actions"><button type="submit">Enregistrer les paramètres</button></div>
      {error && <p className="settings-error" role="alert">{error}</p>}
    </form>
  </>;
}
