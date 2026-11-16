import { legalContent } from 'src/content/legal';

import { LegalView } from 'src/sections/legal';

export const metadata = {
  title: 'Mirza Voice Keyboard privacy policy | Mirza',
  description: 'What Mirza Voice Keyboard collects, where it sends it and how long it is kept.',
  alternates: {
    canonical: 'https://getmirza.ir/privacy/keyboard/en/',
    languages: { fa: 'https://getmirza.ir/privacy/keyboard' },
  },
};

export default function KeyboardPrivacyEnPage() {
  return <LegalView legalDocument={legalContent.keyboardPrivacyEn} />;
}
