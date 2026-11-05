'use client';

import { toast } from 'sonner';
import { useState } from 'react';
import PropTypes from 'prop-types';

import Box from '@mui/material/Box';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------
// Copy-ready examples against the OpenAI-compatible base URL. Keys are never
// inlined: samples read MIRZA_API_KEY from the environment.
// ----------------------------------------------------------------------

const TASKS = ['models', 'speech', 'transcription', 'image'];
const LANGS = ['curl', 'python', 'node'];
const LANG_LABELS = { curl: 'cURL', python: 'Python', node: 'Node.js' };

const MODELS = {
  speech: 'openai/tts-1',
  transcription: 'groq/whisper-large-v3-turbo',
  image: 'openrouter/recraft/recraft-v4.1-flash',
};

// Minimal tokenizer for the fixed samples below; avoids shipping a full
// highlighter for three short languages. Earliest match wins, so strings
// shadow keywords/numbers inside them.
const KEYWORDS = {
  curl: ['curl'],
  python: ['import', 'from', 'for', 'in', 'with', 'as'],
  node: ['import', 'from', 'const', 'await', 'for', 'of', 'new'],
};

export const TOKEN_COLORS = {
  string: '#A5D6FF',
  keyword: '#FF7B72',
  fn: '#D2A8FF',
  number: '#79C0FF',
  flag: '#FFA657',
};

export function tokenize(code, lang) {
  const re = new RegExp(
    [
      `(?<string>'[^'\\n]*'|"[^"\\n]*")`,
      `(?<keyword>\\b(?:${KEYWORDS[lang].join('|')})\\b)`,
      '(?<flag>(?<=\\s)-{1,2}[A-Za-z][\\w-]*|\\$\\w+)',
      '(?<fn>\\b[A-Za-z_]\\w*(?=\\())',
      '(?<number>\\b\\d+(?:\\.\\d+)?\\b)',
    ].join('|'),
    'g'
  );
  const parts = [];
  let last = 0;
  for (const match of code.matchAll(re)) {
    if (match.index > last) parts.push({ text: code.slice(last, match.index) });
    const type = Object.keys(match.groups).find((name) => match.groups[name] !== undefined);
    parts.push({ text: match[0], type });
    last = match.index + match[0].length;
  }
  if (last < code.length) parts.push({ text: code.slice(last) });
  return parts;
}

function sample(lang, task, base) {
  if (lang === 'curl') {
    const auth = '-H "x-api-key: $MIRZA_API_KEY"';
    return {
      models: `curl "${base}/models?capability=speech&limit=5" \\\n  ${auth}`,
      speech: `curl ${base}/audio/speech \\\n  ${auth} \\\n  -H "Content-Type: application/json" \\\n  -d '{"model": "${MODELS.speech}", "voice": "alloy", "input": "Hello from Mirza"}' \\\n  -o speech.mp3`,
      transcription: `curl ${base}/audio/transcriptions \\\n  ${auth} \\\n  -F model=${MODELS.transcription} \\\n  -F file=@speech.mp3`,
      image: `curl ${base}/images/generations \\\n  ${auth} \\\n  -H "Content-Type: application/json" \\\n  -d '{"model": "${MODELS.image}", "prompt": "a small red circle", "response_format": "b64_json"}'`,
    }[task];
  }
  if (lang === 'python') {
    const head = `import os\nfrom openai import OpenAI\n\nclient = OpenAI(base_url="${base}", api_key=os.environ["MIRZA_API_KEY"])\n\n`;
    return (
      head +
      {
        models: `for model in client.models.list():\n    print(model.id)`,
        speech: `audio = client.audio.speech.create(\n    model="${MODELS.speech}", voice="alloy", input="Hello from Mirza"\n)\naudio.write_to_file("speech.mp3")`,
        transcription: `with open("speech.mp3", "rb") as f:\n    text = client.audio.transcriptions.create(model="${MODELS.transcription}", file=f)\nprint(text.text)`,
        image: `image = client.images.generate(\n    model="${MODELS.image}", prompt="a small red circle", response_format="b64_json"\n)\nprint(len(image.data[0].b64_json))`,
      }[task]
    );
  }
  const head = `import fs from 'node:fs';\nimport OpenAI from 'openai';\n\nconst client = new OpenAI({ baseURL: '${base}', apiKey: process.env.MIRZA_API_KEY });\n\n`;
  return (
    head +
    {
      models: `for await (const model of client.models.list()) console.log(model.id);`,
      speech: `const audio = await client.audio.speech.create({\n  model: '${MODELS.speech}', voice: 'alloy', input: 'Hello from Mirza',\n});\nfs.writeFileSync('speech.mp3', Buffer.from(await audio.arrayBuffer()));`,
      transcription: `const text = await client.audio.transcriptions.create({\n  model: '${MODELS.transcription}', file: fs.createReadStream('speech.mp3'),\n});\nconsole.log(text.text);`,
      image: `const image = await client.images.generate({\n  model: '${MODELS.image}', prompt: 'a small red circle', response_format: 'b64_json',\n});\nconsole.log(image.data[0].b64_json.length);`,
    }[task]
  );
}

export function ApiCodeSamples({ baseUrl }) {
  const { t } = useTranslate();
  const [lang, setLang] = useState('curl');
  const [task, setTask] = useState('models');
  const base = String(baseUrl || '').replace(/\/$/, '');
  const code = sample(lang, task, base);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(t('account.copied'));
    } catch {
      toast.error(t('account.copyFailed'));
    }
  };

  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 0.5 }}>
        {t('account.apiKeys.samplesTitle')}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
        {t('account.apiKeys.samplesHint')}
      </Typography>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'center' }}
        spacing={1}
        sx={{ mb: 1 }}
      >
        <Tabs
          value={task}
          onChange={(_e, value) => setTask(value)}
          variant="scrollable"
          allowScrollButtonsMobile
          aria-label={t('account.apiKeys.samplesTask')}
          sx={{
            minHeight: 36,
            '& .MuiTabs-list': { gap: { xs: 2, sm: 3 } },
            '& .MuiTab-root': { minHeight: 36 },
          }}
        >
          {TASKS.map((item) => (
            <Tab key={item} value={item} label={t(`account.apiKeys.samples.${item}`)} />
          ))}
        </Tabs>
        <Tabs
          value={lang}
          onChange={(_e, value) => setLang(value)}
          aria-label={t('account.apiKeys.samplesLang')}
          sx={{
            minHeight: 36,
            '& .MuiTabs-list': { gap: 2 },
            '& .MuiTab-root': { minHeight: 36, minWidth: 48 },
          }}
        >
          {LANGS.map((item) => (
            <Tab key={item} value={item} label={LANG_LABELS[item]} />
          ))}
        </Tabs>
      </Stack>

      <Box sx={{ position: 'relative' }}>
        <Box
          component="pre"
          dir="ltr"
          sx={{
            m: 0,
            p: 2,
            pr: 6,
            borderRadius: 1,
            bgcolor: 'grey.900',
            color: 'grey.100',
            typography: 'caption',
            fontFamily: 'monospace',
            lineHeight: 1.7,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            textAlign: 'left /* @noflip */',
          }}
        >
          <code>
            {tokenize(code, lang).map((part, index) =>
              part.type ? (
                <span key={index} style={{ color: TOKEN_COLORS[part.type] }}>
                  {part.text}
                </span>
              ) : (
                part.text
              )
            )}
          </code>
        </Box>
        <IconButton
          size="small"
          onClick={copy}
          aria-label={t('account.apiKeys.copySample')}
          sx={{ position: 'absolute', top: 8, right: '8px /* @noflip */', color: 'grey.300' }}
        >
          <Iconify icon="solar:copy-bold" width={18} />
        </IconButton>
      </Box>

      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
        {t('account.apiKeys.samplesEnv')}{' '}
        <Box component="code" dir="ltr" sx={{ fontFamily: 'monospace' }}>
          export MIRZA_API_KEY=uak-…
        </Box>
      </Typography>
    </Box>
  );
}

ApiCodeSamples.propTypes = {
  baseUrl: PropTypes.string,
};
