export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/auth/', '/dashboard/', '/api/'],
    },
    // Site pages, then every blog post (served by the blog service).
    sitemap: ['https://getmirza.ir/sitemap.xml', 'https://getmirza.ir/blog/sitemap-posts.xml'],
    host: 'https://getmirza.ir',
  };
}
