import { LandingView } from 'src/sections/landing/view';

const SITE = 'https://getmirza.ir';
const LOGO = `${SITE}/brand/mirza-mark-512.png`;

export const metadata = {
  title: 'میرزا — جلسهٔ صوتی به جزوهٔ تمیز و قابل‌کار با AI',
  description:
    'ویس کلاس یا جلسه را بفرست. میرزا آن را سریع به متن ساختاریافته تبدیل می‌کند — بدون از دست دادن محتوا — آمادهٔ مطالعه و کار با AI.',
  openGraph: {
    title: 'میرزا — از صوت خام تا جزوهٔ دقیق',
    description: 'جلسهٔ صوتی را به خروجی تمیز، بخش‌بندی‌شده و قابل‌کار با AI تبدیل کن.',
    url: `${SITE}/`,
    siteName: 'میرزا',
    locale: 'fa_IR',
    type: 'website',
    images: [{ url: LOGO, width: 512, height: 512, alt: 'نشان میرزا' }],
  },
  alternates: { canonical: `${SITE}/` },
};

// Tells search engines who runs the site and what Mirza is.
// Only facts already shown on the page; no prices or ratings.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'میرزا',
      alternateName: 'Mirza',
      url: `${SITE}/`,
      logo: LOGO,
      email: 'support@getmirza.ir',
      sameAs: ['https://t.me/mirzabenevisbot', 'https://ble.ir/mirzabenevis_bot'],
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE}/#website`,
      name: 'میرزا',
      url: `${SITE}/`,
      inLanguage: 'fa-IR',
      publisher: { '@id': `${SITE}/#organization` },
    },
    {
      '@type': 'SoftwareApplication',
      name: 'میرزا',
      alternateName: 'Mirza',
      url: `${SITE}/`,
      applicationCategory: 'ProductivityApplication',
      operatingSystem: 'Web, Android, Telegram',
      inLanguage: 'fa-IR',
      description:
        'تبدیل ویس، ویدئو و فایل به متن، جزوه و صورت‌جلسهٔ ساختاریافته؛ از راه سایت، ربات تلگرام و بله، و اپ اندروید.',
      publisher: { '@id': `${SITE}/#organization` },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        // Static object above, no user input.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <LandingView />
    </>
  );
}
