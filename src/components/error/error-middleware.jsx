'use client';

import { useState, useEffect, useCallback } from 'react';

import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';

import { isQuietError } from 'src/lib/http/quiet-errors';
import { mediaClient, toolkitClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------
// Inspired by ice-monorepo packages/middleware ErrorMiddleware:
// central API error → bilingual snackbar (message.fa / message.en).
// ----------------------------------------------------------------------

function extractMessage(msg) {
  if (!msg) return null;
  if (typeof msg === 'string') return msg;
  if (typeof msg === 'object') return msg.fa || msg.en || null;
  return String(msg);
}

function friendlyApiError(error) {
  if (!error?.response) {
    if (error?.request) return 'خطای شبکه. لطفاً اتصال خود را بررسی کنید.';
    return error?.message || 'خطای غیرمنتظره‌ای رخ داد.';
  }

  const status = error.response.status;
  const data = error.response.data;

  switch (status) {
    case 400:
      return extractMessage(data?.message) || data?.detail || 'درخواست نامعتبر است.';
    case 401:
      return null; // auth layer handles redirect
    case 403:
      return 'دسترسی مجاز نیست.';
    case 404:
      return 'منبع مورد نظر یافت نشد.';
    case 422:
      return extractMessage(data?.message) || data?.detail || 'خطای اعتبارسنجی.';
    case 429:
      return 'تعداد درخواست‌ها بیش از حد مجاز است.';
    case 500:
      return 'خطای سرور. لطفاً بعداً تلاش کنید.';
    case 502:
    case 503:
    case 504:
      return 'سرویس موقتاً در دسترس نیست.';
    default:
      return (
        extractMessage(data?.message) || data?.detail || error.friendlyMessage || `خطای ${status}`
      );
  }
}

function attachErrorInterceptor(client, showError) {
  return client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (isQuietError(error)) return Promise.reject(error);
      const message = friendlyApiError(error);
      if (message) showError(message);
      return Promise.reject(error);
    }
  );
}

export function ErrorMiddleware({ children }) {
  const [error, setError] = useState(null);
  const [open, setOpen] = useState(false);

  const handleClose = useCallback((_event, reason) => {
    if (reason === 'clickaway') return;
    setOpen(false);
    setError(null);
  }, []);

  const showError = useCallback((errorMessage) => {
    setError(errorMessage);
    setOpen(true);
  }, []);

  useEffect(() => {
    const toolkitId = attachErrorInterceptor(toolkitClient, showError);
    const mediaId = attachErrorInterceptor(mediaClient, showError);
    return () => {
      toolkitClient.interceptors.response.eject(toolkitId);
      mediaClient.interceptors.response.eject(mediaId);
    };
  }, [showError]);

  return (
    <>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity="error" variant="filled" sx={{ width: '100%' }}>
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
