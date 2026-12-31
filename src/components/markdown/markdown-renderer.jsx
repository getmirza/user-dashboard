'use client';

import { franc } from 'franc-min';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';

import Box from '@mui/material/Box';

// ----------------------------------------------------------------------

function detectDir(text) {
  if (!text || text.trim().length < 6) return 'ltr';
  const rtlPattern = /[\u0600-\u06FF\u0750-\u077F\u0590-\u05FF]/;
  if (rtlPattern.test(text.slice(0, 200))) return 'rtl';
  const lang = franc(text.slice(0, 300));
  return ['fas', 'ara', 'heb', 'urd', 'pus', 'kur'].includes(lang) ? 'rtl' : 'ltr';
}

// Resolve relative image src against baseUrl
function resolveImageSrc(src, baseUrl) {
  if (!src || !baseUrl) return src;
  try {
    // Already absolute
    if (/^https?:\/\//i.test(src)) return src;
    // Resolve relative to baseUrl directory
    const base = baseUrl.replace(/\/[^/]*$/, '/'); // strip filename
    return new URL(src, base).href;
  } catch {
    return src;
  }
}

// ----------------------------------------------------------------------

function DirectionalParagraph({ node, children, ...props }) {
  const text = node?.children?.map((c) => c.value || '').join('') || '';
  const dir = detectDir(text);
  return (
    <p dir={dir} style={{ textAlign: dir === 'rtl' ? 'right' : 'left' }} {...props}>
      {children}
    </p>
  );
}

function DirectionalHeading({ level, node, children, ...props }) {
  const Tag = `h${level}`;
  const text = node?.children?.map((c) => c.value || '').join('') || '';
  const dir = detectDir(text);
  return (
    <Tag dir={dir} style={{ textAlign: dir === 'rtl' ? 'right' : 'left' }} {...props}>
      {children}
    </Tag>
  );
}

// ----------------------------------------------------------------------

// `allowHtml={false}` drops raw HTML in the text (untrusted OCR output, for example).
// `allowImages={false}`: no picture is fetched from an address in the text.
export function MarkdownRenderer({ content, baseUrl, sx, allowHtml = true, allowImages = true }) {
  const components = {
    p: DirectionalParagraph,
    h1: (props) => <DirectionalHeading level={1} {...props} />,
    h2: (props) => <DirectionalHeading level={2} {...props} />,
    h3: (props) => <DirectionalHeading level={3} {...props} />,
    h4: (props) => <DirectionalHeading level={4} {...props} />,
    h5: (props) => <DirectionalHeading level={5} {...props} />,
    h6: (props) => <DirectionalHeading level={6} {...props} />,
    // Resolve relative images
    img: ({ src, alt, ...props }) => (
      // Dynamically-resolved image URLs (see resolveImageSrc) come from
      // arbitrary external hosts -- next/image's domain allowlist
      // requirement doesn't fit here, so a plain <img> is intentional.
      <img
        src={resolveImageSrc(src, baseUrl)}
        alt={alt || ''}
        style={{ maxWidth: '100%', borderRadius: 4 }}
        {...props}
      />
    ),
  };

  return (
    <Box
      sx={[
        {
          fontFamily: 'inherit',
          fontSize: '1rem',
          lineHeight: 1.85,
          color: 'text.primary',
          wordBreak: 'break-word',

          'h1,h2,h3,h4,h5,h6': {
            fontWeight: 700,
            mt: 3,
            mb: 1.5,
            lineHeight: 1.4,
            color: 'text.primary',
          },
          h1: { fontSize: '1.875rem', borderBottom: '1px solid', borderColor: 'divider', pb: 1 },
          h2: { fontSize: '1.5rem', borderBottom: '1px solid', borderColor: 'divider', pb: 0.5 },
          h3: { fontSize: '1.25rem' },
          h4: { fontSize: '1.1rem' },

          p: { mb: 1.5, mt: 0 },

          a: {
            color: 'primary.main',
            textDecoration: 'underline',
            textUnderlineOffset: 2,
            '&:hover': { color: 'primary.dark' },
          },

          'code:not(pre code)': {
            px: 0.75,
            py: 0.2,
            borderRadius: 0.75,
            fontSize: '0.85em',
            fontFamily: '"Vazir Code", "Vazir Code Hack", monospace',
            bgcolor: 'grey.100',
            color: 'error.dark',
            border: '1px solid',
            borderColor: 'grey.200',
          },

          pre: {
            p: 2,
            borderRadius: 2,
            bgcolor: '#1e1e2e',
            color: '#cdd6f4',
            overflow: 'auto',
            fontSize: '0.85rem',
            lineHeight: 1.65,
            mb: 2,
            fontFamily: '"Vazir Code", "Vazir Code Hack", monospace',
            '& code': { bgcolor: 'transparent', color: 'inherit', border: 'none', p: 0 },
          },

          blockquote: {
            borderLeft: '3px solid',
            borderColor: 'primary.main',
            pl: 2,
            ml: 0,
            my: 2,
            color: 'text.secondary',
            fontStyle: 'italic',
            bgcolor: 'primary.lighter',
            py: 1,
            borderRadius: '0 8px 8px 0',
          },

          table: { width: '100%', borderCollapse: 'collapse', mb: 2, fontSize: '0.9rem' },
          'th,td': { border: '1px solid', borderColor: 'divider', px: 1.5, py: 0.875 },
          th: { bgcolor: 'background.neutral', fontWeight: 600 },
          'tr:nth-of-type(even) td': { bgcolor: 'background.neutral' },

          'ul,ol': { pl: 2.5, mb: 1.5 },
          li: { mb: 0.5, pl: 0.5 },

          hr: { border: 'none', borderTop: '1px solid', borderColor: 'divider', my: 3 },

          img: { maxWidth: '100%', borderRadius: 1, display: 'block', my: 1 },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={allowHtml ? [rehypeRaw, rehypeHighlight] : [rehypeHighlight]}
        disallowedElements={allowImages ? undefined : ['img']}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </Box>
  );
}
