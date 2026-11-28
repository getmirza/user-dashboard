import releases from 'src/content/releases.json';

import { ReleasesView } from 'src/sections/releases';

export const metadata = {
  title: 'یادداشت‌های انتشار | میرزا',
  description: 'تغییرهای هر نسخهٔ بات، بک‌اند هوش مصنوعی، وب‌اپ، اپ‌ها و اکستنشن.',
  alternates: { canonical: 'https://getmirza.ir/releases/' },
};

export default function ReleasesPage() {
  return <ReleasesView products={releases.products} />;
}
