import { ApiView } from 'src/sections/api';

export const metadata = {
  title: 'API برای توسعه‌دهندگان | میرزا',
  description:
    'تبدیل صدا به متن با API میرزا: درخواست هم‌زمان سازگار با OpenAI یا کار پس‌زمینه با نرخ اقتصادی. نمونهٔ curl، قیمت و راهنمای ساخت کلید.',
  alternates: { canonical: 'https://getmirza.ir/developers/' },
};

export default function Page() {
  return <ApiView />;
}
