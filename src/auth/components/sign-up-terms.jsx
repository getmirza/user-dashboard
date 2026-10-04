import Box from '@mui/material/Box';
import Link from '@mui/material/Link';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

export function SignUpTerms({ sx, ...other }) {
  return (
    <Box
      component="span"
      sx={[
        () => ({
          mt: 3,
          display: 'block',
          textAlign: 'center',
          typography: 'caption',
          color: 'text.secondary',
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {'By signing up, I agree to '}
      <Link component={RouterLink} href={paths.legal.terms} underline="always" color="text.primary">
        Terms of service
      </Link>
      {' and '}
      <Link
        component={RouterLink}
        href={paths.legal.privacy}
        underline="always"
        color="text.primary"
      >
        Privacy policy
      </Link>
      .
    </Box>
  );
}
