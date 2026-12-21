import { join } from 'path';
import { test, expect } from 'bun:test';
import { existsSync, readdirSync } from 'fs';

import { paths } from 'src/routes/paths';

import { activeSection, BACK_OFFICE_SECTIONS } from './sections';

const APP_DIR = join(import.meta.dir, '../../app/back-office');

// Every folder that holds a page (page.jsx) under src/app/back-office, as an address.
function pageAddresses(dir = APP_DIR, prefix = paths.backOffice.root) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith('['))
    .flatMap((e) => {
      const address = `${prefix}/${e.name}`;
      const own = existsSync(join(dir, e.name, 'page.jsx')) ? [address] : [];
      return [...own, ...pageAddresses(join(dir, e.name), address)];
    });
}

test('every back-office page is in the tabs and the side menu', () => {
  const listed = new Set(BACK_OFFICE_SECTIONS.map((s) => s.path));
  // The old judging address only forwards to the summary or OCR tab.
  const missing = pageAddresses().filter(
    (a) => a !== paths.backOffice.compareResult && !listed.has(a)
  );
  expect(missing).toEqual([]);
});

test('each judging test has its own tab', () => {
  const labels = BACK_OFFICE_SECTIONS.map((s) => s.label);
  expect(labels).toContain('داوری لب مطلب');
  expect(labels).toContain('داوری بازشناسی متن');
  expect(labels).toContain('داوری شنیداری');
});

test('deeper pages light up their own tab', () => {
  expect(activeSection('/back-office/users/abc/')).toBe(paths.backOffice.users);
  expect(activeSection('/back-office/compare-result/ocr/')).toBe(paths.backOffice.judgeOcr);
  expect(activeSection('/back-office/compare-result/summary')).toBe(paths.backOffice.judgeGist);
  expect(activeSection('/back-office/listening/run-1/')).toBe(paths.backOffice.listening);
  expect(activeSection('/back-office/')).toBe(paths.backOffice.root);
});

test('keyboard quality is reachable from the admin tabs and menu', () => {
  const page = '/back-office/keyboard-quality';
  expect(activeSection(page)).toBe(page);
  expect(BACK_OFFICE_SECTIONS.find((s) => s.path === page)?.navKey).toBe('backOfficeKeyboard');
});
