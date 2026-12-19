const windows1252SpecialCharacters = new Map([
  ["€", 0x80], ["‚", 0x82], ["ƒ", 0x83], ["„", 0x84], ["…", 0x85], ["†", 0x86], ["‡", 0x87],
  ["ˆ", 0x88], ["‰", 0x89], ["Š", 0x8a], ["‹", 0x8b], ["Œ", 0x8c], ["Ž", 0x8e], ["‘", 0x91],
  ["’", 0x92], ["“", 0x93], ["”", 0x94], ["•", 0x95], ["–", 0x96], ["—", 0x97], ["˜", 0x98],
  ["™", 0x99], ["š", 0x9a], ["›", 0x9b], ["œ", 0x9c], ["ž", 0x9e], ["Ÿ", 0x9f],
]);

function encodeWindows1252(value: string): Uint8Array | null {
  const bytes: number[] = [];
  for (const character of value) {
    const codePoint = character.codePointAt(0)!;
    if (codePoint <= 0xff && !(codePoint >= 0x80 && codePoint <= 0x9f)) {
      bytes.push(codePoint);
    } else {
      const byte = windows1252SpecialCharacters.get(character);
      if (byte === undefined) return null;
      bytes.push(byte);
    }
  }
  return new Uint8Array(bytes);
}

export function decodeTransactionLabel(value: string): string {
  if (value.includes("\uFFFD")) return repairReplacementCharacters(value);
  if (!/[ÃÂÐÑâ]/.test(value)) return value;
  const bytes = encodeWindows1252(value);
  if (!bytes) return value;
  try {
    const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const beforeMarkers = (value.match(/[ÃÂÐÑâ]/g) ?? []).length;
    const afterMarkers = (decoded.match(/[ÃÂÐÑâ]/g) ?? []).length;
    return afterMarkers < beforeMarkers ? decoded : value;
  } catch {
    return value;
  }
}

function repairReplacementCharacters(value: string): string {
  return value.replace(/Pr.{0,2}l.{0,2}vement/gi, "Prélèvement");
}
