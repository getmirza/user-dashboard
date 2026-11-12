'use client';

import remarkGfm from 'remark-gfm';
import ReactMarkdown from 'react-markdown';

import Box from '@mui/material/Box';

// ----------------------------------------------------------------------
// Renders a bench report as Markdown without raw HTML (no rehype-raw), so a
// report cannot inject markup or scripts into the back-office page.

export function ReportMarkdown({ content }) {
  return (
    <Box
      dir="auto"
      sx={{
        overflowWrap: 'anywhere',
        '& table': {
          display: 'block',
          maxWidth: '100%',
          overflowX: 'auto',
          borderCollapse: 'collapse',
        },
        '& th, & td': { border: 1, borderColor: 'divider', px: 1, py: 0.5, textAlign: 'start' },
        '& pre': {
          overflowX: 'auto',
          p: 1.5,
          borderRadius: 1,
          bgcolor: 'background.neutral',
          direction: 'ltr',
        },
        '& code': { fontFamily: 'monospace', fontSize: '0.9em' },
        '& img': { maxWidth: '100%' },
      }}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </Box>
  );
}
