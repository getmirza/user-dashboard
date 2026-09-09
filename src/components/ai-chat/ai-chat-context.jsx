'use client';

import {
  useMemo,
  useState,
  useEffect,
  useContext,
  useCallback,
  createContext,
} from 'react';

import { usePathname } from 'src/routes/hooks';

import { AiChatFab, AiChatPanel } from './ai-chat-panel';

// ----------------------------------------------------------------------

export const AI_CHAT_OPEN_EVENT = 'uln:ai-chat-open';

const AiChatContext = createContext(null);

function describePath(pathname) {
  if (!pathname) return null;
  const path = pathname.replace(/\/$/, '') || '/';

  const labels = [
    [/\/dashboard\/account\/billing\/history/, 'Billing transaction history'],
    [/\/dashboard\/account\/billing/, 'Billing and credit purchase'],
    [/\/dashboard\/account\/profile/, 'User profile'],
    [/\/dashboard\/account\/prompts/, 'Personal prompts'],
    [/\/dashboard\/account\/settings/, 'Account settings'],
    [/\/dashboard\/ai\/ocr|\/dashboard\/ocr/, 'Image-to-text (OCR)'],
    [/\/dashboard\/ai\/voice|\/dashboard\/voice/, 'Voice transcription'],
    [/\/dashboard\/ai\/chat|\/dashboard\/chat/, 'AI chat'],
    [/\/dashboard\/files|\/dashboard\/drive/, 'Files'],
    [/\/dashboard$/, 'Dashboard home'],
  ];

  for (const [re, label] of labels) {
    if (re.test(path)) {
      return `The user is currently on: ${label} (${path}). Answer with that page context in mind.`;
    }
  }

  return `The user is currently on page: ${path}. Answer with that page context in mind.`;
}

export function AiChatProvider({ children }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState(null);

  const routeContext = useMemo(() => describePath(pathname), [pathname]);

  const openChat = useCallback((nextContext) => {
    if (typeof nextContext === 'string') {
      setContext(nextContext);
    }
    setOpen(true);
  }, []);

  const closeChat = useCallback(() => setOpen(false), []);

  const clearContext = useCallback(() => setContext(null), []);

  // Explicit document context wins; otherwise attach a light route hint
  // so the model knows which screen the user is looking at.
  const panelContext = context ?? (open ? routeContext : null);

  useEffect(() => {
    const onOpenEvent = (event) => {
      const detail = event?.detail;
      if (typeof detail === 'string') openChat(detail);
      else openChat();
    };
    window.addEventListener(AI_CHAT_OPEN_EVENT, onOpenEvent);
    return () => window.removeEventListener(AI_CHAT_OPEN_EVENT, onOpenEvent);
  }, [openChat]);

  const value = useMemo(
    () => ({
      open,
      openChat,
      closeChat,
      context: panelContext,
      setContext,
      clearContext,
    }),
    [open, openChat, closeChat, panelContext, clearContext]
  );

  return (
    <AiChatContext.Provider value={value}>
      {children}
      {!open ? <AiChatFab onClick={() => openChat()} /> : null}
      <AiChatPanel
        open={open}
        onClose={closeChat}
        context={panelContext}
        onClearContext={clearContext}
      />
    </AiChatContext.Provider>
  );
}

export function useAiChat() {
  const ctx = useContext(AiChatContext);
  if (!ctx) {
    throw new Error('useAiChat must be used within AiChatProvider');
  }
  return ctx;
}

export function openAiChatDrawer(detail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(AI_CHAT_OPEN_EVENT, { detail }));
}
