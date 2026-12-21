import { readFile } from 'fs/promises';
import { mock, test, expect } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

// Optional cross-component check using the isolated receiver's aggregated response.
const snapshot = process.env.QUALITY_TEST_RESPONSE;
test.skipIf(!snapshot)('renders correlated keyboard outcomes and scheduled reports', async () => {
  const data = JSON.parse(await readFile(snapshot, 'utf8'));
  mock.module('../hooks', () => ({ useLoad: () => ({ data, loading: false }) }));
  mock.module('../shell', () => ({ BackOfficeShell: ({ children }) => children }));
  mock.module('src/lib/toolkit/backoffice', () => ({ getKeyboardQuality: () => data }));
  try {
    const { KeyboardQualityView } = await import('./view');
    const page = renderToStaticMarkup(<KeyboardQualityView />);
    for (const label of ['لغو اصلاح خودکار', 'شکست دیکته', 'تایپ پس از دیکته', 'روزانه', 'هفتگی']) {
      expect(page).toContain(label);
    }
    if (data.recent_actions?.length) {
      expect(page).toContain('آخرین اقدام‌ها');
      expect(page).toContain('امتیاز اقدام‌ها');
      expect(page).toContain('حذف به‌ازای ۱۰۰ نویسه‌ی تایپ‌شده');
    }
    expect(page).not.toContain('session_id');
  } finally {
    mock.restore();
  }
});
