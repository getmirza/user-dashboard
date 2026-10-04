import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { SvgColor } from 'src/components/svg-color';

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
  colors: componentIcon('ic-colors'),
  lock: icon('ic-lock'),
  key: icon('ic-parameter'),
};

// ----------------------------------------------------------------------

export function useNavData() {
  const { t } = useTranslate('navbar');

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
      ],
    },
    {
      subheader: t('subheaders.account'),
      items: [
        {
          title: t('items.profile'),
          path: paths.dashboard.profile,
          icon: ICONS.user,
        },
        {
          title: t('items.security'),
          path: paths.dashboard.security,
          icon: ICONS.lock,
        },
        {
          title: t('items.apiKeys'),
          path: paths.dashboard.apiKeys,
          icon: ICONS.key,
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
        {
          title: t('items.design'),
          path: paths.brand,
          icon: ICONS.colors,
        },
      ],
    },
  ];
}
