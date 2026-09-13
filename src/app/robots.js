export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/auth/', '/dashboard/', '/api/'],
    },
    sitemap: 'https://getmirza.ir/sitemap.xml',
    host: 'https://getmirza.ir',
  };
}
