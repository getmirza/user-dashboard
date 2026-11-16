import { legalContent } from 'src/content/legal';

import { LegalView } from 'src/sections/legal';

export const metadata = {
  title: 'شرایط استفاده از سرویس | میرزا',
  description: 'شرایط استفاده از سرویس میرزا.',
  alternates: { canonical: 'https://getmirza.ir/terms-of-service/' },
};

export default function TermsOfServicePage() {
  return <LegalView legalDocument={legalContent.terms} />;
}
