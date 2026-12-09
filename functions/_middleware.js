import { SEO_MANIFEST } from './_seo-manifest.js';
import { resolveRouteSeo, rewriteSeoHtml } from './_seo-rewriter.js';

/**
 * Cloudflare Pages Global Middleware.
 * Rewrites SPA HTML routes at the edge so crawlers receive per-route
 * canonicals, metadata, JSON-LD, 404 statuses, and SSR summary markup.
 */
export async function onRequest(context) {
  const { request } = context;

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return context.next();
  }

  const routeSeo = resolveRouteSeo(request.url, SEO_MANIFEST);
  if (routeSeo.action === 'pass') {
    const passRes = await context.next();
    const passPath = new URL(request.url).pathname || '/';
    const lastSeg = passPath.split('/').pop() || '';
    const isNonHtmlAssetPath = lastSeg.includes('.') && !lastSeg.toLowerCase().endsWith('.html');
    const passContentType = (passRes.headers.get('content-type') || '').toLowerCase();
    // Prevent Cloudflare Pages SPA fallback from serving 200 HTML for missing static files (e.g. /ads.txt)
    if (isNonHtmlAssetPath && passRes.status === 200 && passContentType.includes('text/html')) {
      return new Response('Not Found', {
        status: 404,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store',
          'x-robots-tag': 'noindex, follow'
        }
      });
    }
    return passRes;
  }
  if (routeSeo.action === 'redirect' && routeSeo.location) {
    return new Response(null, {
      status: routeSeo.status || 301,
      headers: {
        Location: routeSeo.location,
        'Cache-Control': 'public, max-age=3600'
      }
    });
  }

  const response = await context.next();
  const contentType = response.headers.get('content-type') || '';

  // Never alter redirects (301/308) or non-HTML assets
  if ((response.status >= 300 && response.status < 400) || !contentType.toLowerCase().includes('text/html')) {
    return response;
  }

  if (request.method === 'HEAD') {
    const headers = new Headers(response.headers);
    if (routeSeo.status && routeSeo.status !== response.status) {
      return new Response(null, { status: routeSeo.status, headers });
    }
    return response;
  }

  const html = await response.text();
  const rewrittenHtml = rewriteSeoHtml(html, routeSeo);
  const headers = new Headers(response.headers);
  headers.delete('content-length');
  headers.set('content-type', 'text/html; charset=utf-8');
  if (routeSeo.status === 404) {
    headers.set('cache-control', 'no-store');
  }
  if (routeSeo.noindex || routeSeo.status === 404) {
    headers.set('x-robots-tag', 'noindex, follow');
  }

  return new Response(rewrittenHtml, {
    status: routeSeo.status || response.status,
    headers
  });
}
