import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { SvgColor } from 'src/components/svg-color';

import { backOfficeNavGroups } from './backoffice-nav';
import { useBackofficeAccess } from './use-backoffice-access';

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
  lock: icon('ic-lock'),
};

// ----------------------------------------------------------------------

export function useNavData() {
  const { t } = useTranslate('navbar');
  const backOfficeAllowed = useBackofficeAccess();

  return [
    {
      subheader: t('subheaders.overview'),
      items: [
        {
          title: t('items.home'),
          path: paths.dashboard.root,
          icon: ICONS.dashboard,
        },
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
    // Shown only after the server confirmed back-office access.
    ...backOfficeNavGroups({ allowed: backOfficeAllowed, t, icon: ICONS.lock }),
  ];
}
