import React from "react";
import type { Kind } from "../models/transaction";
import type { KindSetting } from "../models/settings";
import type { CategorySetting } from "../models/settings";
import "./DialogAdd.css";
import { AutocompleteInput } from "./AutocompleteInput";
import { settingOptions } from "./setting-options";
import { useLanguage } from "../i18n";

export function DialogAdd({ show, onClose, onSubmit, categories, kinds, tags }: {
  show: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  categories: CategorySetting[];
  kinds: KindSetting[];
  tags: string[];
}) {
  const { t } = useLanguage();
  return (
    <dialog open={show} id="dialog">
      <form id="form" onSubmit={onSubmit}>
        <h2>{t.actions.add.replace("＋ ", "")}</h2>
        <label>Date<input name="date" type="date" required /></label>
        <label>{t.operations.label}<input name="bankLabel" maxLength={160} required /></label>
        <label>Tag<AutocompleteInput id="add-tag" name="tag" listId="add-tag-suggestions" value="" options={tags.map(tag => ({ value: tag, label: tag }))} onChange={() => undefined} maxLength={60} placeholder={t.operations.search} /></label>
        <label>{t.operations.amount}<input name="amount" type="number" step={0.01} required /></label>
        <label>{t.operations.kind}<AutocompleteInput id="add-kind" name="kind" listId="add-kind-suggestions" value={kinds[0]?.value ?? ""} options={settingOptions(kinds)} onChange={() => undefined} /></label>
        <label>{t.operations.category}<AutocompleteInput id="add-category" name="category" listId="add-category-suggestions" value={categories[0]?.value ?? ""} options={settingOptions(categories)} onChange={() => undefined} /></label>
        <div className="actions">
          <button type="button" className="secondary" onClick={onClose}>{t.actions.cancel}</button>
          <button>{t.actions.save}</button>
        </div>
      </form>
    </dialog>
  );
}
