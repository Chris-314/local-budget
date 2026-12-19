import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getInitialLanguage, type Language } from "./usecases/language";

type TranslationTree = {
  app: { eyebrow: string; title: string; month: string; theme: string; language: string; settings: string };
  actions: { add: string; import: string; recategorize: string; export: string; downloadIssues: string; save: string; cancel: string; confirm: string; back: string; close: string; edit: string; delete: string; move: string };
  operations: { title: string; label: string; category: string; kind: string; amount: string; all: string; search: string; hideUnmatched: string; matches: (visible: number, total: number) => string; none: string; empty: string };
  settings: { title: string; kindsCategories: string; rules: string; kinds: string; categories: string; label: string; color: string; add: string; ruleHeading: string; firstMatch: string; createRule: string; editRule: string; motif: string; flags: string; impacted: string; noMatches: string; creationHint: string; unsavedLeave: string; resetAll: string; resetAllConfirm: string };
  charts: { expenses: string; hint: string; total: string };
  dialogs: { confirmation: string; deleteOperation: string; recategorize: string; restoreRule: string };
  notices: { backupRestored: string; importProgress: string; importFailed: (message: string) => string; importDone: (count: number, issues: number) => string; settingsSaved: string };
};

export const translations: Record<Language, TranslationTree> = {
  fr: {
    app: { eyebrow: "VOTRE BUDGET, EN LOCAL", title: "Mes finances", month: "Mois", theme: "Thème", language: "Langue", settings: "Paramètres" },
    actions: { add: "＋ Ajouter une opération", import: "⇧ Importer CSV/OFX/JSON", recategorize: "↻ Recatégoriser", export: "⇩ Exporter JSON", downloadIssues: "Télécharger les erreurs d’import", save: "Enregistrer", cancel: "Annuler", confirm: "Confirmer", back: "← Retour au budget", close: "Fermer", edit: "Modifier", delete: "Supprimer", move: "Déplacer" },
    operations: { title: "Opérations", label: "Libellé", category: "Catégorie", kind: "Nature", amount: "Montant", all: "Toutes", search: "Rechercher", hideUnmatched: "Masquer les lignes non trouvées", matches: (visible, total) => `${visible} / ${total} correspondance(s)`, none: "Aucune opération ne correspond aux filtres.", empty: "Aucune opération pour ce mois." },
    settings: { title: "Paramètres du budget", kindsCategories: "Natures et catégories", rules: "Règles de libellé", kinds: "Natures", categories: "Catégories", label: "Libellé", color: "Couleur", add: "＋ Ajouter", ruleHeading: "Règles de libellé", firstMatch: "La première correspondance gagne", createRule: "Créer une règle", editRule: "Modifier la règle", motif: "Motif", flags: "Flags", impacted: "Opérations impactées", noMatches: "Aucune opération correspondante.", creationHint: "Essayez de déplacer la règle dans la liste pour vérifier les opérations impactées.", unsavedLeave: "La règle en cours n’est pas enregistrée. Annuler les modifications et quitter les paramètres ?", resetAll: "Réinitialiser", resetAllConfirm: "Réinitialiser toutes les opérations, natures, catégories et règles ?" },
    charts: { expenses: "Répartition des dépenses", hint: "Cliquez sur une catégorie pour voir le détail. Revenus, transferts internes et épargne ne sont pas inclus.", total: "Total" },
    dialogs: { confirmation: "Confirmation", deleteOperation: "Supprimer cette opération ?", recategorize: "Recatégoriser toutes les opérations selon les règles actuelles ?", restoreRule: "" },
    notices: { backupRestored: "Sauvegarde JSON restaurée.", importProgress: "Import en cours...", importFailed: message => `Import impossible : ${message}`, importDone: (count, issues) => `Import terminé : ${count} opérations importées, ${issues} lignes ignorées.`, settingsSaved: "Paramètres enregistrés." },
  },
  en: {
    app: { eyebrow: "YOUR LOCAL BUDGET", title: "My finances", month: "Month", theme: "Theme", language: "Language", settings: "Settings" },
    actions: { add: "＋ Add an operation", import: "⇧ Import CSV/OFX/JSON", recategorize: "↻ Reapply rules", export: "⇩ Export JSON", downloadIssues: "Download import errors", save: "Save", cancel: "Cancel", confirm: "Confirm", back: "← Back to budget", close: "Close", edit: "Edit", delete: "Delete", move: "Move" },
    operations: { title: "Operations", label: "Label", category: "Category", kind: "Type", amount: "Amount", all: "All", search: "Search", hideUnmatched: "Hide unmatched rows", matches: (visible, total) => `${visible} / ${total} match(es)`, none: "No operation matches the filters.", empty: "No operations for this month." },
    settings: { title: "Budget settings", kindsCategories: "Types and categories", rules: "Label rules", kinds: "Types", categories: "Categories", label: "Label", color: "Color", add: "＋ Add", ruleHeading: "Label rules", firstMatch: "The first match wins", createRule: "Create a rule", editRule: "Edit rule", motif: "Pattern", flags: "Flags", impacted: "Impacted operations", noMatches: "No matching operations.", creationHint: "Try moving the rule in the list to check impacted operations.", unsavedLeave: "The current rule is not saved. Discard the changes and leave settings?", resetAll: "Reset all", resetAllConfirm: "Reset all operations, types, categories, and rules?" },
    charts: { expenses: "Expense breakdown", hint: "Click a category to see details. Income, internal transfers, and savings are excluded.", total: "Total" },
    dialogs: { confirmation: "Confirmation", deleteOperation: "Delete this operation?", recategorize: "Reapply all current rules to operations?", restoreRule: "" },
    notices: { backupRestored: "JSON backup restored.", importProgress: "Importing...", importFailed: message => `Import failed: ${message}`, importDone: (count, issues) => `Import complete: ${count} operations imported, ${issues} rows skipped.`, settingsSaved: "Settings saved." },
  },
};

const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void; t: TranslationTree }>({ language: "en", setLanguage: () => undefined, t: translations.en });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => getInitialLanguage(typeof localStorage !== "undefined" ? localStorage : undefined, typeof navigator !== "undefined" ? navigator.language : undefined));
  const setLanguage = useCallback((next: Language) => { setLanguageState(next); if (typeof localStorage !== "undefined") localStorage.setItem("budget-language", next); }, []);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  const value = useMemo(() => ({ language, setLanguage, t: translations[language] }), [language, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() { return useContext(LanguageContext); }
