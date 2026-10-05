import { Controller, useFormContext } from 'react-hook-form';
import { transformValue, transformValueOnBlur, transformValueOnChange } from 'minimal-shared/utils';

import TextField from '@mui/material/TextField';

import { toEnglishDigits } from 'src/utils/digits';

// ----------------------------------------------------------------------

export function RHFTextField({ name, helperText, slotProps, type = 'text', ...other }) {
  const { control } = useFormContext();

  const isNumberType = type === 'number';

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          fullWidth
          value={isNumberType ? transformValue(field.value) : field.value}
          onChange={(event) => {
            // Persian/Arabic digits are accepted and stored as ASCII.
            const raw = toEnglishDigits(event.target.value);
            const transformedValue = isNumberType ? transformValueOnChange(raw) : raw;

            field.onChange(transformedValue);
          }}
          onBlur={(event) => {
            const raw = toEnglishDigits(event.target.value);
            const transformedValue = isNumberType ? transformValueOnBlur(raw) : raw;

            field.onChange(transformedValue);
          }}
          type={isNumberType ? 'text' : type}
          error={!!error}
          helperText={error?.message ?? helperText}
          slotProps={{
            ...slotProps,
            htmlInput: {
              ...slotProps?.htmlInput,
              ...(isNumberType && {
                inputMode: 'decimal',
                pattern: '[0-9]*\\.?[0-9]*',
              }),
              autoComplete: 'new-password', // Disable autocomplete and autofill
            },
          }}
          {...other}
        />
      )}
    />
  );
}
