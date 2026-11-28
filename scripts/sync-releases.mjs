#!/usr/bin/env node
// Writes src/content/releases.json from the GitHub releases of each product.
// Needs the `gh` CLI signed in with read access to the repositories.
// Run it after publishing a release, then review the diff before committing:
// the page is public.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

// `tag` keeps only the tags of one product when a repository holds several.
const PRODUCTS = [
  { id: 'bot', label: 'بات', repo: 'getmirza/mirza-bot' },
  { id: 'backend', label: 'بک‌اند هوش مصنوعی', repo: 'getmirza/ai-toolkit' },
  { id: 'web', label: 'وب‌اپ', repo: 'getmirza/user-dashboard' },
  { id: 'app', label: 'اپ ریکوردر و اسکنر', repo: 'getmirza/mirza-flow', tag: /^v\d/ },
  { id: 'keyboard', label: 'اپ کیبرد', repo: 'getmirza/mirza-flow', tag: /^keyboard-v/ },
  { id: 'extension', label: 'اکستنشن', repo: 'getmirza/meeting-extension' },
];

// The page is Persian: a note counts only when most of its letters are Persian.
const isPersian = (text) => {
  const persian = (text.match(/[\u0600-\u06FF]/g) ?? []).length;
  const latin = (text.match(/[A-Za-z]/g) ?? []).length;
  return persian > latin;
};

// Notes that stay on GitHub only: versions that were undone, rebuilds, and
// notes about internal testing. Add a tag here to keep it off the public page.
const HIDDEN = new Set([
  'v0.2.77',
  'v0.2.77.1',
  'v0.2.78',
  'v0.2.79',
  'v0.2.81',
  'v0.2.82',
  'ai-toolkit-v0.1.165.2',
  'ai-toolkit-v0.1.170',
  'ai-toolkit-v0.1.171.1',
  'ai-toolkit-v0.1.171.2',
  'ai-toolkit-v0.1.174',
]);

const gh = (...args) => JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));

const products = PRODUCTS.map(({ repo, tag, ...product }) => {
  const list = gh('release', 'list', '--repo', repo, '--limit', '200', '--json', 'tagName,isDraft');
  const releases = list
    .filter(
      (item) => !item.isDraft && !HIDDEN.has(item.tagName) && (!tag || tag.test(item.tagName))
    )
    .map((item) =>
      gh('release', 'view', item.tagName, '--repo', repo, '--json', 'tagName,name,publishedAt,body')
    )
    .map(({ tagName, publishedAt, body }) => ({
      tag: tagName,
      version: tagName.replace(/^.*?v(?=\d)/, ''),
      date: publishedAt.slice(0, 10),
      notes: body.trim(),
    }))
    .filter((release) => isPersian(release.notes))
    .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
  return { ...product, releases };
}).filter((product) => product.releases.length > 0);

writeFileSync('src/content/releases.json', `${JSON.stringify({ products }, null, 2)}\n`);
console.log(products.map((p) => `${p.id}: ${p.releases.length}`).join('\n'));
