import { toolkitClient } from 'src/lib/http/clients';

import { pollTask } from './tasks';

// ----------------------------------------------------------------------

export async function createTranscribeFromUpload(file, { provider = 'soniox', model } = {}) {
  const form = new FormData();
  form.append('file', file);
  form.append('provider', provider);
  if (model) form.append('model', model);

  const { data } = await toolkitClient.post('/transcribes/upload/file', form);
  return data;
}

export async function getTranscribeTask(uid) {
  const { data } = await toolkitClient.get(`/transcribes/${uid}`);
  return data;
}

export async function waitForTranscribe(uid, options) {
  return pollTask(`/transcribes/${uid}`, options);
}

export async function listRealtimeSessions({ offset = 0, limit = 20 } = {}) {
  const { data } = await toolkitClient.get('/transcribes/realtime', {
    params: { offset, limit },
  });
  return data;
}

export async function getRealtimeSession(uid) {
  const { data } = await toolkitClient.get(`/transcribes/realtime/${encodeURIComponent(uid)}`);
  return data;
}
