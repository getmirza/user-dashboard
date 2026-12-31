import { toast } from 'sonner';
import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';

import { track } from 'src/lib/track';
import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

const EXAMPLES = ['minutes', 'evening'];

function Order({ order, onSwitch }) {
  const { t } = useTranslate();
  const [saving, setSaving] = useState(false);
  const on = order.state === 'on';

  const change = async () => {
    setSaving(true);
    try {
      await onSwitch(order.id, !on);
      track('agent_order_switched', { on: !on, ok: true });
    } catch {
      track('agent_order_switched', { on: !on, ok: false });
      toast.error(t('libraryPage.notSent'));
    }
    setSaving(false);
  };

  return (
    <Box component="li" sx={{ py: 1.25, borderTop: 1, borderColor: 'divider' }}>
      <Stack direction="row" alignItems="flex-start" spacing={1}>
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography variant="subtitle2">{order.when}</Typography>
          <Typography variant="body2" dir="auto" sx={{ overflowWrap: 'anywhere' }}>
            {order.task}
          </Typography>
        </Box>
        <Switch
          size="small"
          checked={on}
          disabled={saving}
          onChange={change}
          slotProps={{ input: { 'aria-label': `${order.when}: ${order.task}` } }}
        />
      </Stack>
      <Typography variant="caption" color={order.why ? 'error' : 'text.secondary'} component="div">
        {order.why === 'no_credit' && t('libraryPage.orders.noCredit')}
        {!order.why && !order.last && t('libraryPage.orders.notYet')}
        {!order.why && order.last && (
          <>
            {t(
              `libraryPage.orders.last.${order.last.reason === 'switched_off' ? 'switchedOff' : order.last.state}`
            )}
            {order.last.title && (
              <>
                : <bdi>{order.last.title}</bdi>
              </>
            )}
          </>
        )}
      </Typography>
    </Box>
  );
}

/** What Mirza does by itself: seen here, and switched off here. */
export function OrdersPane({ agent, onExample }) {
  const { t } = useTranslate();
  const { orders, ordersLeft } = agent;

  if (!orders?.length) {
    return (
      <Stack spacing={1} alignItems="flex-start">
        <Typography variant="body2" color="text.secondary">
          {t('libraryPage.orders.none')}
        </Typography>
        {EXAMPLES.map((id) => (
          <Button
            key={id}
            size="small"
            variant="outlined"
            color="inherit"
            onClick={() => onExample(t(`libraryPage.orders.examples.${id}`))}
            sx={{ textAlign: 'start' }}
          >
            {t(`libraryPage.orders.examples.${id}`)}
          </Button>
        ))}
      </Stack>
    );
  }
  return (
    <>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {orders.map((order) => (
          <Order key={order.id} order={order} onSwitch={agent.switchOrder} />
        ))}
      </Box>
      {ordersLeft === 0 && (
        <Typography variant="caption" color="text.secondary">
          {t('libraryPage.orders.limit')}
        </Typography>
      )}
    </>
  );
}
