import { CONFIG } from 'src/global-config';

import { BenchmarkRunView } from 'src/sections/back-office/benchmarks/run-detail-view';

export const metadata = { title: `بنچمارک — بک‌آفیس — ${CONFIG.appName}` };

export default async function Page({ params }) {
  const { area, runId } = await params;
  return <BenchmarkRunView key={`${area}:${runId}`} area={area} runId={runId} />;
}
