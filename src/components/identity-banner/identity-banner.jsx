'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { useIdentityVerified } from 'src/auth/hooks';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

/**
 * Shown on every dashboard page while the signed-in user has not completed
 * identity verification. Rendered once by the dashboard layout rather than
 * per page, so a new page cannot forget it.
 *
 * It is a banner, not a blocking gate: the user can still read the panel and
 * only needs verification before trading.
 */

export function IdentityBanner({ sx }) {
  const { t } = useTranslate();
  const pathname = usePathname();
  const { shouldPrompt } = useIdentityVerified();

  // No need to prompt someone who is already on the verification page.
  const onVerifyPage = pathname?.startsWith(paths.dashboard.verifyIdentity);

  if (!shouldPrompt || onVerifyPage) return null;

  return (
    <Alert
      severity="warning"
      variant="outlined"
      icon={<Iconify icon="solar:user-id-bold" width={22} />}
      action={
        <Button
          size="small"
          color="warning"
          variant="contained"
          component={RouterLink}
          href={paths.dashboard.verifyIdentity}
        >
          {t('identity.verifyCta')}
        </Button>
      }
      sx={[
        { alignItems: 'center', bgcolor: 'background.paper' },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {t('identity.unverified')}
    </Alert>
  );
}
