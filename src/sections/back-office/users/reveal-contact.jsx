'use client';

import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { revealContact } from 'src/lib/toolkit/backoffice';

import { monoLtr, InfoItem, SectionCard, ApiErrorAlert } from '../components';

// ----------------------------------------------------------------------
// Contact data is loaded only after the admin confirms. The values live in
// this component's state: they are not stored, and they are dropped when the
// admin hides them or leaves the page.

export function RevealContact({ userId }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [contact, setContact] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setContact(null);
    setError(null);
  }, [userId]);

  const reveal = async () => {
    setBusy(true);
    setError(null);
    try {
      setContact(await revealContact(userId));
      setConfirming(false);
    } catch (err) {
      setError(err);
      setConfirming(false);
      toast.error('راه ارتباطی نمایش داده نشد');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SectionCard
      title="راه ارتباطی"
      action={
        contact ? (
          <Button size="small" onClick={() => setContact(null)}>
            پنهان کردن
          </Button>
        ) : (
          <Button
            size="small"
            variant="outlined"
            color="warning"
            onClick={() => setConfirming(true)}
          >
            نمایش راه ارتباطی
          </Button>
        )
      }
    >
      <ApiErrorAlert error={error} />
      {contact ? (
        <Stack spacing={1.5}>
          <Typography variant="body2" color="text.secondary">
            این نمایش در گزارش دسترسی ثبت شد.
          </Typography>
          <InfoItem label="شناسهٔ تلگرام">
            <Typography component="span" sx={monoLtr}>
              {contact.telegram_user_id}
            </Typography>
          </InfoItem>
          <InfoItem label="شناسهٔ بله">
            <Typography component="span" sx={monoLtr}>
              {contact.bale_user_id}
            </Typography>
          </InfoItem>
          <InfoItem label="تلفن">
            <Typography component="span" sx={monoLtr}>
              {contact.phone}
            </Typography>
          </InfoItem>
          <InfoItem label="نام کاربری">{contact.username}</InfoItem>
        </Stack>
      ) : (
        <Typography variant="body2" color="text.secondary">
          راه ارتباطی پنهان است. برای دیدن آن، دکمهٔ نمایش را بزنید.
        </Typography>
      )}

      <Dialog
        open={confirming}
        onClose={() => !busy && setConfirming(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>نمایش راه ارتباطی</DialogTitle>
        <DialogContent>
          <Typography variant="body2">
            شمارهٔ تلفن و شناسه‌های پیام‌رسان این کاربر نمایش داده می‌شود. این کار با نام شما و زمان
            آن در گزارش دسترسی ثبت می‌شود. فقط در صورت نیاز ادامه دهید.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirming(false)} disabled={busy}>
            انصراف
          </Button>
          <Button variant="contained" color="warning" onClick={reveal} disabled={busy}>
            نمایش و ثبت در گزارش
          </Button>
        </DialogActions>
      </Dialog>
    </SectionCard>
  );
}
