import { StyleSheet } from 'react-native';
import Colors, { Radii, TAB_BAR_SPACE } from '../constants/Colors';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: TAB_BAR_SPACE + 16,
  },

  // ── Header ───────────────────────────────────────────────────────────
  header: {
    paddingTop: 12,
    marginBottom: 20,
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

  // ── Storage card ─────────────────────────────────────────────────────
  storageCard: {
    padding: 18,
  },
  storageTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storageIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  storageText: {
    flex: 1,
    marginLeft: 12,
  },
  storageLabel: {
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  storageValue: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  storageMeta: {
    color: Colors.textMuted,
    fontSize: 11.5,
    marginTop: 2,
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    marginTop: 16,
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  barLegend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 7,
  },
  barLegendText: {
    color: Colors.textDim,
    fontSize: 10.5,
    fontWeight: '600',
  },
  storageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  storageAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: Radii.pill,
    backgroundColor: Colors.glass,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  storageActionText: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  storageActionDangerText: {
    color: Colors.danger,
  },

  // ── Sections ─────────────────────────────────────────────────────────
  section: {
    marginTop: 26,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  sectionCount: {
    color: Colors.textMuted,
    fontSize: 12,
  },

  // ── Saved chapter rows ───────────────────────────────────────────────
  chapterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginBottom: 10,
  },
  chapterCover: {
    width: 46,
    height: 64,
    borderRadius: 10,
    backgroundColor: Colors.surfaceAlt,
  },
  chapterInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  chapterName: {
    color: Colors.text,
    fontSize: 13.5,
    fontWeight: '700',
  },
  chapterMeta: {
    color: Colors.textMuted,
    fontSize: 11.5,
    marginTop: 3,
  },
  chapterBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 6,
  },
  chapterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(61,220,151,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(61,220,151,0.28)',
  },
  chapterBadgeText: {
    color: Colors.success,
    fontSize: 10,
    fontWeight: '700',
  },
  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,107,129,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,107,129,0.26)',
  },

  // ── Empty state extras ───────────────────────────────────────────────
  emptyWrap: {
    marginTop: 4,
  },
  howItWorks: {
    marginTop: 16,
    padding: 16,
  },
  howTitle: {
    color: Colors.text,
    fontSize: 13.5,
    fontWeight: '700',
    marginBottom: 12,
  },
  howRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  howIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.borderSoft,
  },
  howText: {
    flex: 1,
    color: Colors.textMuted,
    fontSize: 12.5,
    lineHeight: 18,
    marginLeft: 10,
  },

  loaderWrap: {
    paddingVertical: 40,
    alignItems: 'center',
  },
});
