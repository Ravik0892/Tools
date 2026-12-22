import fs from 'fs';
import path from 'path';
import vm from 'node:vm';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.join(__dirname, '..');

// Helper to escape XML special entities
const escapeXml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
};

// Dynamic ISO date (YYYY-MM-DD)
const TODAY = new Date().toISOString().slice(0, 10);

// 1. Core Landing, Virtual Views & Legal Pages
const mainPages = [
  {
    loc: 'https://omnitool.worldsneed.com/',
    lastmod: TODAY,
    changefreq: 'daily',
    priority: '1.0',
    comment: 'Main Landing and Live Workstation App'
  },
  {
    loc: 'https://omnitool.worldsneed.com/landing',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.95',
    comment: 'Features Showcase and Welcome Landing'
  },
  {
    loc: 'https://omnitool.worldsneed.com/plans',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.90',
    comment: 'PRO Membership Plans and Instant License Checkout'
  },
    {
    loc: 'https://omnitool.worldsneed.com/privacy',
    lastmod: TODAY,
    changefreq: 'monthly',
    priority: '0.70',
    comment: 'Privacy Policy and Zero-Data-Transmission Guarantee'
  },
  {
    loc: 'https://omnitool.worldsneed.com/about',
    lastmod: TODAY,
    changefreq: 'monthly',
    priority: '0.70',
    comment: 'About OmniTool Hub and Engineering Architecture'
  },
  {
    loc: 'https://omnitool.worldsneed.com/contact',
    lastmod: TODAY,
    changefreq: 'monthly',
    priority: '0.70',
    comment: 'Contact, Developer Support and Issue Reporting'
  },
  {
    loc: 'https://omnitool.worldsneed.com/terms',
    lastmod: TODAY,
    changefreq: 'monthly',
    priority: '0.70',
    comment: 'Terms of Service and Licensing Conditions'
  },
  {
    loc: 'https://omnitool.worldsneed.com/refund',
    lastmod: TODAY,
    changefreq: 'monthly',
    priority: '0.60',
    comment: 'Refund and Cancellation Policy'
  },
  {
    loc: 'https://omnitool.worldsneed.com/cookies',
    lastmod: TODAY,
    changefreq: 'monthly',
    priority: '0.60',
    comment: 'Cookie and Local Storage Policy'
  }
];

// 2. Category Hub Pages
const categoryPages = [
  {
    loc: 'https://omnitool.worldsneed.com/category/dev',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.85',
    comment: 'Developer and Code Utilities Category Hub'
  },
  {
    loc: 'https://omnitool.worldsneed.com/category/text',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.85',
    comment: 'Text, Writing and Document Tools Category Hub'
  },
  {
    loc: 'https://omnitool.worldsneed.com/category/design',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.85',
    comment: 'Design, CSS, Graphics and Media Studio Category Hub'
  },
  {
    loc: 'https://omnitool.worldsneed.com/category/math',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.85',
    comment: 'Math, Time, Security and Network Calculators Category Hub'
  }
];

// 3. Guides Hub & Payment Guide
const guidesHub = [
  {
    loc: 'https://omnitool.worldsneed.com/guides/',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.90',
    comment: 'Guides and Documentation Master Hub'
  },
  {
    loc: 'https://omnitool.worldsneed.com/guides/payment-guide',
    lastmod: TODAY,
    changefreq: 'weekly',
    priority: '0.85',
    comment: 'Step-by-Step Payment and Activation Guide'
  }
];

// 4. Map each guide to its dedicated SVG poster for Google Image indexing
const posterMap = {};

// Load original toolsData from generate-guides.mjs
const genScript = fs.readFileSync(path.join(projectRoot, 'scripts', 'generate-guides.mjs'), 'utf8');
const diagRegex = /\{\s*id:\s*["']([^"']+)["'][\s\S]*?src:\s*["']([^"']+)["'][\s\S]*?caption:\s*["']([^"']+)["']/g;
let dm;
while ((dm = diagRegex.exec(genScript)) !== null) {
  posterMap[dm[1]] = {
    src: dm[2].replace(/^\.\.\//, ''),
    caption: dm[3]
  };
}

// Load newToolsData
try {
  const newToolsPath = path.join(projectRoot, 'scripts', 'new-tools-data.mjs');
  const { newToolsData } = await import('file:///' + newToolsPath.replace(/\\/g, '/'));
  newToolsData.forEach(t => {
    if (t.diagram) {
      posterMap[t.id] = {
        src: t.diagram.src.replace(/^\.\.\//, ''),
        caption: t.diagram.caption
      };
    }
  });
} catch (e) {
  console.warn('[Sitemap] Notice loading newToolsData:', e.message);
}

// Read all HTML guides from disk
const guidesDir = path.join(projectRoot, 'guides');
const guideHtmlFiles = fs.existsSync(guidesDir)
  ? fs.readdirSync(guidesDir)
      .filter(f => f.endsWith('.html') && f !== 'index.html' && f !== 'payment-guide.html')
      .sort()
  : [];

// Auto-discover dedicated SVG posters embedded directly in standalone custom guides
for (const file of guideHtmlFiles) {
  const toolId = file.replace('.html', '');
  if (posterMap[toolId]) continue;
  const html = fs.readFileSync(path.join(guidesDir, file), 'utf8');
  const svgMatch = html.match(/src="\.\.\/(social_media_assets\/[^"]+\.svg)"/);
  if (svgMatch) {
    const capMatch = html.match(/<figcaption[\s\S]*?<\/strong>\s*([\s\S]*?)<\/span>/);
    const caption = capMatch ? capMatch[1].replace(/<[^>]+>/g, '').trim() : `${toolId} technical reference diagram`;
    posterMap[toolId] = { src: svgMatch[1], caption };
  }
}

const guideEntries = guideHtmlFiles.map((file, idx) => {
  const toolId = file.replace('.html', '');
  const poster = posterMap[toolId];

  return {
    loc: `https://omnitool.worldsneed.com/guides/${toolId}`,
    lastmod: TODAY,
    changefreq: 'monthly',
    priority: '0.80',
    comment: idx === 0 ? 'Individual Tool Guides with Dedicated Technical Posters' : null,
    image: poster ? {
      loc: `https://omnitool.worldsneed.com/${poster.src}`,
      title: `${toolId.split('-').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ')} Technical Reference Poster`,
      caption: poster.caption
    } : null
  };
});

// 4.1 Scan Multilingual Localized Guides (Spanish, Portuguese, German, French)
const localizedDirs = ['es', 'pt', 'de', 'fr'];
const localizedCommentMap = {
  es: 'Multilingual International SEO Guides (Spanish / Español)',
  pt: 'Multilingual International SEO Guides (Portuguese / Português)',
  de: 'Multilingual International SEO Guides (German / Deutsch)',
  fr: 'Multilingual International SEO Guides (French / Français)'
};
const localizedGuideEntries = [];
localizedDirs.forEach(lang => {
  const langDir = path.join(guidesDir, lang);
  if (fs.existsSync(langDir)) {
    localizedGuideEntries.push({
      loc: `https://omnitool.worldsneed.com/guides/${lang}/`,
      lastmod: TODAY,
      changefreq: 'weekly',
      priority: '0.85',
      comment: localizedCommentMap[lang] || `Multilingual SEO Guides (${lang.toUpperCase()})`
    });

    const files = fs.readdirSync(langDir).filter(f => f.endsWith('.html') && f !== 'index.html').sort();
    files.forEach(file => {
      const toolId = file.replace('.html', '');
      localizedGuideEntries.push({
        loc: `https://omnitool.worldsneed.com/guides/${lang}/${toolId}`,
        lastmod: TODAY,
        changefreq: 'monthly',
        priority: '0.80'
      });
    });
  }
});

// 5. Load runtime app object safely in a headless sandbox (readyState='loading' prevents app.init())
const appJsPath = path.join(projectRoot, 'app.js');
const appJs = fs.readFileSync(appJsPath, 'utf8');

function extractAppMetadata(source) {
  const noop = () => {};
  const mockEl = () => ({
    style: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute: noop,
    getAttribute: () => null,
    appendChild: noop,
    remove: noop,
    addEventListener: noop,
    querySelector: () => null,
    querySelectorAll: () => []
  });
  const sandbox = {
    console,
    URL,
    URLSearchParams,
    setTimeout: () => 0,
    clearTimeout: noop,
    setInterval: () => 0,
    clearInterval: noop,
    btoa: (s) => Buffer.from(s, 'binary').toString('base64'),
    atob: (s) => Buffer.from(s, 'base64').toString('binary'),
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    navigator: { userAgent: 'Mozilla/5.0' },
    document: {
      readyState: 'loading',
      documentElement: mockEl(),
      head: mockEl(),
      body: mockEl(),
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: mockEl,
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
  vm.runInNewContext(source, sandbox, { filename: 'app.js' });
  return sandbox.window.app;
}

const appObj = extractAppMetadata(appJs);
const appToolsList = (appObj?.tools || []).filter(t => t && t.id && t.id !== 'admin-settings');
const appTools = appToolsList.map(t => t.id);

const primaryToolEntries = appTools.map((id, index) => ({
  loc: `https://omnitool.worldsneed.com/tool/${id}`,
  lastmod: TODAY,
  changefreq: 'weekly',
  priority: '0.85',
  comment: index === 0 ? 'Direct Clean Primary Tool URLs for Maximum Google Search Indexing' : null
}));

// Keep subtool tab aliases out of sitemap.xml (49 primary suites + 122 static guides keep crawl budget focused)
const canonicalAliasMap = {
  'clip-path': 'clip-path-generator',
  'clippath': 'clip-path-generator',
  'unlock-pdf': 'pdf-security',
  'protect-pdf': 'pdf-security',
  'rotate-pdf': 'pdf-organizer',
  'cidr-calculator': 'subnet-calculator',
  'mac-address-lookup': 'mac-lookup',
  'path-morph': 'svg-morph',
  'font-generator': 'fancy-font-generator',
  'instagram-fonts': 'fancy-font-generator',
  'zalgo-text-generator': 'fancy-font-generator',
  'aspect-ratio': 'aspect-ratio-calculator',
  'social-media-resizer': 'aspect-ratio-calculator',
  'ratio-calculator': 'aspect-ratio-calculator',
  'chmod': 'chmod-calculator',
  'permissions-calculator': 'chmod-calculator',
  'browser-capture': 'screenshot-capture',
  'screenshot': 'screenshot-capture',
  'screen-capture': 'screenshot-capture',
  'jwt-debugger': 'jwt-decoder',
  'color-converter': 'color-lab',
  'diff-checker': 'text-diff',
  'css-minifier': 'css-studio',
  'html-encoder': 'text-encoder-suite',
  'file-to-png': 'universal-converter',
  'excel-to-png': 'universal-converter',
  'word-to-png': 'universal-converter',
  'pptx-to-png': 'universal-converter',
  'html-to-png': 'universal-converter',
  'markdown-to-png': 'universal-converter',
  'yaml-converter': 'universal-converter',
  'xml-converter': 'universal-converter',
  'toml-converter': 'universal-converter',
  'srt-to-vtt': 'universal-converter',
  'epub-to-pdf': 'universal-converter',
  'zip-extractor': 'universal-converter',
  'receipt-maker': 'invoice-generator',
  'gst-invoice-generator': 'invoice-generator',
  'quote-generator': 'invoice-generator',
  'estimate-maker': 'invoice-generator',
  'proforma-invoice': 'invoice-generator'
};

// Build XML document with standard sitemap and Google Image sitemap namespaces
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
xml += '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';

function appendEntries(entries) {
  for (const e of entries) {
    if (e.comment) {
      xml += `\n  <!-- ${e.comment} -->\n`;
    }
    xml += '  <url>\n';
    xml += `    <loc>${escapeXml(e.loc)}</loc>\n`;
    xml += `    <lastmod>${e.lastmod}</lastmod>\n`;
    xml += `    <changefreq>${e.changefreq}</changefreq>\n`;
    xml += `    <priority>${e.priority}</priority>\n`;
    if (e.image) {
      xml += '    <image:image>\n';
      xml += `      <image:loc>${escapeXml(e.image.loc)}</image:loc>\n`;
      if (e.image.title) {
        xml += `      <image:title>${escapeXml(e.image.title)}</image:title>\n`;
      }
      if (e.image.caption) {
        xml += `      <image:caption>${escapeXml(e.image.caption)}</image:caption>\n`;
      }
      xml += '    </image:image>\n';
    }
    xml += '  </url>\n';
  }
}

appendEntries(mainPages);
appendEntries(categoryPages);
appendEntries(guidesHub);
appendEntries(guideEntries);
appendEntries(localizedGuideEntries);
appendEntries(primaryToolEntries);

xml += '</urlset>\n';

// Write root sitemap.xml
const rootSitemapPath = path.join(projectRoot, 'sitemap.xml');
fs.writeFileSync(rootSitemapPath, xml, 'utf8');

// Write Android asset mirror
const androidSitemapPath = path.join(projectRoot, 'omnitool-android-app', 'app', 'src', 'main', 'assets', 'web', 'sitemap.xml');
if (fs.existsSync(path.dirname(androidSitemapPath))) {
  fs.writeFileSync(androidSitemapPath, xml, 'utf8');
}

// 6. Generate Cloudflare Pages edge SEO manifest (functions/_seo-manifest.js)
const toolsById = Object.fromEntries(appToolsList.map(t => [t.id, t]));
const manifestTools = {};

for (const tool of appToolsList) {
  const guideSlug = fs.existsSync(path.join(guidesDir, `${tool.id}.html`)) ? `/guides/${tool.id}` : null;
  manifestTools[tool.id] = {
    isPrimary: true,
    canonicalId: canonicalAliasMap[tool.id] || tool.id,
    name: tool.name,
    title: `${tool.name} | OmniTool Hub`,
    desc: tool.desc || '',
    category: tool.category || 'dev',
    subcategory: tool.subcategory || '',
    subLabel: tool.subLabel || 'Developer Utilities',
    keywords: `${tool.id.replace(/-/g, ' ')}, ${tool.name.toLowerCase()}, free online tool, privacy-first utility`,
    guidePath: guideSlug
  };
}

for (const [subId, meta] of Object.entries(appObj?.subtoolsRegistry || {})) {
  if (!meta || subId === 'admin-settings') continue;
  const canonicalId = canonicalAliasMap[subId] || subId;
  const rawGuide = meta.guideUrl ? '/' + String(meta.guideUrl).replace(/^\//, '').replace(/#.*$/, '').replace(/\.html$/, '') : null;
  const guideFileCheck = rawGuide ? path.join(projectRoot, rawGuide.replace(/^\//, '') + '.html') : null;
  manifestTools[subId] = {
    canonicalId,
    name: meta.name,
    title: meta.title || `${meta.name} | OmniTool Hub`,
    desc: meta.desc || '',
    category: meta.category || toolsById[meta.suiteId]?.category || 'dev',
    subLabel: meta.subLabel || toolsById[meta.suiteId]?.subLabel || 'Utility Suite',
    keywords: meta.keywords || `${subId.replace(/-/g, ' ')}, ${meta.name.toLowerCase()}`,
    guidePath: guideFileCheck && fs.existsSync(guideFileCheck) ? rawGuide : (manifestTools[meta.suiteId]?.guidePath || null)
  };
}

for (const [aliasId, redir] of Object.entries(appObj?.toolRedirects || {})) {
  if (!redir || manifestTools[aliasId] || aliasId === 'admin-settings') continue;
  const canonicalId = canonicalAliasMap[aliasId] || aliasId;
  const targetMeta = manifestTools[canonicalId] || manifestTools[redir.suiteId];
  if (!targetMeta) continue;
  const readableName = aliasId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  manifestTools[aliasId] = {
    canonicalId,
    name: canonicalAliasMap[aliasId] ? targetMeta.name : `${readableName} (${targetMeta.name})`,
    title: canonicalAliasMap[aliasId] ? targetMeta.title : `${readableName} — ${targetMeta.name} | OmniTool Hub`,
    desc: targetMeta.desc,
    category: targetMeta.category,
    subLabel: targetMeta.subLabel,
    keywords: `${aliasId.replace(/-/g, ' ')}, ${targetMeta.keywords || ''}`,
    guidePath: fs.existsSync(path.join(guidesDir, `${aliasId}.html`)) ? `/guides/${aliasId}` : targetMeta.guidePath
  };
}

const categories = {
  dev: {
    title: 'Developer Tools & Code Utilities | OmniTool Hub',
    desc: 'Free client-side developer utilities: JSON formatter, SQL beautifier, JWT decoder, AES/RSA cryptography, cURL converter, Regex tester, and Cron builder.',
    heading: 'Developer Tools & Code Utilities'
  },
  text: {
    title: 'Text, Writing & PDF Document Tools | OmniTool Hub',
    desc: 'Client-side PDF toolbox, Word/Excel/PPTX to PDF converters, e-sign, OCR search, Markdown editor, text diff, and readability analyzer.',
    heading: 'Text, Writing & PDF Document Tools'
  },
  design: {
    title: 'Design, CSS & Media Studio Tools | OmniTool Hub',
    desc: 'Browser-native CSS gradient & shadow builders, WCAG color contrast lab, SVG animator, favicon maker, screen recorder, and audio/video utilities.',
    heading: 'Design, CSS & Media Studio Tools'
  },
  math: {
    title: 'Math, Finance, Subnet & Security Calculators | OmniTool Hub',
    desc: 'Scientific calculator, SIP & EMI loan amortization planner, IP subnet/CIDR calculator, unit converter, date calculator, and password generator.',
    heading: 'Math, Finance, Subnet & Security Calculators'
  }
};

for (const tool of appToolsList) {
  if (tool.subcategory && !categories[tool.subcategory]) {
    const label = tool.subLabel || tool.subcategory;
    categories[tool.subcategory] = {
      title: `${label} | OmniTool Hub`,
      desc: `Explore ${label} running 100% client-side in your browser with zero server uploads.`,
      heading: label
    };
  }
}

for (const [catKey, catObj] of Object.entries(categories)) {
  const matching = appToolsList
    .filter(t => t.category === catKey || t.subcategory === catKey)
    .map(t => ({ id: t.id, name: t.name, desc: t.desc || '' }));
  catObj.tools = matching;
}

function stripTagsPlain(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&rarr;/g, '->')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractGuideDetails(htmlPath) {
  if (!fs.existsSync(htmlPath)) return null;
  const h = fs.readFileSync(htmlPath, 'utf8');
  const articleMatch = h.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
  const articleHtml = articleMatch ? articleMatch[1] : '';
  const leadMatch = articleHtml.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const summary = leadMatch ? stripTagsPlain(leadMatch[1]).slice(0, 360) : '';

  const features = [];
  const tabRegex = /<div\s+class="tab-section"[\s\S]*?<div\s+class="tab-title"[^>]*>([\s\S]*?)<\/div>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let tm;
  while ((tm = tabRegex.exec(articleHtml)) !== null && features.length < 4) {
    const titleSpan = tm[1].replace(/<span\s+class="tab-badge"[\s\S]*?<\/span>/i, '');
    const title = stripTagsPlain(titleSpan).replace(/^\d+\.\s*/, '');
    const desc = stripTagsPlain(tm[2]).slice(0, 220);
    if (title && desc) features.push({ title, desc });
  }

  const steps = [];
  const olMatch = articleHtml.match(/<ol[^>]*>([\s\S]*?)<\/ol>/i);
  if (olMatch) {
    for (const sm of olMatch[1].matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)) {
      const txt = stripTagsPlain(sm[1]);
      if (txt && steps.length < 5) steps.push(txt);
    }
  }

  const faqs = [];
  const faqRegex = /<div\s+class="faq-item"[^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi;
  let fm;
  while ((fm = faqRegex.exec(articleHtml)) !== null && faqs.length < 2) {
    const q = stripTagsPlain(fm[1]);
    const a = stripTagsPlain(fm[2]).slice(0, 260);
    if (q && a) faqs.push({ q, a });
  }

  if (!summary && !features.length && !steps.length && !faqs.length) return null;
  return { summary, features, steps, faqs };
}

const guideDetailsByPath = {};
for (const file of fs.readdirSync(guidesDir).filter(f => f.endsWith('.html') && f !== 'index.html').sort()) {
  const details = extractGuideDetails(path.join(guidesDir, file));
  if (details) {
    guideDetailsByPath[`/guides/${file.replace('.html', '')}`] = details;
  }
}

const pages = {
  plans: {
    title: 'Membership Pricing Plans & PRO Pass | OmniTool Hub',
    desc: 'Unlock ad-free offline access to all OmniTool Hub suites and utilities with a one-time Lifetime Developer Pass or Monthly PRO plan.',
    heading: 'Membership Pricing Plans & PRO Pass',
    highlights: [
      'Free Core Plan: 50+ suite hubs (90+ browser utilities) and 98 tutorials remain free with zero sign-up required.',
      'PRO Monthly & Lifetime Developer Pass: ad-free desktop & mobile PWA mode, bulk offline pipelines, and priority license support.',
      'Supports instant checkout via UPI, Razorpay, Gumroad, and PayPal with client-side HMAC token activation.'
    ]
  },
  'payment-guide': {
    title: 'Payment & License Activation Guide | OmniTool Hub',
    desc: 'Step-by-step instructions for activating OmniTool Hub PRO using UPI, Razorpay, Gumroad license keys, or PayPal.',
    heading: 'Payment & License Activation Guide',
    highlights: [
      'Pay safely via GPay, PhonePe, Paytm (12-digit UTR), Gumroad License Key, Razorpay, or PayPal.',
      'Activate locally in your browser without creating cloud accounts or storing passwords.'
    ]
  },
  privacy: {
    title: 'Privacy Policy & Data Protection | OmniTool Hub',
    desc: "OmniTool Hub's official Privacy Policy: zero-knowledge client-side processing, GDPR, CCPA, and analytics disclosures.",
    heading: 'Privacy Policy & Data Protection',
    highlights: [
      '100% client-side execution: PDFs, JSON payloads, keys, and images stay strictly in browser memory.',
      'No server uploads for any offline suite; optional AI PDF summarizer and Temp Mail clearly disclose third-party API transport when explicitly triggered.',
      'Compliant with GDPR, CCPA, and opt-out telemetry controls via localStorage and ga-guard.'
    ]
  },
  about: {
    title: 'About Us | OmniTool Hub',
    desc: 'Learn how OmniTool Hub delivers 50+ privacy-first browser suites (90+ utilities) with WebAssembly and Web Crypto APIs under WorldsNeed.',
    heading: 'About OmniTool Hub',
    highlights: [
      'Built by WorldsNeed as a zero-upload alternative to ad-heavy server-side web converters.',
      'Consolidates 50 developer, PDF, CSS, cryptography, and media suites into one installable PWA.'
    ]
  },
  contact: {
    title: 'Contact Us & Support | OmniTool Hub',
    desc: 'Contact the OmniTool Hub team for license support, bug reports, feature requests, and partnership inquiries.',
    heading: 'Contact OmniTool Hub Support',
    highlights: [
      'Direct support for PRO license recovery, browser compatibility bug reports, and feature requests.',
      'Open-source feedback and issue tracking integrated with our GitHub workflow.'
    ]
  },
  terms: {
    title: 'Terms of Service & Licensing | OmniTool Hub',
    desc: 'Terms of Service, acceptable use, and Lifetime/Monthly PRO license terms for OmniTool Hub.',
    heading: 'Terms of Service & Licensing',
    highlights: [
      'Defines free personal/commercial utility usage rights and PRO license device activation terms.',
      'Client-side software provided with full transparency on local computation and liability.'
    ]
  },
  refund: {
    title: 'Refund & Cancellation Policy | OmniTool Hub',
    desc: 'Refund eligibility, cancellation procedure, and billing support guidelines for OmniTool Hub PRO plans.',
    heading: 'Refund & Cancellation Policy',
    highlights: [
      'Clear 7-day technical issue refund resolution and simple monthly subscription cancellation instructions.'
    ]
  },
  cookies: {
    title: 'Cookie & Local Storage Policy | OmniTool Hub',
    desc: 'How OmniTool Hub uses browser localStorage for preferences, favorites, and optional analytics cookies.',
    heading: 'Cookie & Local Storage Policy',
    highlights: [
      'Uses browser localStorage purely for offline favorites, UI theme, language preference, and license state.',
      'Includes instant opt-out controls for Google Analytics 4 telemetry.'
    ]
  }
};

const langHome = {};
for (const lang of ['en', 'es', 'pt', 'de', 'fr']) {
  const dict = appObj?.i18n?.[lang] || {};
  langHome[lang] = {
    title: dict.pageTitle || 'OmniTool Hub | The Ultimate All-in-One Utility Suite',
    desc: dict.metaDesc || dict.heroSubtitle || 'A premium, free, privacy-first developer and utility tools web application running 100% client-side.',
    heading: String(dict.heroTitle || 'All-in-One OmniTool Hub').replace(/<[^>]+>/g, '').trim(),
    headingHtml: dict.heroTitle || 'All-in-One <span>OmniTool Hub</span>',
    heroDesc: dict.heroDesc || '',
    badgeText: dict.zeroServer || '',
    offlineTools: dict.offlineTools || 'Offline Tools',
    serverDelay: dict.serverDelay || 'Server Delay',
    clientPrivacy: dict.clientPrivacy || 'Client Privacy',
    surpriseMe: dict.surpriseMe || 'Surprise Me',
    launchTool: dict.launchTool || 'Launch Tool',
    toolCards: appObj?.toolTranslations?.[lang] || {}
  };
}

const rootStaticHtmls = fs.readdirSync(projectRoot)
  .filter(f => f.endsWith('.html') && f !== 'index.html' && f !== '200.html' && !f.startsWith('test_'))
  .flatMap(f => f === 'landing.html' ? ['/landing', '/landing.html', '/welcome', '/showcase'] : [`/${f}`]);

const staticGuidePaths = [
  ...new Set([
    ...rootStaticHtmls,
    '/guides/',
    '/guides/payment-guide',
    ...guideHtmlFiles.map(f => `/guides/${f.replace('.html', '')}`)
  ])
];
localizedDirs.forEach(lang => {
  const langDir = path.join(guidesDir, lang);
  if (fs.existsSync(langDir)) {
    staticGuidePaths.push(`/guides/${lang}/`);
    fs.readdirSync(langDir)
      .filter(f => f.endsWith('.html') && f !== 'index.html')
      .sort()
      .forEach(f => staticGuidePaths.push(`/guides/${lang}/${f.replace('.html', '')}`));
  }
});

const seoManifest = {
  origin: 'https://omnitool.worldsneed.com',
  canonicalAliasMap,
  tools: manifestTools,
  categories,
  pages,
  langHome,
  guideDetailsByPath,
  staticGuidePaths
};

const manifestOutPath = path.join(projectRoot, 'functions', '_seo-manifest.js');
fs.mkdirSync(path.dirname(manifestOutPath), { recursive: true });
fs.writeFileSync(
  manifestOutPath,
  `// Auto-generated by scripts/update-sitemap.mjs — do not edit manually.\nexport const SEO_MANIFEST = ${JSON.stringify(seoManifest, null, 2)};\n`,
  'utf8'
);

const totalCount = mainPages.length + categoryPages.length + guidesHub.length + guideEntries.length + localizedGuideEntries.length + primaryToolEntries.length;
const totalImages = guideEntries.filter(e => e.image).length;
console.log(`[Sitemap] Successfully updated sitemap.xml with ${totalCount} canonical URLs (${primaryToolEntries.length} primary tools, ${guideEntries.length + localizedGuideEntries.length} guides) and ${totalImages} Google Image poster indices on date ${TODAY}.`);
console.log(`[SEO Manifest] Generated functions/_seo-manifest.js with ${Object.keys(manifestTools).length} /tool/* metadata entries and ${Object.keys(categories).length} categories.`);
