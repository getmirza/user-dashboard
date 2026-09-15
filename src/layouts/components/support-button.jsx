'use client';

import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function SupportButton({ sx }) {
  const handleClick = () => {
    // Try to open Chatwoot widget if loaded
    if (typeof window !== 'undefined' && window.$chatwoot) {
      window.$chatwoot.toggle('open');
      return;
    }
    window.location.href = 'mailto:support@getmirza.ir';
  };

  return (
    <Tooltip title="Contact support">
      <IconButton
        size="small"
        onClick={handleClick}
        sx={[{ width: 36, height: 36 }, ...(Array.isArray(sx) ? sx : [sx])]}
      >
        <Iconify icon="solar:chat-square-call-bold-duotone" width={22} />
      </IconButton>
    </Tooltip>
  );
}
