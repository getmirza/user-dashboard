'use client';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';

import { Logo } from 'src/components/logo';

import { useAuthContext } from 'src/auth/hooks';

import { LandingHero } from './landing-hero';
import { LandingMinutes } from './landing-minutes';
import { LandingBenchmark } from './landing-benchmark';
import {
  LandingCta,
  LandingSteps,
  LandingChannels,
  LandingFeatures,
  LandingUseCases,
} from './landing-sections';

// ----------------------------------------------------------------------

export function LandingView() {
  const theme = useTheme();
  const { t } = useTranslate();
  const { authenticated } = useAuthContext();

  const primaryHref = authenticated ? paths.dashboard.root : paths.auth.signIn;
  const primaryLabel = authenticated ? t('landing.cta.dashboard') : t('landing.cta.start');

  return (
    <SimpleLayout
      slotProps={{
        header: {
          slots: {
            leftArea: <Logo isSingle={false} />,
            centerArea: (
              <Stack direction="row" spacing={3} sx={{ display: { xs: 'none', md: 'flex' } }}>
                <Link href="#features" color="inherit" underline="none" variant="subtitle2">
                  {t('landing.nav.features')}
                </Link>
                <Link href="#use-cases" color="inherit" underline="none" variant="subtitle2">
                  {t('landing.nav.useCases')}
                </Link>
                <Link href="#how" color="inherit" underline="none" variant="subtitle2">
                  {t('landing.nav.how')}
                </Link>
                <Link href="#benchmark" color="inherit" underline="none" variant="subtitle2">
                  {t('landing.nav.benchmark')}
                </Link>
                <Link href="#sample" color="inherit" underline="none" variant="subtitle2">
                  {t('landing.nav.sample')}
                </Link>
                <Link href="#channels" color="inherit" underline="none" variant="subtitle2">
                  {t('landing.nav.channels')}
                </Link>
                <Link component={RouterLink} href="/blog/" color="inherit" underline="none" variant="subtitle2">
                  بلاگ
                </Link>
              </Stack>
            ),
            rightArea: (
              <Stack direction="row" spacing={1} alignItems="center">
                <ThemeModeToggle />
                <DirectionToggle />
                <Button
                  component="a"
                  href={CONFIG.telegramBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  color="inherit"
                  sx={{ display: { xs: 'none', md: 'inline-flex' } }}
                >
                  {t('landing.cta.telegram')}
                </Button>
                {!authenticated && (
                  <Button
                    component={RouterLink}
                    href={paths.auth.signIn}
                    variant="outlined"
                    color="inherit"
                    sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                  >
                    {t('landing.cta.signIn')}
                  </Button>
                )}
                <Button component={RouterLink} href={primaryHref} variant="contained">
                  {primaryLabel}
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      <LandingHero primaryHref={primaryHref} primaryLabel={primaryLabel} />
      <LandingFeatures />
      <LandingBenchmark />
      <LandingMinutes />
      <LandingUseCases />
      <LandingSteps />
      <LandingChannels primaryHref={primaryHref} primaryLabel={primaryLabel} />
      <LandingCta primaryHref={primaryHref} primaryLabel={primaryLabel} />

      <Box
        component="footer"
        sx={{
          py: 4,
          borderTop: `1px solid ${theme.vars.palette.divider}`,
        }}
      >
        <Container>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ sm: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Logo />
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {CONFIG.appName} · {t('landing.footer.copy')}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
              <Link component={RouterLink} href={paths.auth.signIn} variant="body2" color="inherit">
                {t('landing.footer.signIn')}
              </Link>
              <Link component={RouterLink} href={paths.dashboard.root} variant="body2" color="inherit">
                {t('landing.footer.panel')}
              </Link>
              <Link component={RouterLink} href="/blog/" variant="body2" color="inherit">
                بلاگ
              </Link>
              <Link
                href={CONFIG.telegramBotUrl}
                variant="body2"
                color="inherit"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('landing.footer.telegram')}
              </Link>
              <Link href={CONFIG.viewerUrl} variant="body2" color="inherit" target="_blank" rel="noopener">
                {t('landing.footer.viewer')}
              </Link>
              <Link href="mailto:support@uln.me" variant="body2" color="inherit">
                support@uln.me
              </Link>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
