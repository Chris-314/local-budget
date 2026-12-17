// Pure function to parse date string to ISO format
export function dateIso(s: string): string {
  const m = s.trim().match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`
    : /^\d{4}-\d\d-\d\d$/.test(s.trim()) ? s.trim() : "";
}
