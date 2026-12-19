export function escapeString(s: string): string {
    return s.replace(/[&<>"']/g, c => ({
        "&": "&", "<": "<", ">": ">", '"': '"', "'": "'"
    })[c] || c);
}