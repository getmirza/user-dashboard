'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------
// Test a freshly created API key against the OpenAI-compatible AI API.
// The key is only held in component memory and sent to the Mirza AI API;
// it is never stored or logged.
// ----------------------------------------------------------------------

const TEST_SPEECH_MODEL = 'openai/tts-1';

export function openaiBaseUrl() {
  return `${String(CONFIG.toolkitUrl || '').replace(/\/$/, '')}/openai/v1`;
}

async function readError(res) {
  try {
    const json = await res.json();
    return (
      json?.error?.message ||
      json?.message?.fa ||
      json?.message?.en ||
      json?.detail ||
      `HTTP ${res.status}`
    );
  } catch {
    return `HTTP ${res.status}`;
  }
}

export function ApiKeyTester({ apiKey }) {
  const { t } = useTranslate();
  const [key, setKey] = useState(apiKey || '');
  const [busy, setBusy] = useState('');
  const [modelsResult, setModelsResult] = useState(null);
  const [speechResult, setSpeechResult] = useState(null);

  const trimmed = key.trim();
  const base = openaiBaseUrl();
  const headers = { 'x-api-key': trimmed };

  const testModels = async () => {
    setBusy('models');
    setModelsResult(null);
    try {
      const res = await fetch(`${base}/models?limit=1000`, { headers });
      if (!res.ok) {
        setModelsResult({ ok: false, message: await readError(res), status: res.status });
        return;
      }
      const json = await res.json();
      const rows = Array.isArray(json?.data) ? json.data : [];
      const count = (cap) => rows.filter((row) => row?.capabilities?.includes(cap)).length;
      setModelsResult({
        ok: true,
        total: rows.length,
        transcription: count('transcription'),
        speech: count('speech'),
        image: count('image'),
      });
    } catch (err) {
      setModelsResult({ ok: false, message: err?.message || t('profile.security.apiTestNetwork') });
    } finally {
      setBusy('');
    }
  };

  const testSpeech = async () => {
    setBusy('speech');
    setSpeechResult((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url);
      return null;
    });
    try {
      const res = await fetch(`${base}/audio/speech`, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: TEST_SPEECH_MODEL,
          input: t('profile.security.apiTestSpeechText'),
          voice: 'alloy',
          response_format: 'mp3',
        }),
      });
      if (!res.ok) {
        setSpeechResult({ ok: false, message: await readError(res), status: res.status });
        return;
      }
      const blob = await res.blob();
      setSpeechResult({ ok: true, url: URL.createObjectURL(blob), size: blob.size });
    } catch (err) {
      setSpeechResult({ ok: false, message: err?.message || t('profile.security.apiTestNetwork') });
    } finally {
      setBusy('');
    }
  };

  const curl = `curl ${base}/models \\\n  -H "x-api-key: ${trimmed ? '$MIRZA_API_KEY' : '<your-api-key>'}"`;
  const python = [
    'from openai import OpenAI',
    '',
    `client = OpenAI(base_url="${base}", api_key=MIRZA_API_KEY)`,
    'print(len(client.models.list().data))',
  ].join('\n');

  return (
    <Box
      sx={{
        p: 2,
        mb: 2,
        borderRadius: 1.5,
        border: (theme) => `1px dashed ${theme.vars?.palette.divider || theme.palette.divider}`,
      }}
    >
      <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
        {t('profile.security.apiTestTitle')}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
        {t('profile.security.apiTestHint')}
      </Typography>

      <TextField
        size="small"
        fullWidth
        type="password"
        label={t('profile.security.apiTestKeyLabel')}
        value={key}
        onChange={(event) => setKey(event.target.value)}
        autoComplete="off"
        inputProps={{ dir: 'ltr', spellCheck: false }}
        sx={{ mb: 2 }}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          size="small"
          disabled={!trimmed || Boolean(busy)}
          onClick={testModels}
          startIcon={busy === 'models' ? <CircularProgress size={14} color="inherit" /> : null}
        >
          {t('profile.security.apiTestModels')}
        </Button>
        <Button
          variant="outlined"
          size="small"
          disabled={!trimmed || Boolean(busy)}
          onClick={testSpeech}
          startIcon={busy === 'speech' ? <CircularProgress size={14} color="inherit" /> : null}
        >
          {t('profile.security.apiTestSpeech')}
        </Button>
      </Stack>

      <Stack spacing={1.5} aria-live="polite">
        {modelsResult?.ok ? (
          <Alert severity="success">
            {t('profile.security.apiTestModelsOk', {
              total: modelsResult.total,
              transcription: modelsResult.transcription,
              speech: modelsResult.speech,
              image: modelsResult.image,
            })}
          </Alert>
        ) : null}
        {modelsResult && !modelsResult.ok ? (
          <Alert severity="error">
            {t('profile.security.apiTestFailed', { message: modelsResult.message })}
          </Alert>
        ) : null}
        {speechResult?.ok ? (
          <Alert severity="success">
            <Typography variant="body2" sx={{ mb: 1 }}>
              {t('profile.security.apiTestSpeechOk')}
            </Typography>
            <Box
              component="audio"
              controls
              src={speechResult.url}
              aria-label={t('profile.security.apiTestSpeech')}
              sx={{ width: '100%', maxWidth: 360 }}
            />
          </Alert>
        ) : null}
        {speechResult && !speechResult.ok ? (
          <Alert severity="error">
            {t('profile.security.apiTestFailed', { message: speechResult.message })}
          </Alert>
        ) : null}
      </Stack>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2, mb: 1 }}>
        {t('profile.security.apiTestExamples')}
      </Typography>
      {[curl, python].map((code) => (
        <Box
          key={code}
          component="pre"
          dir="ltr"
          sx={{
            m: 0,
            mb: 1,
            p: 1.5,
            borderRadius: 1,
            bgcolor: 'background.neutral',
            typography: 'caption',
            fontFamily: 'monospace',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}
        >
          {code}
        </Box>
      ))}
    </Box>
  );
}

ApiKeyTester.propTypes = {
  apiKey: PropTypes.string,
};
