import React from "react";

interface ToolbarProps {
  onAdd: () => void;
  onCsvImport: (file: File) => void;
  onRecategorize: () => void;
}

export function Toolbar({ onAdd, onCsvImport, onRecategorize }: ToolbarProps) {
  return (
    <nav className="toolbar">
      <button id="add" onClick={onAdd}>＋ Ajouter une opération</button>
      <label className="button secondary">⇧ Importer CSV
        <input id="csv" type="file" accept=".csv,text/csv" hidden onChange={e => {
          const file = e.currentTarget.files?.[0];
          if (file) onCsvImport(file);
          e.currentTarget.value = "";
        }} />
      </label>
      <button id="reapply-rules" className="secondary" onClick={onRecategorize}>↻ Recatégoriser</button>
    </nav>
  );
}
