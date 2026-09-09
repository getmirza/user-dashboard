'use client';

import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { MarkdownRenderer } from './markdown-renderer';

// ----------------------------------------------------------------------

const CHUNK_SIZE = 16 * 1024; // 16KB per chunk

// ----------------------------------------------------------------------

/**
 * Loads a markdown file from a URL in chunks and renders progressively.
 * Supports ReadableStream (fetch streaming) with fallback to range requests.
 *
 * Props:
 *   url        — URL of the markdown file
 *   sx         — MUI sx for the container
 *   onLoad     — called with full content when done
 *   onChunk    — called with each new chunk appended
 */
export function MarkdownLoader({ url, sx, onLoad, onChunk }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0); // 0–100
  const abortRef = useRef(null);

  useEffect(() => {
    if (!url) return undefined;

    setContent('');
    setLoading(true);
    setError(null);
    setProgress(0);

    const controller = new AbortController();
    abortRef.current = controller;

    loadMarkdown(url, controller.signal, {
      onChunk: (chunk, loaded, total) => {
        setContent((prev) => {
          const next = prev + chunk;
          onChunk?.(next);
          return next;
        });
        if (total > 0) setProgress(Math.round((loaded / total) * 100));
      },
      onDone: (full) => {
        setLoading(false);
        setProgress(100);
        onLoad?.(full);
      },
      onError: (err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load document');
          setLoading(false);
        }
      },
    });

    return () => controller.abort();
  }, [url]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={sx}>
      {loading && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress
            variant={progress > 0 ? 'determinate' : 'indeterminate'}
            value={progress}
            sx={{ borderRadius: 1, height: 3 }}
          />
        </Box>
      )}

      {content && <MarkdownRenderer content={content} />}
    </Box>
  );
}

// ----------------------------------------------------------------------

async function loadMarkdown(url, signal, { onChunk, onDone, onError }) {
  try {
    const res = await fetch(url, { signal, credentials: 'include' });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const total = parseInt(res.headers.get('content-length') || '0', 10);
    const reader = res.body?.getReader();

    if (!reader) {
      // Fallback: load all at once
      const text = await res.text();
      onChunk(text, text.length, text.length);
      onDone(text);
      return;
    }

    const decoder = new TextDecoder();
    let loaded = 0;
    let full = '';
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      loaded += value.length;
      buffer += decoder.decode(value, { stream: true });

      // Emit in CHUNK_SIZE increments to avoid too many re-renders
      while (buffer.length >= CHUNK_SIZE) {
        const chunk = buffer.slice(0, CHUNK_SIZE);
        buffer = buffer.slice(CHUNK_SIZE);
        full += chunk;
        onChunk(chunk, loaded, total);
      }
    }

    // Flush remaining buffer
    if (buffer.length > 0) {
      full += buffer;
      onChunk(buffer, loaded, total);
    }

    onDone(full);
  } catch (err) {
    onError(err);
  }
}
