import { CONFIG } from 'src/global-config';

import { BenchmarksView } from 'src/sections/back-office/benchmarks/view';

export const metadata = { title: `بنچمارک‌ها — بک‌آفیس — ${CONFIG.appName}` };

export default function Page() {
  return <BenchmarksView />;
}
