'use client';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import Container from '@mui/material/Container';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';

import { Logo } from 'src/components/logo';
import { Iconify } from 'src/components/iconify';

import { LandingPricing } from 'src/sections/landing/landing-sections';

import { CoinCalculator } from './coin-calculator';

// ----------------------------------------------------------------------

const RATE_ROWS = ['stt', 'ocr', 'link', 'chat'];
const FAQ_ITEMS = ['expire', 'refund', 'fallback', 'estimate', 'chat'];

export function PricingView() {
  const { t } = useTranslate();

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
                <Button
                  component={RouterLink}
                  href={paths.auth.signIn}
                  variant="contained"
                  size="small"
                  sx={{ height: 36 }}
                >
                  {t('pricingPage.cta.start')}
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      <Box component="main" sx={{ py: { xs: 6, md: 10 } }}>
        <Container maxWidth="md">
          <Stack spacing={{ xs: 6, md: 8 }}>
            <Stack spacing={2} sx={{ maxWidth: 720 }}>
              <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
                {t('pricingPage.overline')}
              </Typography>
              <Typography component="h1" variant="h2">
                {t('pricingPage.title')}
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                {t('pricingPage.subtitle')}
              </Typography>
            </Stack>

            <Stack spacing={2}>
              <Typography component="h2" variant="h4">
                {t('pricingPage.rates.title')}
              </Typography>
              <TableContainer>
                <Table size="medium">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('pricingPage.rates.service')}</TableCell>
                      <TableCell>{t('pricingPage.rates.rate')}</TableCell>
                      <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                        {t('pricingPage.rates.example')}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {RATE_ROWS.map((key) => (
                      <TableRow key={key}>
                        <TableCell sx={{ fontWeight: 600 }}>
                          {t(`pricingPage.rates.${key}.name`)}
                        </TableCell>
                        <TableCell>
                          {t(`pricingPage.rates.${key}.rate`)}
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: { xs: 'block', sm: 'none' } }}
                          >
                            {t(`pricingPage.rates.${key}.example`)}
                          </Typography>
                        </TableCell>
                        <TableCell
                          sx={{
                            display: { xs: 'none', sm: 'table-cell' },
                            color: 'text.secondary',
                          }}
                        >
                          {t(`pricingPage.rates.${key}.example`)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Stack>

            <CoinCalculator />
          </Stack>
        </Container>

        <Box sx={{ mt: { xs: 6, md: 8 } }}>
          <LandingPricing />
        </Box>

        <Container maxWidth="md" sx={{ mt: { xs: 6, md: 8 } }}>
          <Stack spacing={{ xs: 6, md: 8 }}>
            <Stack spacing={1.5}>
              <Typography component="h2" variant="h4">
                {t('pricingPage.postpaid.title')}
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                {t('pricingPage.postpaid.body')}
              </Typography>
            </Stack>

            <Stack spacing={2}>
              <Typography component="h2" variant="h4">
                {t('pricingPage.faq.title')}
              </Typography>
              <Box>
                {FAQ_ITEMS.map((key) => (
                  <Accordion key={key} disableGutters>
                    <AccordionSummary
                      expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" width={20} />}
                    >
                      <Typography variant="subtitle1">{t(`pricingPage.faq.${key}.q`)}</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                        {t(`pricingPage.faq.${key}.a`)}
                      </Typography>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Box>
            </Stack>

            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
              <Button
                component={RouterLink}
                href={paths.dashboard.billing}
                variant="contained"
                size="large"
              >
                {t('pricingPage.cta.buy')}
              </Button>
              <Button
                component={Link}
                href={CONFIG.telegramBotUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outlined"
                color="inherit"
                size="large"
              >
                {t('pricingPage.cta.bot')}
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
