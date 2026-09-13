import { LandingView } from 'src/sections/landing/view';

export const metadata = {
  title: 'میرزا — جلسهٔ صوتی به جزوهٔ تمیز و قابل‌کار با AI',
  description:
    'ویس کلاس یا جلسه را بفرست. میرزا آن را سریع به متن ساختاریافته تبدیل می‌کند — بدون از دست دادن محتوا — آمادهٔ مطالعه و کار با AI.',
  openGraph: {
    title: 'میرزا — از صوت خام تا جزوهٔ دقیق',
    description:
      'جلسهٔ صوتی را به خروجی تمیز، بخش‌بندی‌شده و قابل‌کار با AI تبدیل کن.',
    url: 'https://getmirza.ir/',
    siteName: 'Mirza',
    locale: 'fa_IR',
    type: 'website',
  },
  alternates: { canonical: 'https://getmirza.ir/' },
};

export default function Page() {
  return <LandingView />;
}
