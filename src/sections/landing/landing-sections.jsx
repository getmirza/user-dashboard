'use client';

import { m } from 'framer-motion';
import { useState, useEffect } from 'react';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { BaleIcon } from 'src/assets/icons/bale-icon';
import { TelegramIcon } from 'src/assets/icons/telegram-icon';
import {
  listProducts,
  catalogSortKey,
  productBundles,
  isCatalogProduct,
  productCoinQuota,
  productBonusCoins,
  formatProductPrice,
} from 'src/lib/shop/catalog';

import { Iconify } from 'src/components/iconify';
import { varFade, MotionViewport } from 'src/components/animate';

import { LANDING_STEPS, LANDING_FEATURES, LANDING_USE_CASES } from './landing-config';

// ----------------------------------------------------------------------

const headingSx = {
  fontFamily: (theme) => theme.typography.fontFamily,
};

function SectionHeader({ overline, title, subtitle }) {
  return (
    <Box sx={{ mb: 5, maxWidth: 640 }}>
      <Typography variant="overline" sx={{ color: 'text.disabled' }}>
        {overline}
      </Typography>
      <Typography component="h2" variant="h3" sx={{ ...headingSx, mt: 1, mb: 1.5 }}>
        {title}
      </Typography>
      {subtitle ? <Typography sx={{ color: 'text.secondary' }}>{subtitle}</Typography> : null}
    </Box>
  );
}

function productAssetLabel(asset, t) {
  const key = String(asset || '').toLowerCase();
  const translated = t(`landing.pricing.assets.${key}`);
  return translated === `landing.pricing.assets.${key}`
    ? t('landing.pricing.assets.unit')
    : translated;
}

function productDisplayName(product, locale, t) {
  const coins = productCoinQuota(product);
  if (locale === 'en' && coins != null) {
    return `${coins.toLocaleString('en-US')} ${t('landing.pricing.assets.coin')}`;
  }
  return product.name;
}

export function LandingFeatures() {
  const theme = useTheme();
  const { t } = useTranslate();

  return (
    <Box
      component="section"
      id="features"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.04),
      }}
    >
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <SectionHeader
              overline={t('landing.features.overline')}
              title={t('landing.features.title')}
              subtitle={t('landing.features.subtitle')}
            />
          </m.div>

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
            }}
          >
            {LANDING_FEATURES.map((item) => (
              <m.div key={item.titleKey} variants={varFade('inUp')}>
                <Card
                  sx={{
                    p: 3,
                    height: 1,
                    transition: theme.transitions.create(['transform', 'box-shadow']),
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: theme.vars.customShadows?.z8 ?? theme.shadows[8],
                    },
                  }}
                >
                  <Box
                    sx={{
                      mb: 2.5,
                      width: 52,
                      height: 52,
                      display: 'flex',
                      borderRadius: 1.5,
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: `${item.color}.main`,
                      bgcolor: varAlpha(theme.vars.palette[item.color].mainChannel, 0.08),
                    }}
                  >
                    <Iconify icon={item.icon} width={28} />
                  </Box>
                  <Typography variant="h6" sx={{ ...headingSx, mb: 1 }}>
                    {t(item.titleKey)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t(item.descKey)}
                  </Typography>
                </Card>
              </m.div>
            ))}
          </Box>
        </MotionViewport>
      </Container>
    </Box>
  );
}

export function LandingPricing() {
  const theme = useTheme();
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value || 'fa';
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;

    listProducts({
      limit: 12,
      tenantId: CONFIG.shopCatalogTenant,
      itemType: 'saas_package',
    })
      .then((data) => {
        if (!active) return;
        const catalogProducts = data.items
          .filter(
            (product) =>
              (!product?.status || product.status === 'active') &&
              product?.item_type === 'saas_package' &&
              isCatalogProduct(product) &&
              productBundles(product).length > 0
          )
          .sort((a, b) => catalogSortKey(a) - catalogSortKey(b));
        setProducts(catalogProducts);
      })
      .catch(() => {
        if (active) {
          setProducts([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [t]);

  return (
    <Box
      component="section"
      id="pricing"
      sx={{
        scrollMarginTop: { xs: 88, md: 96 },
        py: { xs: 8, md: 12 },
        bgcolor: 'background.neutral',
      }}
    >
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <SectionHeader
              overline={t('landing.pricing.overline')}
              title={t('landing.pricing.title')}
              subtitle={t('landing.pricing.subtitle')}
            />
          </m.div>

          {loading ? (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 4 }}>
              <CircularProgress size={22} />
              <Typography color="text.secondary">{t('landing.pricing.loading')}</Typography>
            </Stack>
          ) : products.length === 0 ? (
            <Stack spacing={1} sx={{ py: 2 }}>
              <Typography color="text.secondary">
                {loadError ? t('landing.pricing.error') : t('landing.pricing.empty')}
              </Typography>
              <Button
                component={RouterLink}
                href={paths.dashboard.billing}
                variant="outlined"
                sx={{ alignSelf: 'flex-start' }}
              >
                {t('landing.pricing.cta')}
              </Button>
            </Stack>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gap: 3,
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
              }}
            >
              {products.map((product, index) => {
                const coins = productCoinQuota(product);
                const bonus = productBonusCoins(product);
                const bundles = productBundles(product);
                const additionalBundles = bundles.filter(
                  (bundle) => String(bundle?.asset || '').toLowerCase() !== 'coin'
                );
                const duration = Number(product?.plan_duration);
                const isBestValue = product?.meta_data?.best_value === true;

                return (
                  <m.div key={product.uid} variants={varFade('inUp')}>
                    <Card
                      sx={{
                        p: 3,
                        height: 1,
                        display: 'flex',
                        flexDirection: 'column',
                        border: isBestValue
                          ? `2px solid ${theme.vars.palette.primary.main}`
                          : undefined,
                      }}
                    >
                      {isBestValue ? (
                        <Typography variant="overline" color="primary" sx={{ mb: 1 }}>
                          {t('landing.pricing.popular')}
                        </Typography>
                      ) : null}
                      <Typography variant="h6" sx={{ ...headingSx, mb: 1 }}>
                        {productDisplayName(product, locale, t)}
                      </Typography>
                      {product.description ? (
                        <Typography variant="body2" color="text.secondary" sx={{ minHeight: 44 }}>
                          {product.description}
                        </Typography>
                      ) : null}
                      {coins != null ? (
                        <Typography variant="body2" color="text.secondary">
                          {t('landing.pricing.coinCount', {
                            count: coins.toLocaleString(locale === 'fa' ? 'fa-IR' : 'en-US'),
                          })}
                        </Typography>
                      ) : null}
                      {additionalBundles.length > 0 ? (
                        <Stack spacing={0.5} sx={{ mt: 1 }}>
                          {additionalBundles.map((bundle, bundleIndex) => (
                            <Typography
                              key={`${bundle.asset}-${bundle.quota}-${bundleIndex}`}
                              variant="body2"
                              color="text.secondary"
                            >
                              <Box component="span" dir="ltr">
                                {Number(bundle.quota).toLocaleString(
                                  locale === 'fa' ? 'fa-IR' : 'en-US'
                                )}{' '}
                                {productAssetLabel(bundle.asset, t)}
                              </Box>
                            </Typography>
                          ))}
                        </Stack>
                      ) : null}
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        {duration > 0
                          ? t('landing.pricing.validForDays', { count: duration })
                          : t('landing.pricing.validUntilUsed')}
                      </Typography>
                      {bonus > 0 ? (
                        <Typography variant="body2" color="success.main" sx={{ mt: 0.5 }}>
                          {t('landing.pricing.bonus', { count: bonus })}
                        </Typography>
                      ) : null}
                      <Typography variant="h5" sx={{ mt: 3, mb: 2 }}>
                        {formatProductPrice(product, { locale })}
                      </Typography>
                      <Button
                        component={RouterLink}
                        href={paths.dashboard.billing}
                        variant="contained"
                        fullWidth
                        sx={{ mt: 'auto' }}
                      >
                        {t('landing.pricing.cta')}
                      </Button>
                    </Card>
                  </m.div>
                );
              })}
            </Box>
          )}
        </MotionViewport>
      </Container>
    </Box>
  );
}

export function LandingUseCases() {
  const theme = useTheme();
  const { t } = useTranslate();

  return (
    <Box component="section" id="use-cases" sx={{ py: { xs: 8, md: 12 } }}>
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <SectionHeader
              overline={t('landing.useCases.overline')}
              title={t('landing.useCases.title')}
              subtitle={t('landing.useCases.subtitle')}
            />
          </m.div>

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            }}
          >
            {LANDING_USE_CASES.map((item) => (
              <m.div key={item.titleKey} variants={varFade('inUp')}>
                <Stack
                  spacing={2}
                  sx={{
                    p: 3,
                    height: 1,
                    borderRadius: 2,
                    border: `1px solid ${theme.vars.palette.divider}`,
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      display: 'flex',
                      borderRadius: '50%',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'primary.main',
                      bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
                    }}
                  >
                    <Iconify icon={item.icon} width={24} />
                  </Box>
                  <Typography variant="h6" sx={headingSx}>
                    {t(item.titleKey)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t(item.descKey)}
                  </Typography>
                </Stack>
              </m.div>
            ))}
          </Box>
        </MotionViewport>
      </Container>
    </Box>
  );
}

export function LandingSteps() {
  const theme = useTheme();
  const { t } = useTranslate();

  return (
    <Box
      component="section"
      id="how"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.04),
      }}
    >
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <SectionHeader
              overline={t('landing.steps.overline')}
              title={t('landing.steps.title')}
            />
          </m.div>

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            }}
          >
            {LANDING_STEPS.map((step, index) => (
              <m.div key={step.n} variants={varFade('inUp')}>
                <Stack
                  spacing={1.5}
                  sx={{
                    p: 3,
                    height: 1,
                    borderRadius: 2,
                    position: 'relative',
                    bgcolor: 'background.paper',
                    border: `1px solid ${theme.vars.palette.divider}`,
                  }}
                >
                  {index < LANDING_STEPS.length - 1 && (
                    <Box
                      aria-hidden
                      sx={{
                        top: '50%',
                        right: -24,
                        width: 24,
                        height: 2,
                        display: { xs: 'none', md: 'block' },
                        position: 'absolute',
                        bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.24),
                      }}
                    />
                  )}
                  <Typography
                    variant="h2"
                    sx={{ ...headingSx, color: 'primary.main', opacity: 0.35 }}
                  >
                    {step.n}
                  </Typography>
                  <Typography variant="h6" sx={headingSx}>
                    {t(step.titleKey)}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t(step.descKey)}
                  </Typography>
                </Stack>
              </m.div>
            ))}
          </Box>
        </MotionViewport>
      </Container>
    </Box>
  );
}

export function LandingChannels({ primaryHref, primaryLabel }) {
  const theme = useTheme();
  const { t } = useTranslate();

  const channels = [
    {
      key: 'web',
      icon: 'solar:monitor-smartphone-bold',
      titleKey: 'landing.channels.web.title',
      descKey: 'landing.channels.web.description',
      href: primaryHref,
      actionKey: primaryLabel,
      color: 'primary',
      external: false,
    },
    {
      key: 'telegram',
      iconComponent: TelegramIcon,
      titleKey: 'landing.channels.telegram.title',
      descKey: 'landing.channels.telegram.description',
      href: CONFIG.telegramBotUrl,
      actionKey: 'landing.channels.telegram.action',
      color: 'info',
      external: true,
    },
    {
      key: 'bale',
      iconComponent: BaleIcon,
      titleKey: 'landing.channels.bale.title',
      descKey: 'landing.channels.bale.description',
      href: CONFIG.baleBotUrl,
      actionKey: 'landing.channels.bale.action',
      color: 'success',
      external: true,
    },
  ];

  return (
    <Box component="section" id="channels" sx={{ py: { xs: 8, md: 12 } }}>
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <SectionHeader
              overline={t('landing.channels.overline')}
              title={t('landing.channels.title')}
              subtitle={t('landing.channels.subtitle')}
            />
          </m.div>

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            }}
          >
            {channels.map((channel) => {
              const IconComponent = channel.iconComponent;

              return (
                <m.div key={channel.key} variants={varFade('inUp')}>
                  <Card
                    sx={{
                      p: 3,
                      height: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      border: `1px solid ${theme.vars.palette.divider}`,
                    }}
                  >
                    <Box
                      sx={{
                        mb: 2,
                        width: 52,
                        height: 52,
                        display: 'flex',
                        borderRadius: 1.5,
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: `${channel.color}.main`,
                        bgcolor: varAlpha(theme.vars.palette[channel.color].mainChannel, 0.08),
                      }}
                    >
                      {IconComponent ? (
                        <IconComponent sx={{ fontSize: 28 }} />
                      ) : (
                        <Iconify icon={channel.icon} width={28} />
                      )}
                    </Box>

                    <Typography variant="h6" sx={{ ...headingSx, mb: 1 }}>
                      {t(channel.titleKey)}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary', mb: 3, flexGrow: 1 }}
                    >
                      {t(channel.descKey)}
                    </Typography>

                    <Button
                      component={channel.external ? 'a' : RouterLink}
                      href={channel.href}
                      target={channel.external ? '_blank' : undefined}
                      rel={channel.external ? 'noopener noreferrer' : undefined}
                      variant={channel.key === 'web' ? 'contained' : 'outlined'}
                      color="inherit"
                      fullWidth
                    >
                      {channel.key === 'web' ? primaryLabel : t(channel.actionKey)}
                    </Button>
                  </Card>
                </m.div>
              );
            })}
          </Box>
        </MotionViewport>
      </Container>
    </Box>
  );
}

export function LandingCta({ primaryHref, primaryLabel }) {
  const theme = useTheme();
  const { t } = useTranslate();

  return (
    <Box component="section" sx={{ py: { xs: 8, md: 10 } }}>
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <Card
              sx={{
                p: { xs: 4, md: 6 },
                textAlign: 'center',
                color: 'primary.contrastText',
                background: `linear-gradient(135deg, ${theme.vars.palette.primary.dark} 0%, ${theme.vars.palette.primary.main} 100%)`,
              }}
            >
              <Typography component="h2" variant="h3" sx={{ ...headingSx, mb: 2 }}>
                {t('landing.ctaBanner.title')}
              </Typography>
              <Typography sx={{ opacity: 0.88, mb: 4, maxWidth: 520, mx: 'auto' }}>
                {t('landing.ctaBanner.subtitle')}
              </Typography>
              <Stack
                direction="row"
                spacing={1.5}
                justifyContent="center"
                flexWrap="wrap"
                useFlexGap
              >
                <Button
                  component={RouterLink}
                  href={primaryHref}
                  size="large"
                  variant="contained"
                  color="inherit"
                  sx={{
                    bgcolor: 'common.white',
                    color: 'primary.dark',
                    '&:hover': { bgcolor: 'grey.100' },
                  }}
                >
                  {primaryLabel}
                </Button>
                <Button
                  component="a"
                  href={CONFIG.telegramBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="large"
                  variant="outlined"
                  sx={{
                    color: 'common.white',
                    borderColor: varAlpha(theme.vars.palette.common.whiteChannel, 0.48),
                  }}
                >
                  {t('landing.channels.telegram.action')}
                </Button>
              </Stack>
            </Card>
          </m.div>
        </MotionViewport>
      </Container>
    </Box>
  );
}
