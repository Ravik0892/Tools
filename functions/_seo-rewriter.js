/**
 * Edge SEO Route Resolver & HTML Rewriter for OmniTool Hub (Cloudflare Pages).
 * Ensures every SPA URL (/tool/*, /category/*, /plans, legal routes, /?lang=*)
 * returns unique <title>, <meta description>, self-referencing canonical, JSON-LD,
 * and semantic HTML before client-side JS executes.
 */

const CATEGORY_SCHEMA_MAP = {
  design: 'DesignApplication',
  dev: 'DeveloperApplication',
  text: 'UtilityApplication',
  math: 'CalculatorApplication'
};

const PAGE_ALIASES = {
  'privacy-policy': 'privacy',
  'about-us': 'about',
  'contact-us': 'contact',
  'terms-of-service': 'terms',
  'refund-policy': 'refund',
  'cookie-policy': 'cookies'
};

/**
 * Escapes text safely for HTML attribute and element contexts.
 */
export function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonLd(data) {
  return JSON.stringify(data, null, 2).replace(/<\/script/gi, '<\\/script');
}

function isStaticOrSystemPath(pathname) {
  if (pathname.startsWith('/api/')) {
    return true;
  }
  const lastSeg = pathname.split('/').pop() || '';
  if (
    pathname.startsWith('/functions/') ||
    pathname.startsWith('/scripts/') ||
    pathname.startsWith('/tests/') ||
    pathname.startsWith('/assets/') ||
    pathname.startsWith('/tools/') ||
    pathname.startsWith('/social_media_assets/') ||
    pathname.startsWith('/.well-known/')
  ) {
    if (lastSeg.includes('.')) {
      const ext = lastSeg.slice(lastSeg.lastIndexOf('.')).toLowerCase();
      return ext !== '.html';
    }
    return false;
  }
  if (lastSeg.includes('.')) {
    const ext = lastSeg.slice(lastSeg.lastIndexOf('.')).toLowerCase();
    return ext !== '.html';
  }
  return false;
}

function buildToolJsonLd(meta, canonicalUrl, origin) {
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: meta.name,
    operatingSystem: 'All (Web Browser, PWA)',
    applicationCategory: CATEGORY_SCHEMA_MAP[meta.category] || 'DeveloperApplication',
    url: canonicalUrl,
    mainEntityOfPage: canonicalUrl,
    isAccessibleForFree: true,
    softwareVersion: '2.2',
    screenshot: `${origin}/social_media_assets/opengraph_landscape_1200x630.png`,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD'
    },
    publisher: {
      '@type': 'Organization',
      name: 'OmniTool Hub',
      url: `${origin}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${origin}/social_media_assets/omnitool_icon_512x512.png`,
        width: 512,
        height: 512
      }
    },
    description: meta.desc
  };
}

function buildPageJsonLd(title, desc, canonicalUrl, schemaType = 'WebPage', origin, inLanguage = 'en') {
  return {
    '@context': 'https://schema.org',
    '@type': schemaType,
    name: title,
    url: canonicalUrl,
    inLanguage,
    description: desc,
    isPartOf: {
      '@type': 'WebSite',
      name: 'OmniTool Hub',
      url: `${origin}/`
    }
  };
}

function buildSsrBodyMarkup({ heading, badge, desc, ctaLabel, ctaHref, guidePath, extraLinks = [], origin }) {
  const safeHeading = escapeHtml(heading);
  const safeBadge = escapeHtml(badge || '100% Client-Side • Privacy-First');
  const safeDesc = escapeHtml(desc);
  const guideLink = guidePath
    ? `<a href="${escapeHtml(guidePath)}" style="display:inline-flex;align-items:center;padding:10px 16px;border-radius:8px;border:1px solid rgba(148,163,184,0.3);color:#e2e8f0;text-decoration:none;font-weight:600;font-size:14px;">Read Step-by-Step Guide &rarr;</a>`
    : '';
  const homeLink = `<a href="${escapeHtml(ctaHref || '/')}" style="display:inline-flex;align-items:center;padding:10px 16px;border-radius:8px;background:#00f2fe;color:#05060a;text-decoration:none;font-weight:700;font-size:14px;">${escapeHtml(ctaLabel || 'Browse All 49 Utility Suites')}</a>`;
  const linksHtml = extraLinks.length > 0
    ? `<ul style="margin:18px 0 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px 14px;">${extraLinks
        .map(item => `<li><a href="${escapeHtml(item.href)}" style="color:#7dd3fc;text-decoration:none;font-size:13.5px;font-weight:600;">&bull; ${escapeHtml(item.label)}</a></li>`)
        .join('')}</ul>`
    : '';

  return `<article id="edge-seo-ssr-shell" style="max-width:860px;margin:24px auto;padding:28px;border-radius:16px;background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.18);">
    <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#00f2fe;margin-bottom:10px;">${safeBadge}</div>
    <h1 style="margin:0 0 12px 0;font-size:28px;line-height:1.25;color:#f8fafc;">${safeHeading}</h1>
    <p style="margin:0 0 18px 0;font-size:16px;line-height:1.65;color:#cbd5e1;">${safeDesc}</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;">${homeLink}${guideLink}</div>
    ${linksHtml}
    <p style="margin:18px 0 0 0;font-size:13px;color:#94a3b8;">Powered by <a href="${escapeHtml(origin)}/" style="color:#00f2fe;">OmniTool Hub</a> — runs directly in your browser with zero server uploads.</p>
  </article>`;
}

/**
 * Resolves edge SEO metadata for an incoming request URL against SEO_MANIFEST.
 */
export function resolveRouteSeo(requestUrl, manifest) {
  const url = typeof requestUrl === 'string' ? new URL(requestUrl) : requestUrl;
  const pathname = url.pathname || '/';
  const origin = manifest.origin || 'https://omnitool.worldsneed.com';

  if (isStaticOrSystemPath(pathname)) {
    return { action: 'pass' };
  }

  const searchSuffix = url.search || '';
  const normalizedGuidePath = pathname.replace(/\.html$/, '');
  const staticSet = new Set(manifest.staticGuidePaths || []);

  // Normalize /guides/index(.html), language hub .html|/index(.html), and nested guide *.html|/index(.html) in 1 hop
  if (pathname === '/guides' || pathname === '/guides/index' || pathname === '/guides/index.html') {
    return { action: 'redirect', status: 301, location: `${origin}/guides/${searchSuffix}` };
  }
  const langHubMatch = pathname.match(/^\/guides\/(es|pt|de|fr)(?:\.html|\/index(?:\.html)?)?$/);
  if (langHubMatch) {
    return { action: 'redirect', status: 301, location: `${origin}/guides/${langHubMatch[1]}/${searchSuffix}` };
  }
  const nestedGuideIndexMatch = pathname.match(/^\/guides\/((?:(?:es|pt|de|fr)\/)?[^/]+)\/index(?:\.html)?$/);
  if (nestedGuideIndexMatch && staticSet.has(`/guides/${nestedGuideIndexMatch[1]}`)) {
    return { action: 'redirect', status: 301, location: `${origin}/guides/${nestedGuideIndexMatch[1]}${searchSuffix}` };
  }
  if (pathname.startsWith('/guides/') && pathname.endsWith('.html') && staticSet.has(normalizedGuidePath)) {
    return { action: 'redirect', status: 301, location: `${origin}${normalizedGuidePath}${searchSuffix}` };
  }

  if (staticSet.has(pathname) || staticSet.has(normalizedGuidePath)) {
    return { action: 'pass' };
  }

  // Normalize trailing-slash mismatches on static hubs & guides with 301 instead of returning 404
  if (pathname === '/landing/' || pathname === '/welcome/' || pathname === '/showcase/') {
    return { action: 'redirect', status: 301, location: `${origin}/landing${searchSuffix}` };
  }
  if (pathname.startsWith('/guides/') && pathname.endsWith('/') && pathname.length > '/guides/'.length) {
    const withoutSlash = pathname.slice(0, -1);
    if (staticSet.has(withoutSlash)) {
      return { action: 'redirect', status: 301, location: `${origin}${withoutSlash}${searchSuffix}` };
    }
  }

  // Redirect /index.html -> / and prevent /200.html from indexing directly (without conflicting canonical)
  if (pathname === '/index.html') {
    return { action: 'redirect', status: 301, location: `${origin}/${searchSuffix}` };
  }
  if (pathname === '/200.html' || pathname === '/social_media_assets/' || pathname === '/social_media_assets/index.html') {
    return {
      action: 'rewrite',
      status: 200,
      noindex: true,
      removeCanonical: true,
      removeHreflang: true
    };
  }

  // Normalize trailing slashes on valid non-guide SPA routes (e.g. /tool/json-formatter/ -> /tool/json-formatter)
  if (pathname.length > 1 && pathname.endsWith('/') && !pathname.startsWith('/guides')) {
    const trimmed = pathname.replace(/\/+$/, '');
    const isKnownSpaSlashRoute =
      (trimmed.startsWith('/tool/') && Boolean(manifest.tools?.[trimmed.slice('/tool/'.length)])) ||
      (trimmed.startsWith('/category/') && Boolean(manifest.categories?.[trimmed.slice('/category/'.length).replace(/-all$/, '')] || manifest.categories?.[trimmed.slice('/category/'.length)])) ||
      ['plans', 'payment-guide', 'favorites', 'dashboard'].includes(trimmed.slice(1)) ||
      Boolean(manifest.pages?.[PAGE_ALIASES[trimmed.slice(1)] || trimmed.slice(1)]);
    if (isKnownSpaSlashRoute) {
      return { action: 'redirect', status: 301, location: `${origin}${trimmed}${searchSuffix}` };
    }
  }

  // Handle unmatched /guides/* paths cleanly as 404 noindex instead of Soft 404
  if (pathname === '/guides' || pathname.startsWith('/guides/')) {
    return {
      action: 'rewrite',
      status: 404,
      noindex: true,
      removeCanonical: true,
      removeHreflang: true,
      title: 'Guide Not Found | OmniTool Hub',
      desc: 'The requested guide could not be found. Browse all OmniTool Hub technical guides.'
    };
  }

  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const lang = url.searchParams.get('lang');

  // Root / and localized /?lang=es|pt|de|fr
  if (cleanPath === '/') {
    if (lang && ['es', 'pt', 'de', 'fr'].includes(lang)) {
      const langMeta = manifest.langHome?.[lang];
      if (!langMeta) return { action: 'pass' };
      const canonical = `${origin}/?lang=${lang}`;
      return {
        action: 'rewrite',
        status: 200,
        htmlLang: lang,
        noindex: false,
        removeHreflang: false,
        canonical,
        title: langMeta.title,
        desc: langMeta.desc,
        jsonLd: buildPageJsonLd(langMeta.title, langMeta.desc, canonical, 'WebSite', origin, lang),
        heroText: langMeta.heading,
        langHomeMeta: langMeta
      };
    }
    return { action: 'pass' };
  }

  if (cleanPath === '/dashboard') {
    return {
      action: 'rewrite',
      status: 200,
      noindex: false,
      removeHreflang: false,
      canonical: `${origin}/`
    };
  }

  if (cleanPath === '/favorites') {
    const title = 'Your Favorite Tools | OmniTool Hub';
    const desc = 'Access your pinned browser utilities quickly in OmniTool Hub.';
    return {
      action: 'rewrite',
      status: 200,
      noindex: true,
      removeHreflang: true,
      canonical: `${origin}/favorites`,
      title,
      desc
    };
  }

  if (cleanPath === '/checkout' || cleanPath.startsWith('/checkout/')) {
    return {
      action: 'rewrite',
      status: 200,
      noindex: true,
      removeCanonical: true,
      removeHreflang: true,
      title: 'Checkout | OmniTool Hub',
      desc: 'Complete your OmniTool Hub license activation securely.'
    };
  }

  // /tool/<slug>
  if (cleanPath.startsWith('/tool/')) {
    const rawSlug = cleanPath.slice('/tool/'.length).replace(/\/+$/, '');
    const meta = rawSlug ? manifest.tools?.[rawSlug] : null;
    if (!meta) {
      return {
        action: 'rewrite',
        status: 404,
        noindex: true,
        removeCanonical: true,
        removeHreflang: true,
        title: 'Tool Not Found | OmniTool Hub',
        desc: 'The requested tool URL was not found. Explore all 49 privacy-first suites on OmniTool Hub.'
      };
    }
    const canonicalId = manifest.canonicalAliasMap?.[rawSlug] || meta.canonicalId || rawSlug;
    const canonical = `${origin}/tool/${canonicalId}`;
    return {
      action: 'rewrite',
      status: 200,
      noindex: false,
      removeHreflang: true,
      canonical,
      title: meta.title,
      desc: meta.desc,
      keywords: meta.keywords,
      jsonLd: buildToolJsonLd(meta, canonical, origin),
      ssrHtml: buildSsrBodyMarkup({
        heading: meta.name,
        badge: `${meta.subLabel || 'Utility Suite'} • 100% Client-Side`,
        desc: meta.desc,
        ctaLabel: 'Browse All Tools',
        ctaHref: '/',
        guidePath: meta.guidePath,
        origin
      })
    };
  }

  // /category/<slug>
  if (cleanPath.startsWith('/category/')) {
    const rawCat = cleanPath.slice('/category/'.length).replace(/\/+$/, '');
    const normalizedCat = rawCat.endsWith('-all') ? rawCat.slice(0, -4) : rawCat;
    const meta = manifest.categories?.[normalizedCat] || manifest.categories?.[rawCat];
    if (!meta) {
      return {
        action: 'rewrite',
        status: 404,
        noindex: true,
        removeCanonical: true,
        removeHreflang: true,
        title: 'Category Not Found | OmniTool Hub',
        desc: 'The requested tool category was not found on OmniTool Hub.'
      };
    }
    const canonical = `${origin}/category/${normalizedCat}`;
    const categoryLinks = Object.entries(manifest.tools || {})
      .filter(([, t]) => t && t.isPrimary && (t.category === normalizedCat || t.subcategory === normalizedCat))
      .map(([id, t]) => ({ href: `/tool/${id}`, label: t.name }));
    return {
      action: 'rewrite',
      status: 200,
      noindex: false,
      removeHreflang: true,
      canonical,
      title: meta.title,
      desc: meta.desc,
      jsonLd: buildPageJsonLd(meta.title, meta.desc, canonical, 'CollectionPage', origin),
      ssrHtml: buildSsrBodyMarkup({
        heading: meta.heading,
        badge: 'Category Hub • Free Offline Browser Tools',
        desc: meta.desc,
        ctaLabel: 'Explore All Categories',
        ctaHref: '/',
        extraLinks: categoryLinks,
        origin
      })
    };
  }

  // Static SPA pages (/plans, /payment-guide, /privacy, /about, /contact, /terms, /refund, /cookies, plus legacy aliases)
  const rawPage = cleanPath.slice(1);
  const canonicalPage = PAGE_ALIASES[rawPage] || rawPage;
  const pageMeta = manifest.pages?.[canonicalPage];
  if (pageMeta) {
    const canonical = `${origin}/${canonicalPage}`;
    return {
      action: 'rewrite',
      status: 200,
      noindex: false,
      removeHreflang: true,
      canonical,
      title: pageMeta.title,
      desc: pageMeta.desc,
      jsonLd: buildPageJsonLd(pageMeta.title, pageMeta.desc, canonical, 'WebPage', origin),
      ssrHtml: buildSsrBodyMarkup({
        heading: pageMeta.heading,
        badge: 'OmniTool Hub',
        desc: pageMeta.desc,
        ctaLabel: 'Open OmniTool Hub',
        ctaHref: '/',
        origin
      })
    };
  }

  // Any remaining unknown path -> return 404 + noindex to avoid Soft 404s in GSC
  return {
    action: 'rewrite',
    status: 404,
    noindex: true,
    removeCanonical: true,
    removeHreflang: true,
    title: 'Page Not Found | OmniTool Hub',
    desc: 'The requested page does not exist on OmniTool Hub.'
  };
}

/**
 * Applies resolved SEO metadata and SSR fallback HTML to an HTML document string.
 */
export function rewriteSeoHtml(html, routeSeo) {
  if (!routeSeo || routeSeo.action === 'pass') return html;

  let out = html;

  if (routeSeo.htmlLang) {
    out = out.replace(/(<html\s+[^>]*?)lang=["'][^"']*["']/i, (_m, prefix) => `${prefix}lang="${escapeHtml(routeSeo.htmlLang)}"`);
  }

  if (routeSeo.title) {
    const escaped = escapeHtml(routeSeo.title);
    out = out.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${escaped}</title>`);
    out = out.replace(
      /<meta\s+property=["']og:title["']\s+content=["'][^"']*["']\s*>/i,
      () => `<meta property="og:title" content="${escaped}">`
    );
    out = out.replace(
      /<meta\s+name=["']twitter:title["']\s+content=["'][^"']*["']\s*>/i,
      () => `<meta name="twitter:title" content="${escaped}">`
    );
  }

  if (routeSeo.desc) {
    const escaped = escapeHtml(routeSeo.desc);
    out = out.replace(
      /<meta\s+name=["']description["'][\s\S]*?content=["'][^"']*["']\s*>/i,
      () => `<meta name="description"\n    content="${escaped}">`
    );
    out = out.replace(
      /<meta\s+property=["']og:description["'][\s\S]*?content=["'][^"']*["']\s*>/i,
      () => `<meta property="og:description"\n    content="${escaped}">`
    );
    out = out.replace(
      /<meta\s+name=["']twitter:description["'][\s\S]*?content=["'][^"']*["']\s*>/i,
      () => `<meta name="twitter:description"\n    content="${escaped}">`
    );
  }

  if (routeSeo.keywords) {
    const escaped = escapeHtml(routeSeo.keywords);
    out = out.replace(
      /<meta\s+name=["']keywords["'][\s\S]*?content=["'][^"']*["']\s*>/i,
      () => `<meta name="keywords"\n    content="${escaped}">`
    );
  }

  const robotsContent = routeSeo.noindex ? 'noindex, follow' : 'index, follow';
  out = out.replace(
    /<meta\s+name=["']robots["']\s+content=["'][^"']*["']\s*>/i,
    () => `<meta name="robots" content="${robotsContent}">`
  );

  if (routeSeo.removeCanonical) {
    out = out.replace(/\s*<link\s+rel=["']canonical["'][^>]*>\s*/gi, '\n');
  } else if (routeSeo.canonical) {
    const escapedCanon = escapeHtml(routeSeo.canonical);
    out = out.replace(
      /<link\s+rel=["']canonical["']\s+href=["'][^"']*["']\s*>/i,
      () => `<link rel="canonical" href="${escapedCanon}">`
    );
    out = out.replace(
      /<meta\s+property=["']og:url["']\s+content=["'][^"']*["']\s*>/i,
      () => `<meta property="og:url" content="${escapedCanon}">`
    );
  }

  if (routeSeo.removeHreflang) {
    out = out.replace(/\s*<!--\s*Multilingual SEO & Alternate Language References\s*-->\s*/gi, '\n');
    out = out.replace(/\s*<link\s+rel=["']alternate["'][^>]*hreflang=["'][^"']+["'][^>]*>\s*/gi, '\n');
  }

  if (routeSeo.jsonLd) {
    const scriptStr = `<script type="application/ld+json">\n${escapeJsonLd(routeSeo.jsonLd)}\n  </script>`;
    out = out.replace(/<script\s+type=["']application\/ld\+json["']>[\s\S]*?<\/script>/i, () => scriptStr);
  }

  if (routeSeo.langHomeMeta) {
    const lm = routeSeo.langHomeMeta;
    if (lm.badgeText) {
      out = out.replace(/(<span\s+id=["']hero-badge-text["'][^>]*>)[\s\S]*?(<\/span>)/i, (_, a, b) => `${a}${escapeHtml(lm.badgeText)}${b}`);
    }
    if (lm.headingHtml) {
      out = out.replace(/(<h1\s+id=["']dashboard-hero-title["'][^>]*>)[\s\S]*?(<\/h1>)/i, (_, a, b) => `${a}${lm.headingHtml}${b}`);
    }
    if (lm.heroDesc) {
      out = out.replace(/(<p\s+id=["']dashboard-hero-desc["'][^>]*>)[\s\S]*?(<\/p>)/i, (_, a, b) => `${a}${lm.heroDesc}${b}`);
    }
    if (lm.offlineTools) {
      out = out.replace(/(<span[^>]*id=["']hero-tools-label["'][^>]*>)[\s\S]*?(<\/span>)/i, (_, a, b) => `${a}${escapeHtml(lm.offlineTools)}${b}`);
    }
    if (lm.serverDelay) {
      out = out.replace(/(<span[^>]*id=["']hero-metric-stat2-lbl["'][^>]*>)[\s\S]*?(<\/span>)/i, (_, a, b) => `${a}${escapeHtml(lm.serverDelay)}${b}`);
    }
    if (lm.clientPrivacy) {
      out = out.replace(/(<span[^>]*id=["']hero-metric-stat3-lbl["'][^>]*>)[\s\S]*?(<\/span>)/i, (_, a, b) => `${a}${escapeHtml(lm.clientPrivacy)}${b}`);
    }
    if (lm.surpriseMe) {
      out = out.replace(/(<span\s+data-i18n=["']surpriseMe["'][^>]*>)[\s\S]*?(<\/span>)/i, (_, a, b) => `${a}${escapeHtml(lm.surpriseMe)}${b}`);
    }
    if (lm.toolCards) {
      out = out.replace(/<a\s+href="\/tool\/([a-z0-9-]+)"\s+class="tool-card"[\s\S]*?<\/a>/gi, (cardHtml, toolId) => {
        const tr = lm.toolCards[toolId];
        let next = cardHtml;
        if (tr) {
          if (tr.name) next = next.replace(/(<h3>)[\s\S]*?(<\/h3>)/i, (_, a, b) => `${a}${escapeHtml(tr.name)}${b}`);
          if (tr.desc) next = next.replace(/(<p>)[\s\S]*?(<\/p>)/i, (_, a, b) => `${a}${escapeHtml(tr.desc)}${b}`);
        }
        if (lm.launchTool) {
          next = next.replace(/(<span\s+class="launch-action">)[\s\S]*?(<\/span>)/i, (_, a, b) => `${a}${escapeHtml(lm.launchTool)}${b}`);
        }
        return next;
      });
    }
  }

  if (routeSeo.ssrHtml) {
    const stripDivInnerById = (src, id) => {
      const openRe = new RegExp(`<div\\b[^>]*\\bid=["']${id}["'][^>]*>`, 'i');
      const m = openRe.exec(src);
      if (!m) return src;
      const innerStart = m.index + m[0].length;
      const tokenRe = /<div\b[^>]*>|<\/div>/gi;
      tokenRe.lastIndex = innerStart;
      let depth = 1;
      let tok;
      while ((tok = tokenRe.exec(src)) !== null) {
        if (tok[0].startsWith('</')) depth--;
        else depth++;
        if (depth === 0) {
          return src.slice(0, innerStart) + src.slice(tok.index);
        }
      }
      return src;
    };
    out = stripDivInnerById(out, 'tools-card-grid');
    out = stripDivInnerById(out, 'home-guides-expandable');
    out = out.replace(
      /<h1(\s+id=["']dashboard-hero-title["'][^>]*)>([\s\S]*?)<\/h1>/i,
      (_, attrs, inner) => `<div${attrs}>${inner}</div>`
    );
    out = out.replace(/<div\s+id=["']dashboard-view["']\s*>/i, () => `<div id="dashboard-view" style="display: none;">`);
    out = out.replace(
      /<div\s+id=["']active-tool-viewport["']\s+class=["']tool-container["']\s+style=["']display:\s*none;?["']\s*><\/div>/i,
      () => `<div id="active-tool-viewport" class="tool-container" style="display: block;">${routeSeo.ssrHtml}</div>`
    );
  }

  if (routeSeo.heroText) {
    out = out.replace(
      /(<h1\s+id=["']dashboard-hero-title["'][^>]*>)[\s\S]*?(<\/h1>)/i,
      (_m, openTag, closeTag) => `${openTag}${escapeHtml(routeSeo.heroText)}${closeTag}`
    );
  }

  return out;
}
