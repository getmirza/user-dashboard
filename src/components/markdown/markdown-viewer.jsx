'use client';

import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { MarkdownRenderer } from './markdown-renderer';

// ----------------------------------------------------------------------
// Route all fetches through the server-side proxy to avoid CORS issues.
// The proxy lives at /api/proxy?url=<encoded>
// ----------------------------------------------------------------------

function proxyUrl(url) {
  if (!url) return null;
  // Same-origin URLs (relative or same host) don't need proxy
  try {
    const parsed = new URL(url);
    if (parsed.origin === window.location.origin) return url;
  } catch {
    return url; // relative URL — no proxy needed
  }
  return `/api/proxy?url=${encodeURIComponent(url)}`;
}

// ----------------------------------------------------------------------

export function MarkdownViewer({ url, sx, onContentLoad, baseUrl }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);
  const abortRef = useRef(null);

  const loadContent = useCallback(async () => {
    if (!url) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    setContent('');
    setProgress(0);

    const fetchUrl = proxyUrl(url);

    try {
      const res = await fetch(fetchUrl, { signal: controller.signal });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status} — ${res.statusText}`);
      }

      const contentLength = res.headers.get('content-length');
      const totalBytes = contentLength ? parseInt(contentLength, 10) : null;

      const reader = res.body?.getReader();
      if (!reader) {
        // Fallback for environments without streaming
        const text = await res.text();
        setContent(text);
        setProgress(100);
        onContentLoad?.(text);
        return;
      }

      const decoder = new TextDecoder('utf-8');
      let received = 0;
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        received += value.byteLength;
        accumulated += decoder.decode(value, { stream: true });

        if (totalBytes) setProgress(Math.round((received / totalBytes) * 100));

        // Progressive render — update state on each chunk
        setContent(accumulated);
      }

      accumulated += decoder.decode(); // flush
      setContent(accumulated);
      setProgress(100);
      onContentLoad?.(accumulated);
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [url, onContentLoad]);

  useEffect(() => {
    loadContent();
    return () => abortRef.current?.abort();
  }, [loadContent]);

  // ----------------------------------------------------------------------

  if (error) {
    return (
      <Box sx={{ p: 3, borderRadius: 2, bgcolor: 'error.lighter', color: 'error.dark' }}>
        <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
          Failed to load document
        </Typography>
        <Typography
          variant="body2"
          sx={{ fontFamily: '"Vazir Code", "Vazir Code Hack", monospace', fontSize: '0.8rem' }}
        >
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={[{ position: 'relative' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      {loading && (
        <LinearProgress
          variant={progress > 0 ? 'determinate' : 'indeterminate'}
          value={progress}
          sx={{ mb: 2, borderRadius: 1, height: 3 }}
        />
      )}

      {content && <MarkdownRenderer content={content} baseUrl={baseUrl || url} />}

      {!loading && !content && !error && (
        <Box sx={{ p: 4, textAlign: 'center', color: 'text.disabled' }}>
          <Typography variant="body2">No content</Typography>
        </Box>
      )}
    </Box>
  );
}
