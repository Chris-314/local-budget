import React from "react";

export function DialogAdd({ show, onClose, onSubmit, categories }: {
  show: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  categories: string[];
}) {
  return (
    <dialog open={show} id="dialog">
      <form id="form" onSubmit={onSubmit}>
        <h2>Ajouter une opération</h2>
        <label>Date<input name="date" type="date" required /></label>
        <label>Libellé bancaire<input name="label" maxLength={160} required /></label>
        <label>Label affiché<input name="tag" maxLength={60} placeholder="Ex. Courses, Cinéma…" /></label>
        <label>Montant (€)<input name="amount" type="number" min={0.01} step={0.01} required /></label>
        <label>Nature<select name="kind">
          <option value="expense">Dépense courante</option>
          <option value="exceptional">Dépense exceptionnelle</option>
          <option value="income">Revenu</option>
          <option value="transfer">Transfert / épargne</option>
        </select></label>
        <label>Bloc<select name="category">{categories.map(c => <option key={c}>{c}</option>)}</select></label>
        <div className="actions">
          <button type="button" className="secondary" onClick={onClose}>Annuler</button>
          <button>Enregistrer</button>
        </div>
      </form>
    </dialog>
  );
}
