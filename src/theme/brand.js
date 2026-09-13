import { themeConfig } from './theme-config';

// ----------------------------------------------------------------------

/**
 * Mirza brand tokens — the single source of truth for the brand kit.
 *
 * This module holds values only: hex codes, font names, file paths, and the
 * ids that copy is keyed off. All human-readable prose lives in the `design`
 * block of the locale files, so the kit reads in Persian and English alike.
 *
 * The `brandColors` ramp is sampled from the actual mark
 * (`public/brand/mirza-mark.svg`), so these are the values people really
 * see. Neutrals, semantics, and the type scale are read from
 * `theme-config.js`, so the kit cannot drift from the running theme.
 */

// ----------------------------------------------------------------------
// Colour
// ----------------------------------------------------------------------

/**
 * Read from the gradient stops declared in `public/brand/mirza-mark.svg`, in
 * the mark's own reading order: document panel → diagonal fold → circuit side.
 * The vector declares these exactly, so it is the authority; earlier values
 * were sampled from the PNG and drifted (Sky by 70/255 on a channel).
 *
 * Names are brand vocabulary and stay in Latin in both languages, the way
 * swatch names normally do.
 */
export const brandColors = [
  { id: 'ink', name: 'Ink', hex: '#0F172A' },
  { id: 'cobalt', name: 'Cobalt', hex: '#1D4ED8' },
  { id: 'blue', name: 'Tech Blue', hex: '#2563EB' },
  { id: 'sky', name: 'Sky', hex: '#0284C7' },
  { id: 'cyan', name: 'Cyan', hex: '#38BDF8' },
];

/** Runs bottom-left to top-right, matching the mark's own diagonal: Deep Ink -> Royal Cobalt -> Serene Sky. */
export const brandGradient = 'linear-gradient(45deg, #0F172A 0%, #1D4ED8 50%, #0284C7 100%)';

/** Neutral surfaces, pulled straight from the theme's grey ramp. */
export const brandNeutrals = [
  { id: 'paper', name: 'Paper', hex: '#FFFFFF' },
  { id: 'canvas', name: 'Canvas', hex: themeConfig.palette.grey[50] },
  { id: 'hairline', name: 'Hairline', hex: themeConfig.palette.grey[200] },
  { id: 'muted', name: 'Muted', hex: themeConfig.palette.grey[500] },
  { id: 'slate', name: 'Slate', hex: themeConfig.palette.grey[800] },
  { id: 'inkwell', name: 'Ink well', hex: themeConfig.palette.grey[900] },
];

/** Semantic colours as the product actually ships them. */
export const brandSemantics = [
  { id: 'primary', name: 'Primary', hex: themeConfig.palette.primary.main },
  { id: 'info', name: 'Info', hex: themeConfig.palette.info.main },
  { id: 'success', name: 'Success', hex: themeConfig.palette.success.main },
  { id: 'warning', name: 'Warning', hex: themeConfig.palette.warning.main },
  { id: 'error', name: 'Error', hex: themeConfig.palette.error.main },
];

/** Backgrounds every swatch is measured against, for the contrast readings. */
export const contrastSurfaces = {
  light: '#FFFFFF',
  dark: themeConfig.palette.grey[900],
};

// ----------------------------------------------------------------------
// Type
// ----------------------------------------------------------------------

export const brandFonts = [
  {
    id: 'body',
    name: themeConfig.fontFamily.primary,
    specimen: { fa: 'ویس جلسه را بفرست، جزوهٔ تمیز بگیر.', en: 'Send the audio, get clean notes.' },
  },
];

/** Variants worth showing. Real sizes come from the live theme at render. */
export const brandTypeScale = [
  'h1',
  'h2',
  'h3',
  'h4',
  'h6',
  'subtitle1',
  'body1',
  'body2',
  'caption',
];

// ----------------------------------------------------------------------
// Assets
// ----------------------------------------------------------------------

export const brandAssets = [
  { id: 'markSvg', href: '/brand/mirza-mark.svg' },
  { id: 'markPng', href: '/brand/mirza-mark-512.png' },
  { id: 'markPng4x', href: '/brand/mirza-mark-4x.png' },
  { id: 'favicon', href: '/favicon.ico' },
];

/** Honest state of the asset set. Copy lives under `design.logo.gaps`. */
export const brandAssetGapIds = ['noWordmark', 'sameFile', 'primaryMismatch'];

// ----------------------------------------------------------------------
// Usage rules
// ----------------------------------------------------------------------

export const logoRuleIds = {
  do: ['clearSpace', 'minSize', 'surfaces'],
  dont: ['recolour', 'distort', 'busyBackground'],
};

export const voicePairIds = ['overselling', 'error', 'empty', 'button'];

// ----------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------

function relativeLuminance(hex) {
  const value = hex.replace('#', '');
  const channels = [0, 2, 4].map((offset) => {
    const part = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

/** WCAG 2.1 contrast ratio, rounded to one decimal. */
export function contrastRatio(foreground, background) {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return Math.round(ratio * 10) / 10;
}

/** Text colour that stays legible on an arbitrary brand swatch. */
export function readableOn(hex) {
  return contrastRatio('#FFFFFF', hex) >= 4.5 ? '#FFFFFF' : themeConfig.palette.grey[900];
}
