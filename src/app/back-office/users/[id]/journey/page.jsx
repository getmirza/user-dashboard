import { CONFIG } from 'src/global-config';

import { JourneyView } from 'src/sections/back-office/journey/view';

export const metadata = { title: `مسیر کاربر — بک‌آفیس — ${CONFIG.appName}` };

export default async function Page({ params, searchParams }) {
  const [{ id }, { day }] = await Promise.all([params, searchParams]);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(day ?? '') ? day : null;
  return <JourneyView key={id} userId={id} initialDay={valid} />;
}
