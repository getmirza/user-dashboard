'use client';

import { merge } from 'es-toolkit';
import { useBoolean } from 'minimal-shared/hooks';

import Box from '@mui/material/Box';
import { useTheme } from '@mui/material/styles';
import { iconButtonClasses } from '@mui/material/IconButton';

import { UI_CONFIG } from 'src/global-config';
import { allLangs, languages as supportedLangs } from 'src/locales';

import { Logo } from 'src/components/logo';
import { AiChatProvider } from 'src/components/ai-chat';
import { useSettingsContext } from 'src/components/settings';

import { useMockedUser } from 'src/auth/hooks';

import { NavMobile } from './nav-mobile';
import { VerticalDivider } from './content';
import { NavVertical } from './nav-vertical';
import { NavHorizontal } from './nav-horizontal';
import { Searchbar } from '../components/searchbar';
import { useNavData } from '../nav-config-dashboard';
import { MenuButton } from '../components/menu-button';
import { BalanceChip } from '../components/balance-chip';
import { ProfilePopover } from '../components/profile-popover';
import { LanguagePopover } from '../components/language-popover';
import { ThemeModeToggle } from '../components/theme-mode-toggle';
import { NotificationBell } from '../components/notification-bell';
import { WorkspacesPopover } from '../components/workspaces-popover';
import { dashboardLayoutVars, dashboardNavColorVars } from './css-vars';
import { MainSection, layoutClasses, HeaderSection, LayoutSection } from '../core';

// ----------------------------------------------------------------------

// Only offer languages i18next is actually configured to serve
// (locales-config.js's `languages`) -- allLangs also lists a few
// template locales (fr/vi/cn/ar) that aren't wired up yet.
const langPopoverData = allLangs.filter((lang) => supportedLangs.includes(lang.value));

export function DashboardLayout({ sx, cssVars, children, slotProps, layoutQuery = 'lg' }) {
  return (
    <AiChatProvider>
      <DashboardLayoutShell
        sx={sx}
        cssVars={cssVars}
        layoutQuery={layoutQuery}
        slotProps={slotProps}
      >
        {children}
      </DashboardLayoutShell>
    </AiChatProvider>
  );
}

function DashboardLayoutShell({ sx, cssVars, children, slotProps, layoutQuery = 'lg' }) {
  const theme = useTheme();
  const { user } = useMockedUser();
  const settings = useSettingsContext();

  const navVars = dashboardNavColorVars(theme, settings.state.navColor, settings.state.navLayout);
  const { value: mobileNavOpen, onFalse: onMobileNavClose, onTrue: onMobileNavOpen } = useBoolean();

  const dashboardNavData = useNavData();
  const navData = slotProps?.nav?.data ?? dashboardNavData;
  const isNavMini = settings.state.navLayout === 'mini';
  const isNavHorizontal = settings.state.navLayout === 'horizontal';
  const isNavVertical = isNavMini || settings.state.navLayout === 'vertical';
  const canDisplayItemByRole = (allowedRoles) => !allowedRoles?.includes(user?.role);

  // ── Header ──────────────────────────────────────────────────────────

  const renderHeader = () => {
    const headerSlotProps = {
      container: {
        maxWidth: false,
        sx: {
          ...(isNavVertical && { px: { [layoutQuery]: 5 } }),
          ...(isNavHorizontal && {
            bgcolor: 'var(--layout-nav-bg)',
            height: { [layoutQuery]: 'var(--layout-nav-horizontal-height)' },
            [`& .${iconButtonClasses.root}`]: { color: 'var(--layout-nav-text-secondary-color)' },
          }),
        },
      },
    };

    const headerSlots = {
      topArea: null,
      bottomArea: isNavHorizontal ? (
        <NavHorizontal
          data={navData}
          layoutQuery={layoutQuery}
          cssVars={navVars.section}
          checkPermissions={canDisplayItemByRole}
        />
      ) : null,
      leftArea: (
        <>
          <MenuButton
            onClick={onMobileNavOpen}
            sx={{ mr: 1, ml: -1, [theme.breakpoints.up(layoutQuery)]: { display: 'none' } }}
          />
          <NavMobile
            data={navData}
            open={mobileNavOpen}
            onClose={onMobileNavClose}
            cssVars={navVars.section}
            checkPermissions={canDisplayItemByRole}
          />
          {isNavHorizontal && (
            <Logo
              sx={{
                display: 'none',
                [theme.breakpoints.up(layoutQuery)]: { display: 'inline-flex' },
              }}
            />
          )}
          {isNavHorizontal && (
            <VerticalDivider sx={{ [theme.breakpoints.up(layoutQuery)]: { display: 'flex' } }} />
          )}
          {UI_CONFIG.workspaces ? (
            <WorkspacesPopover
              sx={{
                ml: { xs: 0.5, [layoutQuery]: 0 },
                maxWidth: { xs: 160, sm: 220 },
              }}
            />
          ) : null}
        </>
      ),
      rightArea: (
        // Only the balance may shrink (its text cuts off with «…»); every
        // button keeps its size, so nothing is pushed off a phone screen.
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 0.5, sm: 1 },
            minWidth: 0,
            '& > *:not([data-shrink])': { flexShrink: 0 },
          }}
        >
          <Searchbar data={navData} />
          <LanguagePopover data={langPopoverData} />
          <ThemeModeToggle sx={{ width: 40, height: 40, border: 'none' }} />
          <Box data-shrink sx={{ display: 'flex', minWidth: 0, flexShrink: 1 }}>
            <BalanceChip />
          </Box>
          <NotificationBell />
          <ProfilePopover />
        </Box>
      ),
    };

    return (
      <HeaderSection
        layoutQuery={layoutQuery}
        disableElevation={isNavVertical}
        {...slotProps?.header}
        slots={{ ...headerSlots, ...slotProps?.header?.slots }}
        slotProps={merge(headerSlotProps, slotProps?.header?.slotProps ?? {})}
        sx={slotProps?.header?.sx}
      />
    );
  };

  // ── Sidebar ──────────────────────────────────────────────────────────

  const renderSidebar = () => (
    <NavVertical
      data={navData}
      isNavMini={isNavMini}
      layoutQuery={layoutQuery}
      cssVars={navVars.section}
      checkPermissions={canDisplayItemByRole}
      onToggleNav={() =>
        settings.setField(
          'navLayout',
          settings.state.navLayout === 'vertical' ? 'mini' : 'vertical'
        )
      }
    />
  );

  // ── Main ─────────────────────────────────────────────────────────────

  return (
    <LayoutSection
      headerSection={renderHeader()}
      sidebarSection={isNavHorizontal ? null : renderSidebar()}
      footerSection={null}
      cssVars={{ ...dashboardLayoutVars(theme), ...navVars.layout, ...cssVars }}
      sx={[
        {
          [`& .${layoutClasses.sidebarContainer}`]: {
            [theme.breakpoints.up(layoutQuery)]: {
              pl: isNavMini ? 'var(--layout-nav-mini-width)' : 'var(--layout-nav-vertical-width)',
              transition: theme.transitions.create(['padding-left'], {
                easing: 'var(--layout-transition-easing)',
                duration: 'var(--layout-transition-duration)',
              }),
            },
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <MainSection {...slotProps?.main}>{children}</MainSection>
    </LayoutSection>
  );
}
