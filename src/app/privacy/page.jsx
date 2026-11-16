import { legalContent } from 'src/content/legal';

import { LegalView } from 'src/sections/legal';

export const metadata = {
  title: 'سیاست حفظ حریم خصوصی | میرزا',
  description: 'سیاست حفظ حریم خصوصی و نحوه استفاده میرزا از اطلاعات کاربران.',
  alternates: { canonical: 'https://getmirza.ir/privacy/' },
};

export default function PrivacyPage() {
  return <LegalView legalDocument={legalContent.privacy} />;
}
