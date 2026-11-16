'use client';

import { useEffect } from 'react';

import LinearProgress from '@mui/material/LinearProgress';

import { paths } from 'src/routes/paths';
import { useRouter, useSearchParams } from 'src/routes/hooks';

// /back-office/compare-result/?batch=… (old links) → the summary tab with the same
// place; an OCR batch then moves itself to the OCR tab (see view.jsx).
export function LegacyJudgeRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const qs = searchParams.toString();
    router.replace(`${paths.backOffice.judgeGist}/${qs ? `?${qs}` : ''}`);
  }, [router, searchParams]);

  return <LinearProgress />;
}
