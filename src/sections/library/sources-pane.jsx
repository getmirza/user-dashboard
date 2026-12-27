import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { MAX_PICKED } from './library-model';

// ----------------------------------------------------------------------

const STEP = 60;

export function SourcesPane({
  sources,
  total,
  search,
  onSearch,
  picked,
  onPick,
  onClear,
  canPick,
  onOpen,
  locale,
}) {
  const { t } = useTranslate();
  const [shown, setShown] = useState(STEP);
  const number = new Intl.NumberFormat(locale);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });

  return (
    <Stack spacing={1.5} sx={{ minHeight: 0, height: 1 }}>
      <TextField
        size="small"
        fullWidth
        value={search}
        onChange={(event) => {
          setShown(STEP);
          onSearch(event.target.value);
        }}
        placeholder={t('libraryPage.search')}
        slotProps={{ htmlInput: { 'aria-label': t('libraryPage.search') } }}
      />

      {picked.size > 0 && (
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography variant="body2">
            {t('libraryPage.picked', { n: number.format(picked.size) })}
          </Typography>
          <Button size="small" onClick={onClear}>
            {t('libraryPage.clear')}
          </Button>
        </Stack>
      )}

      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', overflowY: 'auto', flexGrow: 1 }}>
        {sources.slice(0, shown).map((source) => {
          const name = source.title || source.url || t('libraryPage.untitled');
          const ready = source.state === 'text_ready';
          const on = picked.has(source.id);
          return (
            <Box
              component="li"
              key={source.id}
              sx={{ display: 'flex', borderTop: 1, borderColor: 'divider' }}
            >
              {canPick && (
                <Checkbox
                  size="small"
                  checked={on}
                  disabled={!ready || (!on && picked.size >= MAX_PICKED)}
                  onChange={() => onPick(source.id)}
                  slotProps={{ input: { 'aria-label': t('libraryPage.pick', { name }) } }}
                  sx={{ alignSelf: 'flex-start' }}
                />
              )}
              <ButtonBase
                onClick={() => onOpen(source.id)}
                sx={{ py: 1, px: canPick ? 0 : 0.5, flexGrow: 1, minWidth: 0, textAlign: 'start' }}
              >
                <Box sx={{ width: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap title={name}>
                    <bdi>{name}</bdi>
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap component="div">
                    {[
                      t(`libraryPage.kinds.${source.kind}`),
                      source.duration_ms >= 60_000 &&
                        t('libraryPage.minutes', {
                          n: number.format(Math.round(source.duration_ms / 60_000)),
                        }),
                      date.format(new Date(source.created_at)),
                      !ready && t(`libraryPage.states.${source.state}`),
                    ]
                      .filter(Boolean)
                      .join(t('libraryPage.comma'))}
                  </Typography>
                </Box>
              </ButtonBase>
            </Box>
          );
        })}
        {!sources.length && (
          <Typography component="li" variant="body2" color="text.secondary" sx={{ py: 3 }}>
            {t(total ? 'libraryPage.noMatch' : 'libraryPage.empty')}
          </Typography>
        )}
        {sources.length > shown && (
          <li>
            <Button fullWidth onClick={() => setShown(shown + STEP)}>
              {t('libraryPage.more', { n: number.format(sources.length - shown) })}
            </Button>
          </li>
        )}
      </Box>
    </Stack>
  );
}
