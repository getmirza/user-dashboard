'use client';

import { useState, useCallback } from 'react';

import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

import { MarkdownRenderer } from './markdown-renderer';

// ----------------------------------------------------------------------
// Detect RTL for textarea direction
// ----------------------------------------------------------------------

function detectDir(text) {
  if (!text) return 'ltr';
  const rtlPattern = /[\u0600-\u06FF\u0750-\u077F\u0590-\u05FF]/;
  return rtlPattern.test(text.slice(0, 100)) ? 'rtl' : 'ltr';
}

// ----------------------------------------------------------------------
// Parse markdown into logical blocks
// ----------------------------------------------------------------------

function parseBlocks(markdown) {
  if (!markdown) return [];
  const lines = markdown.split('\n');
  const blocks = [];
  let current = [];
  let inCode = false;

  const flush = () => {
    const joined = current.join('\n').trim();
    if (joined) {
      blocks.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, content: joined });
    }
    current = [];
  };

  for (const line of lines) {
    if (line.startsWith('```')) {
      inCode = !inCode;
      current.push(line);
      if (!inCode) flush();
      continue;
    }
    if (inCode) {
      current.push(line);
      continue;
    }

    // heading → always its own block
    if (line.match(/^#{1,6}\s/)) {
      flush();
      current.push(line);
      flush();
    } else if (line === '' && current.length > 0) {
      flush();
    } else {
      current.push(line);
    }
  }
  flush();
  return blocks;
}

function blocksToMarkdown(blocks) {
  return blocks.map((b) => b.content).join('\n\n');
}

// ----------------------------------------------------------------------
// Hover action bar (left side of block)
// ----------------------------------------------------------------------

function BlockToolbar({ onEdit, onSendToAI, onDelete }) {
  return (
    <Stack
      direction="row"
      spacing={0.25}
      className="block-toolbar"
      sx={{
        position: 'absolute',
        left: -72,
        top: '50%',
        transform: 'translateY(-50%)',
        opacity: 0,
        transition: 'opacity 0.12s',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 1.5,
        px: 0.5,
        py: 0.25,
        boxShadow: 1,
        zIndex: 10,
      }}
    >
      <Tooltip title="Edit (double-click)">
        <IconButton size="small" onClick={onEdit} sx={{ width: 22, height: 22 }}>
          <Iconify icon="solar:pen-bold" width={13} />
        </IconButton>
      </Tooltip>
      <Tooltip title="Send to AI">
        <IconButton
          size="small"
          onClick={onSendToAI}
          sx={{ width: 22, height: 22, color: 'primary.main' }}
        >
          <Iconify icon="solar:stars-bold-duotone" width={13} />
        </IconButton>
      </Tooltip>
      <Tooltip title="Delete">
        <IconButton
          size="small"
          onClick={onDelete}
          sx={{ width: 22, height: 22, color: 'error.main' }}
        >
          <Iconify icon="solar:trash-bin-trash-bold" width={13} />
        </IconButton>
      </Tooltip>
    </Stack>
  );
}

// ----------------------------------------------------------------------
// Single block
// ----------------------------------------------------------------------

function Block({ block, onUpdate, onDelete, onSendToAI, baseUrl }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(block.content);
  const dir = detectDir(draft);

  const startEdit = () => {
    setDraft(block.content);
    setEditing(true);
  };

  const save = () => {
    onUpdate(block.id, draft.trim());
    setEditing(false);
  };

  const cancel = () => {
    setDraft(block.content);
    setEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      cancel();
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      save();
    }
  };

  return (
    <Box
      className="block-wrapper"
      sx={{
        position: 'relative',
        pl: '72px',
        pr: 1,
        py: 0.5,
        borderRadius: 1.5,
        transition: 'background 0.1s',
        '&:hover': { bgcolor: 'grey.50' },
        '&:hover .block-toolbar': { opacity: 1 },
      }}
    >
      <BlockToolbar
        onEdit={startEdit}
        onSendToAI={() => onSendToAI(block.content)}
        onDelete={() => onDelete(block.id)}
      />

      {editing ? (
        <Box>
          <TextField
            fullWidth
            multiline
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            size="small"
            inputProps={{
              dir,
              style: {
                direction: dir,
                textAlign: dir === 'rtl' ? 'right' : 'left',
                fontFamily:
                  dir === 'rtl'
                    ? '"Estedad Variable", Tahoma, sans-serif'
                    : '"Vazir Code", "Vazir Code Hack", monospace',
                fontSize: '0.875rem',
                lineHeight: 1.7,
              },
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 1.5,
                bgcolor: 'background.paper',
              },
            }}
          />
          <Stack direction="row" spacing={1} sx={{ mt: 0.75 }}>
            <Chip
              label="Save  ⌘↵"
              size="small"
              color="primary"
              onClick={save}
              sx={{ cursor: 'pointer', fontSize: '0.72rem', height: 24 }}
            />
            <Chip
              label="Cancel  Esc"
              size="small"
              variant="outlined"
              onClick={cancel}
              sx={{ cursor: 'pointer', fontSize: '0.72rem', height: 24 }}
            />
          </Stack>
        </Box>
      ) : (
        <Box onDoubleClick={startEdit} sx={{ cursor: 'text', minHeight: 28, userSelect: 'text' }}>
          <MarkdownRenderer content={block.content} baseUrl={baseUrl} />
        </Box>
      )}
    </Box>
  );
}

// ----------------------------------------------------------------------

export function NotionEditor({ content, onChange, onSendToAI, baseUrl }) {
  const [blocks, setBlocks] = useState(() => parseBlocks(content));

  const updateBlock = useCallback(
    (id, newContent) => {
      setBlocks((prev) => {
        const next = prev.map((b) => (b.id === id ? { ...b, content: newContent } : b));
        onChange?.(blocksToMarkdown(next));
        return next;
      });
    },
    [onChange]
  );

  const deleteBlock = useCallback(
    (id) => {
      setBlocks((prev) => {
        const next = prev.filter((b) => b.id !== id);
        onChange?.(blocksToMarkdown(next));
        return next;
      });
    },
    [onChange]
  );

  if (blocks.length === 0) {
    return (
      <Box sx={{ p: 4, textAlign: 'center', color: 'text.disabled' }}>
        <Typography variant="body2">No content yet.</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ py: 1 }}>
      {blocks.map((block) => (
        <Block
          key={block.id}
          block={block}
          onUpdate={updateBlock}
          onDelete={deleteBlock}
          onSendToAI={onSendToAI}
          baseUrl={baseUrl}
        />
      ))}
    </Box>
  );
}
