import { test, expect } from 'bun:test';

import { taskListParams } from 'src/lib/toolkit/backoffice-params';

import {
  refundCounts,
  refundOption,
  rowsWithRefund,
  refundStateText,
  readRefundFilter,
  REFUND_FILTER_OPTIONS,
} from './refunds';

test('each refund state has a Persian label and a colour', () => {
  expect(refundOption('needs_review')).toMatchObject({ label: 'نیازمند بررسی', color: 'error' });
  expect(refundOption('pending')).toMatchObject({ label: 'در انتظار بازپرداخت', color: 'warning' });
  expect(refundOption('refunded')).toMatchObject({ label: 'بازپرداخت شد', color: 'success' });
  expect(refundOption(null)).toBeUndefined();
  expect(refundOption('something_new')).toBeUndefined();
});

test('the filter offers only the two states a person acts on', () => {
  expect(REFUND_FILTER_OPTIONS.map((o) => o.value)).toEqual(['pending', 'needs_review']);
});

test('refund text shows the allowlisted error code next to the state', () => {
  expect(refundStateText('needs_review', 'refund_conflict')).toBe(
    'نیازمند بررسی (refund_conflict)'
  );
  expect(refundStateText('pending', null)).toBe('در انتظار بازپرداخت');
  expect(refundStateText(null, null)).toBe('—');
  // An unknown future state is shown as is, not hidden.
  expect(refundStateText('on_hold', null)).toBe('on_hold');
});

test('summary counts read the API refunds block; a missing block is not zero', () => {
  expect(refundCounts({ refunds: { pending: 3, needs_review: 1 } })).toEqual({
    pending: 3,
    needs_review: 1,
  });
  expect(refundCounts({ refunds: { pending: 2 } })).toEqual({ pending: 2, needs_review: 0 });
  // An older server sends no block: we must not claim "0 waiting".
  expect(refundCounts({})).toBeNull();
  expect(refundCounts(null)).toBeNull();
});

test('the filter from the address accepts only known states', () => {
  expect(readRefundFilter('pending')).toBe('pending');
  expect(readRefundFilter('needs_review')).toBe('needs_review');
  expect(readRefundFilter('refunded')).toBe('');
  expect(readRefundFilter('<script>')).toBe('');
  expect(readRefundFilter(null)).toBe('');
});

test('rows are filtered on the page too, in case the server ignores the filter', () => {
  const rows = [
    { uid: 'a', refund_state: 'pending' },
    { uid: 'b', refund_state: null },
    { uid: 'c', refund_state: 'needs_review' },
  ];
  expect(rowsWithRefund(rows, 'pending').map((r) => r.uid)).toEqual(['a']);
  expect(rowsWithRefund(rows, '').map((r) => r.uid)).toEqual(['a', 'b', 'c']);
  expect(rowsWithRefund(undefined, 'pending')).toEqual([]);
});

test('taskListParams sends the refund filter as refund_state', () => {
  expect(taskListParams({ refundState: 'needs_review', limit: 50 })).toEqual({
    refund_state: 'needs_review',
    limit: 50,
  });
  expect(taskListParams({ refundState: '' })).toEqual({});
});
