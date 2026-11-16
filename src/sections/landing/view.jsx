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
import { SEO_PAGES } from 'src/content/seo-pages';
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
  LandingPricing,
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
                <Link href="#pricing" color="inherit" underline="none" variant="subtitle2">
                  {t('landing.nav.pricing')}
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
                <Link
                  component={RouterLink}
                  href="/blog/"
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                >
                  بلاگ
                </Link>
                <Link
                  component={RouterLink}
                  href={paths.developers}
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                >
                  API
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
      <LandingPricing />
      <LandingBenchmark />
      <LandingMinutes />
      <LandingUseCases />
      <LandingSteps />
      <LandingChannels primaryHref={primaryHref} primaryLabel={primaryLabel} />
      <LandingCta primaryHref={primaryHref} primaryLabel={primaryLabel} />

      <Box
        component="footer"
        sx={{
          py: { xs: 5, md: 7 },
          borderTop: `1px solid ${theme.vars.palette.divider}`,
          bgcolor: theme.vars.palette.background.neutral,
        }}
      >
        <Container>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '1fr',
              gap: 4,
              '@media (min-width: 768px)': {
                gridTemplateColumns: '1.6fr 1fr 1fr',
                gap: 6,
              },
            }}
          >
            <Stack spacing={2} alignItems="flex-start">
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Logo />
                <Typography variant="subtitle1" fontWeight={700}>
                  {CONFIG.appName}
                </Typography>
              </Stack>
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', maxWidth: 320, lineHeight: 1.9 }}
              >
                {t('landing.footer.copy')}
              </Typography>
              <Button
                component={RouterLink}
                href={paths.auth.signIn}
                variant="outlined"
                size="small"
                sx={{ borderRadius: 1.5, px: 2.25 }}
              >
                شروع کار با میرزا
              </Button>
              <Link
                href="https://trustseal.enamad.ir/?id=7761671&Code=0qUrkkkypRbtZnVfDpwE1cvDoJfEHSGi"
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="origin"
                aria-label="مشاهده نماد اعتماد الکترونیکی میرزا"
                sx={{
                  display: 'inline-flex',
                  width: 120,
                  minHeight: 120,
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  borderRadius: 1,
                  '&:focus-visible': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: 2,
                  },
                }}
              >
                <Box
                  component="img"
                  src="https://trustseal.enamad.ir/logo.aspx?id=7761671&Code=0qUrkkkypRbtZnVfDpwE1cvDoJfEHSGi"
                  alt="نماد اعتماد الکترونیکی"
                  loading="lazy"
                  decoding="async"
                  fetchPriority="low"
                  width={120}
                  height={120}
                  sx={{ display: 'block', objectFit: 'contain' }}
                />
              </Link>
            </Stack>

            <Stack spacing={1.5} alignItems="flex-start">
              <Typography variant="overline" sx={{ color: 'text.disabled', fontWeight: 700 }}>
                دسترسی سریع
              </Typography>
              <Link component={RouterLink} href={paths.auth.signIn} variant="body2" color="inherit">
                {t('landing.footer.signIn')}
              </Link>
              <Link
                component={RouterLink}
                href={paths.dashboard.root}
                variant="body2"
                color="inherit"
              >
                {t('landing.footer.panel')}
              </Link>
              <Link component={RouterLink} href="/blog/" variant="body2" color="inherit">
                بلاگ
              </Link>
              {SEO_PAGES.map((page) => (
                <Link
                  key={page.slug}
                  component={RouterLink}
                  href={`/${page.slug}/`}
                  variant="body2"
                  color="inherit"
                >
                  {page.label}
                </Link>
              ))}
              <Link component={RouterLink} href={paths.developers} variant="body2" color="inherit">
                API برای توسعه‌دهندگان
              </Link>
              <Link
                component={RouterLink}
                href={paths.legal.privacy}
                variant="body2"
                color="inherit"
              >
                حریم خصوصی
              </Link>
              <Link component={RouterLink} href={paths.legal.terms} variant="body2" color="inherit">
                شرایط استفاده
              </Link>
            </Stack>

            <Stack spacing={1.5} alignItems="flex-start">
              <Typography variant="overline" sx={{ color: 'text.disabled', fontWeight: 700 }}>
                ارتباط و ابزارها
              </Typography>
              <Link
                href={CONFIG.telegramBotUrl}
                variant="body2"
                color="inherit"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('landing.footer.telegram')}
              </Link>
              <Link
                href={CONFIG.viewerUrl}
                variant="body2"
                color="inherit"
                target="_blank"
                rel="noopener"
              >
                {t('landing.footer.viewer')}
              </Link>
              <Link href="mailto:support@getmirza.ir" variant="body2" color="inherit">
                support@getmirza.ir
              </Link>
            </Stack>
          </Box>

          <Box
            sx={{
              mt: { xs: 5, md: 7 },
              pt: 2,
              borderTop: `1px solid ${theme.vars.palette.divider}`,
            }}
          >
            <Typography variant="caption" sx={{ color: 'text.disabled' }}>
              © {new Date().getFullYear()} {CONFIG.appName}
            </Typography>
          </Box>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
