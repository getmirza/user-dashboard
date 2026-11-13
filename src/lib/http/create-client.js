import axios from 'axios';

import { redirectToSignIn, refreshAccessTokenOnce } from './refresh';
import { newTraceId, isSameOrigin, TRACE_ID_HEADER } from '../trace';

// ----------------------------------------------------------------------

function extractErrorMessage(error) {
  const data = error?.response?.data;
  if (!data) return error?.message || 'Request failed';

  if (typeof data.detail === 'string') return data.detail;
  if (data.message?.fa) return data.message.fa;
  if (data.message?.en) return data.message.en;
  if (typeof data.message === 'string') return data.message;
  if (data.error_code) return data.error_code;
  return error.message || 'Request failed';
}

/**
 * Shared axios factory for portal microservices (toolkit, media, …).
 * Auth: USSO HttpOnly cookies (`withCredentials`). On 401 → GET refresh
 * + retry once; only fall back to panel sign-in if that refresh fails.
 */
export function createClient({ baseURL, loginUrl } = {}) {
  const client = axios.create({
    baseURL: baseURL || '',
    timeout: 120_000,
    withCredentials: true,
    headers: { 'Content-Type': 'application/json' },
  });

  client.interceptors.request.use((config) => {
    if (config.headers) {
      delete config.headers.Authorization;
      delete config.headers.authorization;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    // Same-origin only: a custom header on a cross-origin call would trigger CORS preflight.
    if (
      config.headers &&
      typeof window !== 'undefined' &&
      isSameOrigin(`${config.baseURL ?? ''}${config.url ?? ''}`, window.location.origin)
    ) {
      config.headers[TRACE_ID_HEADER] = config.headers[TRACE_ID_HEADER] || newTraceId();
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    async (error) => {
      const status = error?.response?.status;
      const config = error?.config;

      // A call marked `skipAuthRedirect` (background checks) never refreshes or
      // sends the person to sign-in; the caller handles the error.
      if (status === 401 && typeof window !== 'undefined' && !config?.skipAuthRedirect) {
        if (config && !config._retry) {
          config._retry = true;
          const refreshed = await refreshAccessTokenOnce();
          if (refreshed) {
            config.headers = { ...config.headers };
            delete config.headers.Authorization;
            delete config.headers.authorization;
            return client(config);
          }
          redirectToSignIn(loginUrl);
        } else if (!config?._retry) {
          const refreshed = await refreshAccessTokenOnce();
          if (!refreshed) redirectToSignIn(loginUrl);
        }
      }
      error.friendlyMessage = extractErrorMessage(error);
      return Promise.reject(error);
    }
  );

  return client;
}
