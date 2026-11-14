import { MetafeedPitchView } from 'src/sections/metafeed';

// ----------------------------------------------------------------------

// Investor pitch. Reachable by link only: not in the sitemap and not indexed.
export const metadata = {
  title: 'متافید میرزا | ایجنت شخصی محتوا',
  description: 'متافید میرزا: از میان همه‌چیز، آنچه برای شما مهم است.',
  alternates: { canonical: 'https://getmirza.ir/metafeed/' },
  robots: { index: false, follow: false },
};

export default function MetafeedPage() {
  return <MetafeedPitchView />;
}
