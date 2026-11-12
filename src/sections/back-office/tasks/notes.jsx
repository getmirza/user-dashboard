'use client';

import { toast } from 'sonner';
import { useState } from 'react';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { addTaskNote } from 'src/lib/toolkit/backoffice';

import { fmtDateTime } from '../format';
import { labelOf, RATING_OPTIONS } from '../labels';
import { monoLtr, ApiErrorAlert } from '../components';

// ----------------------------------------------------------------------
// Admin notes on one task. Limits follow the API (app/apps/backoffice/schemas.py).

const MAX_NOTE = 2000;
const MAX_TAG = 32;
const MAX_TAGS = 10;

export function AdminNotes({ notes = [] }) {
  if (notes.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        هنوز یادداشتی ثبت نشده است.
      </Typography>
    );
  }
  return (
    <Stack spacing={1.5}>
      {notes.map((item) => (
        <Stack key={item.id} spacing={0.5}>
          <Stack direction="row" gap={1} alignItems="center" flexWrap="wrap">
            <Typography variant="caption" color="text.secondary">
              {fmtDateTime(item.created_at)}
            </Typography>
            <Typography variant="caption" sx={monoLtr} color="text.secondary">
              {item.admin_user_id}
            </Typography>
            {item.rating !== null && item.rating !== undefined && (
              <Chip
                size="small"
                color={item.rating > 0 ? 'success' : item.rating < 0 ? 'error' : 'default'}
                label={labelOf(RATING_OPTIONS, item.rating)}
              />
            )}
          </Stack>
          {item.note && (
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
              {item.note}
            </Typography>
          )}
          {item.tags?.length > 0 && (
            <Stack direction="row" gap={0.5} flexWrap="wrap">
              {item.tags.map((tag) => (
                <Chip key={tag} size="small" variant="outlined" label={tag} />
              ))}
            </Stack>
          )}
        </Stack>
      ))}
    </Stack>
  );
}

export function NoteForm({ taskType, uid, onSaved }) {
  const [rating, setRating] = useState(null);
  const [note, setNote] = useState('');
  const [tags, setTags] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const trimmedNote = note.trim();
  const cleanTags = tags.map((tag) => String(tag).trim()).filter(Boolean);
  const hasContent = rating !== null || trimmedNote.length > 0 || cleanTags.length > 0;
  const noteTooLong = trimmedNote.length > MAX_NOTE;
  const tagTooLong = cleanTags.some((tag) => tag.length > MAX_TAG);
  const tooManyTags = cleanTags.length > MAX_TAGS;
  const canSave = hasContent && !noteTooLong && !tagTooLong && !tooManyTags && !saving;

  const submit = async (event) => {
    event.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      const saved = await addTaskNote(taskType, uid, {
        rating,
        note: trimmedNote,
        tags: cleanTags,
      });
      setRating(null);
      setNote('');
      setTags([]);
      toast.success('یادداشت ثبت شد');
      onSaved?.(saved);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack component="form" onSubmit={submit} spacing={2} noValidate>
      <Stack spacing={0.75}>
        <Typography variant="body2" color="text.secondary">
          ارزیابی (اختیاری)
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={rating}
          onChange={(_, value) => setRating(value)}
          aria-label="ارزیابی"
        >
          {RATING_OPTIONS.map((option) => (
            <ToggleButton key={option.value} value={option.value}>
              {option.label}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Stack>

      <TextField
        label="یادداشت"
        multiline
        minRows={3}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        error={noteTooLong}
        helperText={`${note.length} از ${MAX_NOTE} نویسه`}
      />

      <Autocomplete
        multiple
        freeSolo
        options={[]}
        value={tags}
        onChange={(_, value) => setTags(value)}
        renderTags={(value, getTagProps) =>
          value.map((tag, index) => (
            <Chip
              size="small"
              variant="outlined"
              label={tag}
              {...getTagProps({ index })}
              key={`${tag}-${index}`}
            />
          ))
        }
        renderInput={(params) => (
          <TextField
            {...params}
            label="برچسب‌ها"
            placeholder="بعد از هر برچسب Enter بزنید"
            error={tagTooLong || tooManyTags}
            helperText={
              tooManyTags
                ? `حداکثر ${MAX_TAGS} برچسب`
                : tagTooLong
                  ? `هر برچسب حداکثر ${MAX_TAG} نویسه`
                  : `حداکثر ${MAX_TAGS} برچسب`
            }
          />
        )}
      />

      <ApiErrorAlert error={error} writing />

      <Stack direction="row" justifyContent="flex-end">
        <Button type="submit" variant="contained" disabled={!canSave}>
          {saving ? 'در حال ثبت…' : 'ثبت یادداشت'}
        </Button>
      </Stack>
    </Stack>
  );
}
