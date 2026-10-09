'use client';

import { useState } from 'react';

import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Slider from '@mui/material/Slider';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';

import { useTranslate } from 'src/locales';

import { clampAmount, estimateCoins, CALCULATOR_KINDS } from './pricing-utils';

// ----------------------------------------------------------------------

export function CoinCalculator() {
  const { t, currentLang } = useTranslate();
  const locale = currentLang?.value === 'en' ? 'en-US' : 'fa-IR';
  const [kind, setKind] = useState('stt');
  const [amount, setAmount] = useState(CALCULATOR_KINDS.stt.defaultAmount);

  const { max } = CALCULATOR_KINDS[kind];
  const coins = estimateCoins(amount);

  const handleKind = (_, next) => {
    if (!next) return;
    setKind(next);
    setAmount(CALCULATOR_KINDS[next].defaultAmount);
  };

  return (
    <Card sx={{ p: { xs: 3, md: 4 } }}>
      <Stack spacing={3}>
        <Stack spacing={0.5}>
          <Typography component="h2" variant="h4">
            {t('pricingPage.calculator.title')}
          </Typography>
          <Typography color="text.secondary">{t('pricingPage.calculator.subtitle')}</Typography>
        </Stack>

        <ToggleButtonGroup
          exclusive
          fullWidth
          size="small"
          value={kind}
          onChange={handleKind}
          aria-label={t('pricingPage.calculator.kind')}
        >
          {Object.keys(CALCULATOR_KINDS).map((key) => (
            <ToggleButton key={key} value={key}>
              {t(`pricingPage.calculator.kinds.${key}`)}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Stack direction="row" spacing={3} alignItems="center">
          <Slider
            min={0}
            max={max}
            value={amount}
            onChange={(_, value) => setAmount(clampAmount(value, max))}
            aria-label={t('pricingPage.calculator.amount')}
          />
          <TextField
            size="small"
            type="number"
            value={amount}
            onChange={(event) => setAmount(clampAmount(event.target.value, max))}
            label={t(`pricingPage.calculator.units.${kind}`)}
            slotProps={{ htmlInput: { min: 0, max, inputMode: 'numeric' } }}
            sx={{ width: 130, flexShrink: 0 }}
          />
        </Stack>

        <Stack spacing={0.5} aria-live="polite">
          <Typography variant="overline" color="text.disabled">
            {t('pricingPage.calculator.result')}
          </Typography>
          <Typography component="p" variant="h2" color="primary.main">
            {t('pricingPage.calculator.coins', { count: coins.toLocaleString(locale) })}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {t('pricingPage.calculator.note')}
          </Typography>
        </Stack>
      </Stack>
    </Card>
  );
}
