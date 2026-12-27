import { toast } from 'sonner';

import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { track } from 'src/lib/track';
import { useTranslate } from 'src/locales';
import { downloadAgentFile } from 'src/lib/agent/agent';

import { isWorking } from './library-model';

// ----------------------------------------------------------------------

const KINDS = ['summary', 'minutes', 'notes', 'quiz'];

async function save(message) {
  const url = URL.createObjectURL(await downloadAgentFile(message.ref));
  const link = document.createElement('a');
  link.href = url;
  link.download = message.title || 'file';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Make something from the picked files, and what was made so far. */
export function MadePane({ agent, canMake, onMake }) {
  const { t } = useTranslate();
  // One order at a time: a double tap would be paid twice.
  const busy = agent.messages.some((m) => m.state === 'local' || isWorking(m));
  const pickHint = canMake ? 'makeHint' : 'makePickFirst';
  const hint = agent.canScope ? pickHint : 'makeByAsking';
  const files = agent.messages.filter((m) => m.kind === 'file' && m.role !== 'user').reverse();

  const download = async (message) => {
    try {
      await save(message);
      track('library_output_opened', { kind: message.file?.kind ?? '', ok: true });
    } catch {
      track('library_output_opened', { kind: message.file?.kind ?? '', ok: false });
      toast.error(t('libraryPage.downloadFailed'));
    }
  };

  return (
    <Stack spacing={1} sx={{ height: 1, overflowY: 'auto' }}>
      <Typography variant="body2" color="text.secondary">
        {t(`libraryPage.${hint}`)}
      </Typography>
      {agent.canScope &&
        KINDS.map((kind) => (
          <Button
            key={kind}
            variant="outlined"
            color="inherit"
            disabled={!canMake || busy}
            onClick={() => onMake(kind)}
            sx={{ justifyContent: 'flex-start' }}
          >
            {t(`libraryPage.outputs.${kind}`)}
          </Button>
        ))}
      <Typography variant="subtitle2" sx={{ pt: 2 }}>
        {t('libraryPage.made')}
      </Typography>
      {agent.jobs.map((job) => (
        <Typography key={job.id ?? job.title} variant="body2" role="status">
          {t('libraryPage.making', { what: job.label, title: job.title })}
        </Typography>
      ))}
      {files.map((message) => (
        <Button
          key={message.ref}
          size="small"
          onClick={() => download(message)}
          sx={{ justifyContent: 'flex-start', textAlign: 'start', overflowWrap: 'anywhere' }}
        >
          <bdi>{message.title || t('libraryPage.untitled')}</bdi>
        </Button>
      ))}
      {!files.length && !agent.jobs.length && (
        <Typography variant="body2" color="text.secondary">
          {t('libraryPage.nothingMade')}
        </Typography>
      )}
    </Stack>
  );
}
