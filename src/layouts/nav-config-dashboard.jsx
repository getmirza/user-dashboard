import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { SvgColor } from 'src/components/svg-color';

import { BACK_OFFICE_SECTIONS } from 'src/sections/back-office/sections';

import { useAuthContext } from 'src/auth/hooks';
import { canSeeBackOffice } from 'src/auth/utils/back-office-access';

// ----------------------------------------------------------------------

const icon = (name) => <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />;
const componentIcon = (name) => (
  <SvgColor src={`${CONFIG.assetsDir}/assets/icons/components/${name}.svg`} />
);

const ICONS = {
  dashboard: icon('ic-dashboard'),
  folder: icon('ic-folder'),
  file: icon('ic-file'),
  banking: icon('ic-banking'),
  user: icon('ic-user'),
  image: componentIcon('ic-extra-image'),
  booking: icon('ic-booking'),
  chat: icon('ic-chat'),
};

// ----------------------------------------------------------------------

export function useNavData() {
  const { t } = useTranslate('navbar');
  const { user } = useAuthContext();

  // Admins only: the back-office pages, one item each.
  const backOffice = canSeeBackOffice(user)
    ? [
        {
          subheader: t('subheaders.backOffice'),
          items: [
            {
              title: t('items.backOffice'),
              path: paths.backOffice.root,
              icon: ICONS.dashboard,
              deepMatch: true,
              // Same list as the tabs at the top of each back-office page.
              children: BACK_OFFICE_SECTIONS.map((s) => ({
                title: t(`items.${s.navKey}`),
                path: s.path,
              })),
            },
          ],
        },
      ]
    : [];

  return [
    {
      subheader: t('subheaders.overview'),
      items: [
        {
          title: t('items.home'),
          path: paths.dashboard.root,
          icon: ICONS.dashboard,
        },
        // Trial: shown only in a build that knows the agent's address.
        ...(CONFIG.agentUrl
          ? [{ title: t('items.library'), path: paths.dashboard.library, icon: ICONS.file }]
          : []),
        {
          title: t('items.myFiles'),
          path: paths.dashboard.files.root,
          icon: ICONS.folder,
        },
      ],
    },
    {
      subheader: t('subheaders.ai'),
      items: [
        {
          title: t('items.imageToText'),
          path: paths.dashboard.ai.ocr,
          icon: ICONS.image,
        },
        {
          title: t('items.voice'),
          path: paths.dashboard.ai.voice,
          icon: ICONS.booking,
        },
        {
          title: t('items.dictate'),
          path: paths.dashboard.ai.dictate,
          icon: ICONS.chat,
        },
      ],
    },
    {
      subheader: t('subheaders.account'),
      items: [
        {
          title: t('items.profile'),
          path: paths.dashboard.profile,
          icon: ICONS.user,
          // Parent stays open on any /dashboard/account/{profile,security,api-keys} page.
          deepMatch: true,
          children: [
            { title: t('items.profileInfo'), path: paths.dashboard.profile },
            { title: t('items.security'), path: paths.dashboard.security },
            { title: t('items.apiKeys'), path: paths.dashboard.apiKeys },
          ],
        },
        {
          title: t('items.myPrompts'),
          path: paths.dashboard.prompts,
          icon: ICONS.file,
        },
        {
          title: t('items.billing'),
          path: paths.dashboard.billing,
          icon: ICONS.banking,
        },
        {
          title: t('items.settings'),
          path: paths.dashboard.settings,
          icon: ICONS.dashboard,
        },
      ],
    },
    ...backOffice,
  ];
}
