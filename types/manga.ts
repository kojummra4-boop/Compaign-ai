export interface MangaItem {
  id: string;
  title: string;
  englishName?: string | null;
  thumbnail?: string;
  /** Short blurb returned by the list endpoints. */
  summary?: string | null;
  /** Community score (0–10) when available. */
  score?: number | null;
  /** Publication status, e.g. "Releasing" / "Finished". */
  status?: string | null;
  /**
   * Chapter counters. The popular endpoint returns numeric counters while
   * search / filter endpoints return full chapter arrays.
   */
  chapters?: { sub?: number | string[] | null; raw?: number | string[] | null } | null;
  /** Number of translated chapters (derived from `chapters.sub` or `subCount`). */
  chapterCount?: number | null;
  /** Newest translated chapter number when the endpoint returns a chapter list. */
  latestChapter?: number | null;
  /** Translation count on search / filter results. */
  subCount?: number | null;
  /** Origin country code, e.g. "JP", "KR". */
  countryOfOrigin?: string | null;
}

export interface MangaListResponse {
  result: MangaItem[];
}

export interface MangaChapterList {
  sub: string[];
  raw: string[];
}

export interface MangaDetails extends MangaItem {
  nativeName?: string | null;
  description?: string | null;
  genres?: string[];
  countryOfOrigin?: string | null;
  subCount?: number | null;
  rawCount?: number | null;
  chapters?: MangaChapterList;
}

export interface MangaDetailsResponse {
  result: MangaDetails | null;
}

export interface MangaChapter {
  name: string;
  description: string;
  thumbnail: string;
  pages: string[];
  chapters: MangaChapterList;
}
