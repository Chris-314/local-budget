export function currency(n: number, currency: string = "EUR", locale: string = "fr-FR"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(n);
}