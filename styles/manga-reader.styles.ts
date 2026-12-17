import { Dimensions, StyleSheet } from 'react-native';
import Colors, { Radii } from '../constants/Colors';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const READER_PAGE_WIDTH = SCREEN_WIDTH;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  readingArea: {
    flex: 1,
  },

  // ── Loading / error ──────────────────────────────────────────────────
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
    paddingHorizontal: 28,
  },
  loadingText: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 14,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bg,
    paddingHorizontal: 28,
  },
  errorText: {
    color: Colors.text,
    fontSize: 14.5,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 14,
    lineHeight: 21,
  },
  errorActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },
  errorButtonPrimary: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accent,
  },
  errorButtonPrimaryText: {
    color: Colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
  errorButtonSecondary: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  errorButtonSecondaryText: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: '700',
  },

  // ── Top controls ─────────────────────────────────────────────────────
  topBar: {
    zIndex: 10,
    backgroundColor: 'rgba(8,10,15,0.92)',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 8,
  },
  roundButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chapterInfo: {
    flex: 1,
    marginHorizontal: 12,
  },
  mangaTitle: {
    color: Colors.text,
    fontSize: 13.5,
    fontWeight: '700',
  },
  chapterTitle: {
    color: Colors.textMuted,
    fontSize: 11.5,
    marginTop: 2,
    fontWeight: '600',
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 9,
    gap: 10,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.12)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.accent,
  },
  progressLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    minWidth: 62,
    textAlign: 'right',
  },

  // ── Vertical pages ───────────────────────────────────────────────────
  scrollContainer: {
    paddingBottom: 96,
  },
  pageContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageImage: {
    width: '100%',
  },

  // ── Paged (single page) mode ─────────────────────────────────────────
  pagedPage: {
    width: READER_PAGE_WIDTH,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagedImage: {
    width: '100%',
    height: '100%',
  },
  pageLoader: {
    position: 'absolute',
  },

  // ── Bottom chapter navigation ────────────────────────────────────────
  bottomBar: {
    position: 'absolute',
    left: 14,
    right: 14,
    flexDirection: 'row',
    gap: 10,
  },
  navPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(13,17,25,0.94)',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
  navPillNext: {
    justifyContent: 'flex-end',
  },
  navPillDisabled: {
    opacity: 0.35,
  },
  navTextWrap: {
    flexShrink: 1,
  },
  navTextWrapRight: {
    alignItems: 'flex-end',
  },
  navCaption: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  navTitle: {
    color: Colors.text,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 1,
  },
  navTitleAccent: {
    color: Colors.accent,
  },

  // ── Reader settings sheet ────────────────────────────────────────────
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 26,
    backgroundColor: 'rgba(13,17,25,0.98)',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '800',
  },
  sheetClose: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  settingLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 18,
    marginBottom: 10,
  },
  settingRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  sheetNote: {
    color: Colors.textDim,
    fontSize: 11.5,
    lineHeight: 17,
    marginTop: 18,
  },
  pageIndicator: {
    position: 'absolute',
    alignSelf: 'center',
    top: 10,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(8,10,15,0.72)',
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  pageIndicatorText: {
    color: Colors.text,
    fontSize: 11.5,
    fontWeight: '700',
  },
});
