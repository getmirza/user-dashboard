'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

/**
 * Persistent notice for results produced on the free/grace tier: lower
 * speed and quality because credit ran out. Not dismissible, so it stays
 * for as long as the result is on screen; the action opens billing.
 */

export function FreeFallbackBanner({ sx }) {
  const { t } = useTranslate();

  return (
    <Alert
      severity="warning"
      variant="outlined"
      icon={<Iconify icon="solar:bolt-bold" width={22} />}
      action={
        <Button
          size="small"
          color="warning"
          variant="contained"
          component={RouterLink}
          href={paths.dashboard.billing}
        >
          {t('freeFallback.topUp')}
        </Button>
      }
      sx={[
        { alignItems: 'center', bgcolor: 'background.paper' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {t('freeFallback.notice')}
    </Alert>
  );
}
