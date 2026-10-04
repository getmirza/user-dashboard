import { toolkitClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------

function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

export async function listSessions({ offset = 0, limit = 50 } = {}) {
  const { data } = await toolkitClient.get('/chat/sessions', { params: { offset, limit } });
  return { items: unwrapList(data), total: data?.total ?? unwrapList(data).length, raw: data };
}

export async function createSession(payload = {}) {
  const { data } = await toolkitClient.post('/chat/sessions', payload);
  return data;
}

export async function getSession(sessionUid) {
  const { data } = await toolkitClient.get(`/chat/sessions/${sessionUid}`);
  return data;
}

export async function listSessionThreads(sessionUid, { offset = 0, limit = 20 } = {}) {
  const { data } = await toolkitClient.get(`/chat/sessions/${sessionUid}/threads`, {
    params: { offset, limit },
  });
  return { items: unwrapList(data), total: data?.total, raw: data };
}

export async function listMessages(sessionUid, threadUid, { offset = 0, limit = 100 } = {}) {
  const { data } = await toolkitClient.get(
    `/chat/sessions/${sessionUid}/threads/${threadUid}/messages`,
    { params: { offset, limit } }
  );
  return { items: unwrapList(data), total: data?.total, raw: data };
}

/** First message: creates session + thread + optional reply */
export async function quickStartMessage({ content, generate_reply = true, ...rest }) {
  const { data } = await toolkitClient.post('/chat/messages', {
    role: 'user',
    content,
    generate_reply,
    ...rest,
  });
  return data;
}

/** Continue conversation on an existing thread */
export async function postMessage(
  sessionUid,
  threadUid,
  { content, generate_reply = true, ...rest }
) {
  const { data } = await toolkitClient.post(
    `/chat/sessions/${sessionUid}/threads/${threadUid}/messages`,
    {
      role: 'user',
      content,
      generate_reply,
      ...rest,
    }
  );
  return data;
}
