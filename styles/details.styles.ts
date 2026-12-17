import { StyleSheet } from 'react-native';
import Colors, { Radii } from '../constants/Colors';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  scrollContent: {
    paddingBottom: 48,
  },

  // ── Hero backdrop ────────────────────────────────────────────────────
  hero: {
    height: 300,
    backgroundColor: Colors.surface,
    overflow: 'hidden',
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  heroTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  // ── Identity block ───────────────────────────────────────────────────
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginTop: -64,
  },
  poster: {
    width: 124,
    height: 182,
    borderRadius: Radii.lg,
    backgroundColor: Colors.surfaceAlt,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    shadowColor: '#000',
    shadowOpacity: 0.55,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 14,
  },
  posterImage: {
    width: '100%',
    height: '100%',
    borderRadius: Radii.lg,
  },
  identityInfo: {
    flex: 1,
    marginLeft: 16,
    paddingBottom: 4,
  },
  title: {
    color: Colors.text,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  nativeTitle: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 10,
  },
  metaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  metaBadgeText: {
    color: Colors.textMuted,
    fontSize: 10.5,
    fontWeight: '600',
  },
  scoreBadge: {
    backgroundColor: 'rgba(245,196,81,0.14)',
    borderColor: 'rgba(245,196,81,0.35)',
  },
  scoreBadgeText: {
    color: Colors.gold,
    fontSize: 11.5,
    fontWeight: '800',
  },

  // ── Actions ──────────────────────────────────────────────────────────
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  readButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    borderRadius: Radii.pill,
    backgroundColor: Colors.accent,
    shadowColor: Colors.blue,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  readButtonText: {
    color: Colors.bg,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  actionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionButtonActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },

  // ── Sections ─────────────────────────────────────────────────────────
  section: {
    paddingHorizontal: 20,
    marginTop: 26,
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  sectionTitleTight: {
    marginBottom: 0,
  },

  // ── Genres ───────────────────────────────────────────────────────────
  genreWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  // ── Synopsis ─────────────────────────────────────────────────────────
  synopsisPanel: {
    padding: 16,
  },
  synopsisText: {
    color: 'rgba(245,247,252,0.82)',
    fontSize: 13.5,
    lineHeight: 21,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 10,
    gap: 3,
  },
  expandButtonText: {
    color: Colors.accent,
    fontSize: 12.5,
    fontWeight: '700',
  },

  // ── Chapters ─────────────────────────────────────────────────────────
  chapterToolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  chapterSearch: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  chapterSearchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 13,
    marginLeft: 6,
    paddingVertical: 0,
  },
  sortToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 40,
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortToggleText: {
    color: Colors.accent,
    fontSize: 12,
    fontWeight: '700',
  },
  rangeRail: {
    marginHorizontal: -20,
    marginBottom: 12,
  },
  rangeRailContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  chapterPanel: {
    paddingHorizontal: 4,
  },
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 56,
  },
  chapterDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderSoft,
    marginHorizontal: 12,
  },
  chapterNumberBox: {
    minWidth: 40,
    height: 36,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  chapterNumberBoxCurrent: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  chapterNumber: {
    color: Colors.text,
    fontSize: 12.5,
    fontWeight: '700',
  },
  chapterNumberCurrent: {
    color: Colors.bg,
  },
  chapterInfo: {
    flex: 1,
    marginLeft: 12,
  },
  chapterTitle: {
    color: Colors.text,
    fontSize: 13.5,
    fontWeight: '600',
  },
  chapterSub: {
    color: Colors.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  chapterSubCurrent: {
    color: Colors.accent,
    fontWeight: '700',
  },
  chapterEmpty: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 24,
  },

  // ── Centered states ──────────────────────────────────────────────────
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: Colors.bg,
  },
  centeredTitle: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 16,
    textAlign: 'center',
  },
  centeredMessage: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    textAlign: 'center',
  },
  centeredActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  primaryButton: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
  },
  primaryButtonText: {
    color: Colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryButton: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryButtonText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  noChaptersPanel: {
    padding: 20,
    alignItems: 'center',
  },
  noChaptersText: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
  },
});
