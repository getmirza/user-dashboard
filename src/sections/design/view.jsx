'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import { alpha } from '@mui/material/styles';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import {
  readableOn,
  logoRuleIds,
  brandAssets,
  brandColors,
  voicePairIds,
  brandGradient,
  brandNeutrals,
  contrastRatio,
  brandSemantics,
  brandTypeScale,
  contrastSurfaces,
  brandAssetGapIds,
} from 'src/theme/brand';

import { Logo } from 'src/components/logo';
import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------

const SECTIONS = [
  { id: 'logo', labelKey: 'design.nav.logo', defaultLabel: 'نشان و هویت', icon: 'solar:pen-bold' },
  {
    id: 'colors',
    labelKey: 'design.nav.colors',
    defaultLabel: 'پالت رنگ‌ها',
    icon: 'solar:pallete-2-bold-duotone',
  },
  {
    id: 'neutrals',
    labelKey: 'design.nav.neutrals',
    defaultLabel: 'سطوح و خنثی‌ها',
    icon: 'solar:palette-bold-duotone',
  },
  {
    id: 'gradient',
    labelKey: 'design.nav.gradient',
    defaultLabel: 'گرادیان رسمی',
    icon: 'solar:verified-check-bold',
  },
  {
    id: 'typography',
    labelKey: 'design.nav.typography',
    defaultLabel: 'تایپوگرافی',
    icon: 'solar:file-text-bold',
  },
  {
    id: 'voice',
    labelKey: 'design.nav.voice',
    defaultLabel: 'لحن و نگارش',
    icon: 'solar:notes-bold-duotone',
  },
  {
    id: 'assets',
    labelKey: 'design.nav.assets',
    defaultLabel: 'دانلود فایل‌ها',
    icon: 'solar:download-bold',
  },
];

// ----------------------------------------------------------------------

function CopyableValue({ value, label, sx }) {
  const { t } = useTranslate();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard fallback */
    }
  };

  return (
    <Tooltip title={copied ? t('design.copied') : label || t('design.copy', { value })} arrow>
      <ButtonBase
        onClick={handleCopy}
        aria-label={label || t('design.copy', { value })}
        sx={[
          {
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.75,
            px: 1,
            py: 0.5,
            borderRadius: 1,
            direction: 'ltr',
            fontFamily: 'monospace',
            fontSize: '0.8125rem',
            fontWeight: 600,
            color: 'inherit',
            bgcolor: (theme) => alpha(theme.palette.grey[500], 0.08),
            transition: 'all 0.2s',
            '&:hover': {
              bgcolor: (theme) => alpha(theme.palette.grey[500], 0.16),
            },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <span>{value}</span>
        <Iconify
          icon={copied ? 'solar:check-circle-bold' : 'solar:copy-bold'}
          width={15}
          sx={{
            flexShrink: 0,
            color: copied ? 'success.main' : 'text.secondary',
            transition: 'color 0.2s',
          }}
        />
      </ButtonBase>
    </Tooltip>
  );
}

// ----------------------------------------------------------------------

function SectionHeader({ number, title, description, id }) {
  return (
    <Stack spacing={1.25} sx={{ mb: 4 }} id={id}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        {number && (
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 32,
              height: 32,
              borderRadius: 1,
              background: brandGradient,
              color: '#FFFFFF',
              typography: 'subtitle2',
              fontWeight: 800,
              fontSize: '0.875rem',
              boxShadow: '0 4px 12px rgba(7, 93, 240, 0.25)',
            }}
          >
            {number}
          </Box>
        )}
        <Typography variant="h4" component="h2" sx={{ fontWeight: 800 }}>
          {title}
        </Typography>
      </Stack>
      {description && (
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: '75ch' }}>
          {description}
        </Typography>
      )}
    </Stack>
  );
}

// ----------------------------------------------------------------------

export function DesignView() {
  const { t } = useTranslate();
  const { authenticated } = useAuthContext();
  const [activeSection, setActiveSection] = useState('logo');

  const primaryHref = authenticated ? paths.dashboard.root : paths.auth.signIn;
  const primaryLabel = authenticated ? t('landing.cta.dashboard') : t('landing.cta.start');

  // Scrollspy to track active section via IntersectionObserver
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          const topEntry = visible.reduce((prev, curr) =>
            Math.abs(prev.boundingClientRect.top) < Math.abs(curr.boundingClientRect.top)
              ? prev
              : curr
          );
          if (topEntry?.target?.id) {
            setActiveSection(topEntry.target.id);
          }
        }
      },
      {
        threshold: [0.1, 0.3, 0.6],
      }
    );

    SECTIONS.forEach((sec) => {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(id);
    }
  };

  return (
    <SimpleLayout
      slotProps={{
        header: {
          slots: {
            leftArea: <Logo isSingle={false} />,
            centerArea: (
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ display: { xs: 'none', md: 'flex' } }}
              >
                <Link
                  component={RouterLink}
                  href="/"
                  color="inherit"
                  underline="hover"
                  variant="subtitle2"
                  sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}
                >
                  {t('landing.nav.home', 'خانه')}
                </Link>
                <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                  /
                </Typography>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                  {t('design.title', 'راهنمای هویت بصری')}
                </Typography>
              </Stack>
            ),
            rightArea: (
              <Stack direction="row" spacing={1} alignItems="center">
                <DirectionToggle />
                <Button
                  component="a"
                  href="/brand/mirza-mark.svg"
                  download
                  variant="outlined"
                  color="inherit"
                  size="small"
                  startIcon={<Iconify icon="solar:download-bold" width={16} />}
                  sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  SVG
                </Button>
                <Button component={RouterLink} href={primaryHref} variant="contained" size="small">
                  {primaryLabel}
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      {/* ----------------- HERO SECTION ----------------- */}
      <Box
        component="section"
        sx={{
          position: 'relative',
          overflow: 'hidden',
          pt: { xs: 6, md: 10 },
          pb: { xs: 6, md: 8 },
          background: (th) =>
            th.palette.mode === 'dark'
              ? `radial-gradient(ellipse at 50% 0%, ${alpha('#075DF0', 0.25)} 0%, ${th.palette.background.default} 70%)`
              : `radial-gradient(ellipse at 50% 0%, ${alpha('#075DF0', 0.12)} 0%, ${th.palette.background.default} 75%)`,
          borderBottom: (th) => `1px solid ${th.palette.divider}`,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={{ xs: 4, md: 6 }}
            alignItems="center"
            justifyContent="space-between"
          >
            {/* Hero text */}
            <Stack spacing={2.5} sx={{ maxWidth: { md: 640 } }}>
              <Box>
                <Chip
                  icon={<Iconify icon="solar:verified-check-bold" width={16} />}
                  label={t('design.heroBadge')}
                  size="small"
                  sx={{
                    fontWeight: 700,
                    px: 1,
                    py: 2,
                    bgcolor: (th) => alpha('#075DF0', th.palette.mode === 'dark' ? 0.2 : 0.08),
                    color: '#075DF0',
                    border: '1px solid',
                    borderColor: (th) => alpha('#075DF0', 0.24),
                  }}
                />
              </Box>

              <Typography
                variant="h2"
                component="h1"
                sx={{
                  fontFamily: (theme) => theme.typography.fontFamily,
                  fontWeight: 900,
                  fontSize: { xs: '2rem', sm: '2.75rem', md: '3.25rem' },
                  lineHeight: 1.25,
                  letterSpacing: '-0.02em',
                }}
              >
                {t('design.heroTitlePrefix', 'راهنمای جامع هویت بصری و طراحی')}{' '}
                <Box
                  component="span"
                  sx={{
                    fontFamily: (theme) => theme.typography.fontFamily,
                    background: brandGradient,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    display: 'inline-block',
                  }}
                >
                  {t('design.heroBrandName', 'میرزا')}
                </Box>
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: 'text.secondary',
                  fontSize: { xs: '1rem', md: '1.125rem' },
                  lineHeight: 1.8,
                }}
              >
                {t('design.subtitle')}
              </Typography>

              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ pt: 1 }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => scrollToSection('assets')}
                  startIcon={<Iconify icon="solar:download-bold" />}
                  sx={{
                    background: brandGradient,
                    boxShadow: '0 8px 24px rgba(7, 93, 240, 0.35)',
                    px: 3,
                  }}
                >
                  دانلود دارایی‌های برند
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => scrollToSection('colors')}
                  startIcon={<Iconify icon="solar:pallete-2-bold-duotone" />}
                  sx={{ px: 2.5 }}
                >
                  مشاهده پالت رنگ
                </Button>
              </Stack>
            </Stack>

            {/* Hero Visual Card */}
            <Card
              sx={{
                p: { xs: 3, sm: 4 },
                width: { xs: 1, md: 400 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                position: 'relative',
                borderRadius: 2.5,
                background: (th) =>
                  th.palette.mode === 'dark'
                    ? `linear-gradient(145deg, ${th.palette.grey[900]}, ${th.palette.grey[800]})`
                    : `linear-gradient(145deg, #FFFFFF, ${th.palette.grey[100]})`,
                border: (th) => `1px solid ${th.palette.divider}`,
                boxShadow: '0 20px 40px -15px rgba(7, 93, 240, 0.18)',
              }}
            >
              <Box
                sx={{
                  width: 140,
                  height: 140,
                  p: 2,
                  mb: 2.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 3,
                  bgcolor: (th) => (th.palette.mode === 'dark' ? 'grey.900' : '#FFFFFF'),
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
                  border: (th) => `1px solid ${th.palette.divider}`,
                }}
              >
                <Box
                  component="img"
                  src="/brand/mirza-mark.svg"
                  alt="Mirza Mark"
                  sx={{ width: 100, height: 100, objectFit: 'contain' }}
                />
              </Box>

              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                نشان رسمی میرزا (Mark)
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5, mb: 2 }}>
                ساختار برداری دو‌بخشی: پنل سند + گره‌های مدار
              </Typography>

              <Stack
                direction="row"
                spacing={1}
                sx={{
                  width: 1,
                  p: 1.25,
                  borderRadius: 1.5,
                  bgcolor: (th) => alpha(th.palette.grey[500], 0.06),
                  justifyContent: 'center',
                }}
              >
                {brandColors.map((color) => (
                  <Tooltip key={color.hex} title={`${color.name}: ${color.hex}`} arrow>
                    <Box
                      sx={{
                        width: 24,
                        height: 24,
                        borderRadius: '50%',
                        bgcolor: color.hex,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                        border: '2px solid #FFFFFF',
                        cursor: 'pointer',
                        transition: 'transform 0.2s',
                        '&:hover': { transform: 'scale(1.2)' },
                      }}
                    />
                  </Tooltip>
                ))}
              </Stack>
            </Card>
          </Stack>
        </Container>
      </Box>

      {/* ----------------- STICKY TABLE OF CONTENTS (TOC) BAR ----------------- */}
      <Box
        sx={{
          position: 'sticky',
          top: {
            xs: 'var(--layout-header-mobile-height, 64px)',
            md: 'var(--layout-header-desktop-height, 72px)',
          },
          zIndex: (theme) => theme.zIndex.appBar,
          bgcolor: (th) => alpha(th.palette.background.paper, 0.92),
          backdropFilter: 'blur(12px)',
          borderBottom: (th) => `1px solid ${th.palette.divider}`,
          py: 1.25,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            sx={{
              overflowX: 'auto',
              scrollbarWidth: 'none',
              '&::-webkit-scrollbar': { display: 'none' },
              py: 0.5,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                color: 'text.secondary',
                whiteSpace: 'nowrap',
                px: 1,
                display: { xs: 'none', sm: 'block' },
              }}
            >
              فهرست:
            </Typography>

            {SECTIONS.map((sec) => {
              const isActive = activeSection === sec.id;
              return (
                <ButtonBase
                  key={sec.id}
                  onClick={() => scrollToSection(sec.id)}
                  sx={{
                    px: 1.75,
                    py: 0.875,
                    borderRadius: 2,
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 700 : 500,
                    whiteSpace: 'nowrap',
                    color: isActive ? '#FFFFFF' : 'text.primary',
                    background: isActive ? brandGradient : 'transparent',
                    boxShadow: isActive ? '0 4px 12px rgba(7, 93, 240, 0.25)' : 'none',
                    transition: 'all 0.2s',
                    '&:hover': {
                      bgcolor: isActive ? undefined : (th) => alpha(th.palette.grey[500], 0.08),
                    },
                  }}
                >
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Iconify icon={sec.icon} width={16} />
                    <span>{t(sec.labelKey, sec.defaultLabel)}</span>
                  </Stack>
                </ButtonBase>
              );
            })}
          </Stack>
        </Container>
      </Box>

      {/* ----------------- MAIN CONTENT CONTAINER ----------------- */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Stack spacing={{ xs: 8, md: 12 }}>
          {/* ==================== 1. LOGO SECTION ==================== */}
          <Box component="section" id="logo" sx={{ scrollMarginTop: { xs: 120, md: 140 } }}>
            <SectionHeader
              number="۰۱"
              title={t('design.logo.title')}
              description={t('design.logo.description')}
            />

            {/* Specimen side-by-side frames */}
            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                mb: 4,
              }}
            >
              {/* On White Frame */}
              <Card
                sx={{
                  p: 4,
                  borderRadius: 2.5,
                  bgcolor: '#FFFFFF',
                  color: '#0F172A',
                  border: (th) => `1px solid ${th.palette.divider}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  position: 'relative',
                  backgroundImage: `radial-gradient(#E2E8F0 1px, transparent 1px)`,
                  backgroundSize: '16px 16px',
                }}
              >
                <Chip
                  label={t('design.logo.onWhite')}
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    fontWeight: 700,
                    bgcolor: '#F1F5F9',
                  }}
                />
                <Box
                  component="img"
                  src="/brand/mirza-mark.svg"
                  alt={t('design.logo.specimenAlt')}
                  sx={{ width: 120, height: 120, my: 4, objectFit: 'contain' }}
                />
                <Typography variant="caption" sx={{ color: 'grey.600', textAlign: 'center' }}>
                  نمایش نشان روی سطوح روشن و پس‌زمینه سفید استاندارد (توصیه‌شده‌ترین حالت)
                </Typography>
              </Card>

              {/* On Ink Dark Frame */}
              <Card
                sx={{
                  p: 4,
                  borderRadius: 2.5,
                  bgcolor: '#034ED2',
                  color: '#FFFFFF',
                  border: '1px solid #1E40AF',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  position: 'relative',
                  backgroundImage: `radial-gradient(rgba(255,255,255,0.15) 1px, transparent 1px)`,
                  backgroundSize: '16px 16px',
                }}
              >
                <Chip
                  label={t('design.logo.onInk')}
                  size="small"
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    fontWeight: 700,
                    bgcolor: 'rgba(255,255,255,0.18)',
                    color: '#FFFFFF',
                  }}
                />
                <Box
                  component="img"
                  src="/brand/mirza-mark.svg"
                  alt={t('design.logo.specimenAlt')}
                  sx={{ width: 120, height: 120, my: 4, objectFit: 'contain' }}
                />
                <Typography
                  variant="caption"
                  sx={{ color: 'rgba(255,255,255,0.8)', textAlign: 'center' }}
                >
                  نمایش نشان روی رنگ برند Ink یا حالت تاریک پنل با کنتراست بی‌نقص
                </Typography>
              </Card>
            </Box>

            {/* Anatomy Cards */}
            <Box
              sx={{
                display: 'grid',
                gap: 2.5,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                mb: 4,
              }}
            >
              <Card
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  border: (th) => `1px solid ${th.palette.divider}`,
                }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 800, color: 'primary.main', mb: 1 }}
                >
                  ۱. پنل سند (سمت چپ)
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  نماد فایل‌های ورودی، ویس‌ها و اسناد خام که کاربر به میرزا می‌سپارد. خطوط صاف
                  ساختار یک فایل تمیز را نشان می‌دهند.
                </Typography>
              </Card>

              <Card
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  border: (th) => `1px solid ${th.palette.divider}`,
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'info.main', mb: 1 }}>
                  ۲. خط مورب پردازش
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  خط مورب حامل گرادیان ۴۵ درجه آبی به نعنایی؛ نشان‌دهنده جریان تبدیل و فرآیند
                  بی‌درنگ تبدیل صوت به متن.
                </Typography>
              </Card>

              <Card
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: 'background.paper',
                  border: (th) => `1px solid ${th.palette.divider}`,
                }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 800, color: 'success.main', mb: 1 }}
                >
                  ۳. گره‌های مدار (سمت راست)
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                  مدارهای عصبی هوش مصنوعی؛ خروجی ساختاریافته، هوشمند، فیلترشده و آماده برای تبدیل به
                  جزوه و تصمیم‌گیری.
                </Typography>
              </Card>
            </Box>

            {/* Do's and Don'ts */}
            <Card
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: 2.5,
                border: (th) => `1px solid ${th.palette.divider}`,
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gap: 4,
                  gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                }}
              >
                {/* Do list */}
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        bgcolor: 'success.lighter',
                        color: 'success.dark',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Iconify icon="solar:check-circle-bold" width={18} />
                    </Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'success.dark' }}>
                      {t('design.logo.doTitle')} (اصول مجاز)
                    </Typography>
                  </Stack>

                  <Stack spacing={1.5}>
                    {logoRuleIds.do.map((id) => (
                      <Stack
                        key={id}
                        direction="row"
                        spacing={1.5}
                        alignItems="flex-start"
                        sx={{
                          p: 1.75,
                          borderRadius: 1.5,
                          bgcolor: (th) => alpha(th.palette.success.main, 0.05),
                          border: (th) => `1px solid ${alpha(th.palette.success.main, 0.15)}`,
                        }}
                      >
                        <Iconify
                          icon="solar:check-circle-bold"
                          width={18}
                          sx={{ mt: 0.25, flexShrink: 0, color: 'success.main' }}
                        />
                        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                          {t(`design.logo.do.${id}`)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>

                {/* Don't list */}
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box
                      sx={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        bgcolor: 'error.lighter',
                        color: 'error.dark',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Iconify icon="solar:close-circle-bold" width={18} />
                    </Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'error.dark' }}>
                      {t('design.logo.dontTitle')} (خط قرمزها و نبایدها)
                    </Typography>
                  </Stack>

                  <Stack spacing={1.5}>
                    {logoRuleIds.dont.map((id) => (
                      <Stack
                        key={id}
                        direction="row"
                        spacing={1.5}
                        alignItems="flex-start"
                        sx={{
                          p: 1.75,
                          borderRadius: 1.5,
                          bgcolor: (th) => alpha(th.palette.error.main, 0.05),
                          border: (th) => `1px solid ${alpha(th.palette.error.main, 0.15)}`,
                        }}
                      >
                        <Iconify
                          icon="solar:close-circle-bold"
                          width={18}
                          sx={{ mt: 0.25, flexShrink: 0, color: 'error.main' }}
                        />
                        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
                          {t(`design.logo.dont.${id}`)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </Stack>
              </Box>

              {/* Asset gap status */}
              <Box
                sx={{
                  mt: 4,
                  pt: 3,
                  borderTop: (th) => `1px dashed ${th.palette.divider}`,
                }}
              >
                <Typography variant="subtitle2" sx={{ mb: 1.5, color: 'text.secondary' }}>
                  {t('design.logo.gapsTitle')}
                </Typography>
                <Stack spacing={1}>
                  {brandAssetGapIds.map((id) => (
                    <Stack key={id} direction="row" spacing={1.25} alignItems="center">
                      <Iconify
                        icon="solar:info-circle-bold"
                        width={16}
                        sx={{ color: 'warning.main', flexShrink: 0 }}
                      />
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {t(`design.logo.gaps.${id}`)}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Box>
            </Card>
          </Box>

          {/* ==================== 2. CORE COLORS SECTION ==================== */}
          <Box component="section" id="colors" sx={{ scrollMarginTop: { xs: 120, md: 140 } }}>
            <SectionHeader
              number="۰۲"
              title={t('design.color.title')}
              description={t('design.color.description')}
            />

            {/* Colors in GRID CARDS (not horizontal bands) */}
            <Box
              sx={{
                display: 'grid',
                gap: 2.5,
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  md: 'repeat(3, 1fr)',
                  lg: 'repeat(5, 1fr)',
                },
              }}
            >
              {brandColors.map((swatch) => {
                const foreground = readableOn(swatch.hex);
                const contrastLight = contrastRatio(swatch.hex, contrastSurfaces.light);
                const contrastDark = contrastRatio(swatch.hex, contrastSurfaces.dark);

                return (
                  <Card
                    key={swatch.hex}
                    sx={{
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: (th) => `1px solid ${th.palette.divider}`,
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 24px -10px rgba(0,0,0,0.15)',
                      },
                    }}
                  >
                    {/* Color Swatch Preview Block */}
                    <Box
                      sx={{
                        height: 130,
                        bgcolor: swatch.hex,
                        color: foreground,
                        p: 2,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        position: 'relative',
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          {swatch.name}
                        </Typography>
                        <Label
                          size="small"
                          sx={{
                            bgcolor: alpha(foreground === '#FFFFFF' ? '#000000' : '#FFFFFF', 0.2),
                            color: foreground,
                            fontWeight: 700,
                            fontSize: '0.75rem',
                          }}
                        >
                          {swatch.id.toUpperCase()}
                        </Label>
                      </Stack>

                      <CopyableValue
                        value={swatch.hex}
                        sx={{
                          color: foreground,
                          bgcolor: alpha(foreground === '#FFFFFF' ? '#000000' : '#FFFFFF', 0.2),
                          '&:hover': {
                            bgcolor: alpha(foreground === '#FFFFFF' ? '#000000' : '#FFFFFF', 0.35),
                          },
                          alignSelf: 'flex-start',
                        }}
                      />
                    </Box>

                    {/* Card Content & Usage */}
                    <Stack
                      spacing={1.5}
                      sx={{ p: 2, flexGrow: 1, justifyContent: 'space-between' }}
                    >
                      <Typography
                        variant="body2"
                        sx={{ color: 'text.secondary', minHeight: 42, lineHeight: 1.5 }}
                      >
                        {t(`design.color.roles.${swatch.id}`)}
                      </Typography>

                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        <Label
                          variant="soft"
                          color={contrastLight >= 4.5 ? 'success' : 'default'}
                          sx={{ fontSize: '0.6875rem', py: 0.25 }}
                        >
                          {`${contrastLight}:1 روی سفید`}
                        </Label>
                        <Label
                          variant="soft"
                          color={contrastDark >= 4.5 ? 'success' : 'default'}
                          sx={{ fontSize: '0.6875rem', py: 0.25 }}
                        >
                          {`${contrastDark}:1 روی تیره`}
                        </Label>
                      </Stack>
                    </Stack>
                  </Card>
                );
              })}
            </Box>
          </Box>

          {/* ==================== 3. NEUTRALS & SEMANTICS ==================== */}
          <Box component="section" id="neutrals" sx={{ scrollMarginTop: { xs: 120, md: 140 } }}>
            <SectionHeader
              number="۰۳"
              title={t('design.color.neutralsTitle')}
              description={t('design.color.neutralsDescription')}
            />

            {/* Neutrals Grid */}
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(3, 1fr)',
                  md: 'repeat(6, 1fr)',
                },
                mb: 6,
              }}
            >
              {brandNeutrals.map((swatch) => (
                <Card
                  key={swatch.hex}
                  sx={{
                    borderRadius: 1.5,
                    border: (th) => `1px solid ${th.palette.divider}`,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    sx={{
                      height: 72,
                      bgcolor: swatch.hex,
                      borderBottom: (th) => `1px solid ${th.palette.divider}`,
                    }}
                  />
                  <Stack spacing={0.5} sx={{ p: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {swatch.name}
                    </Typography>
                    <CopyableValue value={swatch.hex} sx={{ typography: 'caption', py: 0.25 }} />
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary', fontSize: '0.6875rem' }}
                    >
                      {t(`design.color.roles.${swatch.id}`)}
                    </Typography>
                  </Stack>
                </Card>
              ))}
            </Box>

            {/* Semantic Colors */}
            <Stack spacing={2}>
              <Typography variant="h5" component="h3" sx={{ fontWeight: 800 }}>
                {t('design.color.semanticTitle')}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {t('design.color.semanticDescription')}
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(5, 1fr)',
                  },
                }}
              >
                {brandSemantics.map((swatch) => (
                  <Card
                    key={swatch.hex}
                    sx={{
                      p: 2,
                      borderRadius: 1.5,
                      border: (th) => `1px solid ${th.palette.divider}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 1,
                        bgcolor: swatch.hex,
                        flexShrink: 0,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      }}
                    />
                    <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle2" noWrap sx={{ fontWeight: 700 }}>
                        {swatch.name}
                      </Typography>
                      <CopyableValue value={swatch.hex} sx={{ typography: 'caption', p: 0 }} />
                    </Stack>
                  </Card>
                ))}
              </Box>
            </Stack>
          </Box>

          {/* ==================== 4. GRADIENT SHOWCASE ==================== */}
          <Box component="section" id="gradient" sx={{ scrollMarginTop: { xs: 120, md: 140 } }}>
            <SectionHeader
              number="۰۴"
              title={t('design.color.gradientTitle')}
              description={t('design.color.gradientUsage')}
            />

            <Card
              sx={{
                p: { xs: 4, md: 6 },
                borderRadius: 3,
                background: brandGradient,
                color: '#FFFFFF',
                boxShadow: '0 20px 40px -10px rgba(7, 93, 240, 0.4)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Stack spacing={3} sx={{ maxWidth: 700, position: 'relative', zIndex: 2 }}>
                <Chip
                  label="گرادیان رسمی ۴۵ درجه میرزا"
                  size="small"
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.2)',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    alignSelf: 'flex-start',
                  }}
                />

                <Typography variant="h3" sx={{ fontWeight: 900, lineHeight: 1.3 }}>
                  طیف هوشمند میرزا؛ پیوند نور، داده و وضوح
                </Typography>

                <Typography variant="body1" sx={{ opacity: 0.95, lineHeight: 1.8 }}>
                  ترکیب آبی اصلی (#075DF0) در ابتدا، نقطهٔ عطف فیروزه‌ای (#16AEED در ۵۲٪) و نقطهٔ
                  پایان نعنایی درخشان (#13D8B8 در ۱۰۰٪). این گرادیان نماد تغییر و ارتقای داده‌های
                  خام صوتی به خروجی فاخر و ساختاریافته است.
                </Typography>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'rgba(0, 0, 0, 0.35)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 1.5,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontFamily: 'monospace',
                      fontSize: '0.8125rem',
                      direction: 'ltr',
                      color: '#FFFFFF',
                      wordBreak: 'break-all',
                    }}
                  >
                    background: {brandGradient};
                  </Typography>

                  <CopyableValue
                    value={brandGradient}
                    label="کپی کد CSS گرادیان"
                    sx={{
                      bgcolor: 'rgba(255, 255, 255, 0.2)',
                      color: '#FFFFFF',
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.35)' },
                    }}
                  />
                </Box>
              </Stack>
            </Card>
          </Box>

          {/* ==================== 5. TYPOGRAPHY (ESTEDAD) ==================== */}
          <Box component="section" id="typography" sx={{ scrollMarginTop: { xs: 120, md: 140 } }}>
            <SectionHeader
              number="۰۵"
              title={t('design.type.title')}
              description="تایپوگرافی رسمی سامانه میرزا با محوریت فونت استعداد (Estedad Variable) برای متن و رابط کاربری فارسی و انگلیسی، و قلم بارلو (Barlow) برای اعداد و عناصر نمایشگاهی."
            />

            {/* Font Specimen Cards */}
            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                mb: 4,
              }}
            >
              {/* Estedad Card */}
              <Card
                sx={{ p: 4, borderRadius: 2.5, border: (th) => `1px solid ${th.palette.divider}` }}
              >
                <Stack spacing={2.5}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>
                      استعداد (Estedad Variable)
                    </Typography>
                    <Label variant="soft" color="primary">
                      قلم اصلی و متن
                    </Label>
                  </Stack>

                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    طراحی شده با توازن استثنایی در فرم حروف و فواصل، بهینه‌سازی شده برای نمایشگرها و
                    خوانایی متن‌های طولانی رونویسی.
                  </Typography>

                  {/* Weights specimen */}
                  <Stack spacing={1.5} sx={{ py: 1 }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Light 300
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: 'Estedad Variable',
                          fontWeight: 300,
                          fontSize: '1.25rem',
                        }}
                      >
                        ویس جلسه را بفرست، جزوهٔ تمیز بگیر.
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Regular 400
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: 'Estedad Variable',
                          fontWeight: 400,
                          fontSize: '1.25rem',
                        }}
                      >
                        ویس جلسه را بفرست، جزوهٔ تمیز بگیر.
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Medium 500
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: 'Estedad Variable',
                          fontWeight: 500,
                          fontSize: '1.25rem',
                        }}
                      >
                        ویس جلسه را بفرست، جزوهٔ تمیز بگیر.
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Bold 700
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: 'Estedad Variable',
                          fontWeight: 700,
                          fontSize: '1.25rem',
                        }}
                      >
                        ویس جلسه را بفرست، جزوهٔ تمیز بگیر.
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        Black 900
                      </Typography>
                      <Typography
                        sx={{
                          fontFamily: 'Estedad Variable',
                          fontWeight: 900,
                          fontSize: '1.25rem',
                        }}
                      >
                        ویس جلسه را بفرست، جزوهٔ تمیز بگیر.
                      </Typography>
                    </Box>
                  </Stack>

                  <Typography
                    dir="ltr"
                    sx={{
                      fontFamily: 'Estedad Variable',
                      fontSize: '0.9375rem',
                      color: 'text.secondary',
                    }}
                  >
                    ABCDEFGHIJKLMNOPQRSTUVWXYZ 0123456789
                  </Typography>
                </Stack>
              </Card>

              {/* Barlow Card */}
              <Card
                sx={{ p: 4, borderRadius: 2.5, border: (th) => `1px solid ${th.palette.divider}` }}
              >
                <Stack spacing={2.5}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h5" sx={{ fontWeight: 800 }}>
                      بارلو (Barlow)
                    </Typography>
                    <Label variant="soft" color="default">
                      تیترهای نمایشی و ارقام
                    </Label>
                  </Stack>

                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    قلم با هندسهٔ کشیده، مخصوص تیترهای بزرگ بازاریابی و ارقام شاخص.
                  </Typography>

                  <Stack spacing={2} sx={{ py: 2 }}>
                    <Typography
                      dir="ltr"
                      sx={{
                        fontFamily: 'Barlow',
                        fontSize: '2.5rem',
                        fontWeight: 800,
                        lineHeight: 1.1,
                      }}
                    >
                      STRUCTURED INTELLIGENCE
                    </Typography>
                    <Typography
                      dir="ltr"
                      sx={{
                        fontFamily: 'Barlow',
                        fontSize: '1.5rem',
                        fontWeight: 600,
                        color: 'text.secondary',
                      }}
                    >
                      0123456789 — 99.8% ACCURACY
                    </Typography>
                  </Stack>

                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                    {t('design.type.details.display')}
                  </Typography>
                </Stack>
              </Card>
            </Box>

            {/* Type Scale Hierarchy Table */}
            <Card
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: 2.5,
                border: (th) => `1px solid ${th.palette.divider}`,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>
                مقیاس تایپ و چیدمان سلسله‌مراتب (Type Scale)
              </Typography>

              <Stack
                spacing={2.5}
                divider={<Box sx={{ borderBottom: (th) => `1px solid ${th.palette.divider}` }} />}
              >
                {brandTypeScale.map((variant) => (
                  <Stack
                    key={variant}
                    spacing={1.5}
                    direction={{ xs: 'column', md: 'row' }}
                    sx={{ alignItems: { md: 'baseline' } }}
                  >
                    <Stack spacing={0.25} sx={{ width: { md: '14rem' }, flexShrink: 0 }}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography variant="subtitle2" sx={{ direction: 'ltr', fontWeight: 700 }}>
                          {variant}
                        </Typography>
                        <Label size="small" variant="outlined">
                          {variant.startsWith('h') ? 'عنوان' : 'متن'}
                        </Label>
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {t(`design.type.usage.${variant}`)}
                      </Typography>
                    </Stack>

                    <Typography
                      variant={variant}
                      sx={{
                        m: 0,
                        minWidth: 0,
                        overflowWrap: 'anywhere',
                        fontFamily: 'Estedad Variable',
                      }}
                    >
                      {t('design.type.specimen')}
                    </Typography>
                  </Stack>
                ))}
              </Stack>
            </Card>
          </Box>

          {/* ==================== 6. VOICE & TONE SECTION ==================== */}
          <Box component="section" id="voice" sx={{ scrollMarginTop: { xs: 120, md: 140 } }}>
            <SectionHeader
              number="۰۶"
              title={t('design.voice.title')}
              description={t('design.voice.summary')}
            />

            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
              }}
            >
              {voicePairIds.map((id) => (
                <Card
                  key={id}
                  sx={{
                    p: 3,
                    borderRadius: 2,
                    border: (th) => `1px solid ${th.palette.divider}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <Stack spacing={2.5}>
                    {/* Instead of (Wrong) */}
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: (th) => alpha(th.palette.error.main, 0.06),
                        border: (th) => `1px solid ${alpha(th.palette.error.main, 0.15)}`,
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                        <Iconify
                          icon="solar:close-circle-bold"
                          width={16}
                          sx={{ color: 'error.main' }}
                        />
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'error.main' }}>
                          {t('design.voice.instead')} (ننویس)
                        </Typography>
                      </Stack>
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'text.secondary',
                          textDecoration: 'line-through',
                          lineHeight: 1.6,
                        }}
                      >
                        «{t(`design.voice.pairs.${id}.instead`)}»
                      </Typography>
                    </Box>

                    {/* Write this (Right) */}
                    <Box
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: (th) => alpha(th.palette.success.main, 0.06),
                        border: (th) => `1px solid ${alpha(th.palette.success.main, 0.15)}`,
                      }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
                        <Iconify
                          icon="solar:check-circle-bold"
                          width={16}
                          sx={{ color: 'success.main' }}
                        />
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 800, color: 'success.main' }}
                        >
                          {t('design.voice.write')} (بنویس)
                        </Typography>
                      </Stack>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.6 }}>
                        «{t(`design.voice.pairs.${id}.write`)}»
                      </Typography>
                    </Box>
                  </Stack>

                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.secondary',
                      mt: 2,
                      pt: 1.5,
                      borderTop: (th) => `1px dashed ${th.palette.divider}`,
                    }}
                  >
                    <strong>علت:</strong> {t(`design.voice.pairs.${id}.why`)}
                  </Typography>
                </Card>
              ))}
            </Box>
          </Box>

          {/* ==================== 7. ASSET DOWNLOADS ==================== */}
          <Box component="section" id="assets" sx={{ scrollMarginTop: { xs: 120, md: 140 } }}>
            <SectionHeader
              number="۰۷"
              title={t('design.assets.title')}
              description={t('design.assets.description')}
            />

            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' },
                mb: 4,
              }}
            >
              {brandAssets.map((asset) => {
                const isSvg = asset.href.endsWith('.svg');
                const isIco = asset.href.endsWith('.ico');

                return (
                  <Card
                    key={asset.id}
                    sx={{
                      p: 3,
                      borderRadius: 2,
                      border: (th) => `1px solid ${th.palette.divider}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: '0 12px 24px -10px rgba(0,0,0,0.12)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        width: 80,
                        height: 80,
                        mb: 2,
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: (th) => alpha(th.palette.grey[500], 0.06),
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Box
                        component="img"
                        src={asset.href}
                        alt={asset.id}
                        sx={{ maxWidth: 1, maxHeight: 1, objectFit: 'contain' }}
                      />
                    </Box>

                    <Label
                      variant="soft"
                      color={isSvg ? 'primary' : isIco ? 'warning' : 'info'}
                      sx={{ mb: 1, fontWeight: 700 }}
                    >
                      {isSvg ? 'SVG برداری' : isIco ? 'ICO فاوآیکون' : 'PNG رستر'}
                    </Label>

                    <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 0.5 }}>
                      {t(`design.assets.items.${asset.id}.label`)}
                    </Typography>

                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary', mb: 2.5, minHeight: 36 }}
                    >
                      {t(`design.assets.items.${asset.id}.note`)}
                    </Typography>

                    <Button
                      component="a"
                      href={asset.href}
                      download
                      variant="outlined"
                      size="small"
                      startIcon={<Iconify icon="solar:download-bold" />}
                      fullWidth
                    >
                      {t('design.assets.download')}
                    </Button>
                  </Card>
                );
              })}
            </Box>

            <Typography
              variant="caption"
              sx={{
                display: 'block',
                p: 2.5,
                borderRadius: 2,
                color: 'text.secondary',
                bgcolor: (th) => alpha(th.palette.grey[500], 0.06),
                border: (th) => `1px solid ${th.palette.divider}`,
                lineHeight: 1.7,
              }}
            >
              {t('design.assets.source')}
            </Typography>
          </Box>
        </Stack>
      </Container>

      {/* ----------------- FOOTER ----------------- */}
      <Box
        component="footer"
        sx={{
          py: 4,
          borderTop: (th) => `1px solid ${th.palette.divider}`,
          bgcolor: 'background.paper',
        }}
      >
        <Container maxWidth="lg">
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
              <Link component={RouterLink} href="/" variant="body2" color="inherit">
                {t('landing.nav.home', 'خانه')}
              </Link>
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
              <Link
                href={CONFIG.telegramBotUrl}
                variant="body2"
                color="inherit"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('landing.footer.telegram')}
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
