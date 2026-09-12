// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
  SHARE: '/share',
};

// ----------------------------------------------------------------------

export const paths = {
  auth: {
    signIn: `${ROOTS.AUTH}/sign-in`,
  },
  dashboard: {
    root: ROOTS.DASHBOARD,
    // AI module (phase 1)
    ai: {
      root: `${ROOTS.DASHBOARD}/ai`,
      chat: `${ROOTS.DASHBOARD}/ai/chat`,
      ocr: `${ROOTS.DASHBOARD}/ai/ocr`,
      voice: `${ROOTS.DASHBOARD}/ai/voice`,
    },
    // Legacy aliases → same AI routes (kept for old links)
    chat: `${ROOTS.DASHBOARD}/ai/chat`,
    ocr: `${ROOTS.DASHBOARD}/ai/ocr`,
    voice: `${ROOTS.DASHBOARD}/ai/voice`,
    // Files (phase 2)
    files: {
      root: `${ROOTS.DASHBOARD}/files`,
      upload: `${ROOTS.DASHBOARD}/files/upload`,
      viewer: `${ROOTS.DASHBOARD}/files/viewer`,
      file: (id) => `${ROOTS.DASHBOARD}/files/${id}`,
    },
    // Legacy drive aliases
    drive: {
      root: `${ROOTS.DASHBOARD}/files`,
      upload: `${ROOTS.DASHBOARD}/files/upload`,
      viewer: `${ROOTS.DASHBOARD}/files/viewer`,
      file: (id) => `${ROOTS.DASHBOARD}/files/${id}`,
    },
    // Account
    profile: `${ROOTS.DASHBOARD}/account/profile`,
    prompts: `${ROOTS.DASHBOARD}/account/prompts`,
    billing: `${ROOTS.DASHBOARD}/account/billing`,
    billingCheckout: `${ROOTS.DASHBOARD}/account/billing/checkout`,
    billingHistory: `${ROOTS.DASHBOARD}/account/billing/history`,
    settings: `${ROOTS.DASHBOARD}/account/settings`,
    // KYC — national code + birth date, required before trading
    verifyIdentity: `${ROOTS.DASHBOARD}/account/verify-identity`,
    // Brand kit — the reference for Mirza's colour, type, and voice
    design: `${ROOTS.DASHBOARD}/design`,
  },
  share: {
    document: (token) => `${ROOTS.SHARE}/${token}`,
  },
  viewer: {
    public: (url) => {
      const base = process.env.NEXT_PUBLIC_VIEWER_URL || 'https://view.uln.me';
      return `${base.replace(/\/$/, '')}/?url=${encodeURIComponent(url)}`;
    },
  },
};
