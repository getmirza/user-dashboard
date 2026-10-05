import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { TelegramIcon } from 'src/assets/icons/telegram-icon';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------
// One button per USSO tenant `integration` provider. Click starts
// USSO /auth/oauth/{provider}/authorize — not the USSO dashboard UI.
// ----------------------------------------------------------------------

const PROVIDER_META = {
  google: { icon: 'socials:google', fa: 'ورود با گوگل', en: 'Continue with Google' },
  github: { icon: 'socials:github', fa: 'ورود با GitHub', en: 'Continue with GitHub' },
  twitter: { icon: 'socials:twitter', fa: 'ورود با X', en: 'Continue with X' },
  facebook: { icon: 'socials:facebook', fa: 'ورود با فیسبوک', en: 'Continue with Facebook' },
  linkedin: { icon: 'socials:linkedin', fa: 'ورود با لینکدین', en: 'Continue with LinkedIn' },
  instagram: { icon: 'socials:instagram', fa: 'ورود با اینستاگرام', en: 'Continue with Instagram' },
  telegram: {
    fa: 'ورود با تلگرام',
    en: 'Continue with Telegram',
    svg: TelegramIcon,
    svgColor: '#229ED9',
  },
};

function providerLabel(name, lang) {
  const meta = PROVIDER_META[name];
  if (meta) return lang === 'fa' ? meta.fa : meta.en;
  const pretty = name.charAt(0).toUpperCase() + name.slice(1);
  return lang === 'fa' ? `ورود با ${pretty}` : `Continue with ${pretty}`;
}

function ProviderIcon({ name }) {
  const meta = PROVIDER_META[name];
  if (meta?.svg) {
    const Svg = meta.svg;
    return <Svg sx={{ color: meta.svgColor }} />;
  }
  return <Iconify width={22} icon={meta?.icon || 'solar:login-3-bold'} />;
}

export function FormSocials({
  sx,
  providers = [],
  lang = 'fa',
  onProvider,
  disabled = false,
  ...other
}) {
  const names = (providers || []).map((item) => String(item).toLowerCase()).filter(Boolean);
  if (!names.length || typeof onProvider !== 'function') {
    return null;
  }

  return (
    <Box
      sx={[
        {
          gap: 1.5,
          display: 'flex',
          flexDirection: 'column',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {names.map((name) => (
        <Button
          key={name}
          fullWidth
          size="large"
          color="inherit"
          variant="outlined"
          disabled={disabled}
          onClick={() => onProvider(name)}
          startIcon={<ProviderIcon name={name} />}
        >
          {providerLabel(name, lang)}
        </Button>
      ))}
    </Box>
  );
}
