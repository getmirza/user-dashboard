import { toolkitClient } from 'src/lib/http/clients';

// ----------------------------------------------------------------------

const PAGE = 500; // the API's maximum

/** The user's libraries (the same ones the Qalam app shows), main one first. */
export async function listLibraries() {
  const { data } = await toolkitClient.get('/library/libraries', { params: { archived: true } });
  return data;
}

/** Every library item, oldest change first: titles and addresses, no content. */
export async function listSources() {
  const items = [];
  let since;
  let more = true;
  while (more) {
    const { data } = await toolkitClient.get('/library/sources/changes', {
      params: { since, limit: PAGE },
    });
    items.push(...data.items);
    more = data.has_more && data.next_cursor !== since;
    since = data.next_cursor;
  }
  return items;
}

/** One page of an item's text: sentences with times, or plain text. */
export async function readSourceText(id, offset = 0) {
  const { data } = await toolkitClient.get(`/library/sources/${id}/text`, { params: { offset } });
  return data;
}
