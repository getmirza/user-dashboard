import { SEO_PAGES, seoPageUrl } from 'src/content/seo-pages';

const publicPages = [
  { url: 'https://getmirza.ir/fa/', changeFrequency: 'weekly', priority: 1 },
  { url: 'https://getmirza.ir/en/', changeFrequency: 'weekly', priority: 1 },
  { url: 'https://getmirza.ir/pricing/', changeFrequency: 'monthly', priority: 0.8 },
  { url: 'https://getmirza.ir/developers/', changeFrequency: 'monthly', priority: 0.6 },
  { url: 'https://getmirza.ir/brand/', changeFrequency: 'monthly', priority: 0.4 },
  { url: 'https://getmirza.ir/keyboard/', changeFrequency: 'weekly', priority: 0.8 },
  { url: 'https://getmirza.ir/releases/', changeFrequency: 'weekly', priority: 0.4 },
  { url: 'https://getmirza.ir/blog/', changeFrequency: 'weekly', priority: 0.7 },
  ...SEO_PAGES.map((page) => ({
    url: seoPageUrl(page.slug),
    changeFrequency: 'monthly',
    priority: 0.8,
  })),
];

// No lastModified: a per-request date claims every page changed on every crawl.
export default function sitemap() {
  return publicPages;
}
