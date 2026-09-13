// ----------------------------------------------------------------------

export const themeConfig = {
  /** **************************************
   * Base
   *************************************** */
  direction: 'ltr',
  defaultMode: 'light',
  modeStorageKey: 'theme-mode',
  classesPrefix: 'minimal',
  /** **************************************
   * Css variables
   *************************************** */
  cssVariables: {
    cssVarPrefix: '',
    colorSchemeSelector: 'data-color-scheme',
  },
  /** **************************************
   * Typography
   *************************************** */
  fontFamily: {
    primary: 'Estedad Variable',
    secondary: 'Estedad Variable',
  },
  /** **************************************
   * Palette — Blue (not indigo/purple)
   *************************************** */
  palette: {
    primary: {
      lighter: '#D6E4FF',
      light: '#84A9FF',
      main: '#3366FF',
      dark: '#1939B7',
      darker: '#091A7A',
      contrastText: '#FFFFFF',
    },
    secondary: {
      lighter: '#F1F5F9',
      light: '#94A3B8',
      main: '#475569',
      dark: '#334155',
      darker: '#1E293B',
      contrastText: '#FFFFFF',
    },
    info: {
      lighter: '#CAFDF5',
      light: '#61F3F3',
      main: '#00B8D9',
      dark: '#006C9C',
      darker: '#003768',
      contrastText: '#FFFFFF',
    },
    success: {
      lighter: '#D1FAE5',
      light: '#6EE7B7',
      main: '#059669',
      dark: '#047857',
      darker: '#065F46',
      contrastText: '#FFFFFF',
    },
    warning: {
      lighter: '#FEF3C7',
      light: '#FCD34D',
      main: '#D97706',
      dark: '#B45309',
      darker: '#92400E',
      contrastText: '#FFFFFF',
    },
    error: {
      lighter: '#FEE2E2',
      light: '#FCA5A5',
      main: '#DC2626',
      dark: '#B91C1C',
      darker: '#7F1D1D',
      contrastText: '#FFFFFF',
    },
    grey: {
      50: '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A',
    },
    common: {
      black: '#000000',
      white: '#FFFFFF',
    },
  },
};
