/**
 * Local Storage Service
 *
 * Thin, typed wrapper around AsyncStorage. Everything Kaizen saves lives
 * on the device — bookmarks, reading history, downloads metadata and reader
 * preferences. There is no account and no cloud sync.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Storage Keys ───────────────────────────────────────────────────────
const KEYS = {
  READLIST: '@kaizen_local_readlist',
  READ_HISTORY: '@kaizen_local_readhistory',
  DOWNLOADS: '@kaizen_local_downloads',
  DOWNLOAD_PREFS: '@kaizen_download_prefs',
} as const;

export { KEYS as STORAGE_KEYS };

// ── Generic helpers ────────────────────────────────────────────────────

/** Read a JSON array from AsyncStorage. Returns [] on any error. */
async function readArray<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error(`[LocalStorage] Failed to read ${key}:`, err);
    return [];
  }
}

/** Write a JSON array to AsyncStorage. */
async function writeArray<T>(key: string, data: T[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error(`[LocalStorage] Failed to write ${key}:`, err);
  }
}

/** Read a simple JSON value. Returns `fallback` on any error. */
async function readValue<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** Write a simple JSON value. */
async function writeValue<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`[LocalStorage] Failed to write ${key}:`, err);
  }
}

// ── Public API ─────────────────────────────────────────────────────────

const localStorage = {
  // Generic
  readArray,
  writeArray,
  readValue,
  writeValue,

  // Collection keys
  KEYS,

  // Bookmarks (Readlist)
  getReadlist: () => readArray<any>(KEYS.READLIST),
  setReadlist: (data: any[]) => writeArray(KEYS.READLIST, data),

  // Reading history
  getReadHistory: () => readArray<any>(KEYS.READ_HISTORY),
  setReadHistory: (data: any[]) => writeArray(KEYS.READ_HISTORY, data),

  // Downloads metadata
  getDownloads: () => readArray<any>(KEYS.DOWNLOADS),
  setDownloads: (data: any[]) => writeArray(KEYS.DOWNLOADS, data),

  // Wipe every key owned by the app
  clearAllUserData: async (): Promise<void> => {
    try {
      await AsyncStorage.multiRemove(Object.values(KEYS));
    } catch (err) {
      console.error('[LocalStorage] Failed to clear user data:', err);
    }
  },
};

export default localStorage;
