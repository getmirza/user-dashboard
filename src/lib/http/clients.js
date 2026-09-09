import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';

import { createClient } from './create-client';

// ----------------------------------------------------------------------

export const toolkitClient = createClient({
  baseURL: CONFIG.toolkitUrl,
  loginUrl: paths.auth.signIn,
});

export const mediaClient = createClient({
  baseURL: CONFIG.mediaUrl,
  loginUrl: paths.auth.signIn,
});
