'use client';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { brandGradient } from 'src/theme/brand';
import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';

import { Logo } from 'src/components/logo';
import { Iconify } from 'src/components/iconify';

import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

const COMING_SOON_TOPICS = [
  {
    id: 'transcription-tips',
    icon: 'solar:microphone-bold-duotone',
    title: 'نکات کلیدی برای رونویسی با کیفیت',
    description: 'چگونه صدای واضح‌تر و رونویسی دقیق‌تر داشته باشیم',
    color: '#075DF0',
  },
  {
    id: 'meeting-notes',
    icon: 'solar:documents-bold-duotone',
    title: 'از جلسه تا صورت‌جلسه در ۵ دقیقه',
    description: 'بهترین روش‌های تهیه صورت‌جلسه از ضبط صوتی',
    color: '#14C5E4',
  },
  {
    id: 'lecture-summaries',
    icon: 'solar:book-bold-duotone',
    title: 'جزوه‌نویسی هوشمند از کلاس',
    description: 'تبدیل ویس کلاس به جزوه ساختاریافته',
    color: '#13D8B8',
  },
  {
    id: 'podcast-editing',
    icon: 'solar:soundwave-bold-duotone',
    title: 'ویرایش و خلاصه‌سازی پادکست',
    description: 'از ساعت‌ها صحبت تا نکات کلیدی',
    color: '#075DF0',
  },
];

// ----------------------------------------------------------------------

export function BlogView() {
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
                <Link
                  component={RouterLink}
                  href="/"
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                >
                  {t('landing.nav.home', 'خانه')}
                </Link>
                <Link
                  component={RouterLink}
                  href="/brand/"
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                >
                  برندکیت
                </Link>
                <Link
                  component={RouterLink}
                  href="/blog/"
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                  sx={{ color: 'primary.main', fontWeight: 700 }}
                >
                  بلاگ
                </Link>
              </Stack>
            ),
            rightArea: (
              <Stack direction="row" spacing={1} alignItems="center">
                <ThemeModeToggle sx={{ width: 36, height: 36 }} />
                <DirectionToggle sx={{ width: 36, height: 36 }} />
                <Button
                  component="a"
                  href={CONFIG.telegramBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  color="inherit"
                  size="small"
                  sx={{ display: { xs: 'none', md: 'inline-flex' }, height: 36 }}
                >
                  {t('landing.cta.telegram')}
                </Button>
                <Button
                  component={RouterLink}
                  href={primaryHref}
                  variant="contained"
                  size="small"
                  sx={{ height: 36 }}
                >
                  {primaryLabel}
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      {/* Hero Section */}
      <Box
        component="section"
        sx={(theme) => ({
          position: 'relative',
          overflow: 'hidden',
          pt: { xs: 8, md: 12 },
          pb: { xs: 8, md: 10 },
          background: `radial-gradient(ellipse at 50% 0%, ${alpha('#075DF0', 0.12)} 0%, ${theme.vars.palette.background.default} 75%)`,
          borderBottom: `1px solid ${theme.vars.palette.divider}`,
          ...theme.applyStyles('dark', {
            background: `radial-gradient(ellipse at 50% 0%, ${alpha('#075DF0', 0.25)} 0%, ${theme.vars.palette.background.default} 70%)`,
          }),
        })}
      >
        <Container maxWidth="lg">
          <Stack spacing={4} alignItems="center" textAlign="center">
            <Chip
              icon={<Iconify icon="solar:notebook-bold-duotone" width={18} />}
              label="بلاگ میرزا"
              sx={{
                fontWeight: 700,
                px: 2,
                py: 2.5,
                bgcolor: (th) => alpha('#075DF0', th.palette.mode === 'dark' ? 0.2 : 0.08),
                color: '#075DF0',
                border: '1px solid',
                borderColor: (th) => alpha('#075DF0', 0.24),
              }}
            />

            <Typography
              variant="h1"
              sx={{
                fontWeight: 900,
                fontSize: { xs: '2.25rem', sm: '3rem', md: '3.75rem' },
                lineHeight: 1.2,
                letterSpacing: '-0.02em',
                maxWidth: 800,
              }}
            >
              راهنماهای کوتاه برای{' '}
              <Box
                component="span"
                sx={{
                  background: brandGradient,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  display: 'inline',
                }}
              >
                خروجی‌های بهتر
              </Box>
            </Typography>

            <Typography
              variant="h5"
              sx={{
                color: 'text.secondary',
                fontWeight: 400,
                maxWidth: 640,
                lineHeight: 1.8,
              }}
            >
              از این‌جا دربارهٔ تبدیل ویس کلاس، جلسه و ویدئو به جزوه و صورت‌جلسهٔ قابل‌استفاده
              می‌نویسیم.
            </Typography>

            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap justifyContent="center">
              <Button
                component={RouterLink}
                href={primaryHref}
                variant="contained"
                size="large"
                startIcon={<Iconify icon="solar:rocket-bold" />}
                sx={{
                  background: brandGradient,
                  boxShadow: '0 8px 24px rgba(7, 93, 240, 0.35)',
                  px: 3,
                }}
              >
                شروع رایگان
              </Button>
              <Button
                component={RouterLink}
                href="/"
                variant="outlined"
                size="large"
                color="inherit"
                sx={{ px: 3 }}
              >
                صفحهٔ اصلی
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* Coming Soon Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Stack spacing={6}>
          <Stack spacing={2} alignItems="center" textAlign="center">
            <Typography
              variant="overline"
              sx={{ color: 'primary.main', fontWeight: 800, letterSpacing: 1.5 }}
            >
              به‌زودی
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 800, maxWidth: 600 }}>
              اولین نوشته‌ها در راهند
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 560 }}>
              موضوعاتی که به‌زودی دربارهٔ آن‌ها می‌نویسیم و با شما به اشتراک می‌گذاریم
            </Typography>
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(2, 1fr)',
              },
            }}
          >
            {COMING_SOON_TOPICS.map((topic) => (
              <Card
                key={topic.id}
                sx={(theme) => ({
                  p: 4,
                  borderRadius: 2.5,
                  border: `1px solid ${theme.vars.palette.divider}`,
                  background: theme.vars.palette.background.paper,
                  position: 'relative',
                  overflow: 'hidden',
                  transition: 'all 0.3s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 12px 32px -8px ${alpha(topic.color, 0.25)}`,
                    borderColor: alpha(topic.color, 0.4),
                  },
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 4,
                    background: `linear-gradient(90deg, ${topic.color}, ${alpha(topic.color, 0.6)})`,
                  },
                })}
              >
                <Stack spacing={2.5}>
                  <Box
                    sx={{
                      width: 56,
                      height: 56,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: (th) => alpha(topic.color, th.palette.mode === 'dark' ? 0.2 : 0.1),
                      color: topic.color,
                    }}
                  >
                    <Iconify icon={topic.icon} width={32} />
                  </Box>

                  <Stack spacing={1}>
                    <Typography variant="h6" sx={{ fontWeight: 800 }}>
                      {topic.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                      {topic.description}
                    </Typography>
                  </Stack>

                  <Chip
                    label="به‌زودی"
                    size="small"
                    sx={{
                      alignSelf: 'flex-start',
                      fontWeight: 700,
                      fontSize: '0.75rem',
                      bgcolor: (th) => alpha(topic.color, 0.12),
                      color: topic.color,
                    }}
                  />
                </Stack>
              </Card>
            ))}
          </Box>
        </Stack>
      </Container>

      {/* CTA Section */}
      <Box
        sx={(theme) => ({
          py: { xs: 6, md: 8 },
          borderTop: `1px solid ${theme.vars.palette.divider}`,
          bgcolor: (th) => alpha(th.palette.grey[500], 0.04),
        })}
      >
        <Container maxWidth="md">
          <Stack spacing={3} alignItems="center" textAlign="center">
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              آماده‌اید میرزا را امتحان کنید؟
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 520 }}>
              هم‌اکنون می‌توانید به‌صورت رایگان شروع کنید و تجربهٔ تبدیل صوت به متن را با میرزا
              داشته باشید.
            </Typography>
            <Button
              component={RouterLink}
              href={primaryHref}
              variant="contained"
              size="large"
              startIcon={<Iconify icon="solar:rocket-bold" />}
              sx={{
                background: brandGradient,
                boxShadow: '0 8px 24px rgba(7, 93, 240, 0.35)',
                px: 4,
                py: 1.5,
              }}
            >
              شروع رایگان
            </Button>
          </Stack>
        </Container>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={(theme) => ({
          py: { xs: 5, md: 7 },
          borderTop: `1px solid ${theme.vars.palette.divider}`,
          bgcolor: theme.vars.palette.background.neutral,
        })}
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
              borderTop: (theme) => `1px solid ${theme.vars.palette.divider}`,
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
