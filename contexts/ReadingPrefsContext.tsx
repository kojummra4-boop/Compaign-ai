/**
 * ReadingPrefsContext — local-only reader preferences.
 *
 * Everything here is stored on the device with AsyncStorage; no account,
 * no network. The reader reads these values live, so changing a preference
 * from the Library tab takes effect the next time a page renders.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ReaderBackground = 'ink' | 'black';
export type ReaderFit = 'contain' | 'width';
/** Continuous vertical scroll (webtoon friendly) or one page at a time. */
export type ReaderMode = 'vertical' | 'paged';

export interface ReadingPrefs {
  /** Canvas colour behind manga pages. */
  background: ReaderBackground;
  /** Fit the page width (taller) or contain the whole page. */
  fit: ReaderFit;
  /** Show the page progress bar in the reader. */
  showProgress: boolean;
  /** Reader layout: vertical scroll or horizontal paged. */
  mode: ReaderMode;
}

const STORAGE_KEY = '@kaizen_reading_prefs';

const DEFAULTS: ReadingPrefs = {
  background: 'ink',
  fit: 'contain',
  showProgress: true,
  mode: 'vertical',
};

interface ReadingPrefsContextValue {
  prefs: ReadingPrefs;
  setPref: <K extends keyof ReadingPrefs>(key: K, value: ReadingPrefs[K]) => void;
  resetPrefs: () => void;
}

const ReadingPrefsContext = createContext<ReadingPrefsContextValue | undefined>(undefined);

export const ReadingPrefsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<ReadingPrefs>(DEFAULTS);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && mounted) {
          const parsed = JSON.parse(raw) as Partial<ReadingPrefs>;
          setPrefs({ ...DEFAULTS, ...parsed });
        }
      } catch (error) {
        console.warn('[ReadingPrefs] Could not load preferences:', error);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback((next: ReadingPrefs) => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch((error) =>
      console.warn('[ReadingPrefs] Could not save preferences:', error),
    );
  }, []);

  const setPref = useCallback<ReadingPrefsContextValue['setPref']>((key, value) => {
    setPrefs((current) => {
      const next = { ...current, [key]: value };
      persist(next);
      return next;
    });
  }, [persist]);

  const resetPrefs = useCallback(() => {
    setPrefs(DEFAULTS);
    persist(DEFAULTS);
  }, [persist]);

  const value = useMemo(() => ({ prefs, setPref, resetPrefs }), [prefs, setPref, resetPrefs]);

  return <ReadingPrefsContext.Provider value={value}>{children}</ReadingPrefsContext.Provider>;
};

export const useReadingPrefs = () => {
  const context = useContext(ReadingPrefsContext);
  if (!context) throw new Error('useReadingPrefs must be used within a ReadingPrefsProvider');
  return context;
};
