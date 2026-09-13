import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

export const metadata = {
  title: 'بلاگ میرزا',
  description: 'راهنماها و تجربه‌های میرزا برای تبدیل صوت و ویدئو به خروجی قابل‌استفاده.',
  alternates: { canonical: 'https://getmirza.ir/blog/' },
};

export default function BlogPage() {
  return (
    <Container component="main" maxWidth="md" sx={{ py: { xs: 10, md: 16 }, textAlign: 'center' }}>
      <Stack spacing={3} alignItems="center">
        <Typography variant="overline" sx={{ color: 'primary.main', fontWeight: 700 }}>
          بلاگ میرزا
        </Typography>
        <Typography variant="h1" sx={{ fontSize: { xs: 36, md: 56 }, maxWidth: 680 }}>
          راهنماهای کوتاه برای خروجی‌های بهتر
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 560 }}>
          از این‌جا دربارهٔ تبدیل ویس کلاس، جلسه و ویدئو به جزوه و صورت‌جلسهٔ قابل‌استفاده می‌نویسیم.
          اولین نوشته‌ها به‌زودی منتشر می‌شوند.
        </Typography>
        <Stack direction="row" spacing={1.5}>
          <Button component={RouterLink} href="/" variant="outlined">
            صفحهٔ اصلی
          </Button>
          <Button component={RouterLink} href="/auth/sign-in" variant="contained">
            شروع با میرزا
          </Button>
        </Stack>
        <Link component={RouterLink} href="/brand/" variant="body2" color="text.secondary">
          برندکیت میرزا
        </Link>
      </Stack>
    </Container>
  );
}
