import { Dimensions, StyleSheet } from 'react-native';
import Colors, { Radii, TAB_BAR_SPACE } from '../constants/Colors';

const { width: SCREEN_W } = Dimensions.get('window');

export const HERO_WIDTH = SCREEN_W - 40;
export const RAIL_CARD_WIDTH = 132;
export const WIDE_CARD_WIDTH = (SCREEN_W - 40 - 12) / 2;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    paddingBottom: TAB_BAR_SPACE + 12,
  },

  // ── Top bar ──────────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  // ── Featured hero ────────────────────────────────────────────────────
  heroList: {
    marginTop: 20,
  },
  heroRail: {
    paddingHorizontal: 20,
    gap: 12,
  },
  heroCard: {
    width: HERO_WIDTH,
    height: 432,
    borderRadius: Radii.xxl,
    overflow: 'hidden',
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
  },
  heroContent: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 20,
  },
  featuredBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(8,10,15,0.5)',
    borderWidth: 1,
    borderColor: 'rgba(185,216,255,0.35)',
  },
  featuredBadgeText: {
    color: Colors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  heroTitle: {
    color: Colors.text,
    fontSize: 32,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: 0.6,
    marginTop: 12,
  },
  heroSummary: {
    color: 'rgba(245,247,252,0.80)',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  readNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    paddingHorizontal: 22,
    borderRadius: 23,
    backgroundColor: Colors.accent,
    shadowColor: Colors.blue,
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  readNowText: {
    color: Colors.bg,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  heroSaveButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,10,15,0.45)',
    borderWidth: 1,
    borderColor: 'rgba(245,247,252,0.28)',
  },
  heroSaveButtonActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  dots: {
    position: 'absolute',
    right: 22,
    bottom: 26,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(245,247,252,0.35)',
  },
  dotActive: {
    width: 18,
    backgroundColor: Colors.accent,
  },

  // ── Generic section ──────────────────────────────────────────────────
  section: {
    marginTop: 28,
    paddingHorizontal: 20,
  },
  sectionFlush: {
    marginTop: 28,
  },
  sectionHeaderPadded: {
    paddingHorizontal: 20,
  },
  railContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  errorPanel: {
    marginTop: 24,
    marginHorizontal: 20,
  },

  // ── Continue reading cards ───────────────────────────────────────────
  continueCard: {
    width: RAIL_CARD_WIDTH,
  },
  continueCover: {
    height: RAIL_CARD_WIDTH * 1.36,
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

  // ── Recommended wide grid ────────────────────────────────────────────
  wideGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
  },

  // ── Fresh picks list rows ────────────────────────────────────────────
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginBottom: 10,
  },
  listRowCover: {
    width: 44,
    height: 60,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
  },
  listRowInfo: {
    flex: 1,
    marginLeft: 12,
  },
  listRowTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  listRowMeta: {
    color: Colors.textMuted,
    fontSize: 11.5,
    marginTop: 3,
  },
  listRowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent2,
    marginLeft: 10,
  },

  // ── Loading skeletons ────────────────────────────────────────────────
  skeletonHero: {
    marginHorizontal: 20,
    marginTop: 20,
    height: 432,
    borderRadius: Radii.xxl,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  skeletonRow: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
  },
  skeletonCard: {
    width: RAIL_CARD_WIDTH,
    height: RAIL_CARD_WIDTH * 1.46,
    borderRadius: Radii.md,
    backgroundColor: Colors.surface,
  },
});
