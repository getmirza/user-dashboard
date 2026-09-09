'use client';

import { m } from 'framer-motion';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { SimpleLayout } from 'src/layouts/simple';
import { ServerErrorIllustration } from 'src/assets/illustrations';

import { useSettingsContext } from 'src/components/settings';
import { varBounce, MotionContainer } from 'src/components/animate';

// ----------------------------------------------------------------------
// Inspired by ice-monorepo apps/*/sections/error/500-view.jsx
// ----------------------------------------------------------------------

export function View500({ onReset }) {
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
            {isFa ? '۵۰۰ خطای داخلی سرور' : '500 Internal Server Error'}
          </Typography>
        </m.div>

        <m.div variants={varBounce('in')}>
          <Typography sx={{ color: 'text.secondary' }}>
            {isFa
              ? 'خطایی رخ داده است. لطفاً کمی بعد دوباره تلاش کنید یا به صفحه اصلی بازگردید.'
              : 'Something went wrong. Please try again later or go back home.'}
          </Typography>
        </m.div>

        <m.div variants={varBounce('in')}>
          <ServerErrorIllustration sx={{ my: { xs: 5, sm: 10 } }} />
        </m.div>

        <Stack direction="row" spacing={2} justifyContent="center">
          {onReset ? (
            <Button color="inherit" size="large" variant="outlined" onClick={onReset}>
              {isFa ? 'تلاش مجدد' : 'Try again'}
            </Button>
          ) : null}

          <Button
            color="primary"
            component={RouterLink}
            href={paths.dashboard.root}
            size="large"
            variant="contained"
          >
            {isFa ? 'رفتن به صفحه اصلی' : 'Go to home'}
          </Button>
        </Stack>
      </Container>
    </SimpleLayout>
  );
}
