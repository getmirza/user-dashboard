// Guards the "open the bot" links. On 2026-09-15 the Telegram bot link was
// re-pointed at a personal support account and every bot button on the
// landing followed it. These checks fail if that happens again.
import { join } from 'node:path';
import { expect, test, describe } from 'bun:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';

import { BOT_USERNAMES, TELEGRAM_BOT_URL, BALE_BOT_URL } from '../src/bot-links';

const ROOT = join(import.meta.dir, '..');

// Usernames the live bots answer to (Telegram/Bale getMe, checked 2026-11-02).
const EXPECTED = { telegram: 'mirzabenevisbot', bale: 'mirzabenevis_bot' };

const TELEGRAM_LINK = /(?:https?:\/\/)?(?:t\.me|telegram\.me|telegram\.dog)\/([A-Za-z0-9_+]+)|tg:\/\/resolve\?domain=([A-Za-z0-9_]+)/g;

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(jsx?|tsx?|json|mjs)$/.test(name) ? [path] : [];
  });
}

const scanned = [
  ...sourceFiles(join(ROOT, 'src')),
  join(ROOT, 'Dockerfile'),
  join(ROOT, '.env.example'),
];

describe('official bot links', () => {
  test('bot usernames match the live bots', () => {
    expect(BOT_USERNAMES).toEqual(EXPECTED);
    expect(TELEGRAM_BOT_URL).toBe(`https://t.me/${EXPECTED.telegram}`);
    expect(BALE_BOT_URL).toBe(`https://ble.ir/${EXPECTED.bale}`);
  });

  test('every Telegram link in the code points to the Mirza bot', () => {
    const wrong = [];
    for (const file of scanned) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(TELEGRAM_LINK)) {
        const handle = match[1] ?? match[2];
        if (handle !== EXPECTED.telegram) wrong.push(`${file.replace(ROOT, '.')}: ${match[0]}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  test.each(['TELEGRAM', 'BALE'])('the deploy build does not override the %s bot link', (bot) => {
    // A build arg with a value here silently wins over the code default.
    const dockerfile = readFileSync(join(ROOT, 'Dockerfile'), 'utf8');
    const arg = dockerfile.match(new RegExp(`^ARG NEXT_PUBLIC_${bot}_BOT_URL=(.*)$`, 'm'));
    expect(arg?.[1]?.trim() ?? '').toBe('');
  });
});
