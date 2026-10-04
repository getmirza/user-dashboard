'use client';

import { NotificationsDrawer } from './notifications-drawer';

// ----------------------------------------------------------------------

/**
 * Header notification control — loads from notification.uln.me.
 * Kept as NotificationBell for layout import stability.
 */
export function NotificationBell({ sx }) {
  return (
    <NotificationsDrawer sx={[{ width: 36, height: 36 }, ...(Array.isArray(sx) ? sx : [sx])]} />
  );
}
