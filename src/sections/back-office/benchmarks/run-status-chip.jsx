import Chip from '@mui/material/Chip';

import { RUN_STATUS_OPTIONS } from '../labels';

// ----------------------------------------------------------------------

export function RunStatusChip({ status }) {
  const option = RUN_STATUS_OPTIONS.find((o) => o.value === status);
  if (!option) return null;
  return <Chip size="small" color={option.color} label={option.label} />;
}
