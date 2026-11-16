'use client';

import { m } from 'framer-motion';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { varFade, MotionViewport } from 'src/components/animate';

import { LANDING_BENCHMARK_OTHERS, LANDING_BENCHMARK_OURS_SECTIONS } from './landing-config';

// ----------------------------------------------------------------------

const headingSx = {
  fontFamily: (theme) => theme.typography.fontFamily,
};

function asList(value) {
  if (Array.isArray(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim()) {
    return value
      .split('|')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export function LandingBenchmark() {
  const theme = useTheme();
  const { t } = useTranslate();

  const flatTranscript = t('landing.benchmark.others.flatText');

  return (
    <Box
      component="section"
      id="benchmark"
      sx={{
        py: { xs: 8, md: 12 },
        bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.04),
      }}
    >
      <Container>
        <MotionViewport>
          <m.div variants={varFade('inUp')}>
            <Box sx={{ mb: 5, maxWidth: 680 }}>
              <Typography variant="overline" sx={{ color: 'text.disabled' }}>
                {t('landing.benchmark.overline')}
              </Typography>
              <Typography component="h2" variant="h3" sx={{ ...headingSx, mt: 1, mb: 1.5 }}>
                {t('landing.benchmark.title')}
              </Typography>
              <Typography sx={{ color: 'text.secondary' }}>
                {t('landing.benchmark.subtitle')}
              </Typography>
            </Box>
          </m.div>

          <Box
            sx={{
              display: 'grid',
              gap: 3,
              // In RTL the first column sits on the right (Mirza).
              gridTemplateColumns: { xs: '1fr', md: '1.15fr 0.85fr' },
              alignItems: 'stretch',
            }}
          >
            <m.div variants={varFade('inUp')}>
              <Stack
                spacing={2.5}
                sx={{
                  p: { xs: 2.5, md: 3 },
                  height: 1,
                  borderRadius: 2,
                  border: `1px solid ${varAlpha(theme.vars.palette.primary.mainChannel, 0.28)}`,
                  bgcolor: 'background.paper',
                  boxShadow: theme.vars.customShadows?.z8 ?? theme.shadows[8],
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Iconify
                      icon="solar:verified-check-bold"
                      width={22}
                      sx={{ color: 'primary.main' }}
                    />
                    <Typography variant="h6" sx={headingSx}>
                      {t('landing.benchmark.ours.label')}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="caption"
                    sx={{
                      px: 1,
                      py: 0.5,
                      borderRadius: 1,
                      color: 'primary.dark',
                      bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.12),
                    }}
                  >
                    {t('landing.benchmark.ours.badge')}
                  </Typography>
                </Stack>

                <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                  {t('landing.benchmark.ours.input')}
                </Typography>

                <Stack spacing={2.5}>
                  {LANDING_BENCHMARK_OURS_SECTIONS.map((section) => (
                    <Box key={section.titleKey}>
                      <Typography variant="subtitle1" sx={{ ...headingSx, mb: 1 }}>
                        {t(section.titleKey)}
                      </Typography>
                      <Box component="ul" sx={{ m: 0, pl: 2.5, color: 'text.secondary' }}>
                        {asList(t(section.bulletsKey)).map((bullet) => (
                          <Typography key={bullet} component="li" variant="body2" sx={{ mb: 0.75 }}>
                            {bullet}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                  ))}
                </Stack>
              </Stack>
            </m.div>

            <m.div variants={varFade('inUp')}>
              <Stack spacing={2} sx={{ height: 1 }}>
                <Typography variant="overline" sx={{ color: 'text.disabled' }}>
                  {t('landing.benchmark.others.overline')}
                </Typography>

                {LANDING_BENCHMARK_OTHERS.map((tool) => (
                  <Stack
                    key={tool.id}
                    spacing={1}
                    sx={{
                      p: 2,
                      borderRadius: 2,
                      border: `1px solid ${theme.vars.palette.divider}`,
                      bgcolor: 'background.paper',
                    }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Iconify
                        icon="solar:danger-triangle-bold"
                        width={18}
                        sx={{ color: 'warning.main' }}
                      />
                      <Typography variant="subtitle2">{t(tool.nameKey)}</Typography>
                    </Stack>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {t(tool.noteKey)}
                    </Typography>
                  </Stack>
                ))}

                <Box
                  sx={{
                    p: 2,
                    flexGrow: 1,
                    borderRadius: 2,
                    bgcolor: varAlpha(theme.vars.palette.grey['500Channel'], 0.08),
                    border: `1px dashed ${theme.vars.palette.divider}`,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.disabled', display: 'block', mb: 1 }}
                  >
                    {t('landing.benchmark.others.flatLabel')}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      lineHeight: 1.7,
                      maxHeight: 220,
                      overflow: 'hidden',
                      maskImage: 'linear-gradient(180deg, #000 55%, transparent)',
                    }}
                  >
                    {flatTranscript}
                  </Typography>
                </Box>
              </Stack>
            </m.div>
          </Box>
        </MotionViewport>
      </Container>
    </Box>
  );
}
