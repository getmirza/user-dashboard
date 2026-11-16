import { varAlpha } from 'minimal-shared/utils';

import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------
// Sidebar group for the back-office. Returned only after the server said
// the person may use it; anything else gives no group (nothing to flash).

export function backOfficeNavGroups({ allowed, t, icon }) {
  if (allowed !== true) return [];

  return [
    {
      items: [
        {
          title: t('items.backOffice'),
          path: paths.backOffice.root,
          icon,
          // Stay open and highlighted on every /back-office page.
          deepMatch: true,
          // Dark theme: lighter inactive rows and a stronger open/active row.
          // Set here, on this entry only, so no other menu item changes.
          sx: (theme) =>
            theme.applyStyles('dark', {
              '--nav-item-color': theme.vars.palette.grey[400],
              '--nav-item-root-open-bg': varAlpha(theme.vars.palette.grey['500Channel'], 0.16),
              '--nav-item-sub-active-bg': varAlpha(theme.vars.palette.grey['500Channel'], 0.16),
            }),
          children: [
            { title: t('items.backOfficeSummary'), path: paths.backOffice.root, deepMatch: false },
            { title: t('items.backOfficeUsers'), path: paths.backOffice.users, deepMatch: true },
            { title: t('items.backOfficeTasks'), path: paths.backOffice.tasks, deepMatch: true },
            {
              title: t('items.backOfficeBenchmarks'),
              path: paths.backOffice.benchmarks,
              deepMatch: true,
            },
          ],
        },
      ],
    },
  ];
}
