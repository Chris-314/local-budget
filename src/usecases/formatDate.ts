export function formatDate(date: string): string {
  const [year, month, day] = date.split("-");
  return day && month ? `${day.padStart(2, "0")}-${month.padStart(2, "0")}` : date;
}
