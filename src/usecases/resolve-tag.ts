import { maxLengthString } from "./max-length-string";

export function resolveTag(tag: string | null | undefined, bankLabel: string): string {
    if (tag) {
        return tag;
    }
    return maxLengthString(bankLabel, 20) || "A classifier";
}
