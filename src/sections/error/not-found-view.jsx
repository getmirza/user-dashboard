'use client';

import { m } from 'framer-motion';

import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

import { SimpleLayout } from 'src/layouts/simple';
import { PageNotFoundIllustration } from 'src/assets/illustrations';

import { useSettingsContext } from 'src/components/settings';
import { varBounce, MotionContainer } from 'src/components/animate';

// ----------------------------------------------------------------------

export function NotFoundView() {
  const settings = useSettingsContext();
  const isFa = settings.state?.lang === 'fa' || settings.state?.direction === 'rtl';

  return (
    <SimpleLayout
      slotProps={{
        content: { compact: true },
      }}
    >
      <Container component={MotionContainer}>
        <m.div variants={varBounce('in')}>
          <Typography variant="h3" sx={{ mb: 2 }}>
            {isFa ? 'صفحه پیدا نشد!' : 'Sorry, page not found!'}
          </Typography>
        </m.div>

        <m.div variants={varBounce('in')}>
          <Typography sx={{ color: 'text.secondary' }}>
            {isFa
              ? 'صفحه‌ای که دنبالش هستید پیدا نشد. آدرس را بررسی کنید یا به خانه برگردید.'
              : 'We couldn’t find the page you’re looking for. Check the URL or go back home.'}
          </Typography>
        </m.div>

        <m.div variants={varBounce('in')}>
          <PageNotFoundIllustration sx={{ my: { xs: 5, sm: 10 } }} />
        </m.div>

        <Button component={RouterLink} href="/" size="large" variant="contained">
          {isFa ? 'رفتن به خانه' : 'Go to home'}
        </Button>
      </Container>
    </SimpleLayout>
  );
}
