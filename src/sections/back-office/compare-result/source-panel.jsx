'use client';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import Accordion from '@mui/material/Accordion';
import Typography from '@mui/material/Typography';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';

import { Iconify } from 'src/components/iconify';

import { faNumber, langLabel, familyLabel } from './labels';

// ----------------------------------------------------------------------

const textSx = {
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  lineHeight: 1.9,
  fontSize: 15,
  textAlign: 'start',
};

/**
 * The source text, read before any candidate is shown. `confirmed` collapses
 * it into an accordion the judge can reopen at any time.
 */
export function SourcePanel({ source, confirmed, onConfirm }) {
  const header = (
    <Stack direction="row" spacing={1} alignItems="baseline" flexWrap="wrap">
      <Typography variant="subtitle1">متن منبع</Typography>
      <Typography variant="body2" color="text.secondary" dir="ltr">
        {source.sid}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {familyLabel(source.family)} · {langLabel(source.lang)} · {faNumber(source.words)} کلمه
      </Typography>
    </Stack>
  );

  const body = (
    <Stack spacing={2}>
      <Box
        dir="auto"
        sx={{
          ...textSx,
          maxHeight: confirmed ? 420 : '70vh',
          overflowY: 'auto',
          p: 2,
          bgcolor: 'background.neutral',
          borderRadius: 1.5,
        }}
      >
        {source.text}
      </Box>

      {source.reference_summaries?.length > 0 && (
        <Accordion variant="outlined" disableGutters sx={{ borderRadius: 1.5 }}>
          <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
            <Typography variant="subtitle2">
              خلاصه‌های مرجع (کمک اختیاری؛ {faNumber(source.reference_summaries.length)} مورد)
            </Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Stack spacing={2}>
              {source.reference_summaries.map((ref, i) => (
                <Box key={i} dir="auto" sx={{ ...textSx, fontSize: 14 }}>
                  {ref}
                </Box>
              ))}
            </Stack>
          </AccordionDetails>
        </Accordion>
      )}
    </Stack>
  );

  if (!confirmed) {
    return (
      <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
        <Stack spacing={2}>
          {header}
          <Typography variant="body2" color="text.secondary">
            اول متن را کامل بخوانید. نسخه‌های لب مطلب بعد از تأیید نشان داده می‌شوند.
          </Typography>
          {body}
          <Box sx={{ textAlign: 'end' }}>
            <Button variant="contained" size="large" onClick={onConfirm}>
              متن را خواندم، جفت‌ها را نشان بده
            </Button>
          </Box>
        </Stack>
      </Paper>
    );
  }

  return (
    <Accordion
      variant="outlined"
      disableGutters
      sx={{ borderRadius: 2, '&:before': { display: 'none' } }}
    >
      <AccordionSummary expandIcon={<Iconify icon="eva:arrow-ios-downward-fill" />}>
        {header}
      </AccordionSummary>
      <AccordionDetails>{body}</AccordionDetails>
    </Accordion>
  );
}
