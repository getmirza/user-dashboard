import { test, expect } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { ActionEvidence } from './actions';

test('scores retain zero, time, order and coarse metadata only', () => {
  const change = { kind: 'switch', source: 'voice', target: 'manual', score: 0 };
  const page = renderToStaticMarkup(
    <ActionEvidence
      groups={[{ ...change, count: 5, sessions: 3, points: 0 }]}
      recent={[
        {
          ...change,
          window: 4,
          ordinal: 1,
          date: '2026-12-21',
          at_ms: 750,
          app_version: '1.2.7',
          model: 'Pixel 8',
          os_major: 15,
          network_type: 'wifi',
          session_id: 'private-id',
          text: 'private-text',
        },
      ]}
    />
  );
  for (const label of ['تغییر روش ورود', 'دیکته', 'تایپ دستی', '۷۵۰', '۰']) {
    expect(page).toContain(label);
  }
  expect(page).not.toContain('private');
  expect(page).not.toContain('Pixel 8');
  expect(page).not.toContain('وای‌فای');
});

test('older servers show missing action coverage', () => {
  expect(renderToStaticMarkup(<ActionEvidence />)).toContain('داده‌ی اقدام‌ها در دسترس نیست');
});

test('zero actions is distinct from a missing stream', () => {
  expect(renderToStaticMarkup(<ActionEvidence count={0} />)).toContain('اقدامی برای بررسی ثبت نشد');
});
