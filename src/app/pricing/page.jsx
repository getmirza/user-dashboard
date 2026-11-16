import { PricingView } from 'src/sections/pricing/view';

export const metadata = {
  title: 'تعرفه و قیمت‌ها | میرزا',
  description:
    'نرخ سکه‌ها در میرزا: تبدیل صدا به متن، استخراج متن از عکس و PDF، خلاصهٔ لینک و گفت‌وگو. ماشین‌حساب سکه و بسته‌های خرید.',
  alternates: { canonical: 'https://getmirza.ir/pricing/' },
};

export default function Page() {
  return <PricingView />;
}
