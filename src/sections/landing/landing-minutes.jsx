'use client';

import { m } from 'framer-motion';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { TelegramIcon } from 'src/assets/icons/telegram-icon';

import { Iconify } from 'src/components/iconify';
import { varFade, MotionViewport } from 'src/components/animate';

import {
  LANDING_MINUTES_AGENDA,
  LANDING_MINUTES_ACTIONS,
  LANDING_MINUTES_DECISIONS,
} from './landing-config';

// ----------------------------------------------------------------------

const headingSx = {
  fontFamily: (theme) => theme.typography.fontFamily,
};

export function LandingMinutes() {
  const theme = useTheme();
  const { t } = useTranslate();

  return (
    <Box component="section" id="sample" sx={{ py: { xs: 8, md: 12 } }}>
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <Box sx={{ mb: 5, maxWidth: 680 }}>
              <Typography variant="overline" sx={{ color: 'text.disabled' }}>
                {t('landing.minutes.overline')}
              </Typography>
              <Typography component="h2" variant="h3" sx={{ ...headingSx, mt: 1, mb: 1.5 }}>
                {t('landing.minutes.title')}
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                {t('landing.minutes.subtitle')}
              </Typography>
            </Box>
          </m.div>

          <m.div variants={varFade('inUp')}>
            <Box
              sx={{
                p: { xs: 2.5, md: 4 },
                borderRadius: 2,
                border: `1px solid ${theme.vars.palette.divider}`,
                bgcolor: 'background.paper',
                backgroundImage: `linear-gradient(180deg, ${varAlpha(theme.vars.palette.primary.mainChannel, 0.04)} 0%, transparent 28%)`,
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                justifyContent="space-between"
                alignItems={{ sm: 'flex-start' }}
                sx={{ mb: 3 }}
              >
                <Box>
                  <Typography variant="h4" sx={{ ...headingSx, mb: 0.5 }}>
                    {t('landing.minutes.docTitle')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('landing.minutes.meta')}
                  </Typography>
                </Box>
                <Typography
                  variant="caption"
                  sx={{
                    px: 1.25,
                    py: 0.75,
                    borderRadius: 1,
                    alignSelf: 'flex-start',
                    color: 'success.dark',
                    bgcolor: varAlpha(theme.vars.palette.success.mainChannel, 0.12),
                  }}
                >
                  {t('landing.minutes.badge')}
                </Typography>
              </Stack>

              <Stack spacing={3}>
                <Box>
                  <Typography variant="subtitle1" sx={{ ...headingSx, mb: 1 }}>
                    {t('landing.minutes.attendeesTitle')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t('landing.minutes.attendees')}
                  </Typography>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle1" sx={{ ...headingSx, mb: 1.25 }}>
                    {t('landing.minutes.agendaTitle')}
                  </Typography>
                  <Box component="ol" sx={{ m: 0, pl: 2.5 }}>
                    {LANDING_MINUTES_AGENDA.map((key) => (
                      <Typography
                        key={key}
                        component="li"
                        variant="body2"
                        sx={{ mb: 0.75, color: 'text.secondary' }}
                      >
                        {t(key)}
                      </Typography>
                    ))}
                  </Box>
                </Box>

                <Box>
                  <Typography variant="subtitle1" sx={{ ...headingSx, mb: 1.25 }}>
                    {t('landing.minutes.decisionsTitle')}
                  </Typography>
                  <Stack spacing={1}>
                    {LANDING_MINUTES_DECISIONS.map((key) => (
                      <Stack key={key} direction="row" spacing={1} alignItems="flex-start">
                        <Iconify
                          icon="solar:check-circle-bold"
                          width={18}
                          sx={{ mt: 0.25, color: 'success.main' }}
                        />
                        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                          {t(key)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Box>

                <Box>
                  <Typography variant="subtitle1" sx={{ ...headingSx, mb: 1.25 }}>
                    {t('landing.minutes.actionsTitle')}
                  </Typography>
                  <Box
                    sx={{
                      display: 'grid',
                      gap: 1.5,
                      gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                    }}
                  >
                    {LANDING_MINUTES_ACTIONS.map((row) => (
                      <Stack
                        key={row.taskKey}
                        spacing={0.5}
                        sx={{
                          p: 2,
                          borderRadius: 1.5,
                          bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.06),
                        }}
                      >
                        <Typography variant="subtitle2">{t(row.taskKey)}</Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {t(row.ownerKey)} · {t(row.dueKey)}
                        </Typography>
                      </Stack>
                    ))}
                  </Box>
                </Box>
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ mt: 4 }}
                useFlexGap
                flexWrap="wrap"
              >
                <Button
                  component="a"
                  href={CONFIG.telegramBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="large"
                  startIcon={<TelegramIcon sx={{ fontSize: 20 }} />}
                >
                  {t('landing.minutes.ctaTelegram')}
                </Button>
                <Button href="#channels" variant="outlined" color="inherit" size="large">
                  {t('landing.minutes.ctaChannels')}
                </Button>
              </Stack>
            </Box>
          </m.div>
        </MotionViewport>
      </Container>
    </Box>
  );
}
