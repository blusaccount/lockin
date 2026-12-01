// Speichert den ganzen App-Zustand lokal in IndexedDB (nur auf diesem Gerät).
const DB = 'lockin', STORE = 'kv', KEY = 'state';
let dbp;
function db() {
  return dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
}
export async function loadState() {
  try {
    const d = await db();
    return await new Promise((res, rej) => {
      const r = d.transaction(STORE).objectStore(STORE).get(KEY);
      r.onsuccess = () => res(r.result || null);
      r.onerror = () => rej(r.error);
    });
  } catch (e) { console.warn('IndexedDB nicht verfügbar', e); return null; }
}
export async function saveState(s) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction(STORE, 'readwrite');
    t.objectStore(STORE).put(s, KEY);
    t.oncomplete = res; t.onerror = () => rej(t.error);
  });
}
export function persist() {
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}
}
