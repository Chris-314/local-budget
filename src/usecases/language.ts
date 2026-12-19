export type Language = "fr" | "en";

export function getInitialLanguage(storage: Pick<Storage, "getItem"> | undefined, navigatorLanguage: string | undefined): Language {
  const stored = storage?.getItem("budget-language");
  if (stored === "fr" || stored === "en") return stored;
  return navigatorLanguage?.toLocaleLowerCase().startsWith("fr") ? "fr" : "en";
}
