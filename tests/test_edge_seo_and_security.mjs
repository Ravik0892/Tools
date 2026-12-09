import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { onRequest } from '../functions/_middleware.js';
import { SEO_MANIFEST } from '../functions/_seo-manifest.js';
import { createSignedToken } from '../api/_security.js';

const root = process.cwd();
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sitemapXml = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');

console.log('================================================================');
console.log('🌐 OMNITOOL HUB - EDGE SEO & CHECKOUT SECURITY TEST SUITE');
console.log('================================================================\n');

let passed = 0;
function check(cond, label) {
  assert.ok(cond, label);
  passed++;
  console.log(`  ✅ [PASS] ${label}`);
}

async function runMiddleware(urlStr, method = 'GET', simulatedStatus = 200, simulatedContentType = 'text/html; charset=utf-8') {
  let nextCalled = false;
  const res = await onRequest({
    request: new Request(urlStr, { method }),
    next: async () => {
      nextCalled = true;
      return new Response(indexHtml, {
        status: simulatedStatus,
        headers: { 'content-type': simulatedContentType }
      });
    }
  });
  return { res, nextCalled, body: await res.text() };
}

// 1. Sitemap integrity & crawl-budget hygiene
const locs = [...sitemapXml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1].trim());
const uniqueLocs = new Set(locs);
check(locs.length === uniqueLocs.size, `sitemap.xml has 0 duplicates (${locs.length} unique URLs)`);
check(locs.every(l => !l.endsWith('.html')), 'sitemap.xml contains 0 .html URLs');
check(!locs.some(l => l.includes('/tool/admin-settings')), 'sitemap.xml excludes admin-settings');

for (const loc of locs) {
  const u = new URL(loc);
  if (u.pathname.startsWith('/tool/') || u.pathname.startsWith('/category/') || ['/plans', '/privacy', '/about', '/contact', '/terms'].includes(u.pathname)) {
    const { res, body } = await runMiddleware(loc);
    check(res.status === 200, `Edge middleware returns 200 for sitemap SPA route ${u.pathname}`);
    assert.ok(
      body.includes(`<link rel="canonical" href="${loc}">`),
      `Expected self-canonical ${loc} inside raw HTML for ${u.pathname}`
    );
    assert.ok(!body.includes('hreflang='), `Expected homepage hreflang stripped for ${u.pathname}`);
    assert.ok(!body.includes('<html $1'), `No malformed regex placeholder in ${u.pathname}`);
  }
}
passed++;
console.log(`  ✅ [PASS] All SPA URLs in sitemap.xml emit self-referencing canonicals & clean heads`);

// 2. Verify alias canonical resolution & ?lang= behavior
{
  const { res, body } = await runMiddleware('https://omnitool.worldsneed.com/tool/clip-path');
  check(res.status === 200, 'Alias /tool/clip-path resolves 200');
  check(
    body.includes('<link rel="canonical" href="https://omnitool.worldsneed.com/tool/clip-path-generator">'),
    'Alias /tool/clip-path canonicalizes to /tool/clip-path-generator in edge HTML'
  );
}

{
  const { res, body } = await runMiddleware('https://omnitool.worldsneed.com/?lang=es');
  check(res.status === 200, 'Localized root /?lang=es returns 200');
  check(body.includes('<html lang="es"'), 'Localized root /?lang=es updates <html lang="es">');
  check(
    body.includes('<link rel="canonical" href="https://omnitool.worldsneed.com/?lang=es">'),
    'Localized root /?lang=es sets matching self-canonical'
  );
  check(body.includes('hreflang="es"'), 'Localized root /?lang=es keeps bidirectional hreflang links');
}

// 3. Verify SSR fallback & 404 Soft-404 prevention
{
  const { res, body } = await runMiddleware('https://omnitool.worldsneed.com/tool/pdf-editor-suite');
  check(body.includes('id="edge-seo-ssr-shell"'), '/tool/pdf-editor-suite includes edge SSR semantic summary HTML');
  check(!body.includes('<title>OmniTool Hub | The Ultimate All-in-One Utility Suite</title>'), '/tool/pdf-editor-suite overrides generic root <title>');
  check(body.includes('<div id="dashboard-view" style="display: none;">'), '/tool/pdf-editor-suite hides generic dashboard-view in SSR HTML');
  check(res.status === 200, '/tool/pdf-editor-suite status is 200');
}

{
  const { res, body } = await runMiddleware('https://omnitool.worldsneed.com/tool/nonexistent-xyz');
  check(res.status === 404, 'Unknown /tool/* returns HTTP 404 (no Soft 404)');
  check(body.includes('<meta name="robots" content="noindex, follow">'), 'Unknown /tool/* sets noindex, follow');
  check(!body.includes('<link rel="canonical"'), 'Unknown /tool/* removes homepage canonical');
}

{
  const { res } = await runMiddleware('https://omnitool.worldsneed.com/guides/nonexistent-guide');
  check(res.status === 404, 'Unknown /guides/* returns HTTP 404');
}

{
  const { res } = await runMiddleware('https://omnitool.worldsneed.com/guides/compress-pdf');
  check(res.status === 200 && SEO_MANIFEST.staticGuidePaths.includes('/guides/compress-pdf'), 'Valid static guide passes through');
}

{
  const { res } = await runMiddleware('https://omnitool.worldsneed.com/googlea12f414c96bcfb21.html');
  check(res.status === 200 && SEO_MANIFEST.staticGuidePaths.includes('/googlea12f414c96bcfb21.html'), 'Google verification file passes through');
}

// 4. Checkout security bypass regressions in app.js
const appCode = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const noop = () => {};
function makeEl(id = '') {
  return {
    id,
    style: {},
    innerHTML: '',
    innerText: '',
    value: '',
    attributes: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute(k, v) { this.attributes[k] = v; },
    getAttribute(k) { return this.attributes[k] || null; },
    appendChild: noop,
    remove: noop,
    addEventListener: noop,
    getContext: () => ({
      fillStyle: '#fff',
      strokeStyle: '#000',
      fillRect: noop,
      clearRect: noop,
      strokeRect: noop,
      fillText: noop,
      drawImage: noop
    }),
    querySelector: () => makeEl(),
    querySelectorAll: () => []
  };
}
const elCache = new Map();
const localStore = new Map();
const sessionStore = new Map();

const sandbox = {
  console,
  URL,
  URLSearchParams,
  fetch: async () => ({ ok: false, headers: { get: () => 'application/json' }, json: async () => ({ success: false }) }),
  setTimeout: () => 0,
  clearTimeout: noop,
  setInterval: () => 0,
  clearInterval: noop,
  btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
  atob: (s) => Buffer.from(s, 'base64').toString('binary'),
  Image: class { set src(_) {} },
  localStorage: {
    getItem: (k) => (localStore.has(k) ? localStore.get(k) : null),
    setItem: (k, v) => localStore.set(k, String(v)),
    removeItem: (k) => localStore.delete(k)
  },
  sessionStorage: {
    getItem: (k) => (sessionStore.has(k) ? sessionStore.get(k) : null),
    setItem: (k, v) => sessionStore.set(k, String(v)),
    removeItem: (k) => sessionStore.delete(k)
  },
  navigator: { userAgent: 'Mozilla/5.0' },
  document: {
    readyState: 'loading',
    title: '',
    documentElement: makeEl('html'),
    head: makeEl('head'),
    body: makeEl('body'),
    getElementById: (id) => {
      if (!elCache.has(id)) elCache.set(id, makeEl(id));
      return elCache.get(id);
    },
    querySelector: () => makeEl(),
    querySelectorAll: () => [],
    createElement: makeEl,
    addEventListener: noop
  },
  window: null
};
sandbox.window = {
  location: { protocol: 'https:', hostname: 'omnitool.worldsneed.com', pathname: '/', hash: '', search: '' },
  navigator: sandbox.navigator,
  document: sandbox.document,
  addEventListener: noop,
  removeEventListener: noop,
  history: { pushState: noop, replaceState: noop }
};
vm.runInNewContext(appCode, sandbox, { filename: 'app.js' });
const app = sandbox.window.app;
app.playSynthSound = noop;
app.showToast = noop;

// 4a. URL bypass checks must NOT unlock PRO
for (const [pathname, search, hash] of [
  ['/', '?plan=lifetime', ''],
  ['/', '?activated=1', ''],
  ['/', '?payment_id=fake123', ''],
  ['/payment-success', '', ''],
  ['/', '', '#payment-success']
]) {
  localStore.clear();
  sandbox.window.location.pathname = pathname;
  sandbox.window.location.search = search;
  sandbox.window.location.hash = hash;
  app.handleRouting();
  check(
    app.validateSecurityTier() === 'free',
    `URL bypass blocked for ${pathname}${search}${hash}`
  );
}

// 4b. Client signature & forged tokens must fail in production
for (const sig of ['payment_redirect_client_sig', 'paypal_capture_client_sig', 'vip_authorized_client_sig', 'local_dev_client_sig', 'arbitrary_sig']) {
  const payload = Buffer.from(JSON.stringify({ tier: 'lifetime', keyId: 'FAKE-VIP' })).toString('base64url');
  localStore.set('omnitool_user_tier', 'lifetime');
  localStore.set('omnitool_license_token', `${payload}.${sig}`);
  check(app.validateSecurityTier() === 'free', `Forged token signature "${sig}" rejected in production`);
}

// 4c. Real server-issued HMAC-SHA256 token MUST validate as lifetime
const serverToken = createSignedToken({ tier: 'lifetime', source: 'razorpay' });
localStore.set('omnitool_user_tier', 'lifetime');
localStore.set('omnitool_license_token', serverToken);
check(app.validateSecurityTier() === 'lifetime', 'Authentic server HMAC-SHA256 license token unlocks lifetime PRO');

// 5. Trailing-slash 301 canonicalization, Soft-404 asset guard & enriched JSON-LD checks
for (const [reqPath, expectedLoc] of [
  ['/index.html', 'https://omnitool.worldsneed.com/'],
  ['/landing/', 'https://omnitool.worldsneed.com/landing'],
  ['/guides', 'https://omnitool.worldsneed.com/guides/'],
  ['/guides/index.html', 'https://omnitool.worldsneed.com/guides/'],
  ['/guides/es', 'https://omnitool.worldsneed.com/guides/es/'],
  ['/guides/es/index.html', 'https://omnitool.worldsneed.com/guides/es/'],
  ['/guides/es.html', 'https://omnitool.worldsneed.com/guides/es/'],
  ['/guides/compress-pdf/', 'https://omnitool.worldsneed.com/guides/compress-pdf'],
  ['/guides/compress-pdf.html', 'https://omnitool.worldsneed.com/guides/compress-pdf'],
  ['/guides/es/compress-pdf/index.html', 'https://omnitool.worldsneed.com/guides/es/compress-pdf'],
  ['/tool/json-formatter/', 'https://omnitool.worldsneed.com/tool/json-formatter'],
  ['/category/dev/', 'https://omnitool.worldsneed.com/category/dev'],
  ['/plans/', 'https://omnitool.worldsneed.com/plans'],
]) {
  const { res } = await runMiddleware(`https://omnitool.worldsneed.com${reqPath}`);
  check(res.status === 301, `Edge 301 redirect for ${reqPath} (got ${res.status})`);
  check(res.headers.get('location') === expectedLoc, `Edge 301 Location for ${reqPath} -> ${expectedLoc}`);
}
{
  const { res, body } = await runMiddleware('https://omnitool.worldsneed.com/200.html');
  check(res.status === 200 && body.includes('<meta name="robots" content="noindex, follow">'), '/200.html sets noindex, follow');
  check(!body.includes('<link rel="canonical"'), '/200.html omits conflicting canonical tag');

  const adsRes = await runMiddleware('https://omnitool.worldsneed.com/ads.txt');
  check(adsRes.res.status === 404 && adsRes.res.headers.get('x-robots-tag') === 'noindex, follow', 'Missing non-HTML asset /ads.txt fallback returns real 404 + noindex');
}
{
  const { res, body } = await runMiddleware('https://omnitool.worldsneed.com/tool/pdf-editor-suite');
  check(res.status === 200 && body.includes('"isAccessibleForFree": true'), 'Edge JSON-LD for /tool/pdf-editor-suite includes isAccessibleForFree: true');
  check(body.includes('omnitool_icon_512x512.png') && body.includes('opengraph_landscape_1200x630.png'), 'Edge JSON-LD uses raster PNG logo & screenshot');
  const plansRes = await runMiddleware('https://omnitool.worldsneed.com/plans');
  check(plansRes.res.status === 200 && plansRes.body.includes('"inLanguage": "en"'), 'Edge JSON-LD for /plans includes inLanguage');
  const devCatRes = await runMiddleware('https://omnitool.worldsneed.com/category/dev');
  check(devCatRes.res.status === 200 && devCatRes.body.includes('/tool/pipeline-builder'), 'Edge SSR for /category/dev renders primary tool links');
}
{
  check(!SEO_MANIFEST.langHome.es.desc.startsWith('A premium, free'), 'SEO_MANIFEST.langHome.es.desc uses localized Spanish description');
  check(SEO_MANIFEST.tools['crop-pdf'].title !== SEO_MANIFEST.tools['split-pdf'].title, 'crop-pdf and split-pdf have distinct <title> tags');
  const staticToolLinks = [...new Set([...indexHtml.matchAll(/href="\/tool\/([^"#?]+)"/g)].map(m => m[1]))];
  check(staticToolLinks.length >= 49, `index.html exposes all ${staticToolLinks.length} primary /tool/* links in pre-JS Wave-1 HTML`);

  const checkoutRes = await runMiddleware('https://omnitool.worldsneed.com/checkout/lifetime/upi');
  check(checkoutRes.res.status === 200 && checkoutRes.body.includes('<meta name="robots" content="noindex, follow">'), '/checkout/lifetime/upi returns 200 with noindex, follow');
  check(!checkoutRes.body.includes('<link rel="canonical"'), '/checkout/lifetime/upi strips homepage canonical');

  check(indexHtml.includes("var modeClass = isEmbedded ? 'app-embedded' : 'bot-fast-load'") && indexHtml.includes('body.bot-fast-load #app-splash-screen'), 'index.html separates bot-fast-load from app-embedded so Googlebot WRS sees header/footer/h1');
  check(appCode.includes('const catSeo = (isTopCategory && catMetaMap[catBase])'), 'app.js does not clobber subcategory Wave-2 titles with parent category meta');

  const guidesIdxHtml = fs.readFileSync(path.join(root, 'guides', 'index.html'), 'utf8');
  const guidesLdMatch = guidesIdxHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const guidesLd = JSON.parse(guidesLdMatch[1]);
  const guidesList = guidesLd['@graph'].find(n => n['@type'] === 'ItemList');
  check(guidesList.numberOfItems === 97 && guidesList.itemListElement.length === 97, 'guides/index.html ItemList numberOfItems matches itemListElement.length (97)');
  check(guidesList.itemListElement.every((item, i) => item.position === i + 1), 'guides/index.html ItemList positions are strictly contiguous 1..97');

  const headersTxt = fs.readFileSync(path.join(root, '_headers'), 'utf8');
  check(!/^\/\([^)]*\|/m.test(headersTxt), '_headers avoids unsupported Cloudflare (a|b) path alternation');

  for (const badPath of ['/tools/', '/tools/guides/curl-converter.html', '/tool/guides/sql-beautifier.html', '/undefined', '/scripts/']) {
    const badRes = await runMiddleware(`https://omnitool.worldsneed.com${badPath}`);
    check(badRes.res.status === 404, `Broken/non-existent path ${badPath} returns HTTP 404`);
    check(badRes.res.headers.get('x-robots-tag') === 'noindex, follow', `${badPath} emits X-Robots-Tag: noindex, follow`);
    check(!badRes.body.includes('<link rel="canonical"'), `${badPath} strips homepage canonical`);
  }

  const assetsIdxRes = await runMiddleware('https://omnitool.worldsneed.com/social_media_assets/index.html');
  check(assetsIdxRes.res.status === 200 && assetsIdxRes.res.headers.get('x-robots-tag') === 'noindex, follow', '/social_media_assets/index.html returns 200 with noindex, follow');

  const toolJsRes = await runMiddleware('https://omnitool.worldsneed.com/tools/utils.js', 'GET', 200, 'application/javascript; charset=utf-8');
  check(toolJsRes.nextCalled && toolJsRes.res.status === 200, 'Real /tools/utils.js module passes through edge middleware');

  const missingJsRes = await runMiddleware('https://omnitool.worldsneed.com/tools/nonexistent.js', 'GET', 200, 'text/html; charset=utf-8');
  check(missingJsRes.res.status === 404 && missingJsRes.res.headers.get('x-robots-tag') === 'noindex, follow', 'Missing /tools/nonexistent.js fallback returns 404 + noindex');

  check(!/(?:^|\s)(?:url|guideUrl):\s*"guides\//m.test(appCode), 'app.js uses root-relative /guides/ paths (no relative guides/ literals)');
  check(!indexHtml.includes("document.write('<base"), 'index.html avoids document.write for base href');

  const cssGuideHtml = fs.readFileSync(path.join(root, 'guides', 'css-studio.html'), 'utf8');
  check(cssGuideHtml.includes('/ga-guard.js') && cssGuideHtml.includes('omnitool_ga_optout'), 'Static guides include ga-guard.js & omnitool_ga_optout check');

  const h1Count = (indexHtml.match(/<h1\b/gi) || []).length;
  check(h1Count === 1, `index.html contains exactly 1 <h1> tag (found ${h1Count})`);
}

console.log(`\nSUMMARY: ${passed} checks passed (0 failures)!`);
