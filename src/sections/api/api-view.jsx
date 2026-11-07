'use client';

import { toast } from 'sonner';
import { varAlpha } from 'minimal-shared/utils';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Button from '@mui/material/Button';
import TableRow from '@mui/material/TableRow';
import Container from '@mui/material/Container';
import TableHead from '@mui/material/TableHead';
import TableCell from '@mui/material/TableCell';
import TableBody from '@mui/material/TableBody';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { SimpleLayout } from 'src/layouts/simple';
import { DirectionToggle } from 'src/layouts/components/direction-toggle';
import { ThemeModeToggle } from 'src/layouts/components/theme-mode-toggle';

import { Logo } from 'src/components/logo';
import { Iconify } from 'src/components/iconify';

import { tokenize, TOKEN_COLORS } from 'src/sections/account/api-code-samples';

import {
  API_BASE,
  STT_PRICE,
  syncReply,
  keyExample,
  syncExample,
  API_KEY_HEADER,
  taskPollExample,
  PROVIDER_ECONOMY,
  taskResultExample,
  PROVIDER_STANDARD,
  taskCreateExample,
  CREDIT_LIMIT_COINS,
  MIRZA_MODEL_NAMES_LIVE,
  taskCreateByUrlExample,
} from './api-config';

// ----------------------------------------------------------------------

const STEPS = [
  {
    n: '۱',
    title: 'کلید بساز',
    text: 'در پنل، بخش «کلیدهای API»، یک کلید جدید بساز. چند ثانیه بیشتر طول نمی‌کشد.',
  },
  {
    n: '۲',
    title: 'فایل صوتی را بفرست',
    text: 'یک درخواست ساده با curl یا هر زبان برنامه‌نویسی که دوست داری.',
  },
  {
    n: '۳',
    title: 'متن را بگیر',
    text: 'متن آماده است. هزینه به‌اندازهٔ دقیقه‌های صدا از سکه‌های فضای کاری‌ات کم می‌شود.',
  },
];

const ERRORS = [
  {
    code: '۴۰۱',
    meaning: 'کلید فرستاده نشده یا نادرست است.',
    action: `کلید را در هدر ${API_KEY_HEADER} بفرست و مطمئن شو لغو نشده باشد.`,
  },
  {
    code: '۴۰۲',
    meaning: 'اعتبار کافی نیست (پیام insufficient_quota).',
    action: 'سکهٔ فضای کاری را شارژ کن، بعد دوباره بفرست.',
  },
  {
    code: '۴۲۲',
    meaning: 'ورودی درست نیست؛ مثلاً فایل یا آدرس فایل خالی است.',
    action: 'فایل را با multipart بفرست یا آدرس عمومی فایل را بده. base64 نفرست.',
  },
];

// ----------------------------------------------------------------------

function CodeBlock({ code, label }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success('کپی شد');
    } catch {
      toast.error('کپی نشد؛ متن را دستی انتخاب کن.');
    }
  };

  return (
    <Box sx={{ position: 'relative' }}>
      <Box
        component="pre"
        dir="ltr"
        tabIndex={0}
        aria-label={label}
        sx={{
          m: 0,
          p: 2,
          pr: 6,
          borderRadius: 1,
          bgcolor: 'grey.900',
          color: 'grey.100',
          typography: 'caption',
          fontFamily: 'monospace',
          lineHeight: 1.7,
          overflowX: 'auto',
          textAlign: 'left /* @noflip */',
        }}
      >
        <code>
          {tokenize(code, 'curl').map((part, index) =>
            part.type ? (
              <span key={index} style={{ color: TOKEN_COLORS[part.type] }}>
                {part.text}
              </span>
            ) : (
              part.text
            )
          )}
        </code>
      </Box>
      <IconButton
        size="small"
        onClick={copy}
        aria-label="کپی نمونه کد"
        sx={{ position: 'absolute', top: 8, right: '8px /* @noflip */', color: 'grey.300' }}
      >
        <Iconify icon="solar:copy-bold" width={18} />
      </IconButton>
    </Box>
  );
}

function Section({ id, title, intro, children }) {
  return (
    <Stack component="section" id={id} spacing={2.5} sx={{ scrollMarginTop: 96 }}>
      <Typography component="h2" variant="h4">
        {title}
      </Typography>
      {intro ? (
        <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
          {intro}
        </Typography>
      ) : null}
      {children}
    </Stack>
  );
}

function Step({ title, children }) {
  return (
    <Stack spacing={1}>
      <Typography variant="subtitle1">{title}</Typography>
      {children}
    </Stack>
  );
}

// ----------------------------------------------------------------------

export function ApiView() {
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
                  href={paths.dashboard.apiKeys}
                  variant="contained"
                  size="small"
                  sx={{ height: 36 }}
                >
                  ساخت کلید API
                </Button>
              </Stack>
            ),
          },
        },
      }}
    >
      <Box component="main" sx={{ py: { xs: 6, md: 10 } }}>
        <Container maxWidth="md">
          <Stack spacing={{ xs: 7, md: 9 }}>
            <Stack spacing={2.5} sx={{ maxWidth: 720 }}>
              <Typography variant="overline" color="primary.main" sx={{ fontWeight: 700 }}>
                برای توسعه‌دهندگان
              </Typography>
              <Typography component="h1" variant="h2">
                تبدیل صدا به متن با یک درخواست
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                با API میرزا فایل صوتی را از برنامهٔ خودت می‌فرستی و متن فارسی یا انگلیسی را پس
                می‌گیری. نیازی به راه‌اندازی سرور یا مدل نیست. هزینه فقط به‌اندازهٔ دقیقه‌های صداست
                و از سکه‌های فضای کاری‌ات کم می‌شود.
              </Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                <Button
                  component={RouterLink}
                  href={paths.dashboard.apiKeys}
                  variant="contained"
                  size="large"
                >
                  ساخت کلید API
                </Button>
                <Button href="#speech-to-text" variant="outlined" color="inherit" size="large">
                  دیدن نمونه‌ها
                </Button>
              </Stack>
            </Stack>

            <Section id="start" title="سه قدم تا اولین متن">
              <Box
                sx={{
                  display: 'grid',
                  gap: 2,
                  gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                }}
              >
                {STEPS.map((step) => (
                  <Card key={step.n} sx={{ p: 3 }}>
                    <Typography
                      variant="h3"
                      sx={{ color: 'primary.main', mb: 1, fontFamily: 'inherit' }}
                    >
                      {step.n}
                    </Typography>
                    <Typography variant="h6" sx={{ mb: 1 }}>
                      {step.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.9 }}>
                      {step.text}
                    </Typography>
                  </Card>
                ))}
              </Box>
            </Section>

            <Section
              id="speech-to-text"
              title="تبدیل صدا به متن"
              intro="مناسب برنامه‌هایی که صدا دارند: ضبط جلسه، پیام صوتی، پادکست، تماس‌ها. دو راه داری؛ اگر مطمئن نیستی، راه اول را شروع کن."
            >
              <Stack spacing={2}>
                <Typography component="h3" variant="h6">
                  راه اول: درخواست هم‌زمان
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                  ساده‌ترین راه. فایل را می‌فرستی و همان لحظه متن را در پاسخ می‌گیری. این درخواست با
                  شکل درخواست‌های OpenAI سازگار است؛ اگر قبلاً با OpenAI کار کرده‌ای، فقط آدرس و
                  کلید را عوض کن و کتابخانهٔ OpenAI هم کار می‌کند.
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  اول کلیدت را در محیط ترمینال بگذار:
                </Typography>
                <CodeBlock code={keyExample} label="تنظیم کلید" />
                <CodeBlock code={syncExample} label="نمونهٔ درخواست هم‌زمان" />
                <Typography variant="body2" color="text.secondary">
                  پاسخ:
                </Typography>
                <CodeBlock code={syncReply} label="پاسخ درخواست هم‌زمان" />
                {MIRZA_MODEL_NAMES_LIVE ? null : (
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 2 }}>
                    به‌زودی نام‌های ساده و ثابت برای مدل‌ها اضافه می‌شود تا با تغییر پشت‌صحنه، کد تو
                    دست نخورد. تا آن زمان همان نامی را بفرست که در نمونهٔ بالا آمده است.
                  </Typography>
                )}
              </Stack>

              <Stack spacing={2.5} sx={{ pt: 3 }}>
                <Typography component="h3" variant="h6">
                  راه دوم: کار پس‌زمینه (برای فایل‌های بلند و نرخ اقتصادی)
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                  فایل را می‌فرستی، شناسهٔ کار را می‌گیری و هر چند ثانیه وضعیت را می‌پرسی. وقتی کار
                  تمام شد، متن را برمی‌داری. این راه برای فایل‌های طولانی بهتر است و تنها راهی است
                  که نرخ اقتصادی دارد.
                </Typography>

                <Step title="قدم اول: فایل را بفرست و شناسهٔ کار را بگیر">
                  <CodeBlock
                    code={taskCreateExample(PROVIDER_STANDARD)}
                    label="ارسال فایل برای کار پس‌زمینه"
                  />
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 2 }}>
                    فایل روی اینترنت است؟ به‌جای آپلود، آدرس عمومی آن را بده:
                  </Typography>
                  <CodeBlock
                    code={taskCreateByUrlExample(PROVIDER_STANDARD)}
                    label="ارسال آدرس فایل برای کار پس‌زمینه"
                  />
                </Step>
                <Step title="قدم دوم: وضعیت کار را بپرس تا تمام شود">
                  <CodeBlock code={taskPollExample} label="پرسیدن وضعیت کار" />
                </Step>
                <Step title="قدم سوم: متن را بردار">
                  <CodeBlock code={taskResultExample} label="گرفتن متن نهایی" />
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 2 }}>
                    پاسخ، خودِ متن است (نه JSON).
                  </Typography>
                </Step>
                <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                  برای نرخ اقتصادی، در همین درخواست‌ها{' '}
                  <code dir="ltr">provider={PROVIDER_ECONOMY}</code> را بفرست؛ بقیهٔ درخواست‌ها عوض
                  نمی‌شود.
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 2 }}>
                  نکته: فایل را همیشه با آپلود یا آدرس عمومی بفرست؛ ارسال base64 پشتیبانی نمی‌شود.
                </Typography>
              </Stack>
            </Section>

            <Section
              id="pricing"
              title="قیمت"
              intro="هر دقیقه از صدای فایل شما حساب می‌شود. نرخ‌ها به سکه است و قیمت بسته‌های سکه در صفحهٔ قیمت‌ها آمده."
            >
              <TableContainer>
                <Table size="medium">
                  <TableHead>
                    <TableRow>
                      <TableCell>سطح</TableCell>
                      <TableCell>هر دقیقه</TableCell>
                      <TableCell>زبان‌ها</TableCell>
                      <TableCell>چطور انتخاب می‌شود</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>استاندارد</TableCell>
                      <TableCell>{STT_PRICE.standard} سکه</TableCell>
                      <TableCell>همهٔ زبان‌ها</TableCell>
                      <TableCell>
                        <Box component="code" dir="ltr">
                          provider={PROVIDER_STANDARD}
                        </Box>{' '}
                        یا راه اول
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>اقتصادی</TableCell>
                      <TableCell>{STT_PRICE.economy} سکه</TableCell>
                      <TableCell>فارسی و انگلیسی</TableCell>
                      <TableCell>
                        <Box component="code" dir="ltr">
                          provider={PROVIDER_ECONOMY}
                        </Box>{' '}
                        در کار پس‌زمینه
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 2 }}>
                مثال: فایل ۱۰ دقیقه‌ای = ۱۲ سکه در سطح استاندارد، یا ۱٫۲ سکه در سطح اقتصادی. اقتصادی
                یک‌دهم قیمت استاندارد است. درخواست ناموفق هزینه ندارد.
              </Typography>
            </Section>

            <Section
              id="api-key"
              title="کلید API"
              intro="کلید مثل رمز عبور برنامهٔ توست؛ هر درخواست باید آن را همراه داشته باشد."
            >
              <Card sx={{ p: 3 }}>
                <Stack
                  component="ol"
                  spacing={1.5}
                  sx={{ m: 0, pl: 0, listStylePosition: 'inside' }}
                >
                  <Typography component="li" sx={{ lineHeight: 2 }}>
                    وارد{' '}
                    <Link component={RouterLink} href={paths.dashboard.apiKeys}>
                      پنل ← حساب ← کلیدهای API
                    </Link>{' '}
                    شو و «کلید جدید» را بزن.
                  </Typography>
                  <Typography component="li" sx={{ lineHeight: 2 }}>
                    کلید فقط یک بار نمایش داده می‌شود. همان لحظه آن را جای امنی ذخیره کن و در کد یا
                    مخزن عمومی ننویس.
                  </Typography>
                  <Typography component="li" sx={{ lineHeight: 2 }}>
                    کلید را در هر درخواست، در هدر{' '}
                    <Box component="code" dir="ltr">
                      {API_KEY_HEADER}
                    </Box>{' '}
                    بفرست.
                  </Typography>
                </Stack>
              </Card>
              <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                هر کلید به یک فضای کاری وصل است و هزینهٔ درخواست‌هایش از سکه‌های همان فضای کاری کم
                می‌شود. هر فضای کاری سقف اعتبار {CREDIT_LIMIT_COINS} سکه دارد؛ اگر سکه‌ها و این سقف
                تمام شود، درخواست‌ها رد می‌شوند تا شارژ کنی. کلیدی که دیگر لازم نداری را در همان
                صفحه لغو کن.
              </Typography>
            </Section>

            <Section id="errors" title="اگر خطا گرفتی">
              <TableContainer>
                <Table size="medium">
                  <TableHead>
                    <TableRow>
                      <TableCell>کد</TableCell>
                      <TableCell>یعنی چه</TableCell>
                      <TableCell>چه کنم</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ERRORS.map((row) => (
                      <TableRow key={row.code}>
                        <TableCell sx={{ fontWeight: 600 }}>{row.code}</TableCell>
                        <TableCell>{row.meaning}</TableCell>
                        <TableCell>{row.action}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Section>

            <Section id="more" title="سرویس‌های دیگر">
              <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                متن به گفتار، ساخت تصویر و فهرست مدل‌ها هم با همین کلید در دسترس‌اند. نمونه کدشان
                (cURL، Python و Node.js) در صفحهٔ{' '}
                <Link component={RouterLink} href={paths.dashboard.apiKeys}>
                  کلیدهای API
                </Link>{' '}
                است.
              </Typography>
              <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                آدرس پایه برای SDK ها (base_url):
              </Typography>
              <CodeBlock code={API_BASE} label="آدرس پایه" />
            </Section>

            <Box
              sx={(theme) => ({
                p: { xs: 3, md: 4 },
                borderRadius: 2,
                bgcolor: varAlpha(theme.vars.palette.primary.mainChannel, 0.08),
              })}
            >
              <Stack spacing={2}>
                <Typography component="h2" variant="h5">
                  آماده‌ای؟ کلیدت را بساز
                </Typography>
                <Typography color="text.secondary" sx={{ lineHeight: 2 }}>
                  سؤالی داشتی یا چیزی کار نکرد؟ به{' '}
                  <Link href="mailto:support@getmirza.ir">support@getmirza.ir</Link> بنویس.
                </Typography>
                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                  <Button
                    component={RouterLink}
                    href={paths.dashboard.apiKeys}
                    variant="contained"
                    size="large"
                  >
                    ساخت کلید API
                  </Button>
                  <Button
                    component={RouterLink}
                    href={paths.pricing}
                    variant="outlined"
                    color="inherit"
                    size="large"
                  >
                    قیمت بسته‌های سکه
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Stack>
        </Container>
      </Box>
    </SimpleLayout>
  );
}
