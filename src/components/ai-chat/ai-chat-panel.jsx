'use client';

import { toast } from 'sonner';
import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Fab from '@mui/material/Fab';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import Stack from '@mui/material/Stack';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ListItemText from '@mui/material/ListItemText';
import ListItemButton from '@mui/material/ListItemButton';
import CircularProgress from '@mui/material/CircularProgress';

import * as chatApi from 'src/lib/toolkit/chat';

import { Iconify } from 'src/components/iconify';
import { isFreeFallback, FreeFallbackBanner } from 'src/components/free-fallback-banner';

// ----------------------------------------------------------------------

const QUICK_ACTIONS = [
  {
    label: 'Summarize',
    icon: 'solar:notes-bold-duotone',
    prompt: 'Please summarize the following content concisely:',
  },
  {
    label: 'Translate FA',
    icon: 'solar:translation-bold-duotone',
    prompt: 'Translate the following to Persian (Farsi):',
  },
  {
    label: 'Translate EN',
    icon: 'solar:translation-bold-duotone',
    prompt: 'Translate the following to English:',
  },
  {
    label: 'Key Points',
    icon: 'solar:list-bold-duotone',
    prompt: 'Extract the key points from the following as a bullet list:',
  },
  {
    label: 'Simplify',
    icon: 'solar:magic-stick-bold-duotone',
    prompt: 'Rewrite the following in simpler language:',
  },
];

// ----------------------------------------------------------------------

function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  return (
    <Box sx={{ display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', mb: 1.5 }}>
      <Box
        sx={{
          maxWidth: '82%',
          px: 1.75,
          py: 1,
          borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
          bgcolor: isUser ? 'primary.main' : 'grey.100',
          color: isUser ? 'primary.contrastText' : 'text.primary',
          fontSize: '0.875rem',
          lineHeight: 1.65,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
      >
        {message.content}
      </Box>
    </Box>
  );
}

// ----------------------------------------------------------------------

/**
 * AiChatPanel
 *
 * Props:
 *   open            boolean
 *   onClose         () => void
 *   context         string | null
 *   onClearContext  () => void
 *
 * The floating trigger button is rendered separately via <AiChatFab>.
 */
export function AiChatPanel({ open, onClose, context, onClearContext }) {
  const [sessions, setSessions] = useState([]);
  const [activeSessionUid, setActiveSessionUid] = useState(null);
  const [activeThreadUid, setActiveThreadUid] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sessionsLoaded, setSessionsLoaded] = useState(false);
  const [view, setView] = useState('chat'); // 'chat' | 'sessions'
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () =>
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);

  const loadSessions = useCallback(async () => {
    const { items } = await chatApi.listSessions({ limit: 50 });
    setSessions(items);
    setSessionsLoaded(true);
    return items;
  }, []);

  const loadThreadMessages = useCallback(async (sessionUid, threadUid) => {
    const { items } = await chatApi.listMessages(sessionUid, threadUid, { limit: 200 });
    const sorted = [...items].sort(
      (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)
    );
    setMessages(
      sorted.map((m) => ({
        role: m.role,
        content: m.content,
        uid: m.uid,
        graceTier: isFreeFallback(m),
      }))
    );
  }, []);

  const openSession = useCallback(
    async (session) => {
      setActiveSessionUid(session.uid);
      setView('chat');
      setInput('');
      try {
        let threadUid = session.active_thread_uid;
        if (!threadUid) {
          const { items: threads } = await chatApi.listSessionThreads(session.uid, { limit: 1 });
          threadUid = threads[0]?.uid;
        }
        setActiveThreadUid(threadUid || null);
        if (threadUid) {
          await loadThreadMessages(session.uid, threadUid);
        } else {
          setMessages([]);
        }
      } catch (err) {
        toast.error(err.friendlyMessage || err.message);
      }
    },
    [loadThreadMessages]
  );

  // Lazily load the session list the first time the panel is opened,
  // instead of on every mount -- the FAB/panel is rendered on every
  // dashboard page, most of which the user never opens it on.
  useEffect(() => {
    if (!open || sessionsLoaded) return;
    setSessionsLoaded(true);
    loadSessions().catch((err) => toast.error(err.friendlyMessage || err.message));
  }, [open, sessionsLoaded, loadSessions]);

  const newChat = () => {
    setActiveSessionUid(null);
    setActiveThreadUid(null);
    setMessages([]);
    setInput('');
    setView('chat');
  };

  const selectSession = (session) => {
    openSession(session);
  };

  const sendMessage = async (promptText) => {
    const raw = (promptText || input).trim();
    if (!raw || loading) return;

    // The document context (if any) rides along with the request but
    // isn't shown in the message bubble itself -- the "Context
    // attached" banner already communicates that to the user.
    const content = context ? `${raw}\n\n${context}` : raw;

    setMessages((prev) => [...prev, { role: 'user', content: raw }]);
    setInput('');
    setLoading(true);
    scrollToBottom();

    try {
      if (!activeSessionUid || !activeThreadUid) {
        const data = await chatApi.quickStartMessage({ content, generate_reply: true });
        setActiveSessionUid(data.session?.uid);
        setActiveThreadUid(data.thread?.uid);
        if (data.assistant_message?.content) {
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              content: data.assistant_message.content,
              uid: data.assistant_message.uid,
              graceTier: isFreeFallback(data.assistant_message) || isFreeFallback(data),
            },
          ]);
        }
      } else {
        const data = await chatApi.postMessage(activeSessionUid, activeThreadUid, {
          content,
          generate_reply: true,
        });
        if (data.assistant_message?.content) {
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              content: data.assistant_message.content,
              uid: data.assistant_message.uid,
              graceTier: isFreeFallback(data.assistant_message) || isFreeFallback(data),
            },
          ]);
        }
      }
      onClearContext?.();
      await loadSessions();
    } catch (err) {
      const msg = err.friendlyMessage || err.message || 'Failed to send message';
      toast.error(msg);
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${msg}` }]);
    } finally {
      setLoading(false);
      scrollToBottom();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Header ──────────────────────────────────────────────────────────

  const renderHeader = () => (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', flexShrink: 0 }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <Iconify icon="solar:stars-bold-duotone" width={20} sx={{ color: 'primary.main' }} />
        <Typography variant="subtitle2" fontWeight={600}>
          AI Assistant
        </Typography>
      </Stack>

      <Stack direction="row" spacing={0.25}>
        <Tooltip title="Chat history">
          <IconButton
            size="small"
            onClick={() => setView((v) => (v === 'sessions' ? 'chat' : 'sessions'))}
            sx={{ color: view === 'sessions' ? 'primary.main' : 'text.secondary' }}
          >
            <Iconify icon="solar:history-bold-duotone" width={18} />
          </IconButton>
        </Tooltip>
        <Tooltip title="New chat">
          <IconButton size="small" onClick={newChat}>
            <Iconify icon="solar:add-circle-bold-duotone" width={18} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Close">
          <IconButton size="small" onClick={onClose}>
            <Iconify icon="mingcute:close-line" width={18} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Stack>
  );

  // ── Session list ─────────────────────────────────────────────────────

  const renderSessionList = () => (
    <Box sx={{ flex: 1, overflow: 'auto' }}>
      <Typography
        variant="caption"
        color="text.disabled"
        sx={{ px: 2, pt: 2, pb: 1, display: 'block' }}
      >
        Previous chats
      </Typography>
      <List dense disablePadding>
        {sessions.map((s) => (
          <ListItemButton
            key={s.uid}
            selected={s.uid === activeSessionUid}
            onClick={() => selectSession(s)}
            sx={{ px: 2, py: 0.75, borderRadius: 1, mx: 1 }}
          >
            <Iconify
              icon="solar:chat-round-dots-bold-duotone"
              width={16}
              sx={{ mr: 1.5, color: 'text.disabled', flexShrink: 0 }}
            />
            <ListItemText
              primary={s.title || 'New chat'}
              primaryTypographyProps={{ variant: 'body2', noWrap: true }}
            />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  // ── Chat view ────────────────────────────────────────────────────────

  const renderContext = () => {
    if (!context) return null;
    return (
      <Box
        sx={{
          mx: 2,
          mt: 1.5,
          px: 1.5,
          py: 1,
          borderRadius: 1.5,
          bgcolor: 'primary.lighter',
          border: '1px solid',
          borderColor: 'primary.light',
          flexShrink: 0,
        }}
      >
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
          <Box>
            <Typography variant="caption" color="primary.dark" fontWeight={600}>
              Context attached
            </Typography>
            <Typography
              variant="caption"
              color="primary.dark"
              sx={{ display: 'block', mt: 0.25, opacity: 0.8 }}
            >
              {context.length > 100 ? `${context.slice(0, 100)}…` : context}
            </Typography>
          </Box>
          <IconButton size="small" onClick={onClearContext} sx={{ mt: -0.5, flexShrink: 0 }}>
            <Iconify icon="mingcute:close-line" width={14} />
          </IconButton>
        </Stack>
      </Box>
    );
  };

  const renderQuickActions = () => (
    <Box sx={{ px: 2, pt: 1.5, pb: 1, flexShrink: 0 }}>
      <Typography variant="caption" color="text.disabled" sx={{ mb: 0.75, display: 'block' }}>
        Quick actions
      </Typography>
      <Stack direction="row" flexWrap="wrap" gap={0.75}>
        {QUICK_ACTIONS.map((action) => (
          <Chip
            key={action.label}
            label={action.label}
            size="small"
            variant="outlined"
            icon={<Iconify icon={action.icon} width={14} />}
            onClick={() => sendMessage(context ? `${action.prompt}\n\n${context}` : action.prompt)}
            sx={{ cursor: 'pointer', fontSize: '0.72rem', height: 26 }}
          />
        ))}
      </Stack>
    </Box>
  );

  // Follows the latest assistant reply, so topping up clears it on the next answer.
  const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');

  const renderMessages = () => (
    <Box sx={{ flex: 1, overflow: 'auto', px: 2, py: 1.5 }}>
      {lastAssistant?.graceTier && <FreeFallbackBanner sx={{ mb: 1.5 }} />}
      {messages.length === 0 && (
        <Box sx={{ textAlign: 'center', mt: 6, color: 'text.disabled' }}>
          <Iconify icon="solar:chat-round-dots-bold-duotone" width={44} sx={{ mb: 1.5 }} />
          <Typography variant="body2" sx={{ mb: 0.5 }}>
            {context ? 'Ask about the selected content' : 'Ask anything'}
          </Typography>
          <Typography variant="caption">Use quick actions above or type below</Typography>
        </Box>
      )}
      {messages.map((msg, i) => (
        <ChatMessage key={msg.uid || i} message={msg} />
      ))}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 1.5 }}>
          <Box sx={{ px: 1.75, py: 1, bgcolor: 'grey.100', borderRadius: '16px 16px 16px 4px' }}>
            <CircularProgress size={14} />
          </Box>
        </Box>
      )}
      <div ref={messagesEndRef} />
    </Box>
  );

  const renderInput = () => (
    <Box sx={{ px: 2, py: 1.5, flexShrink: 0 }}>
      <TextField
        fullWidth
        multiline
        maxRows={5}
        size="small"
        placeholder="Ask a question… (Enter to send)"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={loading}
        slotProps={{
          input: {
            endAdornment: (
              <IconButton
                size="small"
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                sx={{ color: 'primary.main', alignSelf: 'flex-end', mb: 0.25 }}
              >
                <Iconify icon="solar:plain-bold-duotone" width={20} />
              </IconButton>
            ),
          },
        }}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, alignItems: 'flex-end' } }}
      />
    </Box>
  );

  // ── Render ───────────────────────────────────────────────────────────

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      variant="temporary"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 10,
        '& .MuiDrawer-paper': {
          width: { xs: '100vw', sm: 420 },
          height: '100vh',
          top: 0,
          boxShadow: '-4px 0 32px rgba(0,0,0,0.12)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        },
      }}
    >
      {renderHeader()}

      {view === 'sessions' ? (
        renderSessionList()
      ) : (
        <>
          {renderContext()}
          {renderQuickActions()}
          <Divider sx={{ mx: 2 }} />
          {renderMessages()}
          <Divider />
          {renderInput()}
        </>
      )}
    </Drawer>
  );
}

// ----------------------------------------------------------------------
// Floating Action Button — always visible, opens AI panel
// ----------------------------------------------------------------------

export function AiChatFab({ onClick }) {
  return (
    <Fab
      onClick={onClick}
      size="medium"
      aria-label="Open AI chat"
      sx={{
        position: 'fixed',
        insetInlineEnd: 16,
        bottom: 24,
        zIndex: (theme) => theme.zIndex.drawer + 5,
        bgcolor: 'primary.main',
        color: 'primary.contrastText',
        boxShadow: 4,
        '&:hover': { bgcolor: 'primary.dark' },
      }}
    >
      <Iconify icon="solar:stars-bold-duotone" width={24} />
    </Fab>
  );
}
