/**
 * ReadlistContext — local bookmarks, no account required.
 *
 * Everything is stored on the device through AsyncStorage (localStorage.ts).
 * A bookmark is saved the instant you tap the button and is there next launch.
 */
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import localStorage from '../lib/localStorage';

export interface ReadlistItem {
  id: string;
  title: string;
  thumbnailUrl?: string;
  dateAdded: number;
}

interface ReadlistContextValue {
  readlist: ReadlistItem[];
  isLoading: boolean;
  isInReadlist: (id: string) => boolean;
  toggleReadlist: (item: { id: string; title: string; thumbnail?: string }) => Promise<void>;
  removeFromReadlist: (id: string) => Promise<void>;
  clearReadlist: () => Promise<void>;
  reloadFromLocal: () => Promise<void>;
  sortReadlist: (by: 'recent' | 'name') => void;
}

const ReadlistContext = createContext<ReadlistContextValue | undefined>(undefined);

const sortReadlistItems = (items: ReadlistItem[], by: 'recent' | 'name'): ReadlistItem[] => {
  const sorted = [...items];
  if (by === 'recent') {
    sorted.sort((a, b) => b.dateAdded - a.dateAdded);
  } else {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  }
  return sorted;
};

export const ReadlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [readlist, setReadlist] = useState<ReadlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent');

  const reloadFromLocal = useCallback(async () => {
    try {
      const items = await localStorage.getReadlist();
      setReadlist(sortReadlistItems(items, 'recent'));
    } catch (err) {
      console.error('[Readlist] Failed to load local bookmarks:', err);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await reloadFromLocal();
      setIsLoading(false);
    })();
  }, [reloadFromLocal]);

  const persist = useCallback(async (items: ReadlistItem[]) => {
    await localStorage.setReadlist(items);
  }, []);

  const isInReadlist = useCallback(
    (id: string) => readlist.some((item) => item.id === id),
    [readlist],
  );

  const removeFromReadlist = useCallback(
    async (id: string) => {
      const updated = readlist.filter((item) => item.id !== id);
      setReadlist(updated);
      await persist(updated);
    },
    [readlist, persist],
  );

  const toggleReadlist = useCallback(
    async (item: { id: string; title: string; thumbnail?: string }) => {
      const existing = readlist.find((entry) => entry.id === item.id);
      if (existing) {
        await removeFromReadlist(item.id);
        return;
      }

      const newEntry: ReadlistItem = {
        id: item.id,
        title: item.title || 'Unknown Manga',
        thumbnailUrl: item.thumbnail || '',
        dateAdded: Date.now(),
      };
      const updated = [newEntry, ...readlist];
      setReadlist(updated);
      await persist(updated);
    },
    [readlist, persist, removeFromReadlist],
  );

  const clearReadlist = useCallback(async () => {
    setReadlist([]);
    await persist([]);
  }, [persist]);

  const sortReadlist = useCallback(
    (by: 'recent' | 'name') => {
      setSortBy(by);
      setReadlist((current) => sortReadlistItems(current, by));
    },
    [],
  );

  const value = useMemo<ReadlistContextValue>(
    () => ({
      readlist,
      isLoading,
      isInReadlist,
      toggleReadlist,
      removeFromReadlist,
      clearReadlist,
      reloadFromLocal,
      sortReadlist,
    }),
    [
      readlist,
      isLoading,
      isInReadlist,
      toggleReadlist,
      removeFromReadlist,
      clearReadlist,
      reloadFromLocal,
      sortReadlist,
      sortBy,
    ],
  );

  return <ReadlistContext.Provider value={value}>{children}</ReadlistContext.Provider>;
};

export const useReadlist = () => {
  const context = useContext(ReadlistContext);
  if (!context) {
    throw new Error('useReadlist must be used within a ReadlistProvider');
  }
  return context;
};
