#!/usr/bin/env bun
// Writes the static home page (Persian and English) from the built app.
//
// The app's home page is client-rendered in part (the pricing cards come from the shop API),
// so the page is captured after it has rendered in headless Chromium, with reduced motion so
// the final visual state is what gets saved. Then the scripts are removed, and the parts that
// need the app are replaced: the theme toggle is removed and the language button becomes a link.
//
// usage: bun landing-static/generate.mjs --app-dir <dashboard dir> --out <dir>
// env:   LANDING_CHROME=<path to a Chromium binary>  (optional; Playwright's own otherwise)

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const SITE = 'https://getmirza.ir';
const PORT = Number(process.env.LANDING_GEN_PORT || 3399);
const ORIGIN = `http://127.0.0.1:${PORT}`;
const ASSET_PREFIX = '/landing-assets';

const flag = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const appDir = path.resolve(flag('--app-dir', process.cwd()));
const outDir = path.resolve(flag('--out', path.join(appDir, 'landing-out')));
const standalone = path.join(appDir, '.next/standalone');

// Each language is captured once; the files below reuse that capture.
const languages = {
  fa: { locale: 'fa-IR' },
  en: { locale: 'en-US' },
};
const files = [
  { file: 'fa/index.html', lang: 'fa', canonical: `${SITE}/fa/`, other: '/en/' },
  { file: 'en/index.html', lang: 'en', canonical: `${SITE}/en/`, other: '/fa/' },
];

function must(cond, msg) {
  if (!cond) throw new Error(`check failed: ${msg}`);
}

function startServer() {
  return spawn(process.execPath, ['server.js'], {
    cwd: standalone,
    env: {
      ...process.env,
      PORT: String(PORT),
      HOSTNAME: '127.0.0.1',
      NODE_ENV: 'production',
      NEXT_TELEMETRY_DISABLED: '1',
    },
    stdio: ['ignore', 'inherit', 'inherit'],
  });
}

async function waitReady() {
  for (let i = 0; i < 120; i++) {
    try {
      const r = await fetch(`${ORIGIN}/auth/sign-in/`, { redirect: 'manual' });
      if (r.status < 500) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error('server did not start');
}

// Rendered page after hydration, with the pricing cards loaded.
async function capture(locale) {
  const browser = await chromium.launch({
    executablePath: process.env.LANDING_CHROME || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    const ctx = await browser.newContext({
      locale,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    // The pricing cards are read from the shop API, which only answers its own origin.
    // The build fetches the same URL and returns it to the page.
    await page.route(/^https:\/\/getmirza\.ir\/api\/shop\//, async (route) => {
      const r = await fetch(route.request().url(), { headers: { accept: 'application/json' } });
      await route.fulfill({
        status: r.status,
        body: await r.text(),
        headers: {
          'access-control-allow-origin': route.request().headers().origin || '*',
          'access-control-allow-credentials': 'true',
          'content-type': r.headers.get('content-type') || 'application/json',
        },
      });
    });
    // Everything else off the network except this build's own server (later routes run first).
    await page.route(/^https?:\/\//, (route) =>
      /^https:\/\/getmirza\.ir\/api\/shop\/|^http:\/\/127\.0\.0\.1/.test(route.request().url())
        ? route.fallback()
        : route.abort()
    );
    await page.goto(`${ORIGIN}/`, { waitUntil: 'load', timeout: 90000 });
    await page.waitForFunction(
      () => !document.querySelector('#pricing [role="progressbar"]'),
      null,
      { timeout: 60000 }
    );
    await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(500);
    const html = await page.content();
    // Emotion inserts most rules through the CSSOM in production, and page.content() does not
    // serialise those. Collect them from the sheets that have no text, and keep them in the page.
    const css = await page.evaluate(() => {
      const rules = [];
      for (const sheet of document.styleSheets) {
        if (!sheet.ownerNode || sheet.ownerNode.textContent) continue;
        try {
          for (const rule of sheet.cssRules) rules.push(rule.cssText);
        } catch {}
      }
      return rules.join('\n');
    });
    await ctx.close();
    return { html, css };
  } finally {
    await browser.close();
  }
}

// Light/dark button for the landing. It uses the app's own storage and attribute (MUI keys:
// localStorage "theme-mode", <html data-color-scheme>, "mui-color-scheme-light/dark", and the
// app's "app-settings" mode), so the choice carries to the panel. The icons are the app's.
// It runs at the end of the body and touches only the button's icon and aria-pressed, so the
// layout does not change.
export const THEME_SCRIPT = `(function () {
  var btn = document.querySelector('button[aria-label="Toggle light/dark mode"]');
  if (!btn) return;
  var SUN = '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
  var MOON = '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"></path>';
  function store(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (e) { return fallback; } }
  function darkScheme() { return store('mui-color-scheme-dark', 'dark'); }
  function lightScheme() { return store('mui-color-scheme-light', 'light'); }
  function isDark() { return document.documentElement.getAttribute('data-color-scheme') === darkScheme(); }
  function paint() {
    var dark = isDark();
    var svg = btn.querySelector('svg');
    if (svg) svg.innerHTML = dark ? MOON : SUN;
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  btn.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-color-scheme', next === 'dark' ? darkScheme() : lightScheme());
    try {
      localStorage.setItem('theme-mode', next);
      var settings = JSON.parse(localStorage.getItem('app-settings') || '{}');
      settings.mode = next;
      localStorage.setItem('app-settings', JSON.stringify(settings));
    } catch (e) {}
    paint();
  });
  paint();
})();`;

// Same tag as src/components/nabz-analytics.jsx, which the static page loses with the app's scripts. The first
// line keeps session recording off and ends the pause that a visit to a private page leaves behind.
const NABZ = `<script>window.__nabzRecord=function(){};try{localStorage.removeItem('_nz_off')}catch(e){}</script><script async src="https://s.nsinnabz.ir/s.js" data-site="s_vygjk35bW1z0ldQIBQAj" data-edge="1" data-cookie="1" data-api="https://s.nsinnabz.ir/e"></script>`;

// Keep JSON-LD, analytics (external, defer), and the inline theme restore that applies a
// saved dark/light choice before paint. Everything else is app code.
export function keepScript(tag) {
  if (/type="application\/ld\+json"/.test(tag)) return true;
  if (/src="https:\/\/rybbit\.uln\.me\//.test(tag)) return true;
  if (
    !/\ssrc=/.test(tag) &&
    /localStorage\.getItem\('theme-mode/.test(tag) &&
    !/__next_f/.test(tag)
  )
    return true;
  return false;
}

export function transform(html, f) {
  const canonicalRe = /<link rel="canonical" href="[^"]*"\s*\/?>/;
  must(canonicalRe.test(html), 'canonical present');
  html = html.replace(canonicalRe, () =>
    [
      `<link rel="canonical" href="${f.canonical}"/>`,
      `<link rel="alternate" hreflang="fa" href="${SITE}/fa/"/>`,
      `<link rel="alternate" hreflang="en" href="${SITE}/en/"/>`,
      `<link rel="alternate" hreflang="x-default" href="${SITE}/"/>`,
    ].join('')
  );
  const ogRe = /(<meta property="og:url" content=")[^"]*(")/;
  must(ogRe.test(html), 'og:url present');
  html = html.replace(ogRe, `$1${f.canonical}$2`);

  html = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (tag) => (keepScript(tag) ? tag : ''));
  html = html.replace(/<link rel="(?:preload|modulepreload)" as="script"[^>]*>/g, '');
  html = html.replace(/<link rel="modulepreload"[^>]*>/g, '');

  // framer-motion's hidden start state. The capture runs with reduced motion, so this is a safety net.
  html = html.replace(/ style="opacity:0;transform:translateY\(120px\)"/g, '');

  // The light/dark button stays as captured; THEME_SCRIPT wires it.
  const langRe =
    /<button\b([^>]*?)aria-label="Toggle language and layout direction"([^>]*)>([\s\S]*?)<\/button>/;
  must(langRe.test(html), 'language toggle present');
  html = html.replace(langRe, (_m, before, after, text) => {
    const attrs = `${before} ${after}`.replace(/\stype="button"/, '').replace(/\s+/g, ' ');
    return `<a${attrs} href="${f.other}">${text}</a>`;
  });

  // Local files move under /landing-assets so this site never shadows the app's own /_next.
  html = html.replace(
    /(?<=[\s"'(,=])\/(_next\/static|brand|assets|images|favicon\.ico)/g,
    `${ASSET_PREFIX}/$1`
  );
  html = html.replace(
    '</body>',
    () => `<script data-landing-theme>${THEME_SCRIPT}</script>${NABZ}</body>`
  );
  return html;
}

// relPath is relative to the public folder, e.g. _next/static/chunks/x.css or brand/x.svg.
async function copyAsset(relPath, outRoot) {
  const src = relPath.startsWith('_next/static/')
    ? path.join(appDir, '.next/static', relPath.slice('_next/static/'.length))
    : path.join(appDir, 'public', relPath);
  if (!existsSync(src)) return false;
  const dest = path.join(outRoot, ASSET_PREFIX.slice(1), relPath);
  await mkdir(path.dirname(dest), { recursive: true });
  await cp(src, dest);
  return true;
}

async function main() {
  must(
    existsSync(path.join(standalone, 'server.js')),
    'standalone build present (run next build first)'
  );
  await mkdir(outDir, { recursive: true });
  // The standalone server serves /_next/static and /public from its own folder, as the runner stage does.
  await cp(path.join(appDir, '.next/static'), path.join(standalone, '.next/static'), {
    recursive: true,
  });
  await cp(path.join(appDir, 'public'), path.join(standalone, 'public'), { recursive: true });

  const server = startServer();
  try {
    await waitReady();
    const captured = {};
    for (const [lang, cfg] of Object.entries(languages)) {
      captured[lang] = await capture(cfg.locale);
      must(captured[lang].html.includes(`<html lang="${lang}"`), `${lang} capture is in ${lang}`);
    }

    for (const f of files) {
      const html = transform(captured[f.lang].html, f).replace(
        '</head>',
        () => `<style data-captured-rules>${captured[f.lang].css}</style></head>`
      );
      const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map((m) => m[0]);
      must(
        scripts.every((t) => !/\ssrc=/.test(t) || /rybbit\.uln\.me|s\.nsinnabz\.ir/.test(t)),
        `${f.file}: no app bundle left`
      );
      must(!html.includes('__next_f') && !html.includes('$RC('), `${f.file}: no Next payload left`);
      must(!/style="[^"]*opacity:0/.test(html), `${f.file}: no inline hidden state left`);
      must(
        html.includes('aria-label="Toggle light/dark mode"') && html.includes('data-landing-theme'),
        `${f.file}: theme button and script`
      );
      must(html.includes(`<link rel="canonical" href="${f.canonical}"/>`), `${f.file}: canonical`);
      const dest = path.join(outDir, f.file);
      await mkdir(path.dirname(dest), { recursive: true });
      await writeFile(dest, html);
      console.log(
        `wrote ${f.file} (${(html.length / 1024).toFixed(0)} KB, ${scripts.length} script tags, ${scripts.filter((t) => /src=/.test(t)).length} with src)`
      );
    }

    // Every local file the pages reference, then the fonts the stylesheets reference.
    const refs = new Set();
    for (const f of files) {
      const text = await readFile(path.join(outDir, f.file), 'utf8');
      for (const m of text.matchAll(/\/landing-assets\/([^"'\s<>),]+)/g)) refs.add(m[1]);
    }
    for (const r of refs) must(await copyAsset(r, outDir), `asset exists: ${r}`);
    for (const r of [...refs].filter((x) => x.endsWith('.css'))) {
      const css = await readFile(path.join(outDir, ASSET_PREFIX.slice(1), r), 'utf8');
      for (const m of css.matchAll(/url\(([^)]+)\)/g)) {
        const u = m[1].replace(/["']/g, '');
        if (u.startsWith('data:')) continue;
        const rel = path.posix.normalize(path.posix.join(path.posix.dirname(r), u));
        must(await copyAsset(rel, outDir), `font exists: ${rel}`);
      }
    }
    console.log(`copied ${refs.size} referenced files`);
  } finally {
    server.kill('SIGTERM');
  }
}

if (import.meta.main) {
  main().catch((err) => {
    console.error(err.message || err);
    process.exit(1);
  });
}
