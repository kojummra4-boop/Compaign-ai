// Manga data types used by the API service
import {
  MangaItem,
  MangaListResponse,
  MangaDetails,
  MangaDetailsResponse,
  MangaChapter,
} from '../types/manga';
import { getReferrer } from './referrer';

/**
 * API Configuration
 *
 * The manga catalogue lives on two public mirrors:
 * - API_BASE_URL     → lists (popular / carousel)
 * - SEARCH_API_URL   → details, chapters and search
 *
 * Both expect the `Referer` header that `getReferrer()` resolves once per
 * app session.
 */
const API_BASE_URL = 'https://hellscape.vercel.app/api';
const SEARCH_API_URL = 'https://heavenscape.vercel.app/api';

/** Popular list is identical for everyone — cache it for the session. */
let popularCache: MangaItem[] | null = null;

const withReferer = async () => ({ Referer: await getReferrer() });

/**
 * Some mirror responses contain stray control characters, so always read the
 * body as text and parse it ourselves instead of relying on response.json().
 */
const parseJson = async <T,>(response: Response): Promise<T> => {
  const raw = await response.text();
  return JSON.parse(raw) as T;
};

export const mangaApi = {
  /**
   * Fetch the popular manga catalogue (40 titles).
   * Pass `force` to bypass the in-memory cache.
   */
  async fetchPopularManga(limit?: number, force = false): Promise<MangaItem[]> {
    if (!force && popularCache) {
      return typeof limit === 'number' ? popularCache.slice(0, limit) : popularCache;
    }

    const response = await fetch(`${API_BASE_URL}/manga/popular`, {
      headers: await withReferer(),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await parseJson<MangaListResponse>(response);
    const items = data.result || [];

    popularCache = items;
    return typeof limit === 'number' ? items.slice(0, Math.max(limit, 0)) : items;
  },

  /** Load full metadata for one manga, including its chapter lists. */
  async fetchMangaDetails(id: string): Promise<MangaDetails | null> {
    const response = await fetch(`${SEARCH_API_URL}/manga/id/${id}`, {
      headers: await withReferer(),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await parseJson<MangaDetailsResponse>(response);

    return data.result || null;
  },

  /** Load the page image URLs for one translated chapter. */
  async fetchMangaChapter(id: string, chapter: string): Promise<MangaChapter> {
    const response = await fetch(`${SEARCH_API_URL}/manga/read/${id}/sub/${chapter}`, {
      headers: await withReferer(),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    return parseJson<MangaChapter>(response);
  },

  /** Text search by title. */
  async searchMangaByQuery(query: string): Promise<MangaItem[]> {
    const formattedQuery = query.trim().replace(/\s+/g, '+');

    const response = await fetch(`${SEARCH_API_URL}/manga/search/${formattedQuery}`, {
      headers: await withReferer(),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await parseJson<MangaListResponse>(response);
    return data.result || [];
  },

  /** Browse by one or more genre labels. */
  async searchMangaByFilters(genres: string[]): Promise<MangaItem[]> {
    const formattedGenres = genres.join(',');

    const response = await fetch(`${SEARCH_API_URL}/manga/filters/${formattedGenres}`, {
      headers: await withReferer(),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await parseJson<MangaListResponse>(response);
    return data.result || [];
  },

  /** Combined title + genre search. */
  async searchMangaByQueryAndFilters(query: string, genres: string[]): Promise<MangaItem[]> {
    const formattedQuery = query.trim().replace(/\s+/g, '+');
    const formattedGenres = genres.join(',');

    const response = await fetch(`${SEARCH_API_URL}/manga/filters/${formattedGenres}/${formattedQuery}`, {
      headers: await withReferer(),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await parseJson<MangaListResponse>(response);
    return data.result || [];
  },
};

export default mangaApi;
