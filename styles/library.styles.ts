import { Dimensions, StyleSheet } from 'react-native';
import Colors, { Radii, TAB_BAR_SPACE } from '../constants/Colors';

const { width: SCREEN_W } = Dimensions.get('window');
const GRID_GAP = 14;
export const LIBRARY_CARD_WIDTH = (SCREEN_W - 40 - GRID_GAP) / 2;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: TAB_BAR_SPACE + 16,
  },

  // ── Header ───────────────────────────────────────────────────────────
  header: {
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

  // ── Stats row ────────────────────────────────────────────────────────
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18,
  },
  statCard: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statValue: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },

  // ── Segmented control ────────────────────────────────────────────────
  segmented: {
    flexDirection: 'row',
    marginTop: 18,
    padding: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.glass,
  },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: Radii.pill,
  },
  segmentActive: {
    backgroundColor: Colors.accent,
  },
  segmentText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  segmentTextActive: {
    color: Colors.bg,
    fontWeight: '800',
  },
  segmentBadge: {
    minWidth: 20,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  segmentBadgeActive: {
    backgroundColor: 'rgba(8,10,15,0.16)',
  },
  segmentBadgeText: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '800',
  },
  segmentBadgeTextActive: {
    color: Colors.bg,
  },

  // ── Continue reading rail (history tab) ──────────────────────────────
  railSection: {
    marginTop: 22,
  },
  railTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  rail: {
    marginHorizontal: -20,
  },
  railContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  continueCard: {
    width: 128,
  },
  continueCover: {
    height: 128 * 1.36,
    borderRadius: Radii.md,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueTitle: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
  },
  continueMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 3,
  },
  continueMeta: {
    color: Colors.textMuted,
    fontSize: 11,
    flexShrink: 1,
  },
  continuePercent: {
    color: Colors.accent,
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 6,
  },
  progressTrackSmall: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
  },
  progressFillSmall: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.accent,
  },

  // ── History list ─────────────────────────────────────────────────────
  groupHeader: {
    color: Colors.accent,
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 18,
    marginBottom: 10,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginBottom: 10,
  },
  historyCover: {
    width: 50,
    height: 70,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  historyTitle: {
    color: Colors.text,
    fontSize: 13.5,
    fontWeight: '700',
  },
  historyMeta: {
    color: Colors.textMuted,
    fontSize: 11.5,
    marginTop: 3,
  },
  historyProgressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
    marginTop: 8,
  },
  historyProgressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.accent,
  },
  historyTime: {
    color: Colors.textDim,
    fontSize: 10.5,
    marginTop: 5,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,107,129,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,107,129,0.22)',
  },

  // ── Bookmarks grid ───────────────────────────────────────────────────
  gridSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 12,
  },
  gridTitle: {
    color: Colors.text,
    fontSize: 17,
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

  // ── Reading preferences footer ───────────────────────────────────────
  prefsCard: {
    marginTop: 24,
    padding: 16,
  },
  prefsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  prefsTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  prefsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  prefsLinkText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  prefsLabel: {
    color: Colors.textMuted,
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 1.1,
    marginTop: 14,
    marginBottom: 8,
  },
  prefsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  // ── States ───────────────────────────────────────────────────────────
  emptyWrap: {
    marginTop: 22,
  },
  loaderWrap: {
    paddingVertical: 50,
    alignItems: 'center',
  },
});
