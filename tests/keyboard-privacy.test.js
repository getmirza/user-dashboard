// The Voice Keyboard store build opens getmirza.ir/privacy from its «حریم خصوصی» button, and the
// store form quotes getmirza.ir/privacy/keyboard. These checks keep the app-specific policy reachable
// from there, complete, and the same in both languages.
import { expect, test, describe } from 'bun:test';

import { paths } from '../src/routes/paths';
import { legalContent } from '../src/content/legal';

const TOPICS = [
  'what it does',
  'what we collect',
  'where it goes',
  'offline',
  'on your phone',
  'how long',
  'permissions',
  'your control',
  'contact',
];

const docs = {
  fa: legalContent.keyboardPrivacy,
  en: legalContent.keyboardPrivacyEn,
};

describe('keyboard privacy policy', () => {
  test('the general policy page links to the keyboard policy', () => {
    const hrefs = legalContent.privacy.related.map((link) => link.href);
    expect(hrefs).toContain(paths.legal.keyboardPrivacy);
  });

  test('paths point at the addresses the store form uses', () => {
    expect(paths.legal.keyboardPrivacy).toBe('/privacy/keyboard');
    expect(paths.legal.keyboardPrivacyEn).toBe('/privacy/keyboard/en');
  });

  for (const [code, doc] of Object.entries(docs)) {
    test(`${code}: has every topic, each with text`, () => {
      expect(doc.sections.map((s) => s.topic)).toEqual(TOPICS);
      for (const section of doc.sections) {
        expect(section.title.length).toBeGreaterThan(0);
        expect(section.paragraphs.length).toBeGreaterThan(0);
        for (const paragraph of section.paragraphs)
          expect(paragraph.trim().length).toBeGreaterThan(10);
      }
    });

    test(`${code}: names the support address and links both languages`, () => {
      const text = JSON.stringify(doc);
      expect(text).toContain('support@getmirza.ir');
      expect(doc.related.map((l) => l.href)).toContain(paths.legal.privacy);
    });

    test(`${code}: says the language and direction the view must set`, () => {
      expect(doc.lang).toBe(code);
      expect(doc.dir).toBe(code === 'fa' ? 'rtl' : 'ltr');
    });
  }

  test('both languages name the same outside speech service', () => {
    expect(JSON.stringify(docs.fa)).toContain('Soniox');
    expect(JSON.stringify(docs.en)).toContain('Soniox');
  });

  test('neither language promises what the app does not do', () => {
    // Facts checked in the app and server code on 2026-11-13; update them together with the text.
    for (const doc of Object.values(docs)) {
      const text = JSON.stringify(doc);
      expect(text).not.toMatch(/end-to-end|رمزگذاری سرتاسری/i);
      expect(text).not.toMatch(/never stored|هرگز ذخیره نمی/i);
    }
  });
});
