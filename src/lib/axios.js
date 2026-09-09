import axios from 'axios';

import { CONFIG } from 'src/global-config';
import { createClient } from 'src/lib/http/create-client';

// ----------------------------------------------------------------------
// Default portal client (toolkit). Prefer importing from src/lib/http/clients.
// ----------------------------------------------------------------------

const axiosInstance = createClient({
  baseURL: CONFIG.toolkitUrl,
  loginUrl: CONFIG.auth.ssoLoginUrl,
});

export default axiosInstance;

// ----------------------------------------------------------------------

export const fetcher = async (args) => {
  try {
    const [url, config] = Array.isArray(args) ? args : [args, {}];
    const res = await axiosInstance.get(url, config);
    return res.data;
  } catch (error) {
    console.error('Fetcher failed:', error);
    throw error;
  }
};

// ----------------------------------------------------------------------

export const endpoints = {
  chat: {
    sessions: '/chat/sessions',
    messages: '/chat/messages',
  },
  ocr: {
    root: '/ocrs',
    upload: '/ocrs/upload',
  },
  transcribe: {
    root: '/transcribes',
    upload: '/transcribes/upload/file',
  },
};

// Re-export raw axios for rare non-auth needs
export { axios };
