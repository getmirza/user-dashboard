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

const gh = (...args) => JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));

const products = PRODUCTS.map(({ repo, tag, ...product }) => {
  const list = gh('release', 'list', '--repo', repo, '--limit', '200', '--json', 'tagName,isDraft');
  const releases = list
    .filter((item) => !item.isDraft && (!tag || tag.test(item.tagName)))
    .map((item) =>
      gh('release', 'view', item.tagName, '--repo', repo, '--json', 'tagName,name,publishedAt,body')
    )
    .map(({ tagName, name, publishedAt, body }) => ({
      tag: tagName,
      name,
      date: publishedAt.slice(0, 10),
      notes: body.trim(),
    }))
    .sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1));
  return { ...product, releases };
});

writeFileSync('src/content/releases.json', `${JSON.stringify({ products }, null, 2)}\n`);
console.log(products.map((p) => `${p.id}: ${p.releases.length}`).join('\n'));
