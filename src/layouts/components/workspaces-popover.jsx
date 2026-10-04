'use client';

import { toast } from 'sonner';
import { usePopover } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';

import { useTranslate } from 'src/locales';
import {
  ussoWorkspacesMine,
  ussoWorkspaceLogin,
  ussoCreateWorkspace,
} from 'src/lib/usso/auth';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomPopover } from 'src/components/custom-popover';

import { useAuthContext } from 'src/auth/hooks';

// ----------------------------------------------------------------------
// Real USSO workspaces. Tokens never touch this component -- switching
// relies entirely on the httpOnly-cookie session; ussoWorkspaceLogin()
// only surfaces the Bearer mirror the proxy already exposes for other
// auth flows (see src/lib/usso/auth.js).
// ----------------------------------------------------------------------

export function WorkspacesPopover({ sx, ...other }) {
  const mediaQuery = 'sm';
  const { t } = useTranslate();
  const { user } = useAuthContext();

  const { open, anchorEl, onClose, onOpen } = usePopover();

  const [workspaces, setWorkspaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [switching, setSwitching] = useState(null);
  const [creating, setCreating] = useState(false);
  const [createName, setCreateName] = useState('');
  const [createBusy, setCreateBusy] = useState(false);

  const currentWorkspaceId = user?.workspace_id || null;
  const current = workspaces.find((w) => w.uid === currentWorkspaceId) || null;

  const loadWorkspaces = useCallback(async () => {
    setLoading(true);
    try {
      const items = await ussoWorkspacesMine();
      setWorkspaces(items);
    } catch {
      toast.error(t('workspacesPopover.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  const handleClose = useCallback(() => {
    setCreating(false);
    setCreateName('');
    onClose();
  }, [onClose]);

  const handleChangeWorkspace = useCallback(
    async (workspace) => {
      if (workspace.uid === currentWorkspaceId) {
        handleClose();
        return;
      }
      setSwitching(workspace.uid);
      try {
        await ussoWorkspaceLogin(workspace.uid);
        // Full reload so every page, cache and client re-reads the new
        // workspace's session instead of mixing data from the old one.
        window.location.reload();
      } catch {
        toast.error(t('workspacesPopover.switchFailed'));
      } finally {
        setSwitching(null);
      }
    },
    [currentWorkspaceId, handleClose, t]
  );

  const handleCreateWorkspace = useCallback(async () => {
    const name = createName.trim();
    if (!name || createBusy) return;

    setCreateBusy(true);
    try {
      const created = await ussoCreateWorkspace({ name });
      const uid = created?.uid;
      await loadWorkspaces();
      if (uid) {
        setSwitching(uid);
        await ussoWorkspaceLogin(uid);
        window.location.reload();
        return;
      }
      toast.success(t('workspacesPopover.createSuccess'));
      handleClose();
    } catch (err) {
      toast.error(err?.message || t('workspacesPopover.createFailed'));
    } finally {
      setCreateBusy(false);
      setSwitching(null);
    }
  }, [createName, createBusy, loadWorkspaces, handleClose, t]);

  const buttonBg = {
    height: 1,
    zIndex: -1,
    opacity: 0,
    content: "''",
    borderRadius: 1,
    position: 'absolute',
    visibility: 'hidden',
    bgcolor: 'action.hover',
    width: 'calc(100% + 8px)',
    transition: (theme) =>
      theme.transitions.create(['opacity', 'visibility'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.shorter,
      }),
    ...(open && {
      opacity: 1,
      visibility: 'visible',
    }),
  };

  const busy = switching !== null || createBusy;

  const renderButton = () => (
    <ButtonBase
      disableRipple
      onClick={onOpen}
      sx={[
        {
          py: 0.5,
          gap: { xs: 0.5, [mediaQuery]: 1 },
          '&::before': buttonBg,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <Avatar alt={current?.name} sx={{ width: 24, height: 24 }}>
        {(current?.name || t('workspacesPopover.title')).charAt(0)?.toUpperCase()}
      </Avatar>

      <Box
        component="span"
        sx={{ typography: 'subtitle2', display: { xs: 'none', [mediaQuery]: 'inline-flex' } }}
      >
        {current?.name || t('workspacesPopover.title')}
      </Box>

      <Iconify width={16} icon="carbon:chevron-sort" sx={{ color: 'text.disabled' }} />
    </ButtonBase>
  );

  const renderMenuList = () => (
    <CustomPopover
      open={open}
      anchorEl={anchorEl}
      onClose={handleClose}
      slotProps={{
        arrow: { placement: 'top-left' },
        paper: { sx: { mt: 0.5, ml: -1.55, width: 260 } },
      }}
    >
      <Scrollbar sx={{ maxHeight: 240 }}>
        <MenuList>
          {loading && (
            <MenuItem disabled sx={{ justifyContent: 'center', height: 48 }}>
              <CircularProgress size={20} />
            </MenuItem>
          )}

          {!loading && workspaces.length === 0 && (
            <MenuItem disabled sx={{ height: 48 }}>
              <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                {t('workspacesPopover.empty')}
              </Typography>
            </MenuItem>
          )}

          {workspaces.map((workspace) => (
            <MenuItem
              key={workspace.uid}
              selected={workspace.uid === currentWorkspaceId}
              onClick={() => handleChangeWorkspace(workspace)}
              disabled={busy}
              sx={{ height: 48 }}
            >
              <Avatar alt={workspace.name} sx={{ width: 24, height: 24 }}>
                {workspace.name?.charAt(0)?.toUpperCase()}
              </Avatar>

              <Typography
                noWrap
                component="span"
                variant="body2"
                sx={{ flexGrow: 1, fontWeight: 'fontWeightMedium' }}
              >
                {workspace.name}
              </Typography>

              {switching === workspace.uid && <CircularProgress size={16} />}
            </MenuItem>
          ))}
        </MenuList>
      </Scrollbar>

      <Divider sx={{ borderStyle: 'dashed' }} />

      {creating ? (
        <Stack spacing={1} sx={{ p: 1.5 }}>
          <TextField
            autoFocus
            size="small"
            fullWidth
            label={t('workspacesPopover.createName')}
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleCreateWorkspace();
              }
              if (e.key === 'Escape') {
                setCreating(false);
                setCreateName('');
              }
            }}
            disabled={createBusy}
            inputProps={{ maxLength: 100 }}
          />
          <Stack direction="row" spacing={1} justifyContent="flex-end">
            <Button
              size="small"
              color="inherit"
              disabled={createBusy}
              onClick={() => {
                setCreating(false);
                setCreateName('');
              }}
            >
              {t('workspacesPopover.createCancel')}
            </Button>
            <Button
              size="small"
              variant="contained"
              disabled={!createName.trim() || createBusy}
              onClick={handleCreateWorkspace}
              startIcon={
                createBusy ? <CircularProgress size={14} color="inherit" /> : undefined
              }
            >
              {t('workspacesPopover.createSubmit')}
            </Button>
          </Stack>
        </Stack>
      ) : (
        <MenuItem
          onClick={() => setCreating(true)}
          disabled={busy}
          sx={{ height: 48, typography: 'body2' }}
        >
          <Iconify icon="mingcute:add-line" width={18} sx={{ mr: 1.5 }} />
          {t('workspacesPopover.create')}
        </MenuItem>
      )}
    </CustomPopover>
  );

  return (
    <>
      {renderButton()}
      {renderMenuList()}
    </>
  );
}
