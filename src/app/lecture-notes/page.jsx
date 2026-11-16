import { seoPageMetadata } from 'src/content/seo-pages';

import { SeoPageView } from 'src/sections/seo-pages/view';

export const metadata = seoPageMetadata('lecture-notes');

export default function Page() {
  return <SeoPageView slug="lecture-notes" />;
}
