// ----------------------------------------------------------------------

const ROOTS = {
  AUTH: '/auth',
  DASHBOARD: '/dashboard',
  SHARE: '/share',
  BACK_OFFICE: '/back-office',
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
      dictate: `${ROOTS.DASHBOARD}/ai/dictate`,
    },
    // Legacy aliases → same AI routes (kept for old links)
    chat: `${ROOTS.DASHBOARD}/ai/chat`,
    ocr: `${ROOTS.DASHBOARD}/ai/ocr`,
    voice: `${ROOTS.DASHBOARD}/ai/voice`,
    library: `${ROOTS.DASHBOARD}/library`,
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
    security: `${ROOTS.DASHBOARD}/account/security`,
    apiKeys: `${ROOTS.DASHBOARD}/account/api-keys`,
    prompts: `${ROOTS.DASHBOARD}/account/prompts`,
    billing: `${ROOTS.DASHBOARD}/account/billing`,
    billingCheckout: `${ROOTS.DASHBOARD}/account/billing/checkout`,
    billingHistory: `${ROOTS.DASHBOARD}/account/billing/history`,
    settings: `${ROOTS.DASHBOARD}/account/settings`,
  },
  // Back-office (admin-only tools)
  backOffice: {
    root: ROOTS.BACK_OFFICE,
    problems: `${ROOTS.BACK_OFFICE}/problems`,
    keyboardQuality: `${ROOTS.BACK_OFFICE}/keyboard-quality`,
    // Old address of manual judging; it forwards to judgeGist or judgeOcr.
    compareResult: `${ROOTS.BACK_OFFICE}/compare-result`,
    judgeGist: `${ROOTS.BACK_OFFICE}/compare-result/summary`,
    judgeOcr: `${ROOTS.BACK_OFFICE}/compare-result/ocr`,
    users: `${ROOTS.BACK_OFFICE}/users`,
    user: (userId) => `${ROOTS.BACK_OFFICE}/users/${encodeURIComponent(userId)}`,
    journey: (userId, day) =>
      `${ROOTS.BACK_OFFICE}/users/${encodeURIComponent(userId)}/journey${day ? `?day=${day}` : ''}`,
    tasks: `${ROOTS.BACK_OFFICE}/tasks`,
    task: (type, uid) => `${ROOTS.BACK_OFFICE}/tasks/${type}/${encodeURIComponent(uid)}`,
    benchmarks: `${ROOTS.BACK_OFFICE}/benchmarks`,
    benchmark: (area, runId) =>
      `${ROOTS.BACK_OFFICE}/benchmarks/${area}/${encodeURIComponent(runId)}`,
    listening: `${ROOTS.BACK_OFFICE}/listening`,
    listeningRun: (runId) => `${ROOTS.BACK_OFFICE}/listening/${encodeURIComponent(runId)}`,
  },
  // Public pricing page
  pricing: '/pricing',
  // Public API page for developers
  developers: '/developers',
  // Brand kit — public reference for Mirza's colour, type, and voice
  brand: '/brand',
  legal: {
    privacy: '/privacy',
    keyboardPrivacy: '/privacy/keyboard',
    keyboardPrivacyEn: '/privacy/keyboard/en',
    terms: '/terms',
  },
  share: {
    document: (token) => `${ROOTS.SHARE}/${token}`,
  },
  viewer: {
    public: (url) => {
      const base = process.env.NEXT_PUBLIC_VIEWER_URL || 'https://getmirza.ir/view';
      return `${base.replace(/\/$/, '')}/?url=${encodeURIComponent(url)}`;
    },
  },
};
