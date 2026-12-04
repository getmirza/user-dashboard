'use client';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';

import { SimpleLayout } from 'src/layouts/simple';
import { KEYBOARD_APK_URL, KEYBOARD_PAGE as P } from 'src/content/keyboard-page';

import { Logo } from 'src/components/logo';

const cardSx = {
  p: 2,
  borderRadius: 2,
  border: (theme) => `1px solid ${theme.vars.palette.divider}`,
  bgcolor: 'background.paper',
};

const gridSx = {
  display: 'grid',
  gap: 1.5,
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
};

function Section({ title, children }) {
  return (
    <Stack spacing={1.5} component="section">
      <Typography component="h2" variant="h5">
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

export function KeyboardView({ facts }) {
  const privacyLink = (
    <Link href={`${paths.keyboardPrivacy}/`} underline="always">
      حریم خصوصی کیبرد
    </Link>
  );

  return (
    <SimpleLayout slotProps={{ header: { slots: { leftArea: <Logo isSingle={false} /> } } }}>
      <Box component="main" dir="rtl" lang="fa" sx={{ py: { xs: 6, md: 10 } }}>
        <Container maxWidth="md">
          <Stack spacing={{ xs: 5, md: 6 }}>
            <Stack spacing={2} alignItems="center" textAlign="center">
              <Typography component="h1" variant="h2">
                {P.h1}
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 2, maxWidth: 520 }}>
                {P.lead}
              </Typography>
              <Button
                href={KEYBOARD_APK_URL}
                variant="contained"
                color="primary"
                size="large"
                sx={{ px: 4, py: 1.5, fontSize: 17 }}
              >
                {P.download}
              </Button>
              <Typography variant="caption" color="text.secondary" data-testid="release-facts">
                {facts.map((fact, i) => (
                  <span key={fact}>
                    {i > 0 && '  |  '}
                    <bdi>{fact}</bdi>
                  </span>
                ))}
              </Typography>
            </Stack>

            <Section title={P.modesTitle}>
              <Box sx={gridSx}>
                {P.modes.map((mode) => (
                  <Box key={mode.title} sx={cardSx}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                      <Typography variant="subtitle1">{mode.title}</Typography>
                      <Chip
                        size="small"
                        label={mode.tag}
                        color={mode.free ? 'success' : 'primary'}
                        variant="soft"
                      />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.9 }}>
                      {mode.text}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Section>

            <Section title={P.featuresTitle}>
              <Box sx={gridSx}>
                {P.features.map((f) => (
                  <Box key={f.title} sx={cardSx}>
                    <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
                      {f.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.9 }}>
                      {f.text}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Section>

            <Section title={P.installTitle}>
              <Box component="ol" sx={{ ...cardSx, m: 0, pr: 5, lineHeight: 2 }}>
                {P.install.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </Box>
            </Section>

            <Section title={P.faqTitle}>
              <Stack spacing={1.25}>
                {P.faq.map((item) => (
                  <Box key={item.q} sx={cardSx}>
                    <Typography component="h3" variant="subtitle2" sx={{ mb: 0.5 }}>
                      {item.q}
                    </Typography>
                    <Typography variant="body2" sx={{ lineHeight: 1.9 }}>
                      {item.privacyLink ? (
                        <>
                          {item.a.replace('حریم خصوصی کیبرد.', '')}
                          {privacyLink}.
                        </>
                      ) : (
                        item.a
                      )}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Section>

            <Typography variant="body2" color="text.secondary" textAlign="center">
              <Link href={`${paths.terms}/`}>شرایط استفاده</Link>
              {'  ·  '}
              {privacyLink}
              {'  ·  '}
              <Link href="/releases/">تاریخچه‌ی نسخه‌ها</Link>
            </Typography>
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
