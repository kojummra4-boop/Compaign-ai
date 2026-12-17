/**
 * DownloadsContext — local metadata for saved manga chapters.
 *
 * Phase 1 note: there is no chapter download engine yet. This context owns
 * the on-device record of saved chapters (empty until Phase 2 wires the real
 * downloader) and exposes the remove/clear actions the Downloads screen needs.
 *
 * Nothing here fakes a download: a chapter only appears once something
 * actually writes it to localStorage under KEYS.DOWNLOADS.
 */
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import localStorage from '../lib/localStorage';

export interface DownloadedChapter {
  /** `${mangaId}_${chapter}` */
  id: string;
  mangaId: string;
  title: string;
  thumbnailUrl?: string;
  chapter: string;
  pageCount: number;
  sizeBytes: number;
  downloadedAt: number;
}

interface DownloadsContextValue {
  downloads: DownloadedChapter[];
  isLoading: boolean;
  totalSizeBytes: number;
  removeDownload: (id: string) => Promise<void>;
  clearDownloads: () => Promise<void>;
  reloadFromLocal: () => Promise<void>;
}

const DownloadsContext = createContext<DownloadsContextValue | undefined>(undefined);

export const DownloadsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [downloads, setDownloads] = useState<DownloadedChapter[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const reloadFromLocal = useCallback(async () => {
    try {
      const items = await localStorage.getDownloads();
      setDownloads(items as DownloadedChapter[]);
    } catch (err) {
      console.error('[Downloads] Failed to load saved chapters:', err);
    }
  }, []);

  useEffect(() => {
    (async () => {
      await reloadFromLocal();
      setIsLoading(false);
    })();
  }, [reloadFromLocal]);

  const persist = useCallback(async (items: DownloadedChapter[]) => {
    await localStorage.setDownloads(items);
  }, []);

  const removeDownload = useCallback(
    async (id: string) => {
      const updated = downloads.filter((item) => item.id !== id);
      setDownloads(updated);
      await persist(updated);
    },
    [downloads, persist],
  );

  const clearDownloads = useCallback(async () => {
    setDownloads([]);
    await persist([]);
  }, [persist]);

  const totalSizeBytes = useMemo(
    () => downloads.reduce((sum, item) => sum + (item.sizeBytes || 0), 0),
    [downloads],
  );

  const value = useMemo<DownloadsContextValue>(
    () => ({
      downloads,
      isLoading,
      totalSizeBytes,
      removeDownload,
      clearDownloads,
      reloadFromLocal,
    }),
    [downloads, isLoading, totalSizeBytes, removeDownload, clearDownloads, reloadFromLocal],
  );

  return <DownloadsContext.Provider value={value}>{children}</DownloadsContext.Provider>;
};

export const useDownloads = () => {
  const context = useContext(DownloadsContext);
  if (!context) throw new Error('useDownloads must be used within a DownloadsProvider');
  return context;
};
