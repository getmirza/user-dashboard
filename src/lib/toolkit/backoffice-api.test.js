import { mock, test, expect, describe, beforeEach } from 'bun:test';

let reply;
let lastRequest;

mock.module('src/lib/http/clients', () => ({
  toolkitClient: {
    get: async (url, config) => {
      lastRequest = { url, config };
      if (reply instanceof Error) throw reply;
      return { data: reply };
    },
  },
}));

const { getBackofficeAccess } = await import('./backoffice');

beforeEach(() => {
  reply = undefined;
  lastRequest = undefined;
});

describe('getBackofficeAccess', () => {
  test('is true only for allowed === true', async () => {
    reply = { allowed: true };
    expect(await getBackofficeAccess()).toBe(true);
  });

  test.each([[{ allowed: 'true' }], [{ allowed: 1 }], [{ allowed: false }], [{}], [null], ['x']])(
    'any other body (%p) hides the menu',
    async (body) => {
      reply = body;
      expect(await getBackofficeAccess()).toBe(false);
    }
  );

  test('401, 403 and network errors mean no, without throwing', async () => {
    for (const status of [401, 403, 500, undefined]) {
      reply = Object.assign(new Error('x'), { response: status ? { status } : undefined });
      expect(await getBackofficeAccess()).toBe(false);
    }
  });

  test('asks the access route and never triggers the sign-in redirect', async () => {
    reply = { allowed: true };
    await getBackofficeAccess();
    expect(lastRequest.url).toBe('/backoffice/access');
    expect(lastRequest.config.skipAuthRedirect).toBe(true);
  });
});
