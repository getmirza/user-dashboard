'use client';

import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import { useTranslate } from 'src/locales';
import { DashboardContent } from 'src/layouts/dashboard';
import {
  fetchMyProfile,
  getPersonalPrompts,
  savePersonalPrompts,
} from 'src/lib/usso/profile';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

function newPrompt() {
  return {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `p-${Date.now()}`,
    title: '',
    body: '',
  };
}

export function PromptsView() {
  const { t } = useTranslate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(null);
  const [prompts, setPrompts] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyProfile();
      setProfile(data);
      setPrompts(getPersonalPrompts(data));
    } catch (err) {
      setError(err?.message || t('prompts.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    load();
  }, [load]);

  const updatePrompt = (id, patch) => {
    setPrompts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removePrompt = (id) => {
    setPrompts((prev) => prev.filter((p) => p.id !== id));
  };

  const onSave = async () => {
    const cleaned = prompts
      .map((p) => ({
        id: p.id,
        title: String(p.title || '').trim(),
        body: String(p.body || '').trim(),
      }))
      .filter((p) => p.title || p.body);

    for (const p of cleaned) {
      if (!p.title || !p.body) {
        toast.error(t('prompts.validationError'));
        return;
      }
    }

    setSaving(true);
    try {
      const updated = await savePersonalPrompts(profile, cleaned);
      setProfile(updated);
      setPrompts(getPersonalPrompts(updated));
      toast.success(t('prompts.saveSuccess'));
    } catch (err) {
      toast.error(err?.message || t('prompts.saveError'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardContent maxWidth="md">
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4">{t('prompts.title')}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t('prompts.subtitle')}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<Iconify icon="solar:add-circle-bold" width={18} />}
            onClick={() => setPrompts((prev) => [...prev, newPrompt()])}
            disabled={loading}
          >
            {t('actions.add')}
          </Button>
          <Button variant="contained" onClick={onSave} disabled={loading || saving}>
            {saving ? t('actions.saving') : t('actions.save')}
          </Button>
        </Stack>
      </Stack>

      {loading ? (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 4 }}>
          <CircularProgress size={22} />
          <Typography variant="body2" color="text.secondary">
            {t('actions.loading')}
          </Typography>
        </Stack>
      ) : error ? (
        <Stack spacing={1.5}>
          <Alert severity="error">{error}</Alert>
          <Button variant="outlined" size="small" onClick={load} sx={{ alignSelf: 'flex-start' }}>
            {t('actions.retry')}
          </Button>
        </Stack>
      ) : prompts.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('prompts.empty')}
          </Typography>
          <Button
            variant="contained"
            onClick={() => setPrompts([newPrompt()])}
            startIcon={<Iconify icon="solar:add-circle-bold" width={18} />}
          >
            {t('prompts.createFirst')}
          </Button>
        </Card>
      ) : (
        <Stack spacing={2} divider={<Divider flexItem />}>
          {prompts.map((prompt, index) => (
            <Card key={prompt.id} sx={{ p: 2.5 }}>
              <Stack spacing={1.5}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ minWidth: 28 }}>
                    #{index + 1}
                  </Typography>
                  <TextField
                    label={t('prompts.promptTitle')}
                    value={prompt.title}
                    onChange={(e) => updatePrompt(prompt.id, { title: e.target.value })}
                    size="small"
                    fullWidth
                  />
                  <IconButton
                    color="error"
                    onClick={() => removePrompt(prompt.id)}
                    aria-label="delete"
                  >
                    <Iconify icon="solar:trash-bin-trash-bold" width={18} />
                  </IconButton>
                </Stack>
                <TextField
                  label={t('prompts.promptBody')}
                  value={prompt.body}
                  onChange={(e) => updatePrompt(prompt.id, { body: e.target.value })}
                  size="small"
                  fullWidth
                  multiline
                  minRows={3}
                />
              </Stack>
            </Card>
          ))}
        </Stack>
      )}
    </DashboardContent>
  );
}
