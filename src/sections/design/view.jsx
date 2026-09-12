'use client';

import { useState } from 'react';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  readableOn,
  brandFonts,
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

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

/**
 * The brand kit reads as a Mirza output document: sections you can scan and
 * values you can copy. Structure carries the information, so nothing here is
 * decorative enough to be mistaken for a token.
 *
 * All values come from `src/theme/brand.js` and all prose from the `design`
 * block of the locale files, so the page follows both the theme and the
 * active language.
 */

function Section({ title, description, children }) {
  return (
    <Stack component="section" spacing={2.5} sx={{ mt: { xs: 6, md: 8 } }}>
      <Stack spacing={0.75}>
        <Typography variant="h5" component="h2">
          {title}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: '68ch' }}>
          {description}
        </Typography>
      </Stack>
      {children}
    </Stack>
  );
}

function Subsection({ title, description, children }) {
  return (
    <Stack spacing={1.5} sx={{ pt: 2 }}>
      <Typography variant="subtitle2">{title}</Typography>
      {description && (
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: '68ch' }}>
          {description}
        </Typography>
      )}
      {children}
    </Stack>
  );
}

// ----------------------------------------------------------------------

function CopyableValue({ value, sx }) {
  const { t } = useTranslate();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable in an insecure context — the text stays selectable */
    }
  };

  return (
    <Tooltip title={copied ? t('design.copied') : t('design.copy', { value })} arrow>
      <ButtonBase
        onClick={handleCopy}
        aria-label={t('design.copy', { value })}
        sx={[
          {
            gap: 0.75,
            px: 0.75,
            py: 0.25,
            mx: -0.75,
            borderRadius: 0.75,
            direction: 'ltr',
            fontFamily: 'inherit',
            fontSize: 'inherit',
            fontWeight: 'inherit',
            color: 'inherit',
            letterSpacing: '0.02em',
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        {value}
        <Iconify
          icon={copied ? 'solar:check-circle-bold' : 'solar:copy-bold'}
          width={14}
          sx={{ opacity: copied ? 1 : 0.56 }}
        />
      </ButtonBase>
    </Tooltip>
  );
}

// ----------------------------------------------------------------------

/**
 * Swatches are wide bands rather than a grid of chips: the ramp is meant to
 * be read as one continuous move from blue to mint, which is how the mark
 * itself is built.
 */
function ColorBand({ swatch, showContrast }) {
  const theme = useTheme();
  const { t } = useTranslate();

  const foreground = readableOn(swatch.hex);

  return (
    <Box
      sx={{
        display: 'grid',
        alignItems: 'stretch',
        gridTemplateColumns: { xs: '1fr', sm: '13rem 1fr' },
        borderRadius: 1.5,
        overflow: 'hidden',
        border: `solid 1px ${theme.vars.palette.divider}`,
      }}
    >
      <Stack
        spacing={0.5}
        sx={{ bgcolor: swatch.hex, color: foreground, px: 2, py: 1.75, justifyContent: 'center' }}
      >
        <Typography variant="subtitle2">{swatch.name}</Typography>
        <CopyableValue
          value={swatch.hex}
          sx={{ opacity: 0.92, alignSelf: 'flex-start', typography: 'caption' }}
        />
      </Stack>

      <Stack
        spacing={1}
        sx={{
          px: 2,
          py: 1.75,
          justifyContent: 'center',
          bgcolor: 'background.paper',
          // Keeps Paper and Slate visible: each matches the surface it sits
          // on in one of the two modes, so the seam has to be drawn.
          borderTop: { xs: `solid 1px ${theme.vars.palette.divider}`, sm: 'none' },
          borderInlineStart: { sm: `solid 1px ${theme.vars.palette.divider}` },
        }}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t(`design.color.roles.${swatch.id}`)}
        </Typography>

        {showContrast && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <ContrastReading
              surface={t('design.color.onLight')}
              ratio={contrastRatio(swatch.hex, contrastSurfaces.light)}
            />
            <ContrastReading
              surface={t('design.color.onDark')}
              ratio={contrastRatio(swatch.hex, contrastSurfaces.dark)}
            />
          </Stack>
        )}
      </Stack>
    </Box>
  );
}

/**
 * 4.5:1 is the AA threshold for body text. Below it a colour is still fine
 * as a surface or a large graphic, so the reading is stated, not judged.
 */
function ContrastReading({ surface, ratio }) {
  const passes = ratio >= 4.5;

  return (
    <Label
      variant="soft"
      color={passes ? 'success' : 'default'}
      startIcon={<Iconify icon={passes ? 'solar:check-circle-bold' : 'eva:info-outline'} />}
      // Label is a fixed-height nowrap chip by default; these readings are
      // longer than a status word and need to wrap on narrow screens.
      sx={{ height: 'auto', py: 0.375, whiteSpace: 'normal', textAlign: 'start' }}
    >
      {`${ratio}:1 ${surface}`}
    </Label>
  );
}

// ----------------------------------------------------------------------

function LogoSpecimen() {
  const theme = useTheme();
  const { t } = useTranslate();

  const frames = [
    { key: 'onWhite', bg: contrastSurfaces.light },
    { key: 'onInk', bg: contrastSurfaces.dark },
  ];

  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' } }}>
      {frames.map((frame) => (
        <Stack
          key={frame.key}
          spacing={2}
          sx={{
            p: 3,
            borderRadius: 1.5,
            bgcolor: frame.bg,
            alignItems: 'center',
            border: `solid 1px ${theme.vars.palette.divider}`,
          }}
        >
          <Box
            component="img"
            src="/brand/mirza-mark.svg"
            alt={t('design.logo.specimenAlt')}
            sx={{ width: 96, height: 96, objectFit: 'contain' }}
          />
          <Typography
            variant="caption"
            sx={{
              textAlign: 'center',
              color: frame.key === 'onWhite' ? 'grey.600' : 'grey.400',
            }}
          >
            {t(`design.logo.${frame.key}`)}
          </Typography>
        </Stack>
      ))}
    </Box>
  );
}

// ----------------------------------------------------------------------

function RuleList({ heading, ids, path, tone }) {
  const { t } = useTranslate();
  const isDo = tone === 'do';

  return (
    <Stack spacing={1.5}>
      <Typography variant="subtitle2" sx={{ color: isDo ? 'success.dark' : 'error.dark' }}>
        {heading}
      </Typography>
      <Stack component="ul" spacing={1.25} sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {ids.map((id) => (
          <Stack key={id} component="li" direction="row" spacing={1.25}>
            <Iconify
              icon={isDo ? 'solar:check-circle-bold' : 'solar:close-circle-bold'}
              width={18}
              sx={{ mt: 0.25, flexShrink: 0, color: isDo ? 'success.main' : 'error.main' }}
            />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {t(`${path}.${id}`)}
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

// ----------------------------------------------------------------------

export function DesignView() {
  const theme = useTheme();
  const { t } = useTranslate();

  return (
    <DashboardContent maxWidth="lg">
      {/* Masthead. The gradient appears once, as a rule under the title, so
          the ramp is introduced before it is documented. */}
      <Stack spacing={1.5}>
        <Typography variant="h4" component="h1">
          {t('design.title')}
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: '70ch' }}>
          {t('design.subtitle')}
        </Typography>
        <Box sx={{ height: 4, width: 1, borderRadius: 2, background: brandGradient, mt: 1 }} />
      </Stack>

      <Section title={t('design.logo.title')} description={t('design.logo.description')}>
        <LogoSpecimen />

        <Card sx={{ p: 3 }}>
          <Box
            sx={{
              display: 'grid',
              gap: { xs: 3, sm: 4 },
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            }}
          >
            <RuleList
              tone="do"
              ids={logoRuleIds.do}
              path="design.logo.do"
              heading={t('design.logo.doTitle')}
            />
            <RuleList
              tone="dont"
              ids={logoRuleIds.dont}
              path="design.logo.dont"
              heading={t('design.logo.dontTitle')}
            />
          </Box>

          <Divider sx={{ my: 3 }} />

          <Stack spacing={1.5}>
            <Typography variant="subtitle2">{t('design.logo.gapsTitle')}</Typography>
            <Stack component="ul" spacing={1.25} sx={{ m: 0, p: 0, listStyle: 'none' }}>
              {brandAssetGapIds.map((id) => (
                <Stack key={id} component="li" direction="row" spacing={1.25}>
                  <Iconify
                    icon="solar:danger-triangle-bold"
                    width={18}
                    sx={{ mt: 0.25, flexShrink: 0, color: 'warning.main' }}
                  />
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {t(`design.logo.gaps.${id}`)}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Card>
      </Section>

      <Section title={t('design.color.title')} description={t('design.color.description')}>
        <Stack spacing={1.25}>
          {brandColors.map((swatch) => (
            <ColorBand key={swatch.hex} swatch={swatch} showContrast />
          ))}
        </Stack>

        <Subsection title={t('design.color.gradientTitle')}>
          <Box
            sx={{
              px: 3,
              py: 4,
              borderRadius: 1.5,
              background: brandGradient,
              color: 'common.white',
            }}
          >
            <Typography variant="subtitle1" sx={{ maxWidth: '60ch' }}>
              {t('design.color.gradientUsage')}
            </Typography>
          </Box>
          <CopyableValue
            value={brandGradient}
            sx={{
              color: 'text.secondary',
              typography: 'caption',
              alignSelf: 'flex-start',
              textAlign: 'start',
            }}
          />
        </Subsection>

        <Subsection
          title={t('design.color.neutralsTitle')}
          description={t('design.color.neutralsDescription')}
        >
          <Stack spacing={1.25}>
            {brandNeutrals.map((swatch) => (
              <ColorBand key={swatch.hex} swatch={swatch} />
            ))}
          </Stack>
        </Subsection>

        <Subsection
          title={t('design.color.semanticTitle')}
          description={t('design.color.semanticDescription')}
        >
          <Stack spacing={1.25}>
            {brandSemantics.map((swatch) => (
              <ColorBand key={swatch.hex} swatch={swatch} showContrast />
            ))}
          </Stack>
        </Subsection>
      </Section>

      <Section title={t('design.type.title')} description={t('design.type.description')}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
          {brandFonts.map((font) => (
            <Card key={font.id} sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Stack spacing={0.5}>
                  <Typography variant="h6">{font.name}</Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t(`design.type.roles.${font.id}`)}
                  </Typography>
                </Stack>

                <Stack spacing={1} sx={{ py: 1 }}>
                  {font.specimen.fa && (
                    <Typography
                      dir="rtl"
                      sx={{ fontFamily: font.name, fontSize: 22, lineHeight: 1.7 }}
                    >
                      {font.specimen.fa}
                    </Typography>
                  )}
                  <Typography
                    dir="ltr"
                    sx={{ fontFamily: font.name, fontSize: 22, lineHeight: 1.4 }}
                  >
                    {font.specimen.en}
                  </Typography>
                </Stack>

                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {t(`design.type.details.${font.id}`)}
                </Typography>
              </Stack>
            </Card>
          ))}
        </Box>

        {/* Rendered from the live theme, so a change in typography.js shows
            up here instead of going stale. */}
        <Card sx={{ p: 3 }}>
          <Stack spacing={2.5} divider={<Divider flexItem />}>
            {brandTypeScale.map((variant) => (
              <Stack
                key={variant}
                spacing={1}
                direction={{ xs: 'column', sm: 'row' }}
                sx={{ alignItems: { sm: 'baseline' } }}
              >
                <Stack spacing={0.25} sx={{ width: { sm: '11rem' }, flexShrink: 0 }}>
                  <Typography variant="subtitle2" sx={{ direction: 'ltr', textAlign: 'start' }}>
                    {variant}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t(`design.type.usage.${variant}`)}
                  </Typography>
                </Stack>
                <Typography variant={variant} sx={{ m: 0, minWidth: 0, overflowWrap: 'anywhere' }}>
                  {t('design.type.specimen')}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Section>

      <Section title={t('design.voice.title')} description={t('design.voice.summary')}>
        <Stack spacing={1.5}>
          {voicePairIds.map((id) => (
            <Card key={id} sx={{ p: 3 }}>
              <Stack spacing={2}>
                <Box
                  sx={{
                    display: 'grid',
                    gap: 2,
                    gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                  }}
                >
                  <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
                    <Label variant="soft" color="default">
                      {t('design.voice.instead')}
                    </Label>
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.disabled', textDecoration: 'line-through' }}
                    >
                      {t(`design.voice.pairs.${id}.instead`)}
                    </Typography>
                  </Stack>

                  <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
                    <Label variant="soft" color="success">
                      {t('design.voice.write')}
                    </Label>
                    <Typography variant="subtitle2">
                      {t(`design.voice.pairs.${id}.write`)}
                    </Typography>
                  </Stack>
                </Box>

                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  {t(`design.voice.pairs.${id}.why`)}
                </Typography>
              </Stack>
            </Card>
          ))}
        </Stack>
      </Section>

      <Section title={t('design.assets.title')} description={t('design.assets.description')}>
        <Card sx={{ p: 3 }}>
          <Stack spacing={2} divider={<Divider flexItem />}>
            {brandAssets.map((asset) => (
              <Stack
                key={asset.id}
                spacing={1}
                direction={{ xs: 'column', sm: 'row' }}
                sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
              >
                <Stack spacing={0.25}>
                  <Typography variant="subtitle2">
                    {t(`design.assets.items.${asset.id}.label`)}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t(`design.assets.items.${asset.id}.note`)}
                  </Typography>
                </Stack>
                <Link
                  href={asset.href}
                  download
                  variant="body2"
                  sx={{ gap: 0.75, display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
                >
                  <Iconify icon="solar:download-bold" width={16} />
                  {t('design.assets.download')}
                </Link>
              </Stack>
            ))}
          </Stack>
        </Card>

        <Typography
          variant="caption"
          sx={{
            p: 2,
            borderRadius: 1.5,
            color: 'text.secondary',
            bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
          }}
        >
          {t('design.assets.source')}
        </Typography>
      </Section>
    </DashboardContent>
  );
}
