'use client';

import { useId } from 'react';
import { mergeClasses } from 'minimal-shared/utils';

import Link from '@mui/material/Link';
import { styled, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export function Logo({ sx, disabled, className, href = '/', isSingle = true, ...other }) {
  const theme = useTheme();
  const uniqueId = useId();

  const TEXT_PRIMARY = theme.vars.palette.text.primary;
  const PRIMARY_LIGHT = theme.vars.palette.primary.light;
  const PRIMARY_MAIN = theme.vars.palette.primary.main;
  const PRIMARY_DARK = theme.vars.palette.primary.dark;

  const singleLogo = (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient
          id={`${uniqueId}-bg`}
          x1="24"
          y1="16"
          x2="232"
          y2="240"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={PRIMARY_LIGHT} />
          <stop offset="0.5" stopColor={PRIMARY_MAIN} />
          <stop offset="1" stopColor={PRIMARY_DARK} />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="240" height="240" rx="56" fill={`url(#${uniqueId}-bg)`} />
      <path
        fill="#FFFFFF"
        d="M72 64c0-8.837 7.163-16 16-16h16c8.837 0 16 7.163 16 16v72c0 22.091 17.909 40 40 40s40-17.909 40-40V64c0-8.837 7.163-16 16-16h16c8.837 0 16 7.163 16 16v72c0 48.601-39.399 88-88 88s-88-39.399-88-88V64Z"
      />
      <circle cx="196" cy="72" r="18" fill="#FFFFFF" fillOpacity="0.35" />
      <circle cx="196" cy="72" r="10" fill="#FFFFFF" />
    </svg>
  );

  const fullLogo = (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 380 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient
          id={`${uniqueId}-full`}
          x1="12"
          y1="8"
          x2="116"
          y2="120"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={PRIMARY_LIGHT} />
          <stop offset="0.5" stopColor={PRIMARY_MAIN} />
          <stop offset="1" stopColor={PRIMARY_DARK} />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="120" height="120" rx="28" fill={`url(#${uniqueId}-full)`} />
      <path
        fill="#FFFFFF"
        d="M36 32c0-4.418 3.582-8 8-8h8c4.418 0 8 3.582 8 8v36c0 11.046 8.954 20 20 20s20-8.954 20-20V32c0-4.418 3.582-8 8-8h8c4.418 0 8 3.582 8 8v36c0 24.301-19.699 44-44 44s-44-19.699-44-44V32Z"
      />
      <circle cx="98" cy="36" r="9" fill="#FFFFFF" fillOpacity="0.35" />
      <circle cx="98" cy="36" r="5" fill="#FFFFFF" />
      <g fill={TEXT_PRIMARY}>
        {/* U */}
        <path d="M152 36c0-4.418 3.582-8 8-8h8c4.418 0 8 3.582 8 8v36c0 11.046 8.954 20 20 20s20-8.954 20-20V36c0-4.418 3.582-8 8-8h8c4.418 0 8 3.582 8 8v36c0 24.301-19.699 44-44 44s-44-19.699-44-44V36Z" />
        {/* L */}
        <path d="M238 28c0-4.418 3.582-8 8-8h8c4.418 0 8 3.582 8 8v56h24c4.418 0 8 3.582 8 8v8c0 4.418-3.582 8-8 8h-40c-6.627 0-12-5.373-12-12V28Z" />
        {/* N */}
        <path d="M298 28c0-4.418 3.582-8 8-8h8c4.418 0 8 3.582 8 8v24l36-32c1.8-1.6 4.1-2.4 6.5-2.4h1.5c5.5 0 10 4.5 10 10v70c0 4.4-3.6 8-8 8h-8c-4.4 0-8-3.6-8-8V73l-36 32c-1.8 1.6-4.1 2.4-6.5 2.4H302c-5.5 0-10-4.5-10-10V28Z" />
      </g>
    </svg>
  );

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
          ...(!isSingle && { width: 118, height: 36 }),
          ...(disabled && { pointerEvents: 'none' }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {isSingle ? singleLogo : fullLogo}
    </LogoRoot>
  );
}

// ----------------------------------------------------------------------

const LogoRoot = styled(Link)(() => ({
  flexShrink: 0,
  color: 'transparent',
  display: 'inline-flex',
  verticalAlign: 'middle',
}));
