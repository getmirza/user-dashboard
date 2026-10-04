import { BlogView } from 'src/sections/blog';

export const metadata = {
  title: 'بلاگ میرزا - راهنماها و نکات تبدیل صوت به متن',
  description:
    'راهنماها و تجربه‌های میرزا برای تبدیل صوت و ویدئو به خروجی قابل‌استفاده. نکات کلیدی برای رونویسی با کیفیت، تهیه صورت‌جلسه و جزوه‌نویسی هوشمند.',
  alternates: { canonical: 'https://getmirza.ir/blog/' },
  openGraph: {
    title: 'بلاگ میرزا - راهنماها و نکات تبدیل صوت به متن',
    description: 'راهنماها و تجربه‌های میرزا برای تبدیل صوت و ویدئو به خروجی قابل‌استفاده',
    url: 'https://getmirza.ir/blog/',
    siteName: 'میرزا',
    locale: 'fa_IR',
    type: 'website',
  },
};

export default function BlogPage() {
  return <BlogView />;
}
