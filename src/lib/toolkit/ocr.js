import { toolkitClient } from 'src/lib/http/clients';

import { pollTask } from './tasks';

// ----------------------------------------------------------------------

export async function createOcrFromUpload(file, { ocr_engine } = {}) {
  const form = new FormData();
  form.append('file', file);
  if (ocr_engine) form.append('ocr_engine', ocr_engine);

  const { data } = await toolkitClient.post('/ocrs/upload', form);
  return data;
}

export async function getOcrTask(uid) {
  const { data } = await toolkitClient.get(`/ocrs/${uid}`);
  return data;
}

export async function waitForOcr(uid, options) {
  return pollTask(`/ocrs/${uid}`, options);
}

export async function getOcrResultText(uid) {
  const { data } = await toolkitClient.get(`/ocrs/${uid}/result`, {
    responseType: 'text',
    transformResponse: [(d) => d],
  });
  return typeof data === 'string' ? data : String(data ?? '');
}
