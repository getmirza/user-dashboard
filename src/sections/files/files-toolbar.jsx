import { useId } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { SIZES, DATES } from './file-rows';

// ----------------------------------------------------------------------

const SORTS = [
  'date_desc',
  'date_asc',
  'name_asc',
  'name_desc',
  'size_desc',
  'size_asc',
  'type_asc',
  'type_desc',
];

function Select({ label, value, options, emptyLabel, onChange, sx }) {
  // Without an id MUI does not tie the label to the select.
  const id = useId();

  return (
    <TextField
      select
      id={id}
      size="small"
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
      sx={[{ minWidth: 128 }, sx]}
    >
      {emptyLabel && <MenuItem value="">{emptyLabel}</MenuItem>}
      {options.map(([key, text]) => (
        <MenuItem key={key} value={key}>
          {text}
        </MenuItem>
      ))}
    </TextField>
  );
}

/** Search, filters, grouping and (on small screens) sorting. */
export function FilesToolbar({ view, onChange, onClear, filtered, types, groups }) {
  const { t } = useTranslate();

  return (
    <Box
      sx={{
        p: 2,
        gap: 1.5,
        display: 'grid',
        alignItems: 'center',
        gridTemplateColumns: { xs: '1fr 1fr', md: 'minmax(160px, 1fr) repeat(4, auto) auto' },
      }}
    >
      <TextField
        size="small"
        value={view.search}
        onChange={(event) => onChange({ search: event.target.value })}
        placeholder={t('filesPage.search')}
        slotProps={{
          htmlInput: { 'aria-label': t('filesPage.search') },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Iconify icon="eva:search-fill" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ gridColumn: { xs: '1 / -1', md: 'auto' } }}
      />
      <Select
        label={t('filesPage.type')}
        value={view.type}
        emptyLabel={t('filesPage.any')}
        options={types.map((key) => [key, t(`filesPage.types.${key}`)])}
        onChange={(type) => onChange({ type })}
      />
      <Select
        label={t('filesPage.size')}
        value={view.size}
        emptyLabel={t('filesPage.any')}
        options={SIZES.map((key) => [key, t(`filesPage.sizes.${key}`)])}
        onChange={(size) => onChange({ size })}
      />
      <Select
        label={t('filesPage.date')}
        value={view.date}
        emptyLabel={t('filesPage.any')}
        options={DATES.map((key) => [key, t(`filesPage.dates.${key}`)])}
        onChange={(date) => onChange({ date })}
      />
      <Select
        label={t('filesPage.groupBy')}
        value={view.groupBy}
        emptyLabel={t('filesPage.noGroup')}
        options={groups.map((key) => [key, t(`filesPage.${key}`)])}
        onChange={(groupBy) => onChange({ groupBy })}
      />
      {/* Wide screens sort from the table head. */}
      <Select
        label={t('filesPage.sortBy')}
        value={`${view.sortBy}_${view.sortDir}`}
        options={SORTS.map((key) => [key, t(`filesPage.sort.${key}`)])}
        onChange={(value) => {
          const [sortBy, sortDir] = value.split('_');
          onChange({ sortBy, sortDir });
        }}
        sx={{ display: { md: 'none' } }}
      />
      {filtered && (
        <Button size="small" onClick={onClear}>
          {t('filesPage.clear')}
        </Button>
      )}
    </Box>
  );
}
