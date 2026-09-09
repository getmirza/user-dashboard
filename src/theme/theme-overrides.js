'use client';

import { createPaletteChannel } from 'minimal-shared/utils';

import { themeConfig } from './theme-config';

// ----------------------------------------------------------------------
// Keep overrides aligned with the blue primary (never purple/indigo).

export const themeOverrides = {
  colorSchemes: {
    light: {
      palette: {
        primary: createPaletteChannel(themeConfig.palette.primary),
      },
    },
    dark: {
      palette: {
        primary: createPaletteChannel(themeConfig.palette.primary),
      },
    },
  },
};
