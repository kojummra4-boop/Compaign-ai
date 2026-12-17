import { Dimensions, StyleSheet } from 'react-native';
import Colors, { Radii, TAB_BAR_SPACE } from '../constants/Colors';

const { width: SCREEN_W } = Dimensions.get('window');

export const GRID_GAP = 14;
export const GRID_CARD_WIDTH = (SCREEN_W - 40 - GRID_GAP) / 2;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: TAB_BAR_SPACE + 12,
  },

  // ── Header ───────────────────────────────────────────────────────────
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  eyebrow: {
    color: Colors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2.2,
    marginBottom: 6,
  },
  title: {
    color: Colors.text,
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 4,
  },

  // ── Search bar ───────────────────────────────────────────────────────
  searchWrap: {
    marginTop: 18,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 16,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
    overflow: 'hidden',
  },
  searchBarFocused: {
    borderColor: 'rgba(185,216,255,0.45)',
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14.5,
    marginLeft: 10,
    paddingVertical: 0,
  },
  searchClear: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  searchSubmit: {
    marginLeft: 8,
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
  },

  // ── Suggestions ──────────────────────────────────────────────────────
  suggestions: {
    marginTop: 10,
    paddingVertical: 4,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  suggestionCover: {
    width: 34,
    height: 46,
    borderRadius: 8,
    backgroundColor: Colors.surfaceAlt,
  },
  suggestionTitle: {
    flex: 1,
    color: Colors.text,
    fontSize: 13.5,
    fontWeight: '600',
    marginLeft: 12,
  },
  suggestionMeta: {
    color: Colors.textDim,
    fontSize: 11,
    marginRight: 6,
  },

  // ── Genre chips ──────────────────────────────────────────────────────
  genreRail: {
    marginTop: 18,
    marginHorizontal: -20,
  },
  genreRailContent: {
    paddingHorizontal: 20,
    gap: 8,
  },

  // ── Results header ───────────────────────────────────────────────────
  resultsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 12,
  },
  resultsTitle: {
    color: Colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  resultsCount: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  clearFilters: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    height: 30,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(255,107,129,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,107,129,0.30)',
  },
  clearFiltersText: {
    color: Colors.danger,
    fontSize: 11.5,
    fontWeight: '700',
  },
  sortRail: {
    marginHorizontal: -20,
    marginBottom: 16,
  },
  sortRailContent: {
    paddingHorizontal: 20,
    gap: 8,
  },

  // ── Grid ─────────────────────────────────────────────────────────────
  columnWrapper: {
    gap: GRID_GAP,
    marginBottom: 20,
  },
  cardSkeleton: {
    marginBottom: 20,
  },
  skeletonCover: {
    width: '100%',
    height: GRID_CARD_WIDTH * 1.46,
    borderRadius: Radii.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  skeletonLine: {
    height: 11,
    width: '70%',
    borderRadius: 6,
    backgroundColor: Colors.surface,
    marginTop: 9,
  },

  // ── States ───────────────────────────────────────────────────────────
  emptyWrap: {
    paddingTop: 8,
  },
  footerLoader: {
    paddingVertical: 22,
  },
});
