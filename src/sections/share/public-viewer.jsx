'use client';

import { useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { MarkdownViewer } from 'src/components/markdown/markdown-viewer';
import { AiChatFab, AiChatPanel } from 'src/components/ai-chat/ai-chat-panel';

// A4 width
const A4_MAX_WIDTH = 794;

// ----------------------------------------------------------------------
// Standalone public viewer — no dashboard, no sidebar, no auth
// URL: /view?url=<encoded_markdown_url>
// ----------------------------------------------------------------------

export function PublicViewer({ url: initialUrl }) {
  const searchParams = useSearchParams();
  const url = searchParams.get('url') || initialUrl || '';

  const [rawContent, setRawContent] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState(null);

  const handleContentLoad = useCallback((content) => setRawContent(content), []);

  const handleOpenChat = useCallback(() => {
    setChatContext(rawContent);
    setChatOpen(true);
  }, [rawContent]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Minimal header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{
          px: 3,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          position: 'sticky',
          top: 0,
          zIndex: 10,
        }}
      >
        <Typography variant="subtitle2" color="text.secondary">
          Shared Document
        </Typography>
      </Stack>

      {/* Content — A4 width centered */}
      <Box
        sx={{
          flex: 1,
          py: 5,
          px: { xs: 2, md: 4 },
        }}
      >
        {url ? (
          <Box sx={{ maxWidth: A4_MAX_WIDTH, mx: 'auto' }}>
            <MarkdownViewer url={url} onContentLoad={handleContentLoad} baseUrl={url} />
          </Box>
        ) : (
          <Box sx={{ textAlign: 'center', mt: 10, color: 'text.disabled' }}>
            <Typography variant="body2">No document URL provided.</Typography>
          </Box>
        )}
      </Box>

      {/* AI FAB */}
      <AiChatFab onClick={handleOpenChat} />

      <AiChatPanel
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        context={chatContext}
        onClearContext={() => setChatContext(null)}
      />
    </Box>
  );
}
