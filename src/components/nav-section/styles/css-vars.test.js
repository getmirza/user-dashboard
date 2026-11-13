import { test, expect } from 'bun:test';

import { navSectionCssVars } from './css-vars';

// Other sidebar items must keep their original look: the shared nav colours
// have no dark-theme override (the back-office entry sets its own, locally).
const theme = {
  shape: { borderRadius: 8 },
  vars: {
    palette: {
      text: { secondary: 'secondary', disabled: 'disabled', primary: 'primary' },
      action: { hover: 'hover', selected: 'selected' },
      primary: { main: 'main', light: 'light', mainChannel: '1 2 3' },
    },
  },
  applyStyles: () => {
    throw new Error('shared nav colours must not have a dark-theme override');
  },
};

test.each(['vertical', 'mini', 'horizontal'])('%s nav colours have no dark override', (variant) => {
  const vars = navSectionCssVars[variant](theme);
  expect(vars['--nav-item-color']).toBe('secondary');
  expect(vars['--nav-item-sub-active-bg']).toBeDefined();
});

test('vertical keeps its original open and active backgrounds', () => {
  const vars = navSectionCssVars.vertical(theme);
  expect(vars['--nav-item-root-open-bg']).toBe('hover');
  expect(vars['--nav-item-sub-active-bg']).toBe('hover');
});
