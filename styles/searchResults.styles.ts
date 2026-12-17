import { Dimensions, StyleSheet } from 'react-native';
import Colors, { Radii } from '../constants/Colors';

const { width: SCREEN_W } = Dimensions.get('window');
const GRID_GAP = 14;
export const SEARCH_GRID_CARD_WIDTH = (SCREEN_W - 40 - GRID_GAP) / 2;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  // ── Top bar ──────────────────────────────────────────────────────────
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 8,
  },
  titleWrap: {
    flex: 1,
  },
  pageTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  pageSubtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },

  // ── Editable search bar ──────────────────────────────────────────────
  searchBar: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    paddingHorizontal: 14,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    marginLeft: 8,
    paddingVertical: 0,
  },
  searchButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
  },

  // ── Active filter summary ────────────────────────────────────────────
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 8,
  },
  filterChips: {
    flex: 1,
  },
  filterChipsContent: {
    gap: 8,
    alignItems: 'center',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    height: 30,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(255,107,129,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,107,129,0.30)',
  },
  resetText: {
    color: Colors.danger,
    fontSize: 11.5,
    fontWeight: '700',
  },

  // ── Sort row ─────────────────────────────────────────────────────────
  sortLabel: {
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 18,
    marginBottom: 10,
    letterSpacing: 0.4,
  },
  sortRow: {
    gap: 8,
  },
  sortRowContent: {
    gap: 8,
  },

  // ── Grid ─────────────────────────────────────────────────────────────
  gridHeader: {
    marginTop: 20,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gridTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  gridCount: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  columnWrapper: {
    gap: GRID_GAP,
    marginBottom: 20,
  },

  // ── States ───────────────────────────────────────────────────────────
  loaderWrap: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  loaderText: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 12,
  },
  emptyWrap: {
    marginTop: 28,
  },
});
