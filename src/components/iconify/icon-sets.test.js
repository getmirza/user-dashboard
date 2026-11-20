import { expect, test } from 'bun:test';

import allIcons from './icon-sets';

// Icons the public landing page shows to a visitor who is not signed in. They are
// bundled here; a runtime fetch from the Iconify API would delay them and fail where
// that service is blocked.
const LANDING_ICONS = [
  'solar:arrow-down-bold',
  'solar:cloud-upload-bold',
  'solar:document-add-bold',
  'solar:link-bold',
  'solar:microphone-3-bold',
  'solar:monitor-smartphone-bold',
  'solar:notebook-bold',
];

test('landing icons are bundled, not loaded from the Iconify API', () => {
  for (const name of LANDING_ICONS) {
    expect(allIcons[name]?.body).toContain('<path');
  }
});
