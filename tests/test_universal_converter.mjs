import assert from 'node:assert/strict';
import fs from 'node:fs';
import converter, {
  normalizeFormat,
  findConversionTargets,
  parseCsv,
  serializeDelimited,
  parseYaml,
  serializeYaml,
  parseXml,
  serializeXml,
  parseToml,
  serializeToml,
  parseIni,
  serializeIni,
  serializeSql,
  parseSubtitles,
  serializeSrt,
  serializeVtt,
  markdownToHtml,
  htmlToMarkdown,
  htmlToPlainText,
  encodeBmpFromCanvas
} from '../tools/universal-converter.js';
import { onRequest as edgeMiddleware } from '../functions/_middleware.js';

function createMockElement(id = '', tagName = 'DIV') {
  const listeners = {};
  const classSet = new Set();
  const el = {
    id,
    tagName,
    value: '',
    checked: false,
    disabled: false,
    textContent: '',
    innerText: '',
    innerHTML: '',
    style: {},
    dataset: {},
    classList: {
      add: (c) => classSet.add(c),
      remove: (c) => classSet.delete(c),
      toggle: (c, force) => (force === undefined ? (classSet.has(c) ? classSet.delete(c) : classSet.add(c)) : (force ? classSet.add(c) : classSet.delete(c))),
      contains: (c) => classSet.has(c)
    },
    addEventListener: (evt, fn) => {
      listeners[evt] = listeners[evt] || [];
      listeners[evt].push(fn);
    },
    click: () => {
      (listeners.click || []).forEach(fn => fn({ target: el, preventDefault() {} }));
    },
    dispatchEvent: (e) => {
      (listeners[e.type] || []).forEach(fn => fn(e));
    },
    querySelector: () => null,
    querySelectorAll: () => []
  };
  return el;
}

function createConverterMockContainer() {
  const byId = new Map();
  const idList = [
    '#uc-mode-file', '#uc-mode-text', '#uc-file-zone', '#uc-text-zone',
    '#uc-dropzone', '#uc-file-input', '#uc-drop-title', '#uc-drop-sub',
    '#uc-text-fmt', '#uc-text-input', '#uc-reset-btn', '#uc-source-card',
    '#uc-detected-badge', '#uc-source-size', '#uc-sheet-picker', '#uc-sheet-select',
    '#uc-target-select', '#uc-quick-targets', '#uc-route-pill', '#uc-options-box',
    '#uc-opt-image-group', '#uc-opt-pdf-group', '#uc-opt-audio-group',
    '#uc-img-scale', '#uc-render-theme', '#uc-img-quality', '#uc-img-quality-val',
    '#uc-img-quality-row', '#uc-bundle-zip', '#uc-pdf-size', '#uc-pdf-orient',
    '#uc-mp3-bitrate', '#uc-convert-btn', '#uc-copy-btn', '#uc-download-btn',
    '#uc-stats-bar', '#uc-stat-format', '#uc-stat-size', '#uc-stat-meta',
    '#uc-empty-preview', '#uc-loading-preview', '#uc-loading-msg',
    '#uc-image-output', '#uc-page-pills', '#uc-preview-img', '#uc-text-output',
    '#uc-audio-output', '#uc-audio-title', '#uc-audio-player', '#uc-archive-output',
    '#uc-file-ready-card', '#uc-file-ready-title', '#uc-file-ready-desc',
    '#uc-hero-download-btn'
  ];
  for (const sel of idList) byId.set(sel, createMockElement(sel.slice(1)));

  const sampleButtons = ['csv', 'json', 'html', 'md', 'srt'].map(s => {
    const b = createMockElement('', 'BUTTON');
    b.dataset.sample = s;
    return b;
  });

  return {
    byId,
    sampleButtons,
    querySelector(sel) {
      return byId.get(sel) || null;
    },
    querySelectorAll(sel) {
      if (sel === '.uc-sample-btn') return sampleButtons;
      return [];
    }
  };
}

let passed = 0;
function test(name, fn) {
  return Promise.resolve().then(fn).then(() => {
    passed++;
    console.log(`  ✓ ${name}`);
  });
}

async function run() {
  console.log('🧪 Running Universal File & PNG Converter Studio tests...');

  await test('normalizeFormat handles uppercase, dots, and aliases', () => {
    assert.equal(normalizeFormat('.JPEG'), 'jpg');
    assert.equal(normalizeFormat('.yml'), 'yaml');
    assert.equal(normalizeFormat('markDown'), 'md');
    assert.equal(normalizeFormat('HEIF'), 'heic');
    assert.equal(normalizeFormat('XLSX'), 'xlsx');
  });

  await test('Conversion graph connects Excel, Word, PPTX, PDF, HTML, MD, EPUB, Audio & Video to PNG/JPG/WebP', () => {
    for (const src of ['xlsx', 'csv', 'docx', 'pptx', 'pdf', 'html', 'md', 'epub', 'heic', 'svg', 'json', 'yaml', 'mp3', 'mp4']) {
      const targets = findConversionTargets(src).map(t => t.to);
      assert.ok(targets.includes('png'), `Expected ${src} -> png to be routable, got: ${targets.join(', ')}`);
    }
    const mp4Targets = findConversionTargets('mp4').map(t => t.to);
    assert.ok(mp4Targets.includes('gif') && mp4Targets.includes('mp3') && mp4Targets.includes('wav'));
  });

  await test('CSV/TSV parser and delimited serializer roundtrip quoted commas cleanly', () => {
    const raw = 'name,role,note\n"Vance, Elena",Architect,"Uses ""quotes"""\nMarcus,Security,Clean';
    const parsed = parseCsv(raw, ',');
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].name, 'Vance, Elena');
    assert.equal(parsed[0].note, 'Uses "quotes"');
    assert.equal(parsed[1].role, 'Security');
    const csvOut = serializeDelimited(parsed, ',');
    assert.match(csvOut, /"Vance, Elena"/);
  });

  await test('YAML, XML, TOML, INI, and SQL AST transformations work offline', () => {
    const sample = { service: 'omnitool', port: 8080, offline: true, tags: ['png', 'pdf'] };
    const yamlStr = serializeYaml(sample);
    const yamlParsed = parseYaml(yamlStr);
    assert.equal(yamlParsed.service, 'omnitool');
    assert.equal(yamlParsed.port, 8080);
    assert.equal(yamlParsed.offline, true);
    assert.deepEqual(yamlParsed.tags, ['png', 'pdf']);

    const xmlStr = serializeXml(sample, 'config');
    const xmlParsed = parseXml(xmlStr);
    assert.equal(xmlParsed.config.service, 'omnitool');
    assert.deepEqual(xmlParsed.config.tags, ['png', 'pdf']);

    const tomlStr = serializeToml({ app: 'omni', retries: 3, enabled: true });
    const tomlParsed = parseToml(tomlStr);
    assert.equal(tomlParsed.app, 'omni');
    assert.equal(tomlParsed.retries, 3);
    assert.equal(tomlParsed.enabled, true);

    const iniStr = serializeIni({ database: { host: 'localhost', port: '5432' } });
    const iniParsed = parseIni(iniStr);
    assert.equal(iniParsed.database.host, 'localhost');

    const sql = serializeSql([{ id: 1, name: "O'Connor" }], 'users');
    assert.match(sql, /INSERT INTO `users` \(`id`, `name`\) VALUES \(1, 'O''Connor'\);/);
  });

  await test('SRT <-> WebVTT subtitle parser & serializers preserve timestamps and text', () => {
    const srt = '1\n00:00:01,250 --> 00:00:04,500\nHello world\n\n2\n00:00:05,000 --> 00:00:08,125\nSecond line';
    const cues = parseSubtitles(srt);
    assert.equal(cues.length, 2);
    const vtt = serializeVtt(cues);
    assert.match(vtt, /^WEBVTT/);
    assert.match(vtt, /00:00:01\.250 --> 00:00:04\.500/);
    const roundSrt = serializeSrt(parseSubtitles(vtt));
    assert.match(roundSrt, /00:00:01,250 --> 00:00:04,500/);
  });

  await test('Markdown <-> HTML <-> PlainText conversions preserve headings & tables', () => {
    const md = '# Title\n\nHello **world**!\n\n| A | B |\n|---|---|\n| 1 | 2 |';
    const html = markdownToHtml(md);
    assert.match(html, /<h1>Title<\/h1>/);
    assert.match(html, /<table>/);
    const backMd = htmlToMarkdown(html);
    assert.match(backMd, /# Title/);
    const txt = htmlToPlainText(html);
    assert.ok(txt.includes('Title') && txt.includes('Hello world!'));
  });

  await test('encodeBmpFromCanvas produces valid 24-bit Windows BMP headers', async () => {
    const mockCanvas = {
      width: 2,
      height: 2,
      getContext: () => ({
        getImageData: () => ({
          data: new Uint8ClampedArray([
            255, 0, 0, 255,   0, 255, 0, 255,
            0, 0, 255, 255,   255, 255, 255, 255
          ])
        })
      })
    };
    const blob = encodeBmpFromCanvas(mockCanvas);
    const buf = new Uint8Array(await blob.arrayBuffer());
    assert.equal(buf[0], 0x42); // 'B'
    assert.equal(buf[1], 0x4d); // 'M'
    assert.equal(buf.length, 70);
  });

  await test('Split-View UI structure, presetTarget routing, and tab switcher work cleanly', () => {
    const html = converter.renderUI();
    assert.match(html, /class="tool-content-layout split-view"/, 'Split-view root required');
    const panelCount = (html.match(/class="tool-panel"/g) || []).length;
    assert.equal(panelCount, 2, 'Exactly two .tool-panel columns required');
    assert.match(html, /class="tool-guide-card"/, 'Bottom .tool-guide-card required');

    const prevDoc = globalThis.document;
    globalThis.document = { body: createMockElement('body', 'BODY') };
    try {
      const container = createConverterMockContainer();
      let registeredSwitcher = null;
      const mockApp = {
        activeSubtab: 'png',
        registerTabSwitcher(id, fn) { if (id === 'universal-converter') registeredSwitcher = fn; },
        showToast() {},
        copyText() {}
      };
      converter.init(container, mockApp);
      assert.equal(converter.presetTarget, 'png');
      assert.equal(mockApp.activeSubtab, null);
      assert.equal(typeof registeredSwitcher, 'function');
      assert.match(container.byId.get('#uc-drop-title').textContent, /PNG Image/);

      registeredSwitcher('yaml');
      assert.equal(converter.presetTarget, 'yaml');
      assert.match(container.byId.get('#uc-drop-title').textContent, /YAML/);

      container.sampleButtons[0].click(); // csv sample
      assert.equal(converter.sourceFormat, 'csv');
      assert.equal(converter.targetFormat, 'yaml');

      converter.cleanup();
    } finally {
      globalThis.document = prevDoc;
    }
  });

  await test('Edge SSR serves canonical URL for both /tool/universal-converter and /tool/excel-to-png', async () => {
    const indexHtml = fs.readFileSync('index.html', 'utf8');
    const mkNext = () => async () => new Response(indexHtml, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });

    const r1 = await edgeMiddleware({
      request: new Request('https://omnitool.worldsneed.com/tool/universal-converter'),
      env: {},
      next: mkNext()
    });
    assert.equal(r1.status, 200);
    const h1 = await r1.text();
    assert.match(h1, /<link\s+rel="canonical"\s+href="https:\/\/omnitool\.worldsneed\.com\/tool\/universal-converter"\s*\/?>/);
    assert.match(h1, /<meta\s+property="og:url"\s+content="https:\/\/omnitool\.worldsneed\.com\/tool\/universal-converter"\s*\/?>/);

    const r2 = await edgeMiddleware({
      request: new Request('https://omnitool.worldsneed.com/tool/excel-to-png'),
      env: {},
      next: mkNext()
    });
    assert.equal(r2.status, 200);
    const h2 = await r2.text();
    assert.match(h2, /<link\s+rel="canonical"\s+href="https:\/\/omnitool\.worldsneed\.com\/tool\/universal-converter"\s*\/?>/);
    assert.match(h2, /Excel \/ CSV to PNG Image Converter/);
  });

  console.log(`\n🎉 All ${passed} Universal Converter tests passed!`);
}

run().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
