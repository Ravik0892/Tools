import { SEO_MANIFEST } from './_seo-manifest.js';
import { resolveRouteSeo, rewriteSeoHtml, escapeHtml } from './_seo-rewriter.js';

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
  if (routeSeo && routeSeo.ssrHtml && routeSeo.canonical) {
    try {
      const canonicalPath = new URL(routeSeo.canonical).pathname.replace(/\/$/, '') || '/';
      const chunks = [];
      if (canonicalPath.startsWith('/tool/')) {
        const slug = canonicalPath.slice('/tool/'.length);
        const toolMeta = SEO_MANIFEST.tools?.[slug];
        const gData = SEO_MANIFEST.guideDetailsByPath?.[toolMeta?.guidePath] || SEO_MANIFEST.guideDetailsByPath?.[`/guides/${slug}`];
        if (gData?.summary) {
          chunks.push(`<p style="margin: 12px 0 0; color: #cbd5e1; font-size: 14px; line-height: 1.65;">${escapeHtml(gData.summary)}</p>`);
        }
        if (gData?.features?.length) {
          chunks.push(`<h2 style="margin: 16px 0 8px; font-size: 15px; color: #f8fafc;">Key Capabilities &amp; Features</h2><ul style="margin: 0; padding-left: 18px; color: #cbd5e1; font-size: 13.5px; line-height: 1.6;">${gData.features.map(f => `<li style="margin-bottom: 6px;"><strong>${escapeHtml(f.title)}:</strong> ${escapeHtml(f.desc)}</li>`).join('')}</ul>`);
        }
        if (gData?.steps?.length) {
          chunks.push(`<h2 style="margin: 16px 0 8px; font-size: 15px; color: #f8fafc;">How to Use Offline in Your Browser</h2><ol style="margin: 0; padding-left: 18px; color: #cbd5e1; font-size: 13.5px; line-height: 1.6;">${gData.steps.map(s => `<li style="margin-bottom: 5px;">${escapeHtml(s)}</li>`).join('')}</ol>`);
        }
        if (gData?.faqs?.length) {
          chunks.push(`<h2 style="margin: 16px 0 8px; font-size: 15px; color: #f8fafc;">Frequently Asked Questions</h2><div style="display: grid; gap: 10px;">${gData.faqs.map(q => `<div><h3 style="margin: 0 0 4px; font-size: 13.5px; color: #38bdf8;">${escapeHtml(q.q)}</h3><p style="margin: 0; color: #cbd5e1; font-size: 13px; line-height: 1.55;">${escapeHtml(q.a)}</p></div>`).join('')}</div>`);
        }
        const siblingTools = (SEO_MANIFEST.categories?.[toolMeta?.category]?.tools || []).filter(t => t.id !== slug).slice(0, 6);
        if (siblingTools.length) {
          chunks.push(`<div style="margin-top: 14px; font-size: 12.5px; color: #94a3b8;"><strong>Related utilities:</strong> ${siblingTools.map(t => `<a href="/tool/${escapeHtml(t.id)}" style="color: #38bdf8; margin-right: 10px;">${escapeHtml(t.name)}</a>`).join('')}</div>`);
        }
      } else if (canonicalPath.startsWith('/category/')) {
        const catSlug = canonicalPath.slice('/category/'.length);
        const catMeta = SEO_MANIFEST.categories?.[catSlug];
        if (catMeta?.tools?.length) {
          chunks.push(`<h2 style="margin: 16px 0 8px; font-size: 15px; color: #f8fafc;">Included Client-Side Utilities (${catMeta.tools.length})</h2><ul style="margin: 0; padding-left: 18px; color: #cbd5e1; font-size: 13.5px; line-height: 1.65;">${catMeta.tools.map(t => `<li style="margin-bottom: 6px;"><a href="/tool/${escapeHtml(t.id)}" style="color: #38bdf8; font-weight: 600;">${escapeHtml(t.name)}</a> — ${escapeHtml(t.desc)}</li>`).join('')}</ul>`);
        }
      } else {
        const pageKey = canonicalPath.slice(1);
        const pageMeta = SEO_MANIFEST.pages?.[pageKey];
        if (pageMeta?.highlights?.length) {
          chunks.push(`<ul style="margin: 14px 0 0; padding-left: 18px; color: #cbd5e1; font-size: 13.5px; line-height: 1.65;">${pageMeta.highlights.map(h => `<li style="margin-bottom: 6px;">${escapeHtml(h)}</li>`).join('')}</ul>`);
        }
      }
      if (chunks.length) {
        routeSeo.ssrHtml = routeSeo.ssrHtml.replace(/<\/(article|section)>\s*$/i, (closing) => `${chunks.join('\n')}\n${closing}`);
      }
    } catch (_) {}
  }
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
