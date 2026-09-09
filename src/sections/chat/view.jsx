'use client';

import { useEffect } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import { useAiChat } from 'src/components/ai-chat';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function ChatView() {
  const { t } = useTranslate();
  const { open, openChat } = useAiChat();

  useEffect(() => {
    openChat();
  }, [openChat]);

  return (
    <DashboardContent maxWidth="sm">
      <Stack spacing={2} alignItems="flex-start" sx={{ py: 6 }}>
        <Iconify icon="solar:stars-bold-duotone" width={40} sx={{ color: 'primary.main' }} />
        <Typography variant="h4">{t('chatDrawer.title')}</Typography>
        <Typography variant="body2" color="text.secondary">
          {t('chatDrawer.pageHint')}
        </Typography>
        {!open ? (
          <Button
            variant="contained"
            onClick={() => openChat()}
            startIcon={<Iconify icon="solar:chat-round-dots-bold-duotone" width={18} />}
          >
            {t('chatDrawer.open')}
          </Button>
        ) : null}
        <Button
          component={RouterLink}
          href={paths.dashboard.root}
          color="inherit"
          variant="outlined"
        >
          {t('chatDrawer.backHome')}
        </Button>
      </Stack>
    </DashboardContent>
  );
}
