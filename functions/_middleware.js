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
    return context.next();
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
    headers.set('x-robots-tag', 'noindex, follow');
  }

  return new Response(rewrittenHtml, {
    status: routeSeo.status || response.status,
    headers
  });
}
