import { seoPageMetadata } from 'src/content/seo-pages';

import { SeoPageView } from 'src/sections/seo-pages/view';

export const metadata = seoPageMetadata('interview-transcription');

export default function Page() {
  return <SeoPageView slug="interview-transcription" />;
}
