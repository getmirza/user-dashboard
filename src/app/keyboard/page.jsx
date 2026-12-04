import {
  releaseFacts,
  KEYBOARD_PAGE,
  KEYBOARD_PAGE_URL,
  KEYBOARD_LATEST_URL,
} from 'src/content/keyboard-page';

import { KeyboardView } from 'src/sections/keyboard';

// The version and size come from the published latest.json, re-read at most hourly,
// so the page follows each release without a site deploy.
export const revalidate = 3600;

export const metadata = {
  title: KEYBOARD_PAGE.title,
  description: KEYBOARD_PAGE.description,
  alternates: { canonical: KEYBOARD_PAGE_URL },
};

async function latestRelease() {
  try {
    const res = await fetch(KEYBOARD_LATEST_URL, {
      next: { revalidate },
      signal: AbortSignal.timeout(5000),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export default async function KeyboardPage() {
  return <KeyboardView facts={releaseFacts(await latestRelease())} />;
}
