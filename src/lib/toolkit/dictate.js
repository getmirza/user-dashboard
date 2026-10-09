import { CONFIG } from 'src/global-config';
import { toolkitClient } from 'src/lib/http/clients';
import { refreshAccessTokenOnce } from 'src/lib/http/refresh';

// ----------------------------------------------------------------------

const WS_CLOSE_UNAUTHORIZED = 4401;

/** wss:// URL for the realtime transcribe socket, derived from the toolkit base URL. */
export function realtimeUrl() {
  const base = new URL(CONFIG.toolkitUrl, window.location.origin);
  base.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:';
  base.pathname = `${base.pathname.replace(/\/$/, '')}/transcribes/realtime`;
  return base.toString();
}

/**
 * Open a realtime dictation session.
 *
 * Auth rides on the same-site USSO cookie sent with the WS handshake. On a
 * 4401 close before any transcript arrives we refresh once and let the caller
 * retry.
 *
 * @param {object} handlers
 * @param {(text: string) => void} handlers.onPartial  current non-final tail
 * @param {(text: string) => void} handlers.onFinal    newly finalized text
 * @param {(msg: object) => void}  handlers.onFinished session end payload
 * @param {(err: Error) => void}   handlers.onError
 */
export function openDictationSocket({ onPartial, onFinal, onFinished, onError }) {
  const ws = new WebSocket(realtimeUrl());
  ws.binaryType = 'arraybuffer';

  const ready = new Promise((resolve, reject) => {
    ws.addEventListener('open', () => {
      ws.send(
        JSON.stringify({
          audio_format: 'auto',
          language_hints: ['fa', 'en'],
          enable_endpoint_detection: true,
        })
      );
      resolve();
    });
    ws.addEventListener('close', async (event) => {
      if (event.code === WS_CLOSE_UNAUTHORIZED) {
        const refreshed = await refreshAccessTokenOnce();
        const err = new Error(refreshed ? 'retry' : 'unauthorized');
        err.code = refreshed ? 'retry' : 'unauthorized';
        reject(err);
        onError?.(err);
      }
    });
    ws.addEventListener('error', () => reject(new Error('connection_failed')));
  });

  ws.addEventListener('message', (event) => {
    let msg;
    try {
      msg = JSON.parse(event.data);
    } catch {
      return;
    }
    if (msg.type === 'partial') onPartial?.(msg.text || '');
    else if (msg.type === 'final') onFinal?.(msg.text || '');
    else if (msg.type === 'finished') onFinished?.(msg);
    else if (msg.type === 'error') onError?.(new Error(msg.detail || 'error'));
  });

  return {
    ready,
    sendAudio: (chunk) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(chunk);
    },
    end: () => {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type: 'end' }));
    },
    close: () => ws.close(),
  };
}

export async function cleanupDictation(text, transcribeTaskUid) {
  const { data } = await toolkitClient.post('/dictation/cleanup', {
    text,
    transcribe_task_uid: transcribeTaskUid || undefined,
  });
  return data;
}

export async function sendDictationFeedback(uid, rating, note) {
  await toolkitClient.post(`/dictation/cleanup/${uid}/feedback`, {
    rating,
    note: note || undefined,
  });
}

export async function getVocabulary() {
  const { data } = await toolkitClient.get('/dictation/vocabulary');
  return data.terms || [];
}

export async function saveVocabulary(terms) {
  const { data } = await toolkitClient.put('/dictation/vocabulary', { terms });
  return data.terms || [];
}

export async function getDictationHistory(limit = 20) {
  const { data } = await toolkitClient.get('/dictation/history', {
    params: { limit },
  });
  return data || [];
}
