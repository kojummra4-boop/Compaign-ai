/**
 * ReadHistoryContext — local reading history and progress.
 *
 * Every chapter you open records the manga, chapter and current page in
 * AsyncStorage so "Continue Reading" works offline and across restarts.
 * No account, no network.
 */
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import localStorage from '../lib/localStorage';

export interface ReadHistoryItem {
  id: string;              // manga id
  chapter: string;         // chapter identifier
  title: string;           // manga title
  thumbnailUrl?: string;
  page?: number;           // current page number (1-based)
  totalPages?: number;     // total pages in chapter
  readAt: number;          // timestamp (epoch ms)
}

interface ReadHistoryContextValue {
  history: ReadHistoryItem[];
  isLoading: boolean;
  addToHistory: (item: Omit<ReadHistoryItem, 'readAt'> & { readAt?: number }) => Promise<void>;
  removeFromHistory: (mangaId: string, chapter: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  getChaptersForManga: (mangaId: string) => ReadHistoryItem[];
  getLastReadChapter: (mangaId: string) => ReadHistoryItem | null;
  reloadFromLocal: () => Promise<void>;
}

const ReadHistoryContext = createContext<ReadHistoryContextValue | undefined>(undefined);

const sortHistory = (items: ReadHistoryItem[]) => [...items].sort((a, b) => b.readAt - a.readAt);

export const ReadHistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [history, setHistory] = useState<ReadHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const historyRef = useRef<ReadHistoryItem[]>([]);

  useEffect(() => {
    historyRef.current = history;
  }, [history]);

  const reloadFromLocal = useCallback(async () => {
    try {
      const items = await localStorage.getReadHistory();
      setHistory(sortHistory(items));
    } catch (err) {
      console.error('[ReadHistory] Failed to load local history:', err);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await reloadFromLocal();
      setIsLoading(false);
    })();
  }, [reloadFromLocal]);

  const persistLocally = useCallback(async (items: ReadHistoryItem[]) => {
    await localStorage.setReadHistory(items);
  }, []);

  const addToHistory = useCallback(
    async (item: Omit<ReadHistoryItem, 'readAt'> & { readAt?: number }) => {
      const readAt = item.readAt ?? Date.now();
      const rawTotalPages = Number.isFinite(item.totalPages) ? Math.max(0, Math.round(item.totalPages as number)) : 0;
      const rawPage = Number.isFinite(item.page) ? Math.round(item.page as number) : 0;
      const totalPages = rawTotalPages;
      const page = totalPages > 0 ? Math.min(Math.max(rawPage || 1, 1), totalPages) : Math.max(rawPage, 0);

      const existing = historyRef.current.find(
        (entry) => entry.id === item.id && entry.chapter === item.chapter,
      );
      const updatedEntry: ReadHistoryItem = existing
        ? { ...existing, ...item, readAt, page, totalPages }
        : { ...item, readAt, page, totalPages };

      setHistory((prev) => {
        const idx = prev.findIndex((entry) => entry.id === item.id && entry.chapter === item.chapter);
        const updated = idx >= 0 ? prev.map((entry, i) => (i === idx ? updatedEntry : entry)) : [...prev, updatedEntry];
        const sorted = sortHistory(updated);
        historyRef.current = sorted;
        void persistLocally(sorted);
        return sorted;
      });
    },
    [persistLocally],
  );

  const removeFromHistory = useCallback(
    async (mangaId: string, chapter: string) => {
      const updated = historyRef.current.filter(
        (item) => !(item.id === mangaId && item.chapter === chapter),
      );
      historyRef.current = updated;
      setHistory(updated);
      await persistLocally(updated);
    },
    [persistLocally],
  );

  const clearHistory = useCallback(async () => {
    historyRef.current = [];
    setHistory([]);
    await persistLocally([]);
  }, [persistLocally]);

  const getChaptersForManga = useCallback(
    (mangaId: string) => historyRef.current.filter((item) => item.id === mangaId),
    [],
  );

  const getLastReadChapter = useCallback((mangaId: string) => {
    const chapters = historyRef.current.filter((item) => item.id === mangaId);
    if (chapters.length === 0) return null;
    return sortHistory(chapters)[0];
  }, []);

  const value = useMemo<ReadHistoryContextValue>(
    () => ({
      history,
      isLoading,
      addToHistory,
      removeFromHistory,
      clearHistory,
      getChaptersForManga,
      getLastReadChapter,
      reloadFromLocal,
    }),
    [
      history,
      isLoading,
      addToHistory,
      removeFromHistory,
      clearHistory,
      getChaptersForManga,
      getLastReadChapter,
      reloadFromLocal,
    ],
  );

  return <ReadHistoryContext.Provider value={value}>{children}</ReadHistoryContext.Provider>;
};

export const useReadHistory = () => {
  const ctx = useContext(ReadHistoryContext);
  if (!ctx) throw new Error('useReadHistory must be used within a ReadHistoryProvider');
  return ctx;
};
