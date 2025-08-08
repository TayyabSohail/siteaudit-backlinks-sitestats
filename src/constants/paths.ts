export const paths = {
  home: '/',
  auth: {
    login: '/auth/login',
    signup: '/auth/signup',
    verifyEmail: '/auth/verify-email',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    checkEmail: '/auth/check-email',
    emailVerified: '/auth/email-verified',
  },
  dashboard: {
    index: '/dashboard/keyword-research',
    settings: '/dashboard/settings',
    logs: '/dashboard/logs',

    // * move these pages to the keywords folder
    keySearch: '/dashboard/keyword-research',
    quickDifficulty: '/dashboard/quick-difficulty',
    brainstorm: '/dashboard/brainstorm',
    deepDive: '/dashboard/deep-dive',
    myLists: '/dashboard/my-lists',
  }, // Add comma here
  error: '/error',
  onboarding: '/onboarding',
  backlinks: {
    landing: '/backlinks',
    // Add other specific backlink paths here if needed later
    // e.g., overview: (domain: string) => `/backlinks/${domain}/overview`,
  },
  siteAudit: '/site-audit', // Added path for Site Audit
  siteStats: '/site-stats', // Added path for Site Stats
  seoAnalysis: '/seo-analysis', // Unified SEO Analysis page
  api: {
    // Keep only one api key definition
    callback: {
      resetPassword: '/api/callback/reset-password',
    },
  },
} as const;
