/**
 * Kaizen — Manga Edition · design tokens
 *
 * Palette and surface rules for the Liquid Glass look:
 *  - deep ink canvas (#080A0F) with a soft cold glow
 *  - translucent white glass panels (7% fill, 12% hairline border)
 *  - one accent: pale ice blue (#B9D8FF) for text/icon highlights
 *  - a deeper blue (#3F7DFF) only for filled primary actions
 *
 * `Colors.dark.*` keeps the original key names so any screen that was not
 * redesigned still renders with the new palette.
 */

const palette = {
  ink: '#080A0F',
  inkElevated: '#10141D',
  surface: '#10141D',
  text: '#F5F7FC',
  textMuted: '#929BAD',
  textDim: '#5C6474',
  ice: '#B9D8FF',
  blue: '#3F7DFF',
  blueDeep: '#2F6BFF',
  gold: '#F5C451',
  green: '#3DDC97',
  danger: '#FF6B81',
};

const Colors = {
  dark: {
    // ── Legacy-compatible keys ────────────────────────────────────────
    primary: palette.ice,
    background: palette.ink,
    secondaryBackground: palette.surface,
    text: palette.text,
    secondaryText: palette.textMuted,
    border: 'rgba(255,255,255,0.12)',
    tint: palette.ice,
    tabIconDefault: palette.textDim,
    tabIconSelected: palette.ice,
    buttonBackground: palette.blueDeep,
    inputBackground: 'rgba(255,255,255,0.06)',
    inputBorder: 'rgba(255,255,255,0.12)',
    placeholderText: palette.textDim,
  },

  // ── Semantic tokens ─────────────────────────────────────────────────
  bg: palette.ink,
  bgElevated: palette.inkElevated,
  surface: palette.surface,
  surfaceAlt: '#151A24',
  glass: 'rgba(255,255,255,0.07)',
  glassSoft: 'rgba(255,255,255,0.045)',
  glassStrong: 'rgba(255,255,255,0.12)',
  border: 'rgba(255,255,255,0.12)',
  borderSoft: 'rgba(255,255,255,0.07)',
  borderStrong: 'rgba(255,255,255,0.20)',
  text: palette.text,
  textMuted: palette.textMuted,
  textDim: palette.textDim,
  accent: palette.ice,
  accentSoft: 'rgba(185,216,255,0.14)',
  accent2: palette.blue,
  accent2Soft: 'rgba(63,125,255,0.20)',
  blue: palette.blue,
  blueDeep: palette.blueDeep,
  gold: palette.gold,
  green: palette.green,
  danger: palette.danger,
  success: palette.green,
  // Gradients (tuples for expo-linear-gradient)
  gradientPrimary: ['#5B93FF', '#2F6BFF'] as const,
  gradientGlass: ['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.03)'] as const,
  gradientGlassSoft: ['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.015)'] as const,
  gradientCover: ['rgba(8,10,15,0.05)', 'rgba(8,10,15,0.55)', 'rgba(8,10,15,0.98)'] as const,
  gradientHero: ['rgba(8,10,15,0.0)', 'rgba(8,10,15,0.45)', 'rgba(8,10,15,0.94)'] as const,
  glowBlue: ['rgba(63,125,255,0.22)', 'rgba(63,125,255,0)'] as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 36,
};

export const Radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 28,
  pill: 999,
};

/** Bottom tab bar height + breathing room, used to pad scroll views. */
export const TAB_BAR_SPACE = 118;

export default Colors;
