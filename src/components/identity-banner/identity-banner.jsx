'use client';

import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

import { paths } from 'src/routes/paths';
import { usePathname } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { useIdentityVerified } from 'src/auth/hooks';

// ----------------------------------------------------------------------

/**
 * Shown on every dashboard page while the signed-in user has no verified
 * identifier. Rendered once by the dashboard layout rather than per page, so
 * a new page cannot forget it.
 *
 * It is a notice, not a blocking gate: the user can still read the panel. The
 * action goes to the profile page, where identifiers are confirmed.
 */

export function IdentityBanner({ sx }) {
  const { t } = useTranslate();
  const pathname = usePathname();
  const { shouldPrompt } = useIdentityVerified();

  // No need to prompt someone already on the page that fixes it.
  const onProfile = pathname?.startsWith(paths.dashboard.profile);

  if (!shouldPrompt || onProfile) return null;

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
          href={paths.dashboard.profile}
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
