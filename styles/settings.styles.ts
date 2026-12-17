import { StyleSheet } from 'react-native';
import Colors, { TAB_BAR_SPACE } from '../constants/Colors';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: TAB_BAR_SPACE + 20,
  },

  // ── Header ───────────────────────────────────────────────────────────
  header: {
    paddingTop: 12,
    marginBottom: 22,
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

  // ── Sections ─────────────────────────────────────────────────────────
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 10,
    marginLeft: 4,
  },
  group: {
    overflow: 'hidden',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.borderSoft,
    marginHorizontal: 14,
  },

  // ── Preference selectors ─────────────────────────────────────────────
  prefBlock: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  prefTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  prefSubtitle: {
    color: Colors.textMuted,
    fontSize: 11.5,
    marginTop: 2,
  },
  prefChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },

  // ── Footer ───────────────────────────────────────────────────────────
  footer: {
    alignItems: 'center',
    marginTop: 6,
  },
  footerText: {
    color: Colors.textDim,
    fontSize: 11.5,
    fontWeight: '600',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  footerSub: {
    color: Colors.textDim,
    fontSize: 10.5,
    marginTop: 4,
    textAlign: 'center',
  },
});
