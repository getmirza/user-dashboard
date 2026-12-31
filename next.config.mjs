/**
 * Static Exports in Next.js
 *
 * 1. Set `isStaticExport = true` in `next.config.{mjs|ts}`.
 * 2. This allows `generateStaticParams()` to pre-render dynamic routes at build time.
 *
 * For more details, see:
 * https://nextjs.org/docs/app/building-your-application/deploying/static-exports
 *
 * NOTE: Remove all "generateStaticParams()" functions if not using static exports.
 */
const isStaticExport = false;

// ----------------------------------------------------------------------

const nextConfig = {
  trailingSlash: true,
  // The page slash redirect is done in src/proxy.js, which never sends a
  // permanent redirect for another service's /api/ address.
  skipTrailingSlashRedirect: true,
  // standalone for Docker; static export when BUILD_STATIC_EXPORT=true
  output: isStaticExport ? 'export' : 'standalone',
  env: {
    BUILD_STATIC_EXPORT: JSON.stringify(isStaticExport),
  },
  // /contact has no page and no link in this app. The support address is in the
  // home page footer, so the old URL goes there.
  async redirects() {
    return [{ source: '/contact{/}?', destination: '/', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin-allow-popups',
          },
        ],
      },
      // Private addresses (share tokens, file ids) must not reach visitor statistics through the referrer.
      ...['dashboard', 'auth', 'back-office', 'share', 'view'].map((name) => ({
        source: `/${name}/:path*`,
        headers: [{ key: 'Referrer-Policy', value: 'strict-origin' }],
      })),
    ];
  },
  // Without --turbopack (next dev)
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    });

    return config;
  },
  // With --turbopack (next dev --turbopack)
  turbopack: {
    rules: {
      '*.svg': {
        loaders: ['@svgr/webpack'],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
