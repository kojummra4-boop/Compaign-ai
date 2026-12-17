/**
 * Small shared helpers for manga screens.
 *
 * Keeping the title fallback, genre list and formatting in one place means
 * every screen shows the exact same label for the same title.
 */

import { MangaItem } from '../types/manga';

/** Prefer the English title, then the original, then a safe fallback. */
export const displayTitle = (item?: { englishName?: string | null; title?: string | null } | null): string => {
  if (!item) return 'Unknown manga';
  const english = item.englishName?.trim();
  const original = item.title?.trim();
  return english || original || 'Unknown manga';
};

/** Normalise an API item into the shape the UI expects. */
export const normalizeManga = (item: Partial<MangaItem> & { id?: string | number }): MangaItem => {
  const title = displayTitle(item);
  return {
    id: item.id != null ? String(item.id) : String(Math.random()),
    title: item.title?.trim() || title,
    englishName: item.englishName?.trim() || title,
    thumbnail: item.thumbnail || '',
    summary: item.summary || null,
    score: typeof item.score === 'number' ? item.score : null,
    status: item.status || null,
    chapters: item.chapters || null,
    chapterCount: resolveChapterCount(item),
    latestChapter: resolveLatestChapter(item),
    subCount: typeof item.subCount === 'number' ? item.subCount : null,
    countryOfOrigin: item.countryOfOrigin || null,
  };
};

/** Pull a numeric translated-chapter count out of any endpoint shape. */
export const resolveChapterCount = (
  item: Partial<MangaItem> & { chapters?: MangaItem['chapters'] },
): number | null => {
  const sub = item.chapters?.sub;
  if (typeof sub === 'number' && sub > 0) return sub;
  if (Array.isArray(sub) && sub.length > 0) return sub.length;
  if (typeof item.chapterCount === 'number' && item.chapterCount > 0) return item.chapterCount;
  if (typeof item.subCount === 'number' && item.subCount > 0) return item.subCount;
  return null;
};

/** Newest chapter number when the endpoint gives us the chapter list. */
export const resolveLatestChapter = (
  item: Partial<MangaItem> & { chapters?: MangaItem['chapters'] },
): number | null => {
  const sub = item.chapters?.sub;
  if (!Array.isArray(sub) || sub.length === 0) return null;
  const latest = Math.max(...sub.map((value) => parseFloat(String(value))).filter(Number.isFinite));
  return Number.isFinite(latest) ? latest : null;
};

/** "12 chapters" style label, or null when the count is unknown. */
export const chapterCountLabel = (item: MangaItem): string | null => {
  const count = resolveChapterCount(item);
  if (count == null) return null;
  return `${count} chapter${count === 1 ? '' : 's'}`;
};

/** Popular list sorted by score, highest first. */
export const sortByScore = (items: MangaItem[]): MangaItem[] =>
  [...items].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

/** Newest activity first: latest chapter number, falling back to chapter count. */
export const sortByLatest = (items: MangaItem[]): MangaItem[] =>
  [...items].sort((a, b) => {
    const aWeight = a.latestChapter ?? a.chapterCount ?? 0;
    const bWeight = b.latestChapter ?? b.chapterCount ?? 0;
    return bWeight - aWeight;
  });

/** Most translated chapters first. */
export const sortByChapters = (items: MangaItem[]): MangaItem[] =>
  [...items].sort((a, b) => (b.chapterCount ?? 0) - (a.chapterCount ?? 0));

/** Alphabetical by display title. */
export const sortByTitle = (items: MangaItem[]): MangaItem[] =>
  [...items].sort((a, b) => displayTitle(a).localeCompare(displayTitle(b)));

export type MangaSort = 'popular' | 'rating' | 'chapters' | 'latest' | 'az';

export const applySort = (items: MangaItem[], sort: MangaSort): MangaItem[] => {
  switch (sort) {
    case 'rating':
      return sortByScore(items);
    case 'chapters':
      return sortByChapters(items);
    case 'latest':
      return sortByLatest(items);
    case 'az':
      return sortByTitle(items);
    default:
      return items;
  }
};

export const SORT_OPTIONS: { id: MangaSort; label: string; icon: string }[] = [
  { id: 'popular', label: 'Popular', icon: 'fire' },
  { id: 'rating', label: 'Top Rated', icon: 'star-outline' },
  { id: 'latest', label: 'Latest', icon: 'clock-outline' },
  { id: 'chapters', label: 'Most Chapters', icon: 'format-list-numbered' },
  { id: 'az', label: 'A–Z', icon: 'sort-alphabetical-ascending' },
];

/** De-duplicate by id while keeping the first occurrence. */
export const uniqueById = (items: MangaItem[]): MangaItem[] => {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
};

/**
 * Curated genre list for browsing and filtering.
 * The API expects the human-readable label, so `label` is what we send.
 */
export const MANGA_GENRES: { id: string; label: string; icon: string }[] = [
  { id: 'action', label: 'Action', icon: 'sword' },
  { id: 'adventure', label: 'Adventure', icon: 'hiking' },
  { id: 'comedy', label: 'Comedy', icon: 'emoticon-happy-outline' },
  { id: 'drama', label: 'Drama', icon: 'drama-masks' },
  { id: 'fantasy', label: 'Fantasy', icon: 'auto-fix' },
  { id: 'romance', label: 'Romance', icon: 'heart-outline' },
  { id: 'horror', label: 'Horror', icon: 'ghost-outline' },
  { id: 'mystery', label: 'Mystery', icon: 'magnify' },
  { id: 'psychological', label: 'Psychological', icon: 'brain' },
  { id: 'thriller', label: 'Thriller', icon: 'timer-sand' },
  { id: 'shounen', label: 'Shounen', icon: 'flash' },
  { id: 'seinen', label: 'Seinen', icon: 'account' },
  { id: 'shoujo', label: 'Shoujo', icon: 'flower-outline' },
  { id: 'josei', label: 'Josei', icon: 'account-heart-outline' },
  { id: 'slice-of-life', label: 'Slice of Life', icon: 'food-apple-outline' },
  { id: 'school', label: 'School', icon: 'school-outline' },
  { id: 'supernatural', label: 'Supernatural', icon: 'weather-night' },
  { id: 'martial-arts', label: 'Martial Arts', icon: 'karate' },
  { id: 'historical', label: 'Historical', icon: 'book-open-page-variant-outline' },
  { id: 'sci-fi', label: 'Sci-Fi', icon: 'rocket-outline' },
  { id: 'mecha', label: 'Mecha', icon: 'robot-outline' },
  { id: 'magic', label: 'Magic', icon: 'magic-staff' },
  { id: 'sports', label: 'Sports', icon: 'basketball' },
  { id: 'super-power', label: 'Super Power', icon: 'lightning-bolt-outline' },
  { id: 'game', label: 'Game', icon: 'gamepad-variant-outline' },
  { id: 'harem', label: 'Harem', icon: 'account-multiple-outline' },
  { id: 'manhwa', label: 'Manhwa', icon: 'book-open-variant' },
  { id: 'manhua', label: 'Manhua', icon: 'book-open-outline' },
  { id: 'webtoons', label: 'Webtoons', icon: 'web' },
  { id: 'reincarnation', label: 'Reincarnation', icon: 'refresh' },
  { id: 'isekai', label: 'Isekai', icon: 'transit-transfer' },
  { id: 'vampire', label: 'Vampire', icon: 'needle' },
  { id: 'tragedy', label: 'Tragedy', icon: 'emoticon-sad-outline' },
  { id: 'mature', label: 'Mature', icon: 'alert-circle-outline' },
  { id: 'one-shot', label: 'One Shot', icon: 'numeric-1-circle-outline' },
];

/** Shorten long synopses without cutting a word in half. */
export const truncate = (text: string, max = 180): string => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 0 ? lastSpace : max)}…`;
};

/** Chapter numbers arrive as strings ("200.5"); keep them readable. */
export const formatChapter = (chapter: string): string => chapter.trim();
