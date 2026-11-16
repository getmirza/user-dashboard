import { seoPageMetadata } from 'src/content/seo-pages';

import { SeoPageView } from 'src/sections/seo-pages/view';

export const metadata = seoPageMetadata('voice-to-text');

export default function Page() {
  return <SeoPageView slug="voice-to-text" />;
}
