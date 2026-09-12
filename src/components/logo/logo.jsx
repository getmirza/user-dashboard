import { mergeClasses } from 'minimal-shared/utils';

import Link from '@mui/material/Link';
import { styled } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { logoClasses } from './classes';

// The mark is static: a Mirza logo must remain recognisable in every theme.
export function Logo({ sx, disabled, className, href = '/', isSingle = true, ...other }) {
  return (
    <LogoRoot
      component={RouterLink}
      href={href}
      aria-label="Mirza"
      underline="none"
      className={mergeClasses([logoClasses.root, className])}
      sx={[
        {
          width: 40,
          height: 40,
          ...(disabled && { pointerEvents: 'none' }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <img
        src="/brand/mirza-mark-512.png"
        alt=""
        width={40}
        height={40}
        style={{ display: 'block', height: '100%', objectFit: 'contain', width: '100%' }}
      />
    </LogoRoot>
  );
}

const LogoRoot = styled(Link)(() => ({
  flexShrink: 0,
  color: 'transparent',
  display: 'inline-flex',
  verticalAlign: 'middle',
}));
