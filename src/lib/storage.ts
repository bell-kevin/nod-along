/** Small wrappers around localStorage that never throw (private mode, full storage). */
export function load(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function save(key: string, json: string): void {
  try {
    localStorage.setItem(key, json);
  } catch {
    /* storage unavailable: the game still works, it just isn't saved */
  }
}
