'use client';

import { useEffect } from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';

import { Logo } from 'src/components/logo';

export function LegalView({ legalDocument }) {
  const direction = legalDocument.dir || 'rtl';
  const language = legalDocument.lang || 'fa';
  const isEnglish = language === 'en';

  useEffect(() => {
    const root = document.documentElement;
    const previousDirection = root.dir;
    const previousLanguage = root.lang;

    root.dir = direction;
    root.lang = language;

    return () => {
      root.dir = previousDirection;
      root.lang = previousLanguage;
    };
  }, [direction, language]);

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
                  خانه
                </Link>
                <Link
                  component={RouterLink}
                  href={paths.legal.privacy}
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                >
                  حریم خصوصی
                </Link>
                <Link
                  component={RouterLink}
                  href={paths.legal.terms}
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                >
                  شرایط استفاده
                </Link>
              </Stack>
            ),
            rightArea: (
              <Stack direction="row" spacing={1} alignItems="center">
                <ThemeModeToggle sx={{ width: 36, height: 36 }} />
                <DirectionToggle sx={{ width: 36, height: 36 }} />
                <Button
                  component={RouterLink}
                  href={paths.auth.signIn}
                  variant="contained"
                  size="small"
                  sx={{ height: 36 }}
                >
                  ورود
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      <Box component="main" dir={direction} lang={language} sx={{ py: { xs: 6, md: 10 } }}>
        <Container maxWidth="md">
          <Stack spacing={{ xs: 5, md: 7 }}>
            <Stack spacing={2} sx={{ maxWidth: 720 }}>
              <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
                {legalDocument.label}
              </Typography>
              <Typography component="h1" variant="h2">
                {legalDocument.title}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 2 }}>
                {legalDocument.intro}
              </Typography>
              <Typography variant="caption" color="text.disabled">
                {legalDocument.updatedAt}
              </Typography>
              {legalDocument.related && (
                <Stack direction="row" spacing={2} useFlexGap sx={{ flexWrap: 'wrap' }}>
                  {legalDocument.related.map((link) => (
                    <Link
                      key={link.href}
                      component={RouterLink}
                      href={link.href}
                      variant="subtitle2"
                      color="primary.main"
                    >
                      {link.label}
                    </Link>
                  ))}
                </Stack>
              )}
              <Stack direction="row" spacing={1} sx={{ display: { xs: 'flex', md: 'none' } }}>
                <Link
                  component={RouterLink}
                  href={paths.legal.privacy}
                  variant="body2"
                  color="inherit"
                >
                  حریم خصوصی
                </Link>
                <Link
                  component={RouterLink}
                  href={paths.legal.terms}
                  variant="body2"
                  color="inherit"
                >
                  شرایط استفاده
                </Link>
              </Stack>
            </Stack>

            <Stack spacing={4} component="article">
              {legalDocument.sections.map((section) => (
                <Stack key={section.title} spacing={1.5}>
                  <Typography component="h2" variant="h5">
                    {section.title}
                  </Typography>
                  {section.paragraphs.map((paragraph) => (
                    <Typography
                      key={paragraph}
                      variant="body1"
                      color="text.secondary"
                      sx={{ lineHeight: 2.05 }}
                    >
                      {paragraph}
                    </Typography>
                  ))}
                </Stack>
              ))}
            </Stack>

            <Box sx={{ pt: 2, borderTop: (theme) => `1px solid ${theme.vars.palette.divider}` }}>
              <Typography variant="body2" color="text.secondary">
                {isEnglish ? 'Questions? ' : 'پرسشی دارید؟ '}
                <Link
                  href="mailto:support@getmirza.ir"
                  color="primary.main"
                  dir="ltr"
                  sx={{ unicodeBidi: 'isolate' }}
                >
                  {isEnglish ? 'Contact Mirza support.' : 'با پشتیبانی میرزا تماس بگیرید.'}
                </Link>
              </Typography>
            </Box>
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
