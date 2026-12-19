
export function loadFromStorage<T>(key: string, validator?: (value: unknown) => value is T): T {
    try {
        const value = JSON.parse(localStorage.getItem(key) || "null");
        if (validator) {
            if (validator(value)) {
                return value;
            }
        }
        return value as T;
    } catch {
        return null as T;
    }
}

export function saveToStorage<T>(key: string, value: T) {
    localStorage.setItem(key, JSON.stringify(value));
}