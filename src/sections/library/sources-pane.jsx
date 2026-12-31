import { useMemo, useState, useDeferredValue } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { ALL, visibleSources } from './library-model';

// ----------------------------------------------------------------------

const STEP = 60;

/** The user's files: to read, and to hand over to Mirza. `onGive` is missing without an agent. */
export function SourcesPane({ data, libraryName, onOpen, onGive, locale }) {
  const { t } = useTranslate();
  const [library, setLibrary] = useState(ALL);
  const [search, setSearch] = useState('');
  const words = useDeferredValue(search);
  const inLibrary = useMemo(() => visibleSources(data.sources, { library }), [data, library]);
  const sources = useMemo(() => visibleSources(inLibrary, { search: words }), [inLibrary, words]);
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
          setSearch(event.target.value);
        }}
        placeholder={t('libraryPage.search')}
        slotProps={{ htmlInput: { 'aria-label': t('libraryPage.search') } }}
      />
      {data.libraries.length > 1 && (
        <TextField
          select
          size="small"
          value={library}
          onChange={(event) => {
            setShown(STEP);
            setLibrary(event.target.value);
          }}
          slotProps={{
            select: { SelectDisplayProps: { 'aria-label': t('libraryPage.libraries') } },
          }}
        >
          <MenuItem value={ALL}>{t('libraryPage.all')}</MenuItem>
          {data.libraries.map((l) => (
            <MenuItem key={l.id} value={l.id}>
              {libraryName(l)}
            </MenuItem>
          ))}
        </TextField>
      )}

      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', overflowY: 'auto', flexGrow: 1 }}>
        {sources.slice(0, shown).map((source) => {
          const name = source.title || source.url || t('libraryPage.untitled');
          const ready = source.state === 'text_ready';
          return (
            <Box
              component="li"
              key={source.id}
              sx={{ display: 'flex', borderTop: 1, borderColor: 'divider' }}
            >
              <ButtonBase
                onClick={() => onOpen(source.id)}
                sx={{ py: 1, px: 0.5, flexGrow: 1, minWidth: 0, textAlign: 'start' }}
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
              {onGive && ready && (
                <Tooltip title={t('libraryPage.giveShort')}>
                  <IconButton
                    size="small"
                    aria-label={t('libraryPage.give', { name })}
                    onClick={() => onGive({ id: source.id, name })}
                    sx={{ alignSelf: 'center' }}
                  >
                    <Iconify width={18} icon="mingcute:add-line" />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
          );
        })}
        {!sources.length && (
          <Typography component="li" variant="body2" color="text.secondary" sx={{ py: 3 }}>
            {t(inLibrary.length ? 'libraryPage.noMatch' : 'libraryPage.empty')}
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
