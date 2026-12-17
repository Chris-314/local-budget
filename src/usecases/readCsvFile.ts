// Reads a File as text, handling UTF-8 and Windows-1252
export async function readCsvFile(file: File): Promise<string> {
  const bytes = await file.arrayBuffer();
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
  catch { return new TextDecoder("windows-1252").decode(bytes); }
}
