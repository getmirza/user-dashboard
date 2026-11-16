'use client';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';
import { SEO_PAGES, SEO_PAGE_BY_SLUG, seoPageStructuredData } from 'src/content/seo-pages';

import { Logo } from 'src/components/logo';

// ----------------------------------------------------------------------

function Section({ title, children }) {
  return (
    <Stack component="section" spacing={2}>
      <Typography component="h2" variant="h4">
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

export function SeoPageView({ slug }) {
  const page = SEO_PAGE_BY_SLUG[slug];
  const related = page.related.map((s) => SEO_PAGES.find((p) => p.slug === s)).filter(Boolean);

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
                  href="/pricing/"
                  color="inherit"
                  underline="none"
                  variant="subtitle2"
                >
                  تعرفه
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
                  شروع کار
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      <script
        type="application/ld+json"
        // Static content from src/content/seo-pages.js, no user input.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(seoPageStructuredData(slug)) }}
      />
      <Box component="main" dir="rtl" lang="fa" sx={{ py: { xs: 6, md: 10 } }}>
        <Container maxWidth="md">
          <Stack spacing={{ xs: 5, md: 7 }}>
            <Stack spacing={2.5}>
              <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
                {page.label}
              </Typography>
              <Typography component="h1" variant="h2">
                {page.h1}
              </Typography>
              <Typography
                variant="h6"
                color="text.secondary"
                sx={{ lineHeight: 2, fontWeight: 400 }}
              >
                {page.intro}
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  component={RouterLink}
                  href={paths.auth.signIn}
                  variant="contained"
                  size="large"
                >
                  شروع کار با میرزا
                </Button>
                <Button
                  component="a"
                  href={CONFIG.telegramBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  size="large"
                >
                  ربات تلگرام
                </Button>
                <Button
                  component="a"
                  href={CONFIG.baleBotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="outlined"
                  size="large"
                >
                  ربات بله
                </Button>
              </Stack>
            </Stack>

            <Section title={page.problemTitle}>
              <Typography sx={{ lineHeight: 2.1 }}>{page.problem}</Typography>
            </Section>

            <Section title={page.benefitsTitle}>
              <Stack component="ul" spacing={1.25} sx={{ m: 0, pl: 0, pr: 3 }}>
                {page.benefits.map((item) => (
                  <Typography key={item} component="li" sx={{ lineHeight: 2 }}>
                    {item}
                  </Typography>
                ))}
              </Stack>
            </Section>

            <Section title="چگونه کار می‌کند؟">
              <Stack component="ol" spacing={1.5} sx={{ m: 0, pl: 0, pr: 3 }}>
                {page.steps.map((step) => (
                  <Typography key={step.title} component="li" sx={{ lineHeight: 2 }}>
                    <strong>{step.title}.</strong> {step.text}
                  </Typography>
                ))}
              </Stack>
            </Section>

            <Section title="پرسش‌های پرتکرار">
              <Stack spacing={2.5}>
                {page.faq.map((item) => (
                  <Box key={item.q}>
                    <Typography component="h3" variant="subtitle1" sx={{ fontWeight: 700 }}>
                      {item.q}
                    </Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                      {item.a}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Section>

            <Section title="موضوع‌های مرتبط">
              <Stack direction="row" spacing={2.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                {related.map((p) => (
                  <Link
                    key={p.slug}
                    component={RouterLink}
                    href={`/${p.slug}/`}
                    variant="subtitle2"
                    color="primary.main"
                  >
                    {p.label}
                  </Link>
                ))}
                <Link
                  component={RouterLink}
                  href="/pricing/"
                  variant="subtitle2"
                  color="primary.main"
                >
                  تعرفه و قیمت‌ها
                </Link>
              </Stack>
            </Section>
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
