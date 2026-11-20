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

import { PageImages } from './page-images';
import { kindOf, faNumber, langLabel, familyLabel, sourceTitleFor } from './labels';

// ----------------------------------------------------------------------

const textSx = {
  whiteSpace: 'pre-wrap',
  wordBreak: 'break-word',
  lineHeight: 1.9,
  fontSize: 15,
  textAlign: 'start',
};

/**
 * The source, read before any candidate is shown: the text (gist) or the
 * original page pictures (ocr). `confirmed` collapses it into an accordion the
 * judge can reopen at any time. For ocr the page is shown again next to the
 * two rebuilt pages (LayoutCompare), so the accordion starts closed.
 */
export function SourcePanel({ source, confirmed, onConfirm }) {
  const kind = kindOf(source.kind);
  const isOcr = kind === 'ocr';
  const hasText = Boolean(source.text?.trim());
  const pages = source.images?.length || 0;

  const header = (
    <Stack direction="row" spacing={1} alignItems="baseline" flexWrap="wrap">
      <Typography variant="subtitle1">{sourceTitleFor(kind)}</Typography>
      <Typography variant="body2" color="text.secondary" dir="ltr">
        {source.sid}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {familyLabel(source.family)}
        {source.lang && source.lang !== '?' ? ` · ${langLabel(source.lang)}` : ''}
        {isOcr ? ` · ${faNumber(pages)} صفحه` : ` · ${faNumber(source.words)} کلمه`}
      </Typography>
    </Stack>
  );

  const body = (
    <Stack spacing={2}>
      <PageImages
        images={source.images}
        label="صفحهٔ اصلی"
        maxHeight={confirmed ? 520 : undefined}
      />

      {hasText && (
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
      )}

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
            {isOcr
              ? 'اول صفحهٔ اصلی را ببینید. نسخه‌های بازسازی‌شده بعد از تأیید نشان داده می‌شوند.'
              : 'اول متن را کامل بخوانید. نسخه‌های لب مطلب بعد از تأیید نشان داده می‌شوند.'}
          </Typography>
          {body}
          <Box sx={{ textAlign: 'end' }}>
            <Button variant="contained" size="large" onClick={onConfirm}>
              {isOcr ? 'صفحه را دیدم، نسخه‌ها را نشان بده' : 'متن را خواندم، نسخه‌ها را نشان بده'}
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
