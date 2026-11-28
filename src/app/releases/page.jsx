import releases from 'src/content/releases.json';

import { ReleasesView } from 'src/sections/releases';

export const metadata = {
  title: 'یادداشت‌های انتشار | میرزا',
  description: 'تغییرهای هر نسخهٔ بات، هوش مصنوعی، داشبورد و میرزا فلو.',
  alternates: { canonical: 'https://getmirza.ir/releases/' },
};

export default function ReleasesPage() {
  return <ReleasesView products={releases.products} />;
}
