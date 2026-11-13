import { paths } from 'src/routes/paths';

// ----------------------------------------------------------------------
// Sidebar group for the back-office. Returned only after the server said
// the person may use it; anything else gives no group (nothing to flash).

export function backOfficeNavGroups({ allowed, t, icon }) {
  if (allowed !== true) return [];

  return [
    {
      subheader: t('subheaders.admin'),
      items: [
        {
          title: t('items.backOffice'),
          path: paths.backOffice.root,
          icon,
          // Stay open and highlighted on every /back-office page.
          deepMatch: true,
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
