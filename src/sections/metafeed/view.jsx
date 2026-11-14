'use client';

import { useEffect } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { SimpleLayout } from 'src/layouts/simple';
import { METAFEED_TAGS, metafeedPitch } from 'src/content/metafeed';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';

import { Logo } from 'src/components/logo';

// ----------------------------------------------------------------------

// Every page of the deck fills one screen, like a slide. On a small phone a long slide may grow.
const SCREEN = {
  xs: 'calc(100svh - var(--layout-header-mobile-height, 64px))',
  md: 'calc(100svh - var(--layout-header-desktop-height, 72px))',
};

const screenSx = {
  minHeight: SCREEN,
  display: 'flex',
  flexDirection: 'column',
  scrollSnapAlign: 'start',
  scrollMarginTop: {
    xs: 'var(--layout-header-mobile-height, 64px)',
    md: 'var(--layout-header-desktop-height, 72px)',
  },
  py: { xs: 1.5, md: 2.5 },
};

const toPersianDigits = (value) => String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[digit]);

function StatusTag({ tag }) {
  const status = METAFEED_TAGS[tag];
  if (!status) return null;
  return (
    <Chip
      label={status.label}
      color={status.color}
      size="small"
      variant="outlined"
      sx={{ height: 22, fontSize: 11, fontWeight: 600 }}
    />
  );
}

function Card({ item, number }) {
  return (
    <Box
      sx={{
        p: { xs: 2, md: 3 },
        borderRadius: 1.5,
        border: '1px solid',
        borderColor: item.accent ? 'primary.main' : 'divider',
      }}
    >
      {number ? (
        <Typography variant="h5" color="primary.main" sx={{ mb: 0.5 }}>
          {toPersianDigits(number)}
        </Typography>
      ) : null}
      {item.title || item.tag ? (
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
          {item.title ? <Typography variant="subtitle1">{item.title}</Typography> : null}
          <StatusTag tag={item.tag} />
        </Stack>
      ) : null}
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ lineHeight: 2, fontSize: { md: 16 } }}
      >
        {item.text}
      </Typography>
    </Box>
  );
}

function Grid({ columns, children }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gap: { xs: 1.5, md: 2 },
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: `repeat(${columns}, 1fr)` },
      }}
    >
      {children}
    </Box>
  );
}

function BulletList({ items }) {
  return (
    <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
      {items.map((item) => (
        <Typography
          key={item}
          component="li"
          variant="body1"
          color="text.secondary"
          sx={{ lineHeight: 2, mb: 0.5 }}
        >
          {item}
        </Typography>
      ))}
    </Box>
  );
}

function Slide({ slide, page, total }) {
  return (
    <Box component="section" data-slide={page} sx={screenSx}>
      <Box
        sx={{
          flex: '1 1 auto',
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 2.5, md: 6 },
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
        }}
      >
        <Stack direction="row" justifyContent="space-between" sx={{ mb: 1.5 }}>
          <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
            {slide.label}
          </Typography>
          <Typography variant="caption" color="text.disabled">
            {toPersianDigits(page)} از {toPersianDigits(total)}
          </Typography>
        </Stack>

        <Stack spacing={{ xs: 2, md: 3 }} sx={{ flex: '1 1 auto', justifyContent: 'center' }}>
          <Typography component="h2" variant="h3" sx={{ lineHeight: 1.6, fontSize: { md: 36 } }}>
            {slide.title}
          </Typography>

          {slide.lead ? (
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 2 }}>
              {slide.lead}
            </Typography>
          ) : null}

          {slide.bullets ? <BulletList items={slide.bullets} /> : null}

          {slide.cards ? (
            <Grid columns={slide.columns ?? slide.cards.length}>
              {slide.cards.map((item) => (
                <Card key={item.title} item={item} />
              ))}
            </Grid>
          ) : null}

          {slide.steps ? (
            <Grid columns={slide.steps.length}>
              {slide.steps.map((item, index) => (
                <Card key={item.text} item={item} number={index + 1} />
              ))}
            </Grid>
          ) : null}

          {slide.lists ? (
            <Grid columns={slide.lists.length}>
              {slide.lists.map((list) => (
                <Box
                  key={list.tag}
                  sx={{ p: 2, borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}
                >
                  <Box sx={{ mb: 1 }}>
                    <StatusTag tag={list.tag} />
                  </Box>
                  <BulletList items={list.items} />
                </Box>
              ))}
            </Grid>
          ) : null}

          {slide.risks ? (
            <Stack spacing={1}>
              {slide.risks.map((risk) => (
                <Typography
                  key={risk.title}
                  variant="body2"
                  color="text.secondary"
                  sx={{ lineHeight: 2 }}
                >
                  <Box component="strong" sx={{ color: 'text.primary' }}>
                    {risk.title}:
                  </Box>{' '}
                  {risk.text}
                </Typography>
              ))}
            </Stack>
          ) : null}

          {slide.foot ? (
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="body2" sx={{ lineHeight: 2 }}>
                {slide.foot}
              </Typography>
              <StatusTag tag={slide.footTag} />
            </Stack>
          ) : null}
        </Stack>
      </Box>
    </Box>
  );
}

// ----------------------------------------------------------------------

export function MetafeedPitchView() {
  // The pitch is Persian only, whatever language the visitor last picked on the site.
  useEffect(() => {
    const root = document.documentElement;
    const previousDirection = root.dir;
    const previousLanguage = root.lang;

    const previousSnap = root.style.scrollSnapType;

    root.dir = 'rtl';
    root.lang = 'fa';
    // Scrolling settles on a whole slide when it stops near one.
    root.style.scrollSnapType = 'y proximity';

    return () => {
      root.dir = previousDirection;
      root.lang = previousLanguage;
      root.style.scrollSnapType = previousSnap;
    };
  }, []);

  const total = metafeedPitch.slides.length + 1;

  return (
    <SimpleLayout
      slotProps={{
        header: {
          slots: {
            leftArea: <Logo isSingle={false} />,
            rightArea: (
              <Stack direction="row" spacing={1} alignItems="center">
                <ThemeModeToggle sx={{ width: 36, height: 36 }} />
                <Button
                  component={RouterLink}
                  href="/"
                  variant="outlined"
                  color="inherit"
                  size="small"
                  sx={{ height: 36 }}
                >
                  میرزا
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      <Box component="main" dir="rtl" lang="fa">
        <Container maxWidth="lg">
          <Stack>
            <Box
              component="section"
              data-slide={1}
              sx={{ ...screenSx, justifyContent: 'center', textAlign: 'center' }}
            >
              <Typography component="h1" variant="h1" color="primary.main">
                {metafeedPitch.name}
              </Typography>
              <Typography variant="h5" sx={{ mt: 2, fontWeight: 500 }}>
                {metafeedPitch.tagline}
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ mt: 3, display: 'block' }}>
                {metafeedPitch.caption}
              </Typography>
            </Box>

            {metafeedPitch.slides.map((slide, index) => (
              <Slide key={slide.label} slide={slide} page={index + 2} total={total} />
            ))}
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
