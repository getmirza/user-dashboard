'use client';

import { m } from 'framer-motion';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { TelegramIcon } from 'src/assets/icons/telegram-icon';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { varFade, MotionViewport } from 'src/components/animate';

import { HERO_FILE_ICONS } from './landing-config';

// ----------------------------------------------------------------------

const headingSx = {
  fontFamily: (theme) => theme.typography.fontFamily,
};

export function LandingHero({ primaryHref, primaryLabel }) {
  const theme = useTheme();
  const { t } = useTranslate();

  return (
    <Box
      component="section"
      sx={{
        overflow: 'hidden',
        position: 'relative',
        pt: { xs: 8, md: 12 },
        pb: { xs: 8, md: 14 },
        background: (th) =>
          `linear-gradient(180deg, ${varAlpha(th.vars.palette.primary.mainChannel, 0.08)} 0%, ${th.vars.palette.background.default} 72%)`,
      }}
    >
      <Box
        aria-hidden
        sx={{
          top: -180,
          left: { xs: -160, md: '8%' },
          width: 520,
          zIndex: 0,
          height: 520,
          position: 'absolute',
          borderRadius: '50%',
          filter: 'blur(90px)',
          bgcolor: varAlpha(theme.vars.palette.info.mainChannel, 0.12),
        }}
      />
      <Box
        aria-hidden
        sx={{
          top: 40,
          width: 420,
          zIndex: 0,
          height: 420,
          right: { xs: -140, md: '6%' },
          position: 'absolute',
          borderRadius: '50%',
          filter: 'blur(80px)',
          bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.18),
        }}
      />

      <Container sx={{ position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 6, md: 8 },
            alignItems: 'center',
            gridTemplateColumns: { xs: '1fr', md: '1.05fr 0.95fr' },
          }}
        >
          <MotionViewport>
            <m.div initial={false} variants={varFade('inUp')}>
              <Label color="primary" variant="soft" sx={{ mb: 2 }}>
                {t('landing.hero.badge')}
              </Label>
            </m.div>
            <m.div initial={false} variants={varFade('inUp')}>
              <Typography
                component="h1"
                variant="h2"
                sx={{ ...headingSx, mb: 2, lineHeight: 1.15 }}
              >
                {t('landing.hero.title')}
              </Typography>
            </m.div>
            <m.div initial={false} variants={varFade('inUp')}>
              <Typography sx={{ color: 'text.secondary', mb: 3, maxWidth: 560, fontSize: 18 }}>
                {t('landing.hero.subtitle')}
              </Typography>
            </m.div>
            <m.div initial={false} variants={varFade('inUp')}>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 4 }}>
                <Button component={RouterLink} href={primaryHref} size="large" variant="contained">
                  {primaryLabel}
                </Button>
                <Button
                  component="a"
                  href={CONFIG.telegramBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="large"
                  variant="outlined"
                  color="inherit"
                  startIcon={<TelegramIcon sx={{ fontSize: 20 }} />}
                >
                  {t('landing.cta.telegram')}
                </Button>
                <Button href="#benchmark" size="large" variant="text" color="inherit">
                  {t('landing.cta.benchmark')}
                </Button>
              </Stack>
            </m.div>
            <m.div initial={false} variants={varFade('inUp')}>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                {[
                  { icon: 'solar:shield-check-bold', key: 'landing.hero.trust.account' },
                  { icon: 'solar:cloud-upload-bold', key: 'landing.hero.trust.files' },
                  { icon: 'solar:eye-bold', key: 'landing.hero.trust.viewer' },
                ].map((item) => (
                  <Stack key={item.key} direction="row" spacing={0.75} alignItems="center">
                    <Iconify icon={item.icon} width={18} sx={{ color: 'primary.main' }} />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {t(item.key)}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </m.div>
          </MotionViewport>

          <MotionViewport>
            <m.div initial={false} variants={varFade('inUp')}>
              <Card
                sx={{
                  p: 3,
                  borderRadius: 3,
                  position: 'relative',
                  ...theme.mixins.paperStyles(theme),
                  boxShadow: theme.vars.customShadows?.z24 ?? theme.shadows[16],
                }}
              >
                <Stack spacing={2.5}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: 'error.main',
                      }}
                    />
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: 'warning.main',
                      }}
                    />
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: 'success.main',
                      }}
                    />
                    <Typography variant="caption" sx={{ color: 'text.disabled', ml: 1 }}>
                      {t('landing.hero.preview.title')}
                    </Typography>
                  </Stack>

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.06),
                      border: `1px dashed ${varAlpha(theme.vars.palette.primary.mainChannel, 0.24)}`,
                    }}
                  >
                    <Typography component="p" variant="subtitle2" sx={{ mb: 0.5 }}>
                      {t('landing.hero.preview.input')}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {t('landing.hero.preview.inputHint')}
                    </Typography>
                  </Box>

                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={{ color: 'primary.main' }}
                  >
                    <Iconify icon="solar:arrow-down-bold" width={20} />
                    <Typography variant="caption">
                      {t('landing.hero.preview.processing')}
                    </Typography>
                  </Stack>

                  <Box
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      bgcolor: 'background.neutral',
                      border: `1px solid ${theme.vars.palette.divider}`,
                    }}
                  >
                    <Typography component="p" variant="subtitle2" sx={{ mb: 0.5 }}>
                      {t('landing.hero.preview.output')}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {t('landing.hero.preview.outputHint')}
                    </Typography>
                  </Box>
                </Stack>

                <Box
                  sx={{
                    mt: 3,
                    display: 'grid',
                    gap: 1.5,
                    gridTemplateColumns: 'repeat(3, 1fr)',
                  }}
                >
                  {HERO_FILE_ICONS.map((item) => (
                    <Box
                      key={item.src}
                      sx={{
                        p: 1.5,
                        textAlign: 'center',
                        borderRadius: 1.5,
                        bgcolor: 'background.paper',
                        border: `1px solid ${theme.vars.palette.divider}`,
                      }}
                    >
                      <Box
                        component="img"
                        src={item.src}
                        alt=""
                        sx={{ width: 36, height: 36, mb: 0.5 }}
                      />
                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', display: 'block' }}
                      >
                        {t(item.labelKey)}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Card>
            </m.div>
          </MotionViewport>
        </Box>
      </Container>
    </Box>
  );
}
