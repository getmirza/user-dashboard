/**
 * GET /api/proxy?url=<encoded_url>
 *
 * Server-side proxy to fetch external markdown files.
 * Bypasses browser CORS restrictions since the fetch happens on the server.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const targetUrl = searchParams.get('url');

  if (!targetUrl) {
    return new Response('Missing url parameter', { status: 400 });
  }

  // Basic validation — only allow http/https
  let parsed;
  try {
    parsed = new URL(targetUrl);
  } catch {
    return new Response('Invalid URL', { status: 400 });
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return new Response('Only http/https URLs are allowed', { status: 400 });
  }

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; AI-Platform/1.0)',
        Accept: 'text/plain, text/markdown, */*',
      },
      // No credentials — this is a public proxy
    });

    if (!upstream.ok) {
      return new Response(`Upstream error: ${upstream.status} ${upstream.statusText}`, {
        status: upstream.status,
      });
    }

    // Stream the response body directly to the client
    const contentType = upstream.headers.get('content-type') || 'text/plain; charset=utf-8';
    const contentLength = upstream.headers.get('content-length');

    const headers = new Headers({
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=60',
      'Access-Control-Allow-Origin': '*',
    });

    if (contentLength) headers.set('Content-Length', contentLength);

    return new Response(upstream.body, { status: 200, headers });
  } catch (err) {
    return new Response(`Fetch failed: ${err.message}`, { status: 502 });
  }
}
