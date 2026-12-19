export function maxLengthString(str: string, maxLength: number): string {
    if (str.length <= maxLength - 3){
        return str;
    }
    return str.slice(0, maxLength - 3) + "...";
}