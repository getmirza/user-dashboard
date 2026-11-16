import { legalContent } from 'src/content/legal';

import { LegalView } from 'src/sections/legal';

export const metadata = {
  title: 'سیاست حفظ حریم خصوصی کیبرد صوتی میرزا | میرزا',
  description: 'کیبرد صوتی میرزا چه اطلاعاتی می‌گیرد، به کجا می‌فرستد و تا کی نگه می‌دارد.',
  alternates: {
    canonical: 'https://getmirza.ir/privacy/keyboard/',
    languages: { en: 'https://getmirza.ir/privacy/keyboard/en' },
  },
};

export default function KeyboardPrivacyPage() {
  return <LegalView legalDocument={legalContent.keyboardPrivacy} />;
}
