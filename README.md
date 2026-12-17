# KAIZEN — Manga Reader

A premium, manga-only reading app built with **Expo (React Native) + TypeScript**, redesigned with a dark **Liquid Glass** interface.

> The original Kaizen app mixed manga reading with anime streaming. This edition removes all streaming features and focuses only on discovering and reading manga.

## Features

### Working (real data & real storage)

- **Home** — featured hero carousel, continue reading, trending, recommended, top rated, recently updated
- **Explore** — live search with suggestions, genre filters, sorting, 2-column cover grid
- **Manga Details** — cover, status, score, genres, synopsis, chapter search, chapter ranges, ascending/descending sort
- **Manga Reader** — vertical scroll mode with pinch/double-tap zoom and pan, page mode, reader settings (canvas colour, page fit, progress bar), previous/next chapter
- **Bookmarks** — saved locally on device, grouped in Library → Bookmarks
- **Reading History & Progress** — saved locally, grouped by Today / Yesterday / This Week / Earlier, with Continue Reading
- **Downloads screen** — real image cache size, clear cache action, saved chapters list driven by local storage (empty until downloads ship)
- **Library** — bookmarks, history, continue reading, quick reading preferences
- **Settings** — reading preferences, storage management, library data cleanup, app info
- **No account required** — no login, no sign-up, no cloud calls

### UI placeholders (Phase 1)

- **Offline chapter downloads** — the Download button on Manga Details and the Downloads screen are ready, but there is no chapter download engine yet. No fake downloads are shown. The Downloads screen still shows the real image cache size and a working "Clear image cache" action.

## Tech stack

- Expo SDK 52 / React Native 0.76
- Expo Router (file-based navigation)
- TypeScript (strict)
- AsyncStorage for local data
- expo-image with Referer headers for covers and pages
- react-native-gesture-handler + react-native-reanimated for reader zoom
- expo-linear-gradient for glass surfaces (no runtime blur — fast on low-end Android)

## Getting started

Requirements: Node.js 18+ and the Expo Go app (or an Android development build).

```bash
npm install
npx expo start -c
```

Scan the QR code with Expo Go on Android. No `.env` file is needed.

## Project structure

```
app/
  _layout.tsx            Root providers (local data + reader prefs) and stack
  index.tsx              Redirects to Home
  +not-found.tsx         404 screen
  searchResults.tsx      Manga search results
  manga-reader.tsx       Full-screen reader
  (tabs)/
    _layout.tsx          Floating Liquid Glass bottom navigation
    home.tsx             Home
    explore.tsx          Explore / search / genres
    downloads.tsx        Downloads & storage
    library.tsx          Bookmarks & reading history
    settings.tsx         Preferences & app info
    manga-details.tsx    Manga details
components/              GlassPanel, MangaCoverCard, KaizenLogo, Chip, etc.
contexts/                Readlist, ReadHistory, ReadingPrefs, Downloads (local)
lib/                     api.ts (manga API), manga.ts helpers, localStorage.ts, referrer.ts, imageCacheService.ts
styles/                  Per-screen StyleSheet files
constants/Colors.ts      Liquid Glass design tokens
types/manga.ts           Manga API types
```

## Data sources

Manga catalogue, details, chapters and search results come from public manga APIs (`hellscape.vercel.app` and `heavenscape.vercel.app`). An internet connection is required for discovery and reading. Bookmarks, history and reader preferences work offline.

## Disclaimer

This app does not host or store any manga. All titles, covers and chapter images are loaded from publicly available third-party APIs.
