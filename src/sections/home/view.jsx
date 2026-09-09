'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import CardActionArea from '@mui/material/CardActionArea';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

function useTools() {
  const { t } = useTranslate();

  return [
    {
      title: t('home.tools.files.title'),
      description: t('home.tools.files.description'),
      href: paths.dashboard.files.root,
      icon: 'solar:folder-with-files-bold-duotone',
    },
    {
      title: t('home.tools.chat.title'),
      description: t('home.tools.chat.description'),
      href: paths.dashboard.ai.chat,
      icon: 'solar:chat-round-bold-duotone',
    },
    {
      title: t('home.tools.ocr.title'),
      description: t('home.tools.ocr.description'),
      href: paths.dashboard.ai.ocr,
      icon: 'solar:document-text-bold-duotone',
    },
    {
      title: t('home.tools.voice.title'),
      description: t('home.tools.voice.description'),
      href: paths.dashboard.ai.voice,
      icon: 'solar:microphone-bold-duotone',
    },
  ];
}

export function HomeView() {
  const { t } = useTranslate();
  const tools = useTools();

  return (
    <DashboardContent maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 1 }}>
        {CONFIG.appName}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
        {t('home.subtitle')}
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
        }}
      >
        {tools.map((tool) => (
          <Card key={tool.href} sx={{ borderRadius: 2 }}>
            <CardActionArea component={RouterLink} href={tool.href} sx={{ p: 2.5, height: '100%' }}>
              <Stack spacing={1.5}>
                <Iconify icon={tool.icon} width={32} sx={{ color: 'primary.main' }} />
                <Typography variant="h6">{tool.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {tool.description}
                </Typography>
              </Stack>
            </CardActionArea>
          </Card>
        ))}
      </Box>

      <Stack direction="row" spacing={1.5} sx={{ mt: 4 }} flexWrap="wrap">
        <Button
          component={RouterLink}
          href={paths.dashboard.billing}
          variant="contained"
          startIcon={<Iconify icon="solar:wallet-money-bold-duotone" />}
        >
          {t('home.billing')}
        </Button>
        <Button
          component="a"
          href={CONFIG.viewerUrl}
          target="_blank"
          rel="noreferrer"
          variant="outlined"
          startIcon={<Iconify icon="solar:eye-bold-duotone" />}
        >
          {t('home.mdViewer')}
        </Button>
        <Button
          component={RouterLink}
          href={paths.dashboard.settings}
          variant="soft"
          startIcon={<Iconify icon="solar:settings-bold-duotone" />}
        >
          {t('home.settings')}
        </Button>
      </Stack>
    </DashboardContent>
  );
}
