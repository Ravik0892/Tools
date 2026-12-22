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
  encodeBmpFromCanvas,
  buildSheetGridModel,
  extractSheetJsGrid,
  extractExcelJsGrid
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
    '#uc-all-sheets-row', '#uc-all-sheets', '#uc-all-sheets-lbl', '#uc-batch-list',
    '#uc-target-select', '#uc-quick-targets', '#uc-route-pill', '#uc-options-box',
    '#uc-opt-sheet-group', '#uc-sheet-mode', '#uc-sheet-fit', '#uc-max-rows',
    '#uc-wrap-text', '#uc-show-grid', '#uc-trim-blanks', '#uc-excel-rulers',
    '#uc-opt-image-group', '#uc-opt-pdf-group', '#uc-opt-audio-group',
    '#uc-img-scale', '#uc-render-theme', '#uc-img-quality', '#uc-img-quality-val',
    '#uc-img-quality-row', '#uc-bundle-zip', '#uc-pdf-size', '#uc-pdf-orient',
    '#uc-mp3-bitrate', '#uc-convert-btn', '#uc-copy-btn', '#uc-copy-img-btn', '#uc-download-btn',
    '#uc-stats-bar', '#uc-stat-format', '#uc-stat-size', '#uc-stat-meta',
    '#uc-empty-preview', '#uc-loading-preview', '#uc-loading-msg',
    '#uc-image-output', '#uc-page-pills', '#uc-pager-bar', '#uc-prev-page',
    '#uc-next-page', '#uc-pager-label', '#uc-zoom-img-btn', '#uc-save-single-btn',
    '#uc-img-frame', '#uc-preview-img', '#uc-text-output',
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

  await test('Split-View UI structure, v2 batch/clipboard controls, presetTarget, and lifecycle cleanup work', () => {
    const html = converter.renderUI();
    assert.match(html, /class="tool-content-layout split-view"/, 'Split-view root required');
    const panelCount = (html.match(/class="tool-panel"/g) || []).length;
    assert.equal(panelCount, 2, 'Exactly two .tool-panel columns required');
    assert.match(html, /class="tool-guide-card"/, 'Bottom .tool-guide-card required');
    assert.match(html, /id="uc-file-input" multiple/, 'Multi-file batch input required');
    assert.match(html, /id="uc-copy-img-btn"/, 'Copy PNG clipboard button required');
    assert.match(html, /id="uc-all-sheets"/, 'All-sheets checkbox required');
    assert.match(html, /id="uc-sheet-mode"/, 'Spreadsheet layout mode selector required');
    assert.match(html, /id="uc-sheet-fit"/, 'Column fit selector required');
    assert.match(html, /id="uc-pager-bar"/, 'Pager navigation bar required');
    assert.match(html, /id="uc-save-single-btn"/, 'Save single active image button required');

    const prevDoc = globalThis.document;
    let pasteAdded = 0;
    let pasteRemoved = 0;
    globalThis.document = {
      body: createMockElement('body', 'BODY'),
      addEventListener: (ev) => { if (ev === 'paste') pasteAdded++; },
      removeEventListener: (ev) => { if (ev === 'paste') pasteRemoved++; }
    };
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
      assert.equal(pasteAdded, 1, 'Global paste listener should attach on init');
      assert.match(container.byId.get('#uc-drop-title').textContent, /PNG Image/);

      registeredSwitcher('yaml');
      assert.equal(converter.presetTarget, 'yaml');
      assert.match(container.byId.get('#uc-drop-title').textContent, /YAML/);

      container.sampleButtons[0].click(); // csv sample
      assert.equal(converter.sourceFormat, 'csv');
      assert.equal(converter.targetFormat, 'yaml');

      converter.cleanup();
      assert.equal(pasteRemoved, 1, 'Global paste listener must detach on cleanup');
    } finally {
      globalThis.document = prevDoc;
    }
  });

  await test('buildSheetGridModel preserves merged dashboard spans, formatted values, and Data-Only blank trimming', () => {
    const raw = [
      ['WORLDSNEED PERSONAL DEBT PLANNER', '', '', '', ''],
      ['', '', '', '', ''],
      ['TOTAL DEBT', '₹3,30,000', '', 'ANNUAL RATE', '12.0%'],
      ['D001', 'Personal Loan', '', '1,00,000', 'Active']
    ];
    const merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 4 } }];

    const exact = buildSheetGridModel(raw, merges, { trimBlanks: false });
    assert.equal(exact.rows.length, 4);
    assert.equal(exact.rows[0].length, 5);
    assert.equal(exact.rows[0][0].colSpan, 5);
    assert.equal(exact.rows[0][1].skip, true);
    assert.ok(!JSON.stringify(exact.rows).includes('col_2'), 'Must never invent fake col_2 headers');

    const dataOnly = buildSheetGridModel(raw, merges, { trimBlanks: true });
    assert.equal(dataOnly.rows.length, 3, 'Blank separator row 2 trimmed in Data-Only mode');
    assert.equal(dataOnly.rows[0].length, 4, 'Blank separator column 3 trimmed cleanly');
    assert.equal(dataOnly.rows[0][0].colSpan, 4, 'Merged banner colSpan adjusted after blank col removal');
  });

  await test('extractSheetJsGrid reads formatted cell.w values and skips hidden rows', () => {
    const fakeWs = {
      '!ref': 'A1:B3',
      '!merges': [],
      '!rows': [{}, { hidden: true }, {}],
      A1: { t: 's', v: 'Loan', w: 'Loan' },
      B1: { t: 'n', v: 0.12, w: '12.0%' },
      A2: { t: 's', v: 'HiddenRow', w: 'HiddenRow' },
      B2: { t: 'n', v: 999, w: '999' },
      A3: { t: 's', v: 'Education', w: 'Education' },
      B3: { t: 'n', v: 200000, w: '₹2,00,000' }
    };
    const fakeXlsx = {
      utils: {
        decode_range: () => ({ s: { r: 0, c: 0 }, e: { r: 2, c: 1 } }),
        encode_cell: ({ r, c }) => `${String.fromCharCode(65 + c)}${r + 1}`
      }
    };
    const gm = extractSheetJsGrid(fakeWs, fakeXlsx, { trimBlanks: false });
    assert.equal(gm.rows.length, 2, 'Hidden row skipped cleanly');
    assert.equal(gm.rows[0][1].text, '12.0%');
    assert.equal(gm.rows[1][1].text, '₹2,00,000');
  });

  await test('extractExcelJsGrid preserves formula zero results and formatted currency/percentage strings', () => {
    const mockCols = [
      { hidden: false, width: 22 },
      { hidden: false, width: 16 },
      { hidden: false, width: 14 }
    ];
    const mockCells = [
      [
        { value: 'PRINCIPAL REPAID', text: 'PRINCIPAL REPAID', fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F766E' } }, font: { bold: true, color: { argb: 'FFFFFFFF' } } },
        { value: { formula: 'B4-E4', result: 0 }, text: '', numFmt: '₹#,##0', font: { bold: true } }, // empty ExcelJS cell.text + formula result 0
        { value: 0.12, text: '0.12', numFmt: '0.0%' }
      ],
      [
        { value: 'TOTAL ORIGINAL DEBT', text: 'TOTAL ORIGINAL DEBT' },
        { value: { sharedFormula: 'H4' }, text: '' }, // unresolved sharedFormula falling back to SheetJS cached value
        { value: 330000, text: '330000', numFmt: '₹#,##0' }
      ]
    ];
    const mockWorksheet = {
      rowCount: 2,
      columnCount: 3,
      getColumn: (c) => mockCols[c - 1],
      getRow: (r) => ({
        hidden: false,
        height: 22,
        getCell: (c) => mockCells[r - 1][c - 1]
      }),
      model: { merges: [] }
    };
    const mockSheetJsWs = {
      B1: { t: 'n', v: 0, w: '₹0' },
      C1: { t: 'n', v: 0.12, w: '12.0%' },
      B2: { t: 'n', v: 0, w: '0' },
      C2: { t: 'n', v: 330000, w: '₹330,000' }
    };
    const mockXlsx = {
      utils: { encode_cell: ({ r, c }) => `${String.fromCharCode(65 + c)}${r + 1}` },
      SSF: { format: (fmt, val) => (fmt.includes('%') ? `${(val * 100).toFixed(1)}%` : String(val)) }
    };

    const grid = extractExcelJsGrid(mockWorksheet, { trimBlanks: false, sheetJsWs: mockSheetJsWs, XLSX: mockXlsx });
    assert.equal(grid.rows[0][0].style.fill, '#0f766e', 'ExcelJS fill color preserved');
    assert.equal(grid.rows[0][1].text, '₹0', 'Formula result 0 must never become blank');
    assert.equal(grid.rows[0][2].text, '12.0%', 'Percent numFmt formatted cleanly instead of raw 0.12');
    assert.equal(grid.rows[1][1].text, '0', 'Shared formula falls back cleanly to SheetJS cached 0');
    assert.equal(grid.rows[1][2].text, '₹330,000', 'Currency numFmt formatted cleanly');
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
