import { describe, expect, test } from 'bun:test';

import { keepScript, transform } from './generate.mjs';

const SITE = 'https://getmirza.ir';
const file = { canonical: `${SITE}/en/`, other: '/fa/' };

const page = `<!DOCTYPE html><html lang="en" dir="ltr"><head>
<link rel="stylesheet" href="/_next/static/chunks/a.css"/>
<link rel="canonical" href="${SITE}/"/>
<meta property="og:url" content="${SITE}/"/>
<script type="application/ld+json">{"@type":"Organization"}</script>
<script src="/_next/static/chunks/app.js" async=""></script>
<script>self.__next_f.push([1,"payload"])</script>
<script>(function(){try{var m=localStorage.getItem('theme-mode')}catch(e){}})();</script>
</head><body>
<a href="/auth/sign-in" style="opacity:0;transform:translateY(120px)">Get started</a>
<img src="/brand/mirza-mark.svg"/>
<button type="button" aria-label="Toggle light/dark mode"><svg></svg></button>
<button type="button" aria-label="Toggle language and layout direction" class="btn">FA</button>
</body></html>`;

describe('static landing transform', () => {
  const out = transform(page, file);

  test('sets this page canonical and adds language alternates', () => {
    expect(out).toContain(`<link rel="canonical" href="${SITE}/en/"/>`);
    expect(out).toContain(`<link rel="alternate" hreflang="fa" href="${SITE}/fa/"/>`);
    expect(out).toContain(`<link rel="alternate" hreflang="en" href="${SITE}/en/"/>`);
    expect(out).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE}/"/>`);
    expect(out).toContain(`<meta property="og:url" content="${SITE}/en/"/>`);
  });

  test('keeps structured data and drops the app runtime', () => {
    expect(out).toContain('application/ld+json');
    expect(out).not.toContain('chunks/app.js');
    expect(out).not.toContain('__next_f');
  });

  test('keeps the light/dark button and adds the script that wires it', () => {
    expect(out).toContain('aria-label="Toggle light/dark mode"');
    expect(out).toContain('<script data-landing-theme>');
    expect(out).toContain("localStorage.setItem('theme-mode', next)");
    expect(out).toContain("'app-settings'");
  });

  test('turns the language button into a link', () => {
    expect(out).not.toContain('Toggle language');
    expect(out).toContain('<a class="btn" href="/fa/">FA</a>');
  });

  test('moves local files under /landing-assets and leaves app routes alone', () => {
    expect(out).toContain('href="/landing-assets/_next/static/chunks/a.css"');
    expect(out).toContain('src="/landing-assets/brand/mirza-mark.svg"');
    expect(out).toContain('href="/auth/sign-in"');
  });

  test('removes the framer-motion hidden start state', () => {
    expect(out).not.toMatch(/style="[^"]*opacity:0/);
  });
});

describe('keepScript', () => {
  test('keeps JSON-LD, analytics and the saved-theme restore only', () => {
    expect(keepScript('<script type="application/ld+json">{}</script>')).toBe(true);
    expect(keepScript('<script src="https://rybbit.uln.me/api/script.js" defer></script>')).toBe(
      true
    );
    expect(keepScript("<script>localStorage.getItem('theme-mode')</script>")).toBe(true);
    expect(keepScript('<script src="/_next/static/chunks/x.js" async></script>')).toBe(false);
    expect(
      keepScript('<script>self.__next_f.push([1,"localStorage.getItem(\'theme-mode\')"])</script>')
    ).toBe(false);
  });
});
