// eslint-disable-next-line import/no-unresolved -- bun's built-in test runner
import { test, expect } from 'bun:test';

import { METAFEED_TAGS, metafeedPitch } from './metafeed';

const collectTags = (slide) =>
  [
    slide.footTag,
    ...(slide.cards ?? []).map((item) => item.tag),
    ...(slide.steps ?? []).map((item) => item.tag),
    ...(slide.lists ?? []).map((item) => item.tag),
  ].filter(Boolean);

test('the deck is 8 to 10 pages including the cover', () => {
  const pages = metafeedPitch.slides.length + 1;
  expect(pages).toBeGreaterThanOrEqual(8);
  expect(pages).toBeLessThanOrEqual(10);
});

test('every slide has a label, a title and some body', () => {
  metafeedPitch.slides.forEach((slide) => {
    expect(slide.label.trim()).not.toBe('');
    expect(slide.title.trim()).not.toBe('');
    const body = [slide.cards, slide.steps, slide.bullets, slide.lists].filter(Boolean);
    expect(body.length).toBeGreaterThan(0);
  });
});

test('every status tag is a known one', () => {
  metafeedPitch.slides.flatMap(collectTags).forEach((tag) => {
    expect(Object.keys(METAFEED_TAGS)).toContain(tag);
  });
});

test('the core thesis and the way forward are on the page', () => {
  const titles = metafeedPitch.slides.map((slide) => slide.title).join(' ');
  expect(titles).toContain('کسی که فید را می‌چیند، ارزش‌هایش را تبلیغ می‌کند');
  expect(titles).toContain('انتخاب می‌کنیم، اولویت می‌دهیم و بازآفرینی می‌کنیم');
});

test('no placeholder or draft marker is published', () => {
  const text = JSON.stringify(metafeedPitch);
  ['پیش‌نویس', 'خالی', 'TODO'].forEach((marker) => expect(text).not.toContain(marker));
});
