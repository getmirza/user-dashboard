'use client';

import { useState, useEffect } from 'react';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';

import { Logo } from 'src/components/logo';

// The address hash (#bot, #toolkit, ...) names the open tab, so a tab can be linked to.
export function tabFromHash(hash, products) {
  const id = String(hash || '').replace(/^#/, '');
  return products.some((product) => product.id === id) ? id : products[0].id;
}

export function formatReleaseDate(date) {
  return new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(`${date}T00:00:00Z`)
  );
}

export function ReleasesView({ products }) {
  const [active, setActive] = useState(products[0].id);

  useEffect(() => {
    const read = () => setActive(tabFromHash(window.location.hash, products));
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [products]);

  const handleChange = (_event, id) => {
    setActive(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  const product = products.find((item) => item.id === active) ?? products[0];

  return (
    <SimpleLayout
      slotProps={{
        header: {
          slots: {
            leftArea: <Logo isSingle={false} />,
            rightArea: (
              <Stack direction="row" spacing={1} alignItems="center">
                <ThemeModeToggle sx={{ width: 36, height: 36 }} />
                <DirectionToggle sx={{ width: 36, height: 36 }} />
              </Stack>
            ),
          },
        },
      }}
    >
      <Box component="main" dir="rtl" lang="fa" sx={{ py: { xs: 6, md: 10 } }}>
        <Container maxWidth="md">
          <Stack spacing={{ xs: 4, md: 5 }}>
            <Stack spacing={2}>
              <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
                یادداشت‌های انتشار
              </Typography>
              <Typography component="h1" variant="h2">
                چه چیزی تازه شد؟
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 2 }}>
                تغییرهای هر نسخه، از تازه‌ترین به قدیمی‌ترین. محصول را از تب‌ها انتخاب کنید.
              </Typography>
            </Stack>

            <Tabs
              value={product.id}
              onChange={handleChange}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="محصول‌ها"
            >
              {products.map((item) => (
                <Tab key={item.id} value={item.id} label={item.label} />
              ))}
            </Tabs>

            <Stack spacing={3} component="section" aria-label={product.label}>
              {product.releases.map((release) => (
                <Stack
                  key={release.tag}
                  spacing={0.75}
                  sx={{ pb: 3, borderBottom: (theme) => `1px solid ${theme.vars.palette.divider}` }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="baseline" useFlexGap>
                    <Typography component="h2" variant="subtitle1" dir="ltr">
                      {release.name || release.tag}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {formatReleaseDate(release.date)}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{ lineHeight: 2, whiteSpace: 'pre-line' }}
                  >
                    {release.notes}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
