import React from "react";
import "./Toolbar.css";
import { Button } from "./Button";
import { useLanguage } from "../i18n";

interface ToolbarProps {
  onAdd: () => void;
  onFileImport: (file: File) => void;
  onRecategorize: () => void;
  onExport: () => void;
  onDownloadImportIssues: () => void;
  importIssueCount: number;
}

export function Toolbar({ onAdd, onFileImport, onRecategorize, onExport, onDownloadImportIssues, importIssueCount }: ToolbarProps) {
  const { t } = useLanguage();
  return (
    <nav className="toolbar">
      <Button id="add" onClick={onAdd}>{t.actions.add}</Button>
      <label className="button button-secondary button-upload">{t.actions.import}
        <input id="import-file" type="file" accept=".csv,text/csv,.ofx,text/ofx,.json,application/json" hidden onChange={e => {
          const file = e.currentTarget.files?.[0];
          if (file) onFileImport(file);
          e.currentTarget.value = "";
        }} />
      </label>
      <Button id="reapply-rules" variant="secondary" onClick={onRecategorize}>{t.actions.recategorize}</Button>
      <Button variant="secondary" onClick={onExport}>{t.actions.export}</Button>
      {importIssueCount > 0 && <Button variant="secondary" onClick={onDownloadImportIssues}>{t.actions.downloadIssues} ({importIssueCount})</Button>}
    </nav>
  );
}
