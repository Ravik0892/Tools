// OmniTool Hub - Universal File & Image Converter Studio
// 100% Client-Side Auto-Chained File, Document, Image, Data, Archive, Subtitle & Audio Converter
// Conforms to Canonical 2-Panel Split-View Architecture (Left: Input & Settings, Right: Preview & Export)

import { escapeHtml } from './utils.js';

const FORMAT_META = {
  // Raster & Vector Images
  png:  { label: 'PNG Image',       ext: 'png',  mime: 'image/png',               group: 'Image' },
  jpg:  { label: 'JPEG Image',      ext: 'jpg',  mime: 'image/jpeg',              group: 'Image' },
  webp: { label: 'WebP Image',      ext: 'webp', mime: 'image/webp',              group: 'Image' },
  bmp:  { label: 'BMP Bitmap',      ext: 'bmp',  mime: 'image/bmp',               group: 'Image' },
  ico:  { label: 'ICO Multi-Icon',  ext: 'ico',  mime: 'image/x-icon',            group: 'Image' },
  svg:  { label: 'SVG Vector',      ext: 'svg',  mime: 'image/svg+xml',           group: 'Image' },
  heic: { label: 'Apple HEIC',      ext: 'heic', mime: 'image/heic',              group: 'Image' },
  gif:  { label: 'Animated GIF',    ext: 'gif',  mime: 'image/gif',               group: 'Image' },

  // Documents & Office
  pdf:  { label: 'PDF Document',    ext: 'pdf',  mime: 'application/pdf',         group: 'Document' },
  docx: { label: 'Word Document',   ext: 'docx', mime: 'application/msword',      group: 'Document' },
  xlsx: { label: 'Excel Workbook',  ext: 'xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', group: 'Document' },
  xls:  { label: 'Excel 97-2003',   ext: 'xls',  mime: 'application/vnd.ms-excel', group: 'Document' },
  ods:  { label: 'OpenDocument Sheet', ext: 'ods', mime: 'application/vnd.oasis.opendocument.spreadsheet', group: 'Document' },
  pptx: { label: 'PowerPoint Deck', ext: 'pptx', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', group: 'Document' },
  html: { label: 'HTML Webpage',    ext: 'html', mime: 'text/html',               group: 'Document' },
  md:   { label: 'Markdown (.md)',  ext: 'md',   mime: 'text/markdown',           group: 'Document' },
  txt:  { label: 'Plain Text',      ext: 'txt',  mime: 'text/plain',              group: 'Document' },
  epub: { label: 'EPUB E-Book',     ext: 'epub', mime: 'application/epub+zip',    group: 'Document' },

  // Structured Data & Config
  json: { label: 'JSON Data',       ext: 'json', mime: 'application/json',        group: 'Data' },
  csv:  { label: 'CSV Spreadsheet', ext: 'csv',  mime: 'text/csv',                group: 'Data' },
  tsv:  { label: 'TSV Tabular',     ext: 'tsv',  mime: 'text/tab-separated-values', group: 'Data' },
  yaml: { label: 'YAML Config',     ext: 'yaml', mime: 'text/yaml',               group: 'Data' },
  xml:  { label: 'XML Document',    ext: 'xml',  mime: 'application/xml',         group: 'Data' },
  toml: { label: 'TOML Config',     ext: 'toml', mime: 'application/toml',        group: 'Data' },
  ini:  { label: 'INI / ENV',       ext: 'ini',  mime: 'text/plain',              group: 'Data' },
  sql:  { label: 'SQL INSERTs',     ext: 'sql',  mime: 'application/sql',         group: 'Data' },

  // Subtitles
  srt:  { label: 'SRT Subtitles',   ext: 'srt',  mime: 'application/x-subrip',    group: 'Subtitle' },
  vtt:  { label: 'WebVTT Subtitles',ext: 'vtt',  mime: 'text/vtt',                group: 'Subtitle' },

  // Media & Archives
  mp3:  { label: 'MP3 Audio',       ext: 'mp3',  mime: 'audio/mpeg',              group: 'Audio' },
  wav:  { label: 'WAV Audio (PCM)', ext: 'wav',  mime: 'audio/wav',               group: 'Audio' },
  ogg:  { label: 'OGG Audio',       ext: 'ogg',  mime: 'audio/ogg',               group: 'Audio' },
  m4a:  { label: 'M4A Audio',       ext: 'm4a',  mime: 'audio/mp4',               group: 'Audio' },
  aac:  { label: 'AAC Audio',       ext: 'aac',  mime: 'audio/aac',               group: 'Audio' },
  flac: { label: 'FLAC Audio',      ext: 'flac', mime: 'audio/flac',              group: 'Audio' },
  mp4:  { label: 'MP4 Video',       ext: 'mp4',  mime: 'video/mp4',               group: 'Video' },
  webm: { label: 'WebM Video',      ext: 'webm', mime: 'video/webm',              group: 'Video' },
  mov:  { label: 'MOV Video',       ext: 'mov',  mime: 'video/quicktime',         group: 'Video' },
  zip:  { label: 'ZIP Archive',     ext: 'zip',  mime: 'application/zip',         group: 'Archive' }
};

const EXT_ALIAS = {
  jpeg: 'jpg',
  yml: 'yaml',
  markdown: 'md',
  htm: 'html',
  heif: 'heic',
  env: 'ini',
  properties: 'ini',
  log: 'txt'
};

const DATA_FORMATS = ['json', 'csv', 'tsv', 'yaml', 'xml', 'toml', 'ini'];
const IMAGE_TARGETS = ['png', 'jpg', 'webp', 'bmp', 'ico', 'svg'];
const RASTER_INPUTS = ['png', 'jpg', 'webp', 'bmp', 'gif', 'ico', 'svg', 'heic'];
const SPREADSHEET_INPUTS = ['xlsx', 'xls', 'ods', 'csv', 'tsv'];
const AUDIO_INPUTS = ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'webm'];
const VIDEO_INPUTS = ['mp4', 'webm', 'mov'];

// Weighted directed conversion graph for automatic shortest-path routing
function buildConversionGraph() {
  const edges = [];
  const add = (from, to, cost, viaLabel) => edges.push({ from, to, cost, viaLabel });

  // Raster & vector images <-> images, pdf, base64 txt
  for (const src of RASTER_INPUTS) {
    for (const dst of IMAGE_TARGETS) {
      if (src !== dst) add(src, dst, 1, `Canvas Image Engine (${src.toUpperCase()} ➔ ${dst.toUpperCase()})`);
    }
    add(src, 'pdf', 1, 'Image-to-PDF Compiler');
    add(src, 'txt', 1, 'Base64 Data URI Encoder');
  }

  // PDF -> images, office, markdown, text, json, csv, xlsx, pptx
  for (const dst of ['png', 'jpg', 'webp', 'bmp']) {
    add('pdf', dst, 1, `PDF.js Retina Renderer (PDF ➔ ${dst.toUpperCase()})`);
  }
  add('pdf', 'txt', 1, 'PDF Text Extractor');
  add('pdf', 'md', 1, 'PDF Typographic Markdown Parser');
  add('pdf', 'html', 2, 'PDF Markdown-to-HTML');
  add('pdf', 'docx', 1, 'PDF-to-Word Layout Extractor');
  add('pdf', 'xlsx', 1, 'PDF Spatial Table Parser');
  add('pdf', 'csv', 1, 'PDF Tabular CSV Extractor');
  add('pdf', 'pptx', 1, 'PDF-to-PPTX Slide Deck');
  add('pdf', 'json', 1, 'PDF Page Text JSON');

  // Spreadsheets (xlsx, xls, ods, csv, tsv)
  for (const src of SPREADSHEET_INPUTS) {
    add(src, 'pdf', 1, 'SheetJS + AutoTable PDF');
    for (const img of ['png', 'jpg', 'webp', 'bmp']) {
      add(src, img, 1, `Canvas Sheet Table Renderer (${src.toUpperCase()} ➔ ${img.toUpperCase()})`);
    }
    add(src, 'html', 1, 'HTML Table Compiler');
    add(src, 'md', 1, 'GFM Pipe Table Builder');
    add(src, 'sql', 1, 'SQL INSERT Generator');
    for (const d of ['xlsx', 'json', 'csv', 'tsv', 'yaml', 'xml', 'toml', 'ini', 'txt']) {
      if (src !== d) add(src, d, 1, `Sheet/Data AST (${src.toUpperCase()} ➔ ${d.toUpperCase()})`);
    }
  }

  // Data serialization cross-matrix (json, yaml, xml, toml, ini)
  for (const src of ['json', 'yaml', 'xml', 'toml', 'ini']) {
    for (const dst of DATA_FORMATS) {
      if (src !== dst) add(src, dst, 1, `Data AST (${src.toUpperCase()} ➔ ${dst.toUpperCase()})`);
    }
    add(src, 'xlsx', 1, 'SheetJS Workbook Builder');
    add(src, 'sql', 1, 'SQL INSERT Generator');
    add(src, 'html', 1, 'Styled HTML Table / Tree');
    add(src, 'md', 1, 'Markdown Table / Block');
    add(src, 'pdf', 2, 'Data-to-PDF Compiler');
    for (const img of ['png', 'jpg', 'webp', 'bmp']) {
      add(src, img, 2, `Canvas Data Card Renderer`);
    }
    add(src, 'txt', 1, 'Formatted Text Output');
  }

  // Word (.docx)
  add('docx', 'html', 1, 'Mammoth DOCX-to-HTML');
  add('docx', 'pdf', 1, 'Mammoth + PDF Renderer');
  add('docx', 'md', 2, 'HTML-to-Markdown');
  add('docx', 'txt', 1, 'DOCX Text Extractor');
  for (const img of ['png', 'jpg', 'webp', 'bmp']) {
    add('docx', img, 2, `DOCX ➔ HTML ➔ ${img.toUpperCase()} Renderer`);
  }

  // PowerPoint (.pptx)
  add('pptx', 'pdf', 1, 'PPTX XML-to-PDF Slides');
  add('pptx', 'html', 1, 'PPTX Slide HTML Deck');
  add('pptx', 'md', 1, 'PPTX Slide Markdown');
  add('pptx', 'txt', 1, 'PPTX Slide Text');
  add('pptx', 'json', 1, 'PPTX Slide JSON');
  for (const img of ['png', 'jpg', 'webp', 'bmp']) {
    add('pptx', img, 1, `16:9 Canvas Slide Renderer (PPTX ➔ ${img.toUpperCase()})`);
  }

  // HTML
  add('html', 'pdf', 1, 'HTML-to-PDF Studio');
  add('html', 'md', 1, 'HTML-to-Markdown');
  add('html', 'txt', 1, 'DOM Text Stripper');
  add('html', 'docx', 1, 'Word HTML Package');
  for (const img of ['png', 'jpg', 'webp', 'bmp']) {
    add('html', img, 1, `HTML Canvas Renderer (HTML ➔ ${img.toUpperCase()})`);
  }

  // Markdown
  add('md', 'html', 1, 'GFM Markdown Compiler');
  add('md', 'txt', 1, 'Plain Text Stripper');
  add('md', 'pdf', 2, 'Markdown ➔ HTML ➔ PDF');
  add('md', 'docx', 2, 'Markdown ➔ HTML ➔ Word');
  for (const img of ['png', 'jpg', 'webp', 'bmp']) {
    add('md', img, 2, `Markdown ➔ HTML ➔ ${img.toUpperCase()}`);
  }

  // Plain Text
  add('txt', 'pdf', 1, 'Text-to-PDF Document');
  add('txt', 'html', 1, 'HTML Preformatted Document');
  add('txt', 'md', 1, 'Markdown Document');
  add('txt', 'json', 2, 'Line-by-Line JSON Array');
  add('txt', 'csv', 2, 'Delimited CSV Table');
  add('txt', 'yaml', 2, 'Key/Line YAML');
  for (const img of ['png', 'jpg', 'webp', 'bmp']) {
    add('txt', img, 1, `Canvas Document Card (TXT ➔ ${img.toUpperCase()})`);
  }

  // EPUB E-Book
  add('epub', 'html', 1, 'EPUB Spine HTML Stitcher');
  add('epub', 'txt', 1, 'EPUB Chapter Text Extractor');
  add('epub', 'md', 2, 'EPUB ➔ HTML ➔ Markdown');
  add('epub', 'pdf', 2, 'EPUB ➔ HTML ➔ PDF');
  add('epub', 'zip', 1, 'EPUB Chapter/Asset Unpacker');
  for (const img of ['png', 'jpg', 'webp', 'bmp']) {
    add('epub', img, 2, `EPUB ➔ HTML ➔ ${img.toUpperCase()}`);
  }

  // Subtitles
  for (const src of ['srt', 'vtt']) {
    for (const dst of ['srt', 'vtt', 'txt', 'json', 'csv']) {
      if (src !== dst) add(src, dst, 1, `Subtitle Cue Parser (${src.toUpperCase()} ➔ ${dst.toUpperCase()})`);
    }
    add(src, 'html', 2, 'Subtitle Transcript HTML');
    add(src, 'pdf', 2, 'Subtitle Transcript PDF');
  }

  // Audio
  for (const src of AUDIO_INPUTS) {
    if (src !== 'wav') add(src, 'wav', 1, 'Web Audio 16-bit PCM WAV');
    if (src !== 'mp3') add(src, 'mp3', 1, 'Lamejs MP3 Encoder');
    add(src, 'png', 1, 'Audio Waveform PNG Card');
  }

  // Video
  for (const src of VIDEO_INPUTS) {
    add(src, 'wav', 1, 'Web Audio Track Demuxer');
    add(src, 'mp3', 2, 'Video ➔ Audio PCM ➔ MP3');
    add(src, 'gif', 1, 'Canvas GIF89a Frame Compiler');
    for (const img of ['png', 'jpg', 'webp']) {
      add(src, img, 1, `Video Frame Capture (${src.toUpperCase()} ➔ ${img.toUpperCase()})`);
    }
  }

  // ZIP Archive
  add('zip', 'zip', 1, 'Inspect & Unpack ZIP Entries');

  return edges;
}

const CONVERSION_EDGES = buildConversionGraph();

export function findConversionTargets(fromFmt) {
  const clean = String(fromFmt || '').toLowerCase().replace(/^\./, '').trim();
  const norm = EXT_ALIAS[clean] || clean;
  const map = new Map();
  for (const e of CONVERSION_EDGES) {
    if (e.from === norm && (!map.has(e.to) || e.cost < map.get(e.to).cost)) {
      map.set(e.to, e);
    }
  }
  return Array.from(map.values());
}

export function normalizeFormat(fmt) {
  const clean = String(fmt || '').toLowerCase().replace(/^\./, '').trim();
  return EXT_ALIAS[clean] || clean;
}

// ============================================================================
// Pure Client-Side Parsers & Serializers (JSON, CSV, TSV, YAML, XML, TOML, INI, SQL, SRT/VTT)
// ============================================================================

export function parseCsv(text, delimiter = ',') {
  const rows = [];
  let row = [];
  let cur = '';
  let inQuotes = false;
  const clean = String(text || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === '"') {
      if (inQuotes && clean[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' && !inQuotes) {
      row.push(cur);
      if (row.some(c => c !== '')) rows.push(row);
      row = [];
      cur = '';
    } else {
      cur += ch;
    }
  }
  row.push(cur);
  if (row.some(c => c !== '')) rows.push(row);

  if (rows.length === 0) return [];
  const headers = rows[0].map((h, idx) => (h.trim() || `col_${idx + 1}`));
  return rows.slice(1).map(r => {
    const obj = {};
    headers.forEach((h, i) => {
      const raw = (r[i] !== undefined ? r[i] : '').trim();
      obj[h] = coerceScalar(raw);
    });
    return obj;
  });
}

function coerceScalar(val) {
  if (val === '') return '';
  if (val === 'true') return true;
  if (val === 'false') return false;
  if (val === 'null' || val === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(val) && val.length < 16) {
    const n = Number(val);
    if (Number.isFinite(n)) return n;
  }
  return val;
}

function stripQuotes(s) {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  return t;
}

function parseYamlScalar(raw) {
  const t = raw.trim();
  if (!t || t === 'null' || t === '~') return null;
  if (t === 'true') return true;
  if (t === 'false') return false;
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return stripQuotes(t);
  }
  if (t.startsWith('[') && t.endsWith(']')) {
    const inner = t.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map(x => parseYamlScalar(x));
  }
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  return t;
}

export function parseYaml(yamlStr) {
  const lines = String(yamlStr || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(l => l.replace(/\s+#.*$/, ''))
    .filter(l => l.trim() !== '' && !l.trim().startsWith('#') && l.trim() !== '---');

  if (lines.length === 0) return {};

  const parseBlock = (startIdx, baseIndent) => {
    const firstTrim = lines[startIdx].trim();
    const isArray = firstTrim.startsWith('-');
    const result = isArray ? [] : {};
    let i = startIdx;

    while (i < lines.length) {
      const line = lines[i];
      const indent = line.search(/\S/);
      if (indent < baseIndent) break;
      const trimmed = line.trim();

      if (isArray) {
        if (!trimmed.startsWith('-')) break;
        const afterDash = trimmed.slice(1).trim();
        if (!afterDash) {
          if (i + 1 < lines.length && lines[i + 1].search(/\S/) > indent) {
            const [child, nextIdx] = parseBlock(i + 1, lines[i + 1].search(/\S/));
            result.push(child);
            i = nextIdx;
          } else {
            result.push(null);
            i++;
          }
        } else if (afterDash.includes(': ') || afterDash.endsWith(':')) {
          // Inline object inside array item
          const obj = {};
          const colonIdx = afterDash.indexOf(':');
          const k = stripQuotes(afterDash.slice(0, colonIdx));
          const v = afterDash.slice(colonIdx + 1).trim();
          if (v) {
            obj[k] = parseYamlScalar(v);
            i++;
          } else if (i + 1 < lines.length && lines[i + 1].search(/\S/) > indent + 1) {
            const [child, nextIdx] = parseBlock(i + 1, lines[i + 1].search(/\S/));
            obj[k] = child;
            i = nextIdx;
          } else {
            obj[k] = null;
            i++;
          }
          // Consume sibling keys indented under this dash item
          while (i < lines.length) {
            const subIndent = lines[i].search(/\S/);
            const subTrim = lines[i].trim();
            if (subIndent <= indent || subTrim.startsWith('-')) break;
            const cIdx = subTrim.indexOf(':');
            if (cIdx === -1) { i++; continue; }
            const sk = stripQuotes(subTrim.slice(0, cIdx));
            const sv = subTrim.slice(cIdx + 1).trim();
            if (sv) {
              obj[sk] = parseYamlScalar(sv);
              i++;
            } else if (i + 1 < lines.length && lines[i + 1].search(/\S/) > subIndent) {
              const [child, nextIdx] = parseBlock(i + 1, lines[i + 1].search(/\S/));
              obj[sk] = child;
              i = nextIdx;
            } else {
              obj[sk] = null;
              i++;
            }
          }
          result.push(obj);
        } else {
          result.push(parseYamlScalar(afterDash));
          i++;
        }
      } else {
        if (trimmed.startsWith('-')) break;
        const colonIdx = trimmed.indexOf(':');
        if (colonIdx === -1) { i++; continue; }
        const k = stripQuotes(trimmed.slice(0, colonIdx));
        const v = trimmed.slice(colonIdx + 1).trim();
        if (v) {
          result[k] = parseYamlScalar(v);
          i++;
        } else if (i + 1 < lines.length && lines[i + 1].search(/\S/) > indent) {
          const [child, nextIdx] = parseBlock(i + 1, lines[i + 1].search(/\S/));
          result[k] = child;
          i = nextIdx;
        } else {
          result[k] = null;
          i++;
        }
      }
    }
    return [result, i];
  };

  return parseBlock(0, lines[0].search(/\S/))[0];
}

export function serializeYaml(data, indent = 0) {
  const pad = '  '.repeat(indent);
  if (data === null || data === undefined) return 'null';
  if (typeof data === 'boolean' || typeof data === 'number') return String(data);
  if (typeof data === 'string') {
    if (data === '' || /[:#\n\[\]{},&*?|<>=!%@`]|^\s|\s$/.test(data) || /^(true|false|null|\d+(\.\d+)?)$/i.test(data)) {
      return JSON.stringify(data);
    }
    return data;
  }
  if (Array.isArray(data)) {
    if (data.length === 0) return '[]';
    return data.map(item => {
      if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
        const entries = Object.entries(item);
        if (entries.length === 0) return `${pad}- {}`;
        const [firstK, firstV] = entries[0];
        const firstLine = (firstV !== null && typeof firstV === 'object')
          ? `${pad}- ${firstK}:\n${serializeYaml(firstV, indent + 2)}`
          : `${pad}- ${firstK}: ${serializeYaml(firstV, indent + 2)}`;
        const restLines = entries.slice(1).map(([k, v]) => {
          if (v !== null && typeof v === 'object') {
            return `${pad}  ${k}:\n${serializeYaml(v, indent + 2)}`;
          }
          return `${pad}  ${k}: ${serializeYaml(v, indent + 2)}`;
        });
        return [firstLine, ...restLines].join('\n');
      }
      if (Array.isArray(item)) {
        return `${pad}-\n${serializeYaml(item, indent + 1)}`;
      }
      return `${pad}- ${serializeYaml(item, indent + 1)}`;
    }).join('\n');
  }
  const entries = Object.entries(data);
  if (entries.length === 0) return '{}';
  return entries.map(([k, v]) => {
    const safeKey = /[:\s#]/.test(k) ? JSON.stringify(k) : k;
    if (v !== null && typeof v === 'object') {
      if ((Array.isArray(v) && v.length === 0) || (!Array.isArray(v) && Object.keys(v).length === 0)) {
        return `${pad}${safeKey}: ${Array.isArray(v) ? '[]' : '{}'}`;
      }
      return `${pad}${safeKey}:\n${serializeYaml(v, indent + 1)}`;
    }
    return `${pad}${safeKey}: ${serializeYaml(v, indent + 1)}`;
  }).join('\n');
}

export function parseXml(xmlStr) {
  const clean = String(xmlStr || '')
    .replace(/<\?[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();

  if (typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(clean, 'application/xml');
    const errNode = doc.querySelector('parsererror');
    if (errNode) throw new Error('Invalid XML syntax');

    const nodeToObj = (el) => {
      const obj = {};
      if (el.attributes && el.attributes.length > 0) {
        for (const attr of el.attributes) {
          obj[`@${attr.name}`] = coerceScalar(attr.value);
        }
      }
      const childEls = Array.from(el.children || []);
      if (childEls.length === 0) {
        const txt = (el.textContent || '').trim();
        if (Object.keys(obj).length === 0) return coerceScalar(txt);
        if (txt) obj['#text'] = coerceScalar(txt);
        return obj;
      }
      for (const child of childEls) {
        const key = child.nodeName;
        const val = nodeToObj(child);
        if (key in obj) {
          if (!Array.isArray(obj[key])) obj[key] = [obj[key]];
          obj[key].push(val);
        } else {
          obj[key] = val;
        }
      }
      return obj;
    };

    const root = doc.documentElement;
    const wrapped = nodeToObj(root);
    // Unwrap pure list wrapper like <root><row>...</row></root> for tabular interoperability
    if (wrapped && typeof wrapped === 'object' && !Array.isArray(wrapped)) {
      const keys = Object.keys(wrapped);
      if (keys.length === 1 && Array.isArray(wrapped[keys[0]])) {
        return wrapped[keys[0]];
      }
    }
    return { [root.nodeName]: wrapped };
  }

  // Fallback lightweight tag parser for headless Node tests without DOMParser
  const stack = [{ children: {} }];
  const tokenRegex = /<(\/?)([A-Za-z0-9_:-]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = tokenRegex.exec(clean)) !== null) {
    if (m[4]) {
      const txt = m[4].trim();
      if (txt && stack.length > 0) {
        stack[stack.length - 1].text = (stack[stack.length - 1].text || '') + txt;
      }
    } else if (m[1] === '/') {
      const popped = stack.pop();
      const parent = stack[stack.length - 1];
      if (parent && popped) {
        const hasKids = Object.keys(popped.children).length > 0;
        const val = hasKids ? popped.children : coerceScalar(popped.text || '');
        if (popped.name in parent.children) {
          if (!Array.isArray(parent.children[popped.name])) parent.children[popped.name] = [parent.children[popped.name]];
          parent.children[popped.name].push(val);
        } else {
          parent.children[popped.name] = val;
        }
      }
    } else {
      const selfClosing = m[3] && m[3].trim().endsWith('/');
      const node = { name: m[2], children: {}, text: '' };
      if (selfClosing) {
        const parent = stack[stack.length - 1];
        parent.children[node.name] = '';
      } else {
        stack.push(node);
      }
    }
  }
  const rootObj = stack[0].children;
  const rKeys = Object.keys(rootObj);
  if (rKeys.length === 1 && typeof rootObj[rKeys[0]] === 'object' && !Array.isArray(rootObj[rKeys[0]])) {
    const inner = rootObj[rKeys[0]];
    const iKeys = Object.keys(inner);
    if (iKeys.length === 1 && Array.isArray(inner[iKeys[0]])) return inner[iKeys[0]];
  }
  return rootObj;
}

function escapeXmlStr(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function serializeXml(data, rootTag = 'root', indent = 0) {
  const pad = '  '.repeat(indent);
  const sanitizeTag = (t) => String(t || 'item').replace(/[^A-Za-z0-9_:-]/g, '_').replace(/^([^A-Za-z_])/, '_$1');

  const buildNode = (val, tag, lvl) => {
    const p = '  '.repeat(lvl);
    const t = sanitizeTag(tag);
    if (val === null || val === undefined) return `${p}<${t} />`;
    if (typeof val !== 'object') return `${p}<${t}>${escapeXmlStr(val)}</${t}>`;
    if (Array.isArray(val)) {
      return val.map(item => buildNode(item, tag === 'root' ? 'item' : tag, lvl)).join('\n');
    }
    const attrs = [];
    const childLines = [];
    let textVal = '';
    for (const [k, v] of Object.entries(val)) {
      if (k.startsWith('@')) {
        attrs.push(`${sanitizeTag(k.slice(1))}="${escapeXmlStr(v)}"`);
      } else if (k === '#text') {
        textVal = escapeXmlStr(v);
      } else if (Array.isArray(v)) {
        v.forEach(sub => childLines.push(buildNode(sub, k, lvl + 1)));
      } else {
        childLines.push(buildNode(v, k, lvl + 1));
      }
    }
    const attrStr = attrs.length ? ' ' + attrs.join(' ') : '';
    if (childLines.length === 0) {
      return textVal ? `${p}<${t}${attrStr}>${textVal}</${t}>` : `${p}<${t}${attrStr} />`;
    }
    return `${p}<${t}${attrStr}>\n${childLines.join('\n')}\n${p}</${t}>`;
  };

  const body = Array.isArray(data)
    ? `${pad}<${rootTag}>\n${data.map(r => buildNode(r, 'row', indent + 1)).join('\n')}\n${pad}</${rootTag}>`
    : (typeof data === 'object' && data !== null && Object.keys(data).length === 1 && !Array.isArray(Object.values(data)[0]))
      ? buildNode(Object.values(data)[0], Object.keys(data)[0], indent)
      : buildNode(data, rootTag, indent);

  return `<?xml version="1.0" encoding="UTF-8"?>\n${body}`;
}

export function parseToml(str) {
  const lines = String(str || '').replace(/\r\n/g, '\n').split('\n');
  const root = {};
  let current = root;

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+#.*$/, '').trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('[[') && line.endsWith(']]')) {
      const path = line.slice(2, -2).trim().split('.');
      let target = root;
      for (let i = 0; i < path.length - 1; i++) {
        if (!target[path[i]] || typeof target[path[i]] !== 'object') target[path[i]] = {};
        target = target[path[i]];
      }
      const last = path[path.length - 1];
      if (!Array.isArray(target[last])) target[last] = [];
      const item = {};
      target[last].push(item);
      current = item;
      continue;
    }
    if (line.startsWith('[') && line.endsWith(']')) {
      const path = line.slice(1, -1).trim().split('.');
      let target = root;
      for (const seg of path) {
        if (!target[seg] || typeof target[seg] !== 'object') target[seg] = {};
        target = target[seg];
      }
      current = target;
      continue;
    }
    const eq = line.indexOf('=');
    if (eq !== -1) {
      const k = stripQuotes(line.slice(0, eq));
      const v = line.slice(eq + 1).trim();
      current[k] = parseYamlScalar(v);
    }
  }
  return root;
}

export function serializeToml(data) {
  const formatVal = (v) => {
    if (v === null || v === undefined) return '""';
    if (typeof v === 'boolean' || typeof v === 'number') return String(v);
    if (Array.isArray(v)) return `[${v.map(formatVal).join(', ')}]`;
    return JSON.stringify(String(v));
  };

  if (Array.isArray(data)) {
    return data.map(row => {
      if (row && typeof row === 'object' && !Array.isArray(row)) {
        const kv = Object.entries(row)
          .filter(([, v]) => v === null || typeof v !== 'object' || Array.isArray(v))
          .map(([k, v]) => `${k} = ${formatVal(v)}`);
        return `[[items]]\n${kv.join('\n')}`;
      }
      return `[[items]]\nvalue = ${formatVal(row)}`;
    }).join('\n\n');
  }

  const lines = [];
  const sections = [];
  for (const [k, v] of Object.entries(data || {})) {
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      const inner = Object.entries(v).map(([sk, sv]) => `${sk} = ${formatVal(sv)}`).join('\n');
      sections.push(`[${k}]\n${inner}`);
    } else if (Array.isArray(v) && v.length > 0 && typeof v[0] === 'object' && v[0] !== null) {
      v.forEach(item => {
        const inner = Object.entries(item).map(([sk, sv]) => `${sk} = ${formatVal(sv)}`).join('\n');
        sections.push(`[[${k}]]\n${inner}`);
      });
    } else {
      lines.push(`${k} = ${formatVal(v)}`);
    }
  }
  return [...lines, ...sections].join('\n\n').trim();
}

export function parseIni(str) {
  const lines = String(str || '').replace(/\r\n/g, '\n').split('\n');
  const root = {};
  let current = root;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || line.startsWith(';')) continue;
    if (line.startsWith('[') && line.endsWith(']')) {
      const sec = line.slice(1, -1).trim();
      if (!root[sec]) root[sec] = {};
      current = root[sec];
      continue;
    }
    const eq = line.indexOf('=');
    if (eq !== -1) {
      const k = line.slice(0, eq).trim();
      const v = stripQuotes(line.slice(eq + 1));
      current[k] = coerceScalar(v);
    }
  }
  return root;
}

export function serializeIni(data) {
  if (Array.isArray(data)) {
    return data.map((row, idx) => {
      const entries = Object.entries(typeof row === 'object' && row ? row : { value: row });
      return `[item_${idx + 1}]\n${entries.map(([k, v]) => `${k}=${v ?? ''}`).join('\n')}`;
    }).join('\n\n');
  }
  const top = [];
  const secs = [];
  for (const [k, v] of Object.entries(data || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      const body = Object.entries(v).map(([sk, sv]) => `${sk}=${typeof sv === 'object' ? JSON.stringify(sv) : (sv ?? '')}`).join('\n');
      secs.push(`[${k}]\n${body}`);
    } else {
      top.push(`${k}=${Array.isArray(v) ? v.join(',') : (v ?? '')}`);
    }
  }
  return [...top, ...secs].join('\n\n').trim();
}

function toTabularRows(data) {
  if (Array.isArray(data)) {
    if (data.length === 0) return { headers: ['value'], rows: [] };
    if (typeof data[0] === 'object' && data[0] !== null && !Array.isArray(data[0])) {
      const headerSet = new Set();
      data.forEach(item => {
        if (item && typeof item === 'object') Object.keys(item).forEach(k => headerSet.add(k));
      });
      const headers = Array.from(headerSet);
      const rows = data.map(item => headers.map(h => {
        const v = item?.[h];
        return (v !== null && typeof v === 'object') ? JSON.stringify(v) : (v ?? '');
      }));
      return { headers, rows };
    }
    return {
      headers: ['index', 'value'],
      rows: data.map((v, i) => [i + 1, typeof v === 'object' ? JSON.stringify(v) : (v ?? '')])
    };
  }
  if (data && typeof data === 'object') {
    const entries = Object.entries(data);
    return {
      headers: ['key', 'value'],
      rows: entries.map(([k, v]) => [k, (v !== null && typeof v === 'object') ? JSON.stringify(v) : (v ?? '')])
    };
  }
  return { headers: ['value'], rows: [[String(data ?? '')]] };
}

export function serializeDelimited(data, delimiter = ',') {
  const { headers, rows } = toTabularRows(data);
  const esc = (cell) => {
    const s = String(cell ?? '');
    if (s.includes(delimiter) || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  return [headers.map(esc).join(delimiter), ...rows.map(r => r.map(esc).join(delimiter))].join('\n');
}

export function serializeSql(data, tableName = 'converted_data') {
  const { headers, rows } = toTabularRows(data);
  if (rows.length === 0) return `-- No rows found for ${tableName}`;
  const cols = headers.map(h => `\`${String(h).replace(/`/g, '')}\``).join(', ');
  const sqlVal = (v) => {
    if (v === null || v === undefined || v === '') return 'NULL';
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    return `'${String(v).replace(/'/g, "''")}'`;
  };
  return rows.map(r => `INSERT INTO \`${tableName}\` (${cols}) VALUES (${r.map(sqlVal).join(', ')});`).join('\n');
}

export function parseSubtitles(text) {
  const clean = String(text || '').replace(/\r\n/g, '\n').replace(/^WEBVTT[^\n]*\n+/i, '').trim();
  const blocks = clean.split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;
    const timeLineIdx = lines.findIndex(l => l.includes('-->'));
    if (timeLineIdx === -1) continue;
    const [rawStart, rawEnd] = lines[timeLineIdx].split('-->').map(s => s.trim().split(' ')[0]);
    const start = rawStart.replace(',', '.');
    const end = rawEnd.replace(',', '.');
    const body = lines.slice(timeLineIdx + 1).join('\n');
    cues.push({ index: cues.length + 1, start, end, text: body });
  }
  return cues;
}

export function serializeSrt(cues) {
  const padMs = (t) => {
    const parts = t.replace(',', '.').split(':');
    const full = parts.length === 2 ? `00:${parts[0]}:${parts[1]}` : t.replace(',', '.');
    const [hms, ms = '000'] = full.split('.');
    return `${hms},${ms.padEnd(3, '0').slice(0, 3)}`;
  };
  return cues.map((c, i) => `${i + 1}\n${padMs(c.start)} --> ${padMs(c.end)}\n${c.text}`).join('\n\n');
}

export function serializeVtt(cues) {
  const padMs = (t) => {
    const parts = t.replace(',', '.').split(':');
    const full = parts.length === 2 ? `00:${parts[0]}:${parts[1]}` : t.replace(',', '.');
    const [hms, ms = '000'] = full.split('.');
    return `${hms}.${ms.padEnd(3, '0').slice(0, 3)}`;
  };
  return `WEBVTT\n\n` + cues.map((c, i) => `${i + 1}\n${padMs(c.start)} --> ${padMs(c.end)}\n${c.text}`).join('\n\n');
}

export function markdownToHtml(md) {
  let html = escapeHtml(String(md || '').replace(/\r\n/g, '\n'));
  // Fenced code blocks
  html = html.replace(/```([\w-]*)\n([\s\S]*?)```/g, (_, lang, code) => `<pre><code>${code.trim()}</code></pre>`);
  // Headings
  html = html.replace(/^### (.*)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*)$/gm, '<h1>$1</h1>');
  // Bold / Italic / Inline code
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Pipe tables
  html = html.replace(/((?:^\|.*\|\n)+)/gm, (block) => {
    const lines = block.trim().split('\n').filter(Boolean);
    if (lines.length < 2 || !lines[1].includes('---')) return block;
    const parseRow = (l) => l.slice(1, -1).split('|').map(c => c.trim());
    const headers = parseRow(lines[0]);
    const body = lines.slice(2).map(parseRow);
    return `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  });
  // Bullet lists
  html = html.replace(/((?:^[-*] .+\n?)+)/gm, (m) => `<ul>${m.trim().split('\n').map(l => `<li>${l.slice(2)}</li>`).join('')}</ul>`);
  // Paragraphs
  html = html.split(/\n{2,}/).map(chunk => {
    const t = chunk.trim();
    if (!t || /^<(h[1-6]|ul|ol|table|pre|blockquote)/i.test(t)) return t;
    return `<p>${t.replace(/\n/g, '<br>')}</p>`;
  }).join('\n');
  return `<!DOCTYPE html>\n<html>\n<head><meta charset="utf-8"><style>body{font-family:system-ui,-apple-system,sans-serif;line-height:1.6;padding:32px;color:#0f172a;background:#fff;max-width:840px;margin:0 auto}h1,h2,h3{color:#0f172a;margin-top:1.4em}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #cbd5e1;padding:8px 12px;text-align:left}th{background:#f1f5f9}pre{background:#f8fafc;border:1px solid #e2e8f0;padding:12px;border-radius:6px;overflow:auto}code{font-family:monospace;background:#f1f5f9;padding:2px 4px;border-radius:4px}</style></head>\n<body>\n${html}\n</body>\n</html>`;
}

export function htmlToMarkdown(htmlStr) {
  const clean = String(htmlStr || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '');
  let out = clean
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n\n')
    .replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, '**$1**')
    .replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, '**$1**')
    .replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, '*$1*')
    .replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, '`$1`')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|tr)>/gi, '\n')
    .replace(/<\/(td|th)>/gi, ' | ')
    .replace(/<[^>]+>/g, '');
  return out.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim();
}

export function htmlToPlainText(htmlStr) {
  return String(htmlStr || '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
    .replace(/<\/(td|th)>/gi, '\t')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function encodeBmpFromCanvas(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h).data;
  const rowStride = Math.floor((24 * w + 31) / 32) * 4;
  const pixelBytes = rowStride * h;
  const buf = new ArrayBuffer(54 + pixelBytes);
  const view = new DataView(buf);
  const u8 = new Uint8Array(buf);

  // BITMAPFILEHEADER (14 bytes)
  view.setUint8(0, 0x42); view.setUint8(1, 0x4d); // 'BM'
  view.setUint32(2, 54 + pixelBytes, true);
  view.setUint32(10, 54, true);

  // BITMAPINFOHEADER (40 bytes)
  view.setUint32(14, 40, true);
  view.setInt32(18, w, true);
  view.setInt32(22, h, true);
  view.setUint16(26, 1, true);
  view.setUint16(28, 24, true);
  view.setUint32(34, pixelBytes, true);

  // Pixel data bottom-up BGR
  for (let y = 0; y < h; y++) {
    const srcY = h - 1 - y;
    for (let x = 0; x < w; x++) {
      const sIdx = (srcY * w + x) * 4;
      const dIdx = 54 + y * rowStride + x * 3;
      u8[dIdx] = imgData[sIdx + 2];     // B
      u8[dIdx + 1] = imgData[sIdx + 1]; // G
      u8[dIdx + 2] = imgData[sIdx];     // R
    }
  }
  return new Blob([buf], { type: 'image/bmp' });
}

export async function encodeIcoFromCanvas(sourceCanvas) {
  const sizes = [16, 32, 48];
  const pngBuffers = [];
  for (const sz of sizes) {
    const c = document.createElement('canvas');
    c.width = sz;
    c.height = sz;
    const ctx = c.getContext('2d');
    ctx.drawImage(sourceCanvas, 0, 0, sz, sz);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    pngBuffers.push({ sz, bytes: new Uint8Array(await blob.arrayBuffer()) });
  }
  const headerSize = 6 + pngBuffers.length * 16;
  const totalBytes = headerSize + pngBuffers.reduce((s, p) => s + p.bytes.length, 0);
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);
  view.setUint16(0, 0, true);
  view.setUint16(2, 1, true);
  view.setUint16(4, pngBuffers.length, true);

  let offset = headerSize;
  pngBuffers.forEach((p, idx) => {
    const entry = 6 + idx * 16;
    out[entry] = p.sz >= 256 ? 0 : p.sz;
    out[entry + 1] = p.sz >= 256 ? 0 : p.sz;
    out[entry + 2] = 0;
    out[entry + 3] = 0;
    view.setUint16(entry + 4, 1, true);
    view.setUint16(entry + 6, 32, true);
    view.setUint32(entry + 8, p.bytes.length, true);
    view.setUint32(entry + 12, offset, true);
    out.set(p.bytes, offset);
    offset += p.bytes.length;
  });
  return new Blob([out], { type: 'image/x-icon' });
}

// ============================================================================
// Pure Canvas Visual Renderers (Works 100% Offline for Excel/CSV/Slides/Text!)
// ============================================================================

function renderSpreadsheetCanvases(headers, rows, sheetTitle, options = {}) {
  const scale = options.scale || 2;
  const darkTheme = options.theme === 'dark';
  const bg = darkTheme ? '#0f172a' : '#ffffff';
  const headerBg = darkTheme ? '#1e293b' : '#0f172a';
  const headerText = '#38bdf8';
  const stripeBg = darkTheme ? '#131c31' : '#f8fafc';
  const borderCol = darkTheme ? '#334155' : '#e2e8f0';
  const textCol = darkTheme ? '#e2e8f0' : '#1e293b';
  const mutedCol = darkTheme ? '#94a3b8' : '#64748b';

  const maxCols = Math.min(Math.max(headers.length, 1), 16);
  const visibleHeaders = headers.slice(0, maxCols);
  const rowsPerPage = 28;
  const totalPages = Math.max(1, Math.ceil(rows.length / rowsPerPage));

  // Measure column widths cleanly
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = 'bold 13px system-ui, -apple-system, sans-serif';
  const colWidths = visibleHeaders.map((h, ci) => {
    let w = probe.measureText(String(h || '')).width + 28;
    for (let r = 0; r < Math.min(rows.length, 40); r++) {
      const cell = String(rows[r]?.[ci] ?? '');
      w = Math.max(w, Math.min(260, probe.measureText(cell).width + 26));
    }
    return Math.max(84, Math.min(260, Math.ceil(w)));
  });

  const padX = 28;
  const padY = 26;
  const titleH = 44;
  const rowH = 30;
  const footerH = 26;
  const tableW = Math.max(540, colWidths.reduce((a, b) => a + b, 0));
  const width = tableW + padX * 2;
  const canvases = [];

  for (let p = 0; p < totalPages; p++) {
    const slice = rows.slice(p * rowsPerPage, (p + 1) * rowsPerPage);
    const height = padY * 2 + titleH + rowH * (slice.length + 1) + footerH;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Title Bar
    ctx.fillStyle = darkTheme ? '#f8fafc' : '#0f172a';
    ctx.font = 'bold 17px system-ui, -apple-system, sans-serif';
    ctx.fillText(sheetTitle || 'Spreadsheet Table', padX, padY + 18);

    ctx.fillStyle = mutedCol;
    ctx.font = '11px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${rows.length} rows × ${headers.length} columns • Page ${p + 1}/${totalPages}`, padX, padY + 35);

    // Header Row
    let y = padY + titleH;
    ctx.fillStyle = headerBg;
    ctx.fillRect(padX, y, tableW, rowH);
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, y, tableW, rowH);

    let x = padX;
    ctx.font = 'bold 12px system-ui, -apple-system, sans-serif';
    visibleHeaders.forEach((h, ci) => {
      const cw = colWidths[ci];
      ctx.fillStyle = headerText;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 6, y, cw - 12, rowH);
      ctx.clip();
      ctx.fillText(String(h ?? ''), x + 10, y + 19);
      ctx.restore();
      x += cw;
      if (ci < visibleHeaders.length - 1) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + rowH); ctx.stroke();
      }
    });

    // Body Rows
    ctx.font = '12px system-ui, -apple-system, sans-serif';
    slice.forEach((r, rIdx) => {
      y += rowH;
      ctx.fillStyle = rIdx % 2 === 1 ? stripeBg : bg;
      ctx.fillRect(padX, y, tableW, rowH);
      ctx.strokeStyle = borderCol;
      ctx.strokeRect(padX, y, tableW, rowH);

      let cx = padX;
      visibleHeaders.forEach((_, ci) => {
        const cw = colWidths[ci];
        ctx.fillStyle = textCol;
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx + 6, y, cw - 12, rowH);
        ctx.clip();
        ctx.fillText(String(r?.[ci] ?? ''), cx + 10, y + 19);
        ctx.restore();
        cx += cw;
        if (ci < visibleHeaders.length - 1) {
          ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + rowH); ctx.stroke();
        }
      });
    });

    // Footer
    ctx.fillStyle = mutedCol;
    ctx.font = '10px system-ui, -apple-system, sans-serif';
    ctx.fillText('Generated 100% locally by OmniTool Hub Universal Converter', padX, height - 14);
    canvases.push(canvas);
  }
  return canvases;
}

function renderSlidesCanvases(slides, options = {}) {
  const scale = options.scale || 2;
  const darkTheme = options.theme === 'dark';
  const w = 960;
  const h = 540;
  return slides.map((slide, idx) => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    ctx.fillStyle = darkTheme ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Top accent bar
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(1, '#10b981');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, 12);

    // Title
    ctx.fillStyle = darkTheme ? '#f8fafc' : '#0f172a';
    ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
    drawWrappedText(ctx, slide.title || `Slide ${idx + 1}`, 56, 78, w - 112, 38, 2);

    // Bullets
    ctx.fillStyle = darkTheme ? '#cbd5e1' : '#334155';
    ctx.font = '20px system-ui, -apple-system, sans-serif';
    let curY = 168;
    for (const line of (slide.texts || []).slice(0, 9)) {
      if (curY > h - 60) break;
      curY = drawWrappedText(ctx, `• ${line}`, 64, curY, w - 128, 30, 3) + 12;
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Slide ${idx + 1} of ${slides.length}`, w - 120, h - 24);
    return canvas;
  });
}

function renderDocumentTextCanvases(title, text, options = {}) {
  const scale = options.scale || 2;
  const darkTheme = options.theme === 'dark';
  const w = 794;
  const h = 1123;
  const pad = 56;
  const maxW = w - pad * 2;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = '15px system-ui, -apple-system, sans-serif';

  const wrappedLines = [];
  for (const para of String(text || '').replace(/\r\n/g, '\n').split('\n')) {
    if (!para.trim()) {
      wrappedLines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (probe.measureText(test).width > maxW) {
        if (line) wrappedLines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) wrappedLines.push(line);
  }

  const linesPerPage = 42;
  const totalPages = Math.max(1, Math.ceil(wrappedLines.length / linesPerPage));
  const canvases = [];

  for (let p = 0; p < totalPages; p++) {
    const slice = wrappedLines.slice(p * linesPerPage, (p + 1) * linesPerPage);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    ctx.fillStyle = darkTheme ? '#0f172a' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = darkTheme ? '#38bdf8' : '#0284c7';
    ctx.font = 'bold 18px system-ui, -apple-system, sans-serif';
    ctx.fillText(title || 'Document', pad, pad + 10);

    ctx.strokeStyle = darkTheme ? '#334155' : '#e2e8f0';
    ctx.beginPath(); ctx.moveTo(pad, pad + 22); ctx.lineTo(w - pad, pad + 22); ctx.stroke();

    ctx.fillStyle = darkTheme ? '#e2e8f0' : '#1e293b';
    ctx.font = '15px system-ui, -apple-system, sans-serif';
    let y = pad + 56;
    for (const ln of slice) {
      if (ln) ctx.fillText(ln, pad, y);
      y += 23;
    }

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px system-ui, -apple-system, sans-serif';
    ctx.fillText(`Page ${p + 1} of ${totalPages}`, w - pad - 70, h - 26);
    canvases.push(canvas);
  }
  return canvases;
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
  const words = String(text || '').split(/\s+/);
  let line = '';
  let count = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      count++;
      if (count >= maxLines) return y;
      line = w;
    } else {
      line = test;
    }
  }
  if (line && count < maxLines) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function renderAudioWaveformCanvas(audioBuffer, label, options = {}) {
  const w = 1200;
  const h = 420;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const dark = options.theme !== 'light';

  ctx.fillStyle = dark ? '#07090e' : '#f8fafc';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
  ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(label || 'Audio Waveform', 32, 42);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '13px monospace';
  ctx.fillText(`${audioBuffer.duration.toFixed(2)}s • ${audioBuffer.sampleRate} Hz • ${audioBuffer.numberOfChannels} Ch`, 32, 66);

  const data = audioBuffer.getChannelData(0);
  const step = Math.max(1, Math.floor(data.length / (w - 64)));
  const midY = 230;
  const amp = 135;

  const grad = ctx.createLinearGradient(0, midY - amp, 0, midY + amp);
  grad.addColorStop(0, '#00f2fe');
  grad.addColorStop(0.5, '#10b981');
  grad.addColorStop(1, '#9d4edd');
  ctx.fillStyle = grad;

  for (let i = 0; i < w - 64; i += 2) {
    let min = 1, max = -1;
    const base = i * step;
    for (let j = 0; j < step; j += Math.max(1, Math.floor(step / 16))) {
      const v = data[base + j] || 0;
      if (v < min) min = v;
      if (v > max) max = v;
    }
    const barH = Math.max(3, (max - min) * amp);
    ctx.fillRect(32 + i, midY - barH / 2, 1.5, barH);
  }
  return canvas;
}

// ============================================================================
// Tool Export Module
// ============================================================================

export default {
  id: 'universal-converter',
  name: 'Universal File & Image Converter Studio',

  // Runtime state
  inputMode: 'file', // 'file' | 'text'
  sourceFile: null,
  sourceBuffer: null,
  sourceText: '',
  sourceName: 'sample-data',
  sourceFormat: '',
  targetFormat: '',
  workbook: null,
  sheetNames: [],
  activeSheet: '',
  zipArchiveEntries: [],

  // Conversion results
  outputItems: [], // [{ name, blob, url, mime, width, height, textPreview }]
  activePreviewIdx: 0,
  lastTextOutput: '',
  lastChainLabel: '',
  lastDurationMs: 0,
  isConverting: false,

  // Options
  imageScale: 2,
  imageQuality: 0.92,
  renderTheme: 'light',
  pdfPageSize: 'a4',
  pdfOrientation: 'portrait',
  mp3Bitrate: 192,
  gifWidth: 360,
  gifFps: 10,
  bundleMultiZip: true,

  // Pre-selected preset via toolRedirects/subtoolsRegistry (e.g. excel-to-png)
  presetTarget: null,

  SAMPLES: {
    csv: {
      name: 'quarterly-sales',
      format: 'csv',
      text: `Quarter,Product,Units_Sold,Revenue_USD,Growth_Pct\nQ1 2026,OmniTool Pro,1420,35485,18.4\nQ2 2026,Cloud Sync Addon,1890,28350,24.1\nQ3 2026,Enterprise Pack,610,48800,31.7\nQ4 2026,Mobile Offline Pass,2340,23400,29.5`
    },
    json: {
      name: 'api-users',
      format: 'json',
      text: JSON.stringify([
        { id: 101, name: 'Elena Vance', role: 'Lead Architect', active: true, plan: 'Lifetime' },
        { id: 102, name: 'Marcus Chen', role: 'Security Engineer', active: true, plan: 'Pro' },
        { id: 103, name: 'Sofia Alvarez', role: 'Data Analyst', active: false, plan: 'Free' }
      ], null, 2)
    },
    html: {
      name: 'invoice-summary',
      format: 'html',
      text: `<!DOCTYPE html><html><head><style>body{font-family:system-ui,sans-serif;padding:32px;color:#0f172a;background:#fff}h1{color:#0284c7;border-bottom:2px solid #00f2fe;padding-bottom:8px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #cbd5e1;padding:10px;text-align:left}th{background:#f1f5f9}</style></head><body><h1>Invoice Summary #2026-09</h1><p>Prepared 100% locally in your browser.</p><table><thead><tr><th>Item</th><th>Qty</th><th>Total</th></tr></thead><tbody><tr><td>OmniTool Pro License</td><td>1</td><td>$24.99</td></tr><tr><td>Offline Asset Bundle</td><td>1</td><td>$0.00</td></tr></tbody></table></body></html>`
    },
    md: {
      name: 'project-notes',
      format: 'md',
      text: `# Universal File Converter\n\nConvert documents, spreadsheets, images, and structured data **100% offline**.\n\n| Source | Target | Engine |\n|---|---|---|\n| Excel / CSV | PNG / PDF / JSON | SheetJS + Canvas |\n| Word / HTML | PNG / PDF / Markdown | Mammoth + html2canvas |\n| JSON / YAML / XML | CSV / TOML / SQL | Pure JS AST |`
    },
    srt: {
      name: 'demo-captions',
      format: 'srt',
      text: `1\n00:00:00,500 --> 00:00:03,200\nWelcome to OmniTool Hub Universal Converter.\n\n2\n00:00:03,500 --> 00:00:07,000\nEvery conversion runs privately in browser memory.`
    }
  },

  renderUI() {
    return `
      <div class="tool-content-layout split-view">
        <!-- LEFT PANEL: Input & Conversion Controls -->
        <div class="tool-panel">
          <div class="panel-header" style="flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="tool-badge-pill">Auto-Chain Hub</span>
              <h3 style="margin: 0;">Input &amp; Target Format</h3>
            </div>
            <div style="display: flex; gap: 6px; align-items: center;">
              <div style="display: inline-flex; gap: 4px; background: rgba(255,255,255,0.04); padding: 3px; border-radius: 6px; border: 1px solid var(--border-color);">
                <button type="button" class="keyboard-tab ${this.inputMode === 'file' ? 'active' : ''}" id="uc-mode-file" style="font-size: 11px; padding: 3px 9px;">📁 File Drop</button>
                <button type="button" class="keyboard-tab ${this.inputMode === 'text' ? 'active' : ''}" id="uc-mode-text" style="font-size: 11px; padding: 3px 9px;">📝 Paste Text</button>
              </div>
              <button type="button" class="tool-btn secondary" id="uc-reset-btn" style="font-size: 11px; padding: 4px 9px;">Clear</button>
            </div>
          </div>

          <!-- Input Area: File Mode -->
          <div id="uc-file-zone" style="display: ${this.inputMode === 'file' ? 'flex' : 'none'}; flex-direction: column; gap: 10px;">
            <div id="uc-dropzone" style="border: 2px dashed rgba(0, 242, 254, 0.35); background: rgba(255, 255, 255, 0.02); border-radius: 12px; padding: 26px 16px; text-align: center; cursor: pointer; transition: border-color 0.2s;">
              <div style="font-size: 32px; margin-bottom: 6px;">🔄</div>
              <div style="font-size: 13.5px; font-weight: 700; color: var(--text-main);" id="uc-drop-title">Drop ANY file here or click to browse</div>
              <div style="font-size: 11px; color: var(--text-muted); margin-top: 4px; line-height: 1.5;" id="uc-drop-sub">
                Excel (.xlsx/.csv/.ods), Word (.docx), PowerPoint (.pptx), PDF, HTML, Markdown, EPUB, PNG/JPG/WebP/SVG/HEIC/BMP, JSON/YAML/XML/TOML/INI, SRT/VTT, MP3/WAV/MP4, ZIP
              </div>
              <input type="file" id="uc-file-input" accept=".xlsx,.xls,.ods,.csv,.tsv,.docx,.pptx,.pdf,.html,.htm,.md,.markdown,.txt,.epub,.json,.yaml,.yml,.xml,.toml,.ini,.env,.srt,.vtt,.png,.jpg,.jpeg,.webp,.svg,.heic,.heif,.bmp,.gif,.ico,.mp3,.wav,.ogg,.m4a,.aac,.flac,.webm,.mp4,.mov,.zip,image/*,audio/*,video/*" style="display: none;">
            </div>

            <div style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
              <span style="font-size: 11px; color: var(--text-muted); font-weight: 600;">Try Sample:</span>
              <button type="button" class="tool-btn secondary uc-sample-btn" data-sample="csv" style="font-size: 11px; padding: 3px 8px;">📊 CSV Table</button>
              <button type="button" class="tool-btn secondary uc-sample-btn" data-sample="json" style="font-size: 11px; padding: 3px 8px;">🧩 JSON</button>
              <button type="button" class="tool-btn secondary uc-sample-btn" data-sample="html" style="font-size: 11px; padding: 3px 8px;">💻 HTML Invoice</button>
              <button type="button" class="tool-btn secondary uc-sample-btn" data-sample="md" style="font-size: 11px; padding: 3px 8px;">📝 Markdown</button>
              <button type="button" class="tool-btn secondary uc-sample-btn" data-sample="srt" style="font-size: 11px; padding: 3px 8px;">💬 SRT</button>
            </div>
          </div>

          <!-- Input Area: Paste Text Mode -->
          <div id="uc-text-zone" style="display: ${this.inputMode === 'text' ? 'flex' : 'none'}; flex-direction: column; gap: 10px;">
            <div style="display: flex; gap: 8px; align-items: center;">
              <label for="uc-text-fmt" style="font-size: 11.5px; color: var(--text-muted); margin: 0; white-space: nowrap;">Input Format:</label>
              <select id="uc-text-fmt" class="form-select" style="flex: 1; font-size: 12px; padding: 5px 8px;">
                <option value="auto">Auto-Detect (JSON, CSV, YAML, XML, HTML, MD, SRT...)</option>
                <option value="json">JSON</option>
                <option value="csv">CSV</option>
                <option value="tsv">TSV</option>
                <option value="yaml">YAML</option>
                <option value="xml">XML</option>
                <option value="toml">TOML</option>
                <option value="ini">INI / ENV</option>
                <option value="html">HTML</option>
                <option value="md">Markdown</option>
                <option value="svg">SVG Markup</option>
                <option value="srt">SRT Subtitles</option>
                <option value="vtt">WebVTT Subtitles</option>
                <option value="txt">Plain Text</option>
              </select>
            </div>
            <textarea id="uc-text-input" class="input-textarea" style="min-height: 145px; font-family: var(--font-mono); font-size: 12px; resize: vertical;" placeholder="Paste JSON, CSV, YAML, XML, HTML, Markdown, SVG, SRT, or plain text here..."></textarea>
          </div>

          <!-- Detected Source Info & Sheet Selector -->
          <div id="uc-source-card" style="display: none; padding: 10px 12px; background: rgba(0, 242, 254, 0.06); border: 1px solid rgba(0, 242, 254, 0.25); border-radius: 8px; flex-direction: column; gap: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap;">
              <span id="uc-detected-badge" style="font-size: 12px; font-weight: 700; color: var(--accent-cyan);">Detected: -</span>
              <span id="uc-source-size" style="font-size: 11px; color: var(--text-muted); font-family: var(--font-mono);">-</span>
            </div>
            <div id="uc-sheet-picker" style="display: none; align-items: center; gap: 8px; flex-wrap: wrap;">
              <label for="uc-sheet-select" style="font-size: 11px; color: var(--text-muted); margin: 0;">Worksheet:</label>
              <select id="uc-sheet-select" class="form-select" style="flex: 1; font-size: 11.5px; padding: 4px 8px;"></select>
            </div>
          </div>

          <!-- Target Format Selection & Auto-Chain Route -->
          <div class="form-group" style="margin-top: 4px; margin-bottom: 0;">
            <label for="uc-target-select">Convert To Target Format</label>
            <select id="uc-target-select" class="form-select" style="width: 100%; font-size: 13px;" disabled>
              <option value="">Upload a file or paste text first...</option>
            </select>
            <div id="uc-quick-targets" style="display: flex; gap: 6px; flex-wrap: wrap; margin-top: 8px;"></div>
          </div>

          <div id="uc-route-pill" style="display: none; padding: 8px 12px; background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 8px; font-size: 11.5px; color: #34d399; line-height: 1.4;"></div>

          <!-- Context Options -->
          <div id="uc-options-box" style="display: none; flex-direction: column; gap: 10px; padding: 12px; background: rgba(0, 0, 0, 0.2); border: 1px solid var(--border-color); border-radius: 8px;">
            <div id="uc-opt-image-group" style="display: none; flex-direction: column; gap: 10px;">
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                <div class="form-group" style="margin: 0;">
                  <label for="uc-img-scale" style="font-size: 11px;">Resolution Scale</label>
                  <select id="uc-img-scale" class="form-select" style="font-size: 11.5px; padding: 5px 8px;">
                    <option value="1">1x Standard</option>
                    <option value="2" selected>2x Crisp Retina</option>
                    <option value="3">3x Ultra HD</option>
                  </select>
                </div>
                <div class="form-group" style="margin: 0;">
                  <label for="uc-render-theme" style="font-size: 11px;">Document Theme</label>
                  <select id="uc-render-theme" class="form-select" style="font-size: 11.5px; padding: 5px 8px;">
                    <option value="light" selected>Clean White Paper</option>
                    <option value="dark">Dark Studio Slate</option>
                  </select>
                </div>
              </div>
              <div id="uc-img-quality-row" style="display: flex; align-items: center; justify-content: space-between; gap: 10px;">
                <label for="uc-img-quality" style="font-size: 11px; margin: 0;">Compression Quality</label>
                <div style="display: flex; align-items: center; gap: 8px;">
                  <input type="range" id="uc-img-quality" min="40" max="100" value="92" style="width: 110px;">
                  <span id="uc-img-quality-val" style="font-size: 11px; font-weight: 700; color: var(--accent-cyan);">92%</span>
                </div>
              </div>
              <label class="checkbox-label" style="font-size: 11.5px;">
                <input type="checkbox" id="uc-bundle-zip" checked>
                Bundle multi-page images into a single .ZIP archive
              </label>
            </div>

            <div id="uc-opt-pdf-group" style="display: none; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div class="form-group" style="margin: 0;">
                <label for="uc-pdf-size" style="font-size: 11px;">PDF Page Size</label>
                <select id="uc-pdf-size" class="form-select" style="font-size: 11.5px; padding: 5px 8px;">
                  <option value="a4" selected>A4 Standard</option>
                  <option value="letter">US Letter</option>
                </select>
              </div>
              <div class="form-group" style="margin: 0;">
                <label for="uc-pdf-orient" style="font-size: 11px;">Orientation</label>
                <select id="uc-pdf-orient" class="form-select" style="font-size: 11.5px; padding: 5px 8px;">
                  <option value="portrait" selected>Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
            </div>

            <div id="uc-opt-audio-group" style="display: none; grid-template-columns: 1fr; gap: 8px;">
              <div class="form-group" style="margin: 0;">
                <label for="uc-mp3-bitrate" style="font-size: 11px;">MP3 Bitrate</label>
                <select id="uc-mp3-bitrate" class="form-select" style="font-size: 11.5px; padding: 5px 8px;">
                  <option value="128">128 kbps (Standard)</option>
                  <option value="192" selected>192 kbps (High Quality)</option>
                  <option value="320">320 kbps (Studio Max)</option>
                </select>
              </div>
            </div>
          </div>

          <button type="button" class="tool-btn primary" id="uc-convert-btn" disabled style="width: 100%; justify-content: center; height: 42px; font-size: 13.5px; font-weight: 700;">
            ⚡ Convert &amp; Preview
          </button>

          <div style="margin-top: auto; padding: 10px 12px; background: rgba(0, 242, 254, 0.05); border: 1px solid rgba(0, 242, 254, 0.2); border-radius: 8px; font-size: 11px; color: var(--text-muted); line-height: 1.45;">
            🔒 <strong style="color: var(--accent-cyan);">100% Client-Side Auto-Chaining</strong>: Excel, Word, PDF, Images, Data &amp; Audio convert directly inside your browser RAM with zero server uploads.
          </div>
        </div>

        <!-- RIGHT PANEL: Live Visual Preview & Export -->
        <div class="tool-panel">
          <div class="panel-header" style="flex-wrap: wrap; gap: 8px;">
            <h3>Live Preview &amp; Export</h3>
            <div style="display: flex; gap: 6px; align-items: center;">
              <button type="button" class="tool-btn secondary" id="uc-copy-btn" style="display: none; font-size: 11.5px; padding: 5px 10px;">📋 Copy Text</button>
              <button type="button" class="tool-btn accent-emerald" id="uc-download-btn" disabled style="font-size: 12px; padding: 6px 14px;">📥 Download</button>
            </div>
          </div>

          <!-- Stats & Execution Trace Bar -->
          <div id="uc-stats-bar" style="display: none; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 10px;">
            <div class="tool-badge" style="padding: 8px; text-align: center;">
              <div style="font-size: 10px; color: var(--text-muted);">OUTPUT FORMAT</div>
              <div id="uc-stat-format" style="font-size: 13px; font-weight: 700; color: var(--accent-cyan); margin-top: 2px;">-</div>
            </div>
            <div class="tool-badge" style="padding: 8px; text-align: center;">
              <div style="font-size: 10px; color: var(--text-muted);">RESULT SIZE</div>
              <div id="uc-stat-size" style="font-size: 13px; font-weight: 700; color: var(--accent-emerald); margin-top: 2px;">-</div>
            </div>
            <div class="tool-badge" style="padding: 8px; text-align: center;">
              <div style="font-size: 10px; color: var(--text-muted);">ITEMS / TIME</div>
              <div id="uc-stat-meta" style="font-size: 13px; font-weight: 700; color: var(--text-main); margin-top: 2px;">-</div>
            </div>
          </div>

          <!-- Preview Stage -->
          <div class="preview-area-container" id="uc-preview-stage" style="flex: 1; min-height: 360px; background: rgba(0, 0, 0, 0.25); border: 1px solid var(--border-color); border-radius: 10px; overflow: auto; display: flex; flex-direction: column; position: relative; padding: 14px;">
            <div id="uc-empty-preview" style="margin: auto; text-align: center; color: var(--text-muted); max-width: 420px; padding: 24px 12px;">
              <div style="font-size: 42px; margin-bottom: 10px; opacity: 0.8;">✨</div>
              <h4 style="margin: 0 0 6px 0; color: var(--text-main); font-size: 15px;">Universal File &amp; PNG Converter Ready</h4>
              <p style="margin: 0; font-size: 12px; line-height: 1.55;">
                Drop an Excel workbook, Word doc, PowerPoint, PDF, HTML, Markdown, EPUB, Image, Data file (JSON/CSV/YAML/XML/TOML), Subtitle, Audio, Video, or ZIP archive on the left — then pick your target format including direct <strong>PNG / JPG / WebP</strong> exports.
              </p>
            </div>

            <div id="uc-loading-preview" style="display: none; margin: auto; text-align: center; color: var(--text-muted); padding: 24px;">
              <div style="font-size: 28px; margin-bottom: 8px;">⚙️</div>
              <div id="uc-loading-msg" style="font-size: 13px; font-weight: 700; color: var(--accent-cyan);">Running conversion pipeline...</div>
            </div>

            <!-- Image / Multi-Page Gallery Output -->
            <div id="uc-image-output" style="display: none; flex-direction: column; gap: 12px; width: 100%;">
              <div id="uc-page-pills" style="display: none; gap: 6px; flex-wrap: wrap;"></div>
              <div style="background: #0b0f19; border: 1px solid var(--border-color); border-radius: 8px; padding: 12px; display: flex; align-items: center; justify-content: center; min-height: 260px;">
                <img id="uc-preview-img" alt="Converted preview" style="max-width: 100%; max-height: 440px; object-fit: contain; border-radius: 4px; box-shadow: 0 4px 18px rgba(0,0,0,0.4);">
              </div>
            </div>

            <!-- Text / Data Output -->
            <textarea id="uc-text-output" class="input-textarea" readonly style="display: none; width: 100%; flex: 1; min-height: 320px; font-family: var(--font-mono); font-size: 12px; line-height: 1.55; resize: none;" aria-label="Converted text output"></textarea>

            <!-- Audio Output -->
            <div id="uc-audio-output" style="display: none; margin: auto; width: 100%; max-width: 440px; padding: 20px; background: rgba(0,0,0,0.3); border: 1px solid var(--border-color); border-radius: 10px; text-align: center;">
              <div style="font-size: 32px; margin-bottom: 8px;">🎧</div>
              <div id="uc-audio-title" style="font-size: 13px; font-weight: 700; color: var(--text-main); margin-bottom: 12px;">Converted Audio</div>
              <audio id="uc-audio-player" controls style="width: 100%; outline: none;"></audio>
            </div>

            <!-- Archive / Multi-File Explorer -->
            <div id="uc-archive-output" style="display: none; flex-direction: column; gap: 8px; width: 100%;"></div>

            <!-- Generic File Ready Card (PDF / DOCX / XLSX / PPTX) -->
            <div id="uc-file-ready-card" style="display: none; margin: auto; text-align: center; padding: 28px 20px; background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.3); border-radius: 12px; max-width: 420px;">
              <div style="font-size: 36px; margin-bottom: 8px;">✅</div>
              <h4 id="uc-file-ready-title" style="margin: 0 0 6px 0; font-size: 15px; color: #34d399;">Conversion Complete!</h4>
              <p id="uc-file-ready-desc" style="margin: 0 0 14px 0; font-size: 12px; color: var(--text-muted);"></p>
              <button type="button" class="tool-btn accent-emerald" id="uc-hero-download-btn" style="font-weight: 700;">📥 Download Converted File</button>
            </div>
          </div>
        </div>

        <!-- BOTTOM: Canonical Quick Guide Card -->
        <div class="tool-guide-card" style="flex-basis: 100%;">
          <div class="tool-guide-header">
            <div class="tool-guide-title">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              <span>Quick Guide: Universal File &amp; PNG Converter Studio</span>
            </div>
          </div>
          <div class="tool-guide-steps">
            <div class="tool-guide-step">
              <div class="tool-guide-step-num">1</div>
              <div class="tool-guide-step-text"><strong>Drop Any File or Paste Content</strong>: Supports Excel, Word, PowerPoint, PDF, HTML, Markdown, EPUB, Images, JSON/CSV/YAML/XML/TOML, Subtitles, Audio, Video, and ZIP archives.</div>
            </div>
            <div class="tool-guide-step">
              <div class="tool-guide-step-num">2</div>
              <div class="tool-guide-step-text"><strong>Auto-Chained Target Selection</strong>: Choose any compatible output format — including direct <strong>PNG / JPG / WebP</strong> exports from spreadsheets, documents, slides, or PDFs.</div>
            </div>
            <div class="tool-guide-step">
              <div class="tool-guide-step-num">3</div>
              <div class="tool-guide-step-text"><strong>Inspect Live Preview &amp; Save</strong>: Preview every rendered page, table, or transformed output side-by-side and download 100% offline with zero server uploads.</div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  init(container, appInstance) {
    this.container = container;
    this.app = appInstance;

    const initialTab = appInstance?.activeSubtab ? String(appInstance.activeSubtab).trim() : '';
    if (initialTab) {
      const norm = normalizeFormat(initialTab);
      if (FORMAT_META[norm]) {
        this.presetTarget = norm;
      }
      if (appInstance) appInstance.activeSubtab = null;
    }

    const q = (sel) => container?.querySelector?.(sel) || null;
    const els = {
      modeFileBtn: q('#uc-mode-file'),
      modeTextBtn: q('#uc-mode-text'),
      fileZone: q('#uc-file-zone'),
      textZone: q('#uc-text-zone'),
      dropzone: q('#uc-dropzone'),
      fileInput: q('#uc-file-input'),
      dropTitle: q('#uc-drop-title'),
      dropSub: q('#uc-drop-sub'),
      textFmt: q('#uc-text-fmt'),
      textInput: q('#uc-text-input'),
      resetBtn: q('#uc-reset-btn'),
      sourceCard: q('#uc-source-card'),
      detectedBadge: q('#uc-detected-badge'),
      sourceSize: q('#uc-source-size'),
      sheetPicker: q('#uc-sheet-picker'),
      sheetSelect: q('#uc-sheet-select'),
      targetSelect: q('#uc-target-select'),
      quickTargets: q('#uc-quick-targets'),
      routePill: q('#uc-route-pill'),
      optionsBox: q('#uc-options-box'),
      optImageGroup: q('#uc-opt-image-group'),
      optPdfGroup: q('#uc-opt-pdf-group'),
      optAudioGroup: q('#uc-opt-audio-group'),
      imgScale: q('#uc-img-scale'),
      renderTheme: q('#uc-render-theme'),
      imgQuality: q('#uc-img-quality'),
      imgQualityVal: q('#uc-img-quality-val'),
      imgQualityRow: q('#uc-img-quality-row'),
      bundleZip: q('#uc-bundle-zip'),
      pdfSize: q('#uc-pdf-size'),
      pdfOrient: q('#uc-pdf-orient'),
      mp3Bitrate: q('#uc-mp3-bitrate'),
      convertBtn: q('#uc-convert-btn'),
      copyBtn: q('#uc-copy-btn'),
      downloadBtn: q('#uc-download-btn'),
      statsBar: q('#uc-stats-bar'),
      statFormat: q('#uc-stat-format'),
      statSize: q('#uc-stat-size'),
      statMeta: q('#uc-stat-meta'),
      emptyPreview: q('#uc-empty-preview'),
      loadingPreview: q('#uc-loading-preview'),
      loadingMsg: q('#uc-loading-msg'),
      imageOutput: q('#uc-image-output'),
      pagePills: q('#uc-page-pills'),
      previewImg: q('#uc-preview-img'),
      textOutput: q('#uc-text-output'),
      audioOutput: q('#uc-audio-output'),
      audioTitle: q('#uc-audio-title'),
      audioPlayer: q('#uc-audio-player'),
      archiveOutput: q('#uc-archive-output'),
      fileReadyCard: q('#uc-file-ready-card'),
      fileReadyTitle: q('#uc-file-ready-title'),
      fileReadyDesc: q('#uc-file-ready-desc'),
      heroDownloadBtn: q('#uc-hero-download-btn')
    };

    if (!els.convertBtn || !els.targetSelect) return;

    const applyPresetBanner = (fmt) => {
      const meta = fmt ? FORMAT_META[normalizeFormat(fmt)] : null;
      if (meta && !this.sourceFormat) {
        if (els.dropTitle) els.dropTitle.textContent = `Drop ANY file to convert ➔ ${meta.label} (.${meta.ext})`;
        if (els.dropSub) els.dropSub.textContent = `Target preset: ${meta.label} (.${meta.ext}) — supports Excel, Word, PowerPoint, PDF, HTML, Markdown, Images, Data & Audio (100% offline)`;
      }
    };
    if (this.presetTarget) applyPresetBanner(this.presetTarget);

    const formatBytes = (b) => {
      if (!b) return '0 B';
      const u = ['B', 'KB', 'MB', 'GB'];
      const i = Math.min(u.length - 1, Math.floor(Math.log(b) / Math.log(1024)));
      return `${(b / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${u[i]}`;
    };

    const revokeOutputs = () => {
      (this.outputItems || []).forEach(it => {
        if (it?.url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          try { URL.revokeObjectURL(it.url); } catch (_) {}
        }
      });
      this.outputItems = [];
      this.activePreviewIdx = 0;
    };

    const hideAllOutputs = () => {
      if (els.emptyPreview) els.emptyPreview.style.display = 'none';
      if (els.loadingPreview) els.loadingPreview.style.display = 'none';
      if (els.imageOutput) els.imageOutput.style.display = 'none';
      if (els.textOutput) els.textOutput.style.display = 'none';
      if (els.audioOutput) els.audioOutput.style.display = 'none';
      if (els.archiveOutput) els.archiveOutput.style.display = 'none';
      if (els.fileReadyCard) els.fileReadyCard.style.display = 'none';
      if (els.copyBtn) els.copyBtn.style.display = 'none';
    };

    const detectTextFormat = (raw) => {
      const t = String(raw || '').trim();
      if (!t) return 'txt';
      if ((t.startsWith('{') && t.endsWith('}')) || (t.startsWith('[') && t.endsWith(']'))) {
        try { JSON.parse(t); return 'json'; } catch (_) {}
      }
      if (/^<svg[\s>]/i.test(t)) return 'svg';
      if (/^<!DOCTYPE\s+html|^<html[\s>]|^<(div|table|h1|p|body)[\s>]/i.test(t)) return 'html';
      if (/^<\?xml|^<[A-Za-z_][\w:-]*>[\s\S]*<\/[A-Za-z_][\w:-]*>$/.test(t)) return 'xml';
      if (/^WEBVTT/i.test(t)) return 'vtt';
      if (/^\d+\s*\n\d{2}:\d{2}:\d{2}[,.]\d{3}\s*-->/m.test(t)) return 'srt';
      if (/^#{1,6}\s+.+/m.test(t) || /\|---+\|/.test(t)) return 'md';
      if (/^[A-Za-z0-9_.-]+\s*=\s*.+/m.test(t) && (/^\[[\w.-]+\]/m.test(t) || /=\s*["'\[\d]|true|false/.test(t))) {
        return /^\[[\w.-]+\]\s*\n[^=]+=[^\n"'\[]/m.test(t) ? 'ini' : 'toml';
      }
      if (/^[A-Za-z0-9_-]+:\s*.+/m.test(t) || /^-\s+\w+/m.test(t)) return 'yaml';
      const firstLine = t.split('\n')[0];
      if (firstLine.includes('\t') && t.includes('\n')) return 'tsv';
      if (firstLine.includes(',') && t.includes('\n')) return 'csv';
      return 'txt';
    };

    const refreshTargets = () => {
      if (!this.sourceFormat) {
        els.targetSelect.innerHTML = '<option value="">Upload a file or paste text first...</option>';
        els.targetSelect.disabled = true;
        if (els.quickTargets) els.quickTargets.innerHTML = '';
        if (els.routePill) els.routePill.style.display = 'none';
        if (els.optionsBox) els.optionsBox.style.display = 'none';
        els.convertBtn.disabled = true;
        return;
      }

      const targets = findConversionTargets(this.sourceFormat);
      const groups = {};
      targets.forEach(edge => {
        const meta = FORMAT_META[edge.to] || { label: edge.to.toUpperCase(), group: 'Other' };
        if (!groups[meta.group]) groups[meta.group] = [];
        groups[meta.group].push({ edge, meta });
      });

      const groupOrder = ['Image', 'Document', 'Data', 'Subtitle', 'Audio', 'Archive'];
      let optionsHtml = '';
      groupOrder.forEach(g => {
        if (!groups[g]) return;
        optionsHtml += `<optgroup label="${g} Formats">`;
        groups[g].forEach(({ edge, meta }) => {
          const tag = edge.cost > 1 ? ' (Auto-Chain)' : '';
          optionsHtml += `<option value="${edge.to}">${meta.label} (.${meta.ext})${tag}</option>`;
        });
        optionsHtml += `</optgroup>`;
      });

      els.targetSelect.innerHTML = optionsHtml;
      els.targetSelect.disabled = false;

      // Apply preset target if requested via route alias (e.g. #tool/excel-to-png)
      const desiredPreset = this.presetTarget || this.app?.activeSubtab;
      if (desiredPreset && targets.some(t => t.to === normalizeFormat(desiredPreset))) {
        this.targetFormat = normalizeFormat(desiredPreset);
      } else if (!this.targetFormat || !targets.some(t => t.to === this.targetFormat)) {
        // Sensible default: PNG for docs/images, YAML/JSON for data, WAV/MP3 for media
        const prefOrder = ['png', 'pdf', 'yaml', 'json', 'csv', 'mp3', 'wav', 'vtt', 'zip', 'webp'];
        this.targetFormat = prefOrder.find(p => targets.some(t => t.to === p)) || targets[0]?.to || '';
      }
      els.targetSelect.value = this.targetFormat;

      // Quick Target Chips (top 6 targets)
      const priorityTargets = ['png', 'pdf', 'jpg', 'webp', 'json', 'csv', 'yaml', 'xml', 'xlsx', 'md', 'html', 'mp3', 'wav', 'gif']
        .filter(t => targets.some(e => e.to === t))
        .slice(0, 6);
      if (els.quickTargets) {
        els.quickTargets.innerHTML = priorityTargets.map(t => `
          <button type="button" class="keyboard-tab uc-quick-target ${t === this.targetFormat ? 'active' : ''}" data-target="${t}" style="font-size: 11px; padding: 3px 8px;">
            ➔ ${t.toUpperCase()}
          </button>
        `).join('');
        els.quickTargets.querySelectorAll('.uc-quick-target').forEach(btn => {
          btn.addEventListener('click', () => {
            this.targetFormat = btn.dataset.target;
            els.targetSelect.value = this.targetFormat;
            updateTargetContext();
          });
        });
      }

      els.convertBtn.disabled = false;
      updateTargetContext();
    };

    const updateTargetContext = () => {
      const dst = els.targetSelect.value;
      this.targetFormat = dst;
      els.quickTargets?.querySelectorAll('.uc-quick-target').forEach(b => {
        b.classList.toggle('active', b.dataset.target === dst);
      });

      const targets = findConversionTargets(this.sourceFormat);
      const edge = targets.find(t => t.to === dst);
      if (edge && els.routePill) {
        const icon = edge.cost > 1 ? '🔗 Auto-Chain' : '⚡ Direct Engine';
        els.routePill.innerHTML = `<strong>${icon}:</strong> ${escapeHtml(edge.viaLabel)}`;
        els.routePill.style.display = 'block';
      }

      const isImg = ['png', 'jpg', 'webp', 'bmp', 'ico'].includes(dst);
      const isPdf = dst === 'pdf';
      const isMp3 = dst === 'mp3';

      if (els.optionsBox) {
        els.optionsBox.style.display = (isImg || isPdf || isMp3) ? 'flex' : 'none';
      }
      if (els.optImageGroup) els.optImageGroup.style.display = isImg ? 'flex' : 'none';
      if (els.imgQualityRow) els.imgQualityRow.style.display = (dst === 'jpg' || dst === 'webp') ? 'flex' : 'none';
      if (els.optPdfGroup) els.optPdfGroup.style.display = isPdf ? 'grid' : 'none';
      if (els.optAudioGroup) els.optAudioGroup.style.display = isMp3 ? 'grid' : 'none';
    };

    const loadScriptOnce = (globalName, url, extraSetup) => {
      if (window[globalName]) {
        if (extraSetup) extraSetup();
        return Promise.resolve(window[globalName]);
      }
      return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = url;
        s.onload = () => {
          if (extraSetup) extraSetup();
          resolve(window[globalName]);
        };
        s.onerror = () => reject(new Error(`Failed to load ${globalName} library`));
        document.head.appendChild(s);
      });
    };

    const ensureLibs = {
      sheetjs: () => loadScriptOnce('XLSX', 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'),
      mammoth: () => loadScriptOnce('mammoth', 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js'),
      jszip: () => loadScriptOnce('JSZip', 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'),
      pdflib: () => loadScriptOnce('PDFLib', 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js'),
      pdfjs: () => loadScriptOnce('pdfjsLib', 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', () => {
        if (window.pdfjsLib?.GlobalWorkerOptions && !window.pdfjsLib.GlobalWorkerOptions.workerSrc) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        }
      }),
      jspdf: async () => {
        await loadScriptOnce('jspdf', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
        if (!window.jspdf?.jsPDF?.API?.autoTable) {
          await new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js';
            s.onload = resolve;
            s.onerror = () => reject(new Error('Failed to load AutoTable'));
            document.head.appendChild(s);
          });
        }
        return window.jspdf.jsPDF;
      },
      html2canvas: () => loadScriptOnce('html2canvas', 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
      pptxgen: () => loadScriptOnce('PptxGenJS', 'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js'),
      heic2any: () => loadScriptOnce('heic2any', 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js'),
      lamejs: () => loadScriptOnce('lamejs', 'https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js')
    };

    const setSourceFromFile = async (file) => {
      if (!file) return;
      this.sourceFile = file;
      const ext = normalizeFormat(file.name.split('.').pop());
      this.sourceName = file.name.replace(/\.[^/.]+$/, '') || 'converted';
      this.sourceFormat = FORMAT_META[ext] ? ext : 'txt';
      this.workbook = null;
      this.sheetNames = [];
      if (els.sheetPicker) els.sheetPicker.style.display = 'none';

      this.sourceBuffer = await file.arrayBuffer();
      const textFormats = ['csv', 'tsv', 'json', 'yaml', 'xml', 'toml', 'ini', 'html', 'md', 'txt', 'svg', 'srt', 'vtt'];
      if (textFormats.includes(this.sourceFormat)) {
        this.sourceText = new TextDecoder().decode(this.sourceBuffer);
      } else {
        this.sourceText = '';
      }

      if (els.dropTitle) els.dropTitle.textContent = file.name;
      if (els.dropSub) els.dropSub.textContent = `${this.sourceFormat.toUpperCase()} • ${formatBytes(file.size)}`;
      if (els.sourceCard) els.sourceCard.style.display = 'flex';
      if (els.detectedBadge) els.detectedBadge.textContent = `Detected: ${FORMAT_META[this.sourceFormat]?.label || this.sourceFormat.toUpperCase()}`;
      if (els.sourceSize) els.sourceSize.textContent = formatBytes(file.size);

      if (['xlsx', 'xls', 'ods'].includes(this.sourceFormat)) {
        try {
          await ensureLibs.sheetjs();
          const wb = window.XLSX.read(new Uint8Array(this.sourceBuffer), { type: 'array' });
          this.workbook = wb;
          this.sheetNames = wb.SheetNames || [];
          this.activeSheet = this.sheetNames[0] || '';
          if (this.sheetNames.length > 0 && els.sheetPicker && els.sheetSelect) {
            els.sheetSelect.innerHTML = this.sheetNames.map(n => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
            els.sheetPicker.style.display = 'flex';
            if (els.detectedBadge) {
              els.detectedBadge.textContent = `Detected: ${this.sourceFormat.toUpperCase()} (${this.sheetNames.length} sheet${this.sheetNames.length > 1 ? 's' : ''})`;
            }
          }
        } catch (err) {
          this.app?.showToast?.(`Could not read spreadsheet: ${err.message}`, 'error');
        }
      }
      refreshTargets();
    };

    const setSourceFromText = (rawText, manualFmt = 'auto', customName = 'pasted-content') => {
      this.sourceFile = null;
      this.sourceBuffer = null;
      this.workbook = null;
      this.sheetNames = [];
      if (els.sheetPicker) els.sheetPicker.style.display = 'none';
      this.sourceText = rawText;
      this.sourceName = customName;
      const trimmed = String(rawText || '').trim();
      if (!trimmed) {
        this.sourceFormat = '';
        if (els.sourceCard) els.sourceCard.style.display = 'none';
        refreshTargets();
        return;
      }
      this.sourceFormat = (manualFmt && manualFmt !== 'auto') ? normalizeFormat(manualFmt) : detectTextFormat(trimmed);
      if (els.sourceCard) els.sourceCard.style.display = 'flex';
      if (els.detectedBadge) els.detectedBadge.textContent = `Detected: ${FORMAT_META[this.sourceFormat]?.label || this.sourceFormat.toUpperCase()}`;
      if (els.sourceSize) els.sourceSize.textContent = formatBytes(new Blob([trimmed]).size);
      refreshTargets();
    };

    // Helper: convert Canvas array to outputItems (PNG/JPG/WebP/BMP/ICO)
    const canvasesToImageOutputs = async (canvases, baseName, fmt, quality) => {
      const items = [];
      for (let i = 0; i < canvases.length; i++) {
        const c = canvases[i];
        const suffix = canvases.length > 1 ? `_page_${i + 1}` : '';
        let blob = null;
        if (fmt === 'bmp') {
          blob = encodeBmpFromCanvas(c);
        } else if (fmt === 'ico') {
          blob = await encodeIcoFromCanvas(c);
        } else {
          const mime = FORMAT_META[fmt]?.mime || 'image/png';
          blob = await new Promise(r => c.toBlob(r, mime, quality));
        }
        const url = URL.createObjectURL(blob);
        items.push({
          name: `${baseName}${suffix}.${fmt}`,
          blob,
          url,
          mime: blob.type,
          width: c.width,
          height: c.height
        });
      }
      return items;
    };

    const renderHtmlToCanvases = async (htmlContent, titleText, options) => {
      try {
        await ensureLibs.html2canvas();
        const host = document.createElement('div');
        const dark = options.theme === 'dark';
        host.style.cssText = `position:fixed;left:-99999px;top:0;width:820px;padding:32px;background:${dark ? '#0f172a' : '#ffffff'};color:${dark ? '#e2e8f0' : '#0f172a'};font-family:system-ui,-apple-system,sans-serif;line-height:1.6;`;
        // Strip outer html/body wrapper safely for embedded render
        const bodyMatch = String(htmlContent).match(/<body[^>]*>([\s\S]*?)<\/body>/i);
        const styleMatch = String(htmlContent).match(/<style[^>]*>[\s\S]*?<\/style>/gi) || [];
        host.innerHTML = `${styleMatch.join('\n')}${bodyMatch ? bodyMatch[1] : htmlContent}`;
        document.body.appendChild(host);
        const canvas = await window.html2canvas(host, {
          scale: options.scale || 2,
          useCORS: true,
          backgroundColor: dark ? '#0f172a' : '#ffffff'
        });
        host.remove();
        return [canvas];
      } catch (err) {
        return renderDocumentTextCanvases(titleText, htmlToPlainText(htmlContent), options);
      }
    };

    const parseStructuredInput = async () => {
      const fmt = this.sourceFormat;
      if (['xlsx', 'xls', 'ods'].includes(fmt)) {
        await ensureLibs.sheetjs();
        const sheetName = els.sheetSelect?.value || this.activeSheet || this.sheetNames[0];
        const ws = this.workbook.Sheets[sheetName];
        const aoa = window.XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
        if (!aoa.length) return [];
        const headers = aoa[0].map((h, i) => String(h || '').trim() || `col_${i + 1}`);
        return aoa.slice(1).filter(r => r.some(c => c !== '')).map(r => {
          const obj = {};
          headers.forEach((h, i) => { obj[h] = coerceScalar(String(r[i] ?? '')); });
          return obj;
        });
      }
      if (fmt === 'csv') return parseCsv(this.sourceText, ',');
      if (fmt === 'tsv') return parseCsv(this.sourceText, '\t');
      if (fmt === 'json') return JSON.parse(this.sourceText);
      if (fmt === 'yaml') return parseYaml(this.sourceText);
      if (fmt === 'xml') return parseXml(this.sourceText);
      if (fmt === 'toml') return parseToml(this.sourceText);
      if (fmt === 'ini') return parseIni(this.sourceText);
      return { content: this.sourceText };
    };

    const triggerBlobDownload = (blob, filename) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    };

    const executeConversion = async () => {
      if (!this.sourceFormat || !this.targetFormat || this.isConverting) return;
      this.isConverting = true;
      const t0 = performance.now();
      revokeOutputs();
      hideAllOutputs();
      if (els.loadingPreview) els.loadingPreview.style.display = 'block';
      if (els.loadingMsg) els.loadingMsg.textContent = `Converting ${this.sourceFormat.toUpperCase()} ➔ ${this.targetFormat.toUpperCase()}...`;
      els.convertBtn.disabled = true;
      els.downloadBtn.disabled = true;

      const src = this.sourceFormat;
      const dst = this.targetFormat;
      const scale = parseFloat(els.imgScale?.value || '2') || 2;
      const quality = (parseInt(els.imgQuality?.value || '92', 10) || 92) / 100;
      const theme = els.renderTheme?.value || 'light';
      const pdfSize = els.pdfSize?.value || 'a4';
      const pdfOrient = els.pdfOrient?.value || 'portrait';
      const opts = { scale, quality, theme, pdfSize, pdfOrient };

      try {
        // 1. Raster / Vector Image source
        if (RASTER_INPUTS.includes(src)) {
          let workFile = this.sourceFile;
          if (src === 'heic' && workFile) {
            await ensureLibs.heic2any();
            const conv = await window.heic2any({ blob: workFile, toType: 'image/jpeg', quality: 0.94 });
            workFile = Array.isArray(conv) ? conv[0] : conv;
          }
          const imgUrl = workFile ? URL.createObjectURL(workFile) : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(this.sourceText)}`;
          const img = await new Promise((resolve, reject) => {
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => reject(new Error('Could not decode image'));
            im.src = imgUrl;
          });

          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width || 800;
          canvas.height = img.naturalHeight || img.height || 600;
          const ctx = canvas.getContext('2d');
          if (dst === 'jpg' || dst === 'bmp') {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          if (workFile) URL.revokeObjectURL(imgUrl);

          if (['png', 'jpg', 'webp', 'bmp', 'ico'].includes(dst)) {
            this.outputItems = await canvasesToImageOutputs([canvas], this.sourceName, dst, quality);
          } else if (dst === 'svg') {
            const pngUri = canvas.toDataURL('image/png');
            const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}">\n  <image href="${pngUri}" width="${canvas.width}" height="${canvas.height}" />\n</svg>`;
            const blob = new Blob([svgStr], { type: 'image/svg+xml' });
            this.outputItems = [{ name: `${this.sourceName}.svg`, blob, url: URL.createObjectURL(blob), mime: 'image/svg+xml', textPreview: svgStr }];
          } else if (dst === 'pdf') {
            await ensureLibs.pdflib();
            const pdfDoc = await window.PDFLib.PDFDocument.create();
            const pngBytes = await (await new Promise(r => canvas.toBlob(r, 'image/png'))).arrayBuffer();
            const embedded = await pdfDoc.embedPng(pngBytes);
            const page = pdfDoc.addPage([canvas.width, canvas.height]);
            page.drawImage(embedded, { x: 0, y: 0, width: canvas.width, height: canvas.height });
            const pdfBytes = await pdfDoc.save();
            const blob = new Blob([pdfBytes], { type: 'application/pdf' });
            this.outputItems = [{ name: `${this.sourceName}.pdf`, blob, url: URL.createObjectURL(blob), mime: 'application/pdf' }];
          } else if (dst === 'txt') {
            const uri = canvas.toDataURL('image/png');
            const blob = new Blob([uri], { type: 'text/plain' });
            this.outputItems = [{ name: `${this.sourceName}_base64.txt`, blob, url: URL.createObjectURL(blob), mime: 'text/plain', textPreview: uri }];
          }
        }

        // 2. Spreadsheets & Structured Data (xlsx, xls, ods, csv, tsv, json, yaml, xml, toml, ini)
        else if (SPREADSHEET_INPUTS.includes(src) || ['json', 'yaml', 'xml', 'toml', 'ini'].includes(src)) {
          const parsed = await parseStructuredInput();
          const { headers, rows } = toTabularRows(parsed);
          const titleLabel = els.sheetSelect?.value ? `${this.sourceName} — ${els.sheetSelect.value}` : this.sourceName;

          if (['png', 'jpg', 'webp', 'bmp'].includes(dst)) {
            const canvases = renderSpreadsheetCanvases(headers, rows, titleLabel, opts);
            this.outputItems = await canvasesToImageOutputs(canvases, this.sourceName, dst, quality);
          } else if (dst === 'pdf') {
            const jsPDF = await ensureLibs.jspdf();
            const doc = new jsPDF({ orientation: pdfOrient === 'landscape' ? 'landscape' : (headers.length > 5 ? 'landscape' : pdfOrient), unit: 'pt', format: pdfSize });
            doc.autoTable({
              head: [headers],
              body: rows.map(r => r.map(c => String(c ?? ''))),
              theme: 'striped',
              styles: { fontSize: 8, cellPadding: 4 },
              headStyles: { fillColor: [15, 23, 42], textColor: [56, 189, 248] }
            });
            const blob = doc.output('blob');
            this.outputItems = [{ name: `${this.sourceName}.pdf`, blob, url: URL.createObjectURL(blob), mime: 'application/pdf' }];
          } else if (dst === 'xlsx') {
            await ensureLibs.sheetjs();
            const ws = window.XLSX.utils.aoa_to_sheet([headers, ...rows]);
            const wb = window.XLSX.utils.book_new();
            window.XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
            const outBytes = window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
            const blob = new Blob([outBytes], { type: FORMAT_META.xlsx.mime });
            this.outputItems = [{ name: `${this.sourceName}.xlsx`, blob, url: URL.createObjectURL(blob), mime: FORMAT_META.xlsx.mime }];
          } else {
            let textOut = '';
            if (dst === 'json') textOut = JSON.stringify(parsed, null, 2);
            else if (dst === 'csv') textOut = serializeDelimited(parsed, ',');
            else if (dst === 'tsv') textOut = serializeDelimited(parsed, '\t');
            else if (dst === 'yaml') textOut = serializeYaml(parsed);
            else if (dst === 'xml') textOut = serializeXml(parsed, 'dataset');
            else if (dst === 'toml') textOut = serializeToml(parsed);
            else if (dst === 'ini') textOut = serializeIni(parsed);
            else if (dst === 'sql') textOut = serializeSql(parsed, this.sourceName.replace(/[^\w]/g, '_') || 'table_data');
            else if (dst === 'md') {
              textOut = `| ${headers.join(' | ')} |\n| ${headers.map(() => '---').join(' | ')} |\n` +
                rows.map(r => `| ${r.map(c => String(c ?? '').replace(/\|/g, '\\|')).join(' | ')} |`).join('\n');
            } else if (dst === 'html') {
              textOut = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:24px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left}th{background:#0f172a;color:#38bdf8}</style></head><body><h2>${escapeHtml(titleLabel)}</h2><table><thead><tr>${headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></body></html>`;
            } else {
              textOut = JSON.stringify(parsed, null, 2);
            }
            const blob = new Blob([textOut], { type: FORMAT_META[dst]?.mime || 'text/plain' });
            this.outputItems = [{ name: `${this.sourceName}.${dst}`, blob, url: URL.createObjectURL(blob), mime: blob.type, textPreview: textOut }];
          }
        }

        // 3. PDF Source
        else if (src === 'pdf') {
          await ensureLibs.pdfjs();
          const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(this.sourceBuffer) }).promise;

          if (['png', 'jpg', 'webp', 'bmp'].includes(dst)) {
            const canvases = [];
            for (let p = 1; p <= pdf.numPages; p++) {
              const page = await pdf.getPage(p);
              const vp = page.getViewport({ scale });
              const c = document.createElement('canvas');
              c.width = vp.width;
              c.height = vp.height;
              const ctx = c.getContext('2d');
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, c.width, c.height);
              await page.render({ canvasContext: ctx, viewport: vp }).promise;
              canvases.push(c);
            }
            this.outputItems = await canvasesToImageOutputs(canvases, this.sourceName, dst, quality);
          } else if (dst === 'pptx') {
            await ensureLibs.pptxgen();
            const pptx = new window.PptxGenJS();
            pptx.layout = 'LAYOUT_16x9';
            for (let p = 1; p <= pdf.numPages; p++) {
              const page = await pdf.getPage(p);
              const vp = page.getViewport({ scale: 2 });
              const c = document.createElement('canvas');
              c.width = vp.width; c.height = vp.height;
              const ctx = c.getContext('2d');
              ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height);
              await page.render({ canvasContext: ctx, viewport: vp }).promise;
              const slide = pptx.addSlide();
              slide.addImage({ data: c.toDataURL('image/jpeg', 0.92), x: 0, y: 0, w: '100%', h: '100%' });
            }
            const blob = await pptx.write({ outputType: 'blob' });
            this.outputItems = [{ name: `${this.sourceName}.pptx`, blob, url: URL.createObjectURL(blob), mime: FORMAT_META.pptx.mime }];
          } else {
            // Text / Markdown / HTML / DOCX / JSON / CSV / XLSX extraction
            const pageTexts = [];
            const allRows = [];
            for (let p = 1; p <= pdf.numPages; p++) {
              const page = await pdf.getPage(p);
              const tc = await page.getTextContent();
              const lineMap = new Map();
              for (const item of tc.items) {
                if (!item.str?.trim()) continue;
                const y = Math.round(item.transform[5]);
                let targetY = Array.from(lineMap.keys()).find(ey => Math.abs(ey - y) <= 4);
                if (targetY === undefined) { targetY = y; lineMap.set(targetY, []); }
                lineMap.get(targetY).push({ x: item.transform[4], str: item.str, size: Math.round(item.transform[0]) });
              }
              const ys = Array.from(lineMap.keys()).sort((a, b) => b - a);
              const lines = [];
              for (const y of ys) {
                const items = lineMap.get(y).sort((a, b) => a.x - b.x);
                allRows.push(items.map(i => i.str.trim()));
                lines.push({ text: items.map(i => i.str).join(' ').trim(), maxSize: Math.max(...items.map(i => i.size)) });
              }
              pageTexts.push({ page: p, lines });
            }

            if (dst === 'xlsx') {
              await ensureLibs.sheetjs();
              const ws = window.XLSX.utils.aoa_to_sheet(allRows);
              const wb = window.XLSX.utils.book_new();
              window.XLSX.utils.book_append_sheet(wb, ws, 'Extracted');
              const bytes = window.XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
              const blob = new Blob([bytes], { type: FORMAT_META.xlsx.mime });
              this.outputItems = [{ name: `${this.sourceName}.xlsx`, blob, url: URL.createObjectURL(blob), mime: FORMAT_META.xlsx.mime }];
            } else if (dst === 'csv') {
              const csvOut = allRows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
              const blob = new Blob([csvOut], { type: 'text/csv' });
              this.outputItems = [{ name: `${this.sourceName}.csv`, blob, url: URL.createObjectURL(blob), mime: 'text/csv', textPreview: csvOut }];
            } else if (dst === 'docx') {
              const bodyHtml = pageTexts.flatMap(pt => pt.lines.map(l => l.maxSize >= 16 ? `<h2>${escapeHtml(l.text)}</h2>` : `<p>${escapeHtml(l.text)}</p>`)).join('\n');
              const wordDoc = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'></head><body>${bodyHtml}</body></html>`;
              const blob = new Blob([wordDoc], { type: 'application/msword' });
              this.outputItems = [{ name: `${this.sourceName}.docx`, blob, url: URL.createObjectURL(blob), mime: 'application/msword' }];
            } else if (dst === 'json') {
              const jsonOut = JSON.stringify(pageTexts.map(pt => ({ page: pt.page, text: pt.lines.map(l => l.text).join('\n') })), null, 2);
              const blob = new Blob([jsonOut], { type: 'application/json' });
              this.outputItems = [{ name: `${this.sourceName}.json`, blob, url: URL.createObjectURL(blob), mime: 'application/json', textPreview: jsonOut }];
            } else if (dst === 'md') {
              const mdOut = pageTexts.map(pt => pt.lines.map(l => l.maxSize >= 18 ? `# ${l.text}` : (l.maxSize >= 14 ? `## ${l.text}` : l.text)).join('\n')).join('\n\n---\n\n');
              const blob = new Blob([mdOut], { type: 'text/markdown' });
              this.outputItems = [{ name: `${this.sourceName}.md`, blob, url: URL.createObjectURL(blob), mime: 'text/markdown', textPreview: mdOut }];
            } else if (dst === 'html') {
              const mdOut = pageTexts.map(pt => pt.lines.map(l => l.maxSize >= 18 ? `# ${l.text}` : l.text).join('\n')).join('\n\n---\n\n');
              const htmlOut = markdownToHtml(mdOut);
              const blob = new Blob([htmlOut], { type: 'text/html' });
              this.outputItems = [{ name: `${this.sourceName}.html`, blob, url: URL.createObjectURL(blob), mime: 'text/html', textPreview: htmlOut }];
            } else {
              const txtOut = pageTexts.map(pt => `--- Page ${pt.page} ---\n${pt.lines.map(l => l.text).join('\n')}`).join('\n\n');
              const blob = new Blob([txtOut], { type: 'text/plain' });
              this.outputItems = [{ name: `${this.sourceName}.txt`, blob, url: URL.createObjectURL(blob), mime: 'text/plain', textPreview: txtOut }];
            }
          }
        }

        // 4. Word (.docx) Source
        else if (src === 'docx') {
          await ensureLibs.mammoth();
          const result = await window.mammoth.convertToHtml({ arrayBuffer: this.sourceBuffer });
          const htmlBody = result.value || '';
          const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;line-height:1.6;padding:36px;color:#0f172a;background:#fff}table{border-collapse:collapse;width:100%}th,td{border:1px solid #cbd5e1;padding:8px}</style></head><body>${htmlBody}</body></html>`;

          if (['png', 'jpg', 'webp', 'bmp'].includes(dst)) {
            const canvases = await renderHtmlToCanvases(fullHtml, this.sourceName, opts);
            this.outputItems = await canvasesToImageOutputs(canvases, this.sourceName, dst, quality);
          } else if (dst === 'pdf') {
            const jsPDF = await ensureLibs.jspdf();
            const doc = new jsPDF({ orientation: pdfOrient, unit: 'pt', format: pdfSize });
            const canvases = await renderHtmlToCanvases(fullHtml, this.sourceName, { scale: 2, theme: 'light' });
            const pw = doc.internal.pageSize.getWidth();
            const ph = doc.internal.pageSize.getHeight();
            canvases.forEach((c, i) => {
              if (i > 0) doc.addPage();
              const ratio = Math.min((pw - 40) / c.width, (ph - 40) / c.height);
              doc.addImage(c.toDataURL('image/jpeg', 0.95), 'JPEG', 20, 20, c.width * ratio, c.height * ratio);
            });
            const blob = doc.output('blob');
            this.outputItems = [{ name: `${this.sourceName}.pdf`, blob, url: URL.createObjectURL(blob), mime: 'application/pdf' }];
          } else if (dst === 'md') {
            const mdOut = htmlToMarkdown(htmlBody);
            const blob = new Blob([mdOut], { type: 'text/markdown' });
            this.outputItems = [{ name: `${this.sourceName}.md`, blob, url: URL.createObjectURL(blob), mime: 'text/markdown', textPreview: mdOut }];
          } else if (dst === 'txt') {
            const txtOut = htmlToPlainText(htmlBody);
            const blob = new Blob([txtOut], { type: 'text/plain' });
            this.outputItems = [{ name: `${this.sourceName}.txt`, blob, url: URL.createObjectURL(blob), mime: 'text/plain', textPreview: txtOut }];
          } else {
            const blob = new Blob([fullHtml], { type: 'text/html' });
            this.outputItems = [{ name: `${this.sourceName}.html`, blob, url: URL.createObjectURL(blob), mime: 'text/html', textPreview: fullHtml }];
          }
        }

        // 5. PowerPoint (.pptx) Source
        else if (src === 'pptx') {
          await ensureLibs.jszip();
          const zip = await window.JSZip.loadAsync(this.sourceBuffer);
          const slideFiles = Object.keys(zip.files)
            .filter(f => /^ppt\/slides\/slide\d+\.xml$/i.test(f))
            .sort((a, b) => parseInt(a.match(/slide(\d+)/i)[1], 10) - parseInt(b.match(/slide(\d+)/i)[1], 10));

          const slides = [];
          for (let i = 0; i < slideFiles.length; i++) {
            const xml = await zip.files[slideFiles[i]].async('text');
            const matches = xml.match(/<a:t>([^<]+)<\/a:t>/g) || [];
            const texts = matches.map(t => t.replace(/<\/?a:t>/g, ''));
            slides.push({ num: i + 1, title: texts[0] || `Slide ${i + 1}`, texts: texts.slice(1) });
          }

          if (['png', 'jpg', 'webp', 'bmp'].includes(dst)) {
            const canvases = renderSlidesCanvases(slides, opts);
            this.outputItems = await canvasesToImageOutputs(canvases, this.sourceName, dst, quality);
          } else if (dst === 'pdf') {
            const jsPDF = await ensureLibs.jspdf();
            const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [297, 167] });
            slides.forEach((s, i) => {
              if (i > 0) doc.addPage([297, 167], 'landscape');
              doc.setFillColor(2, 132, 199); doc.rect(0, 0, 297, 10, 'F');
              doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(15, 23, 42);
              doc.text(s.title, 20, 28, { maxWidth: 257 });
              doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor(71, 85, 105);
              let y = 44;
              s.texts.slice(0, 10).forEach(t => { doc.text(`• ${t}`, 24, y, { maxWidth: 249 }); y += 11; });
            });
            const blob = doc.output('blob');
            this.outputItems = [{ name: `${this.sourceName}.pdf`, blob, url: URL.createObjectURL(blob), mime: 'application/pdf' }];
          } else if (dst === 'json') {
            const jOut = JSON.stringify(slides, null, 2);
            const blob = new Blob([jOut], { type: 'application/json' });
            this.outputItems = [{ name: `${this.sourceName}.json`, blob, url: URL.createObjectURL(blob), mime: 'application/json', textPreview: jOut }];
          } else if (dst === 'md') {
            const mdOut = slides.map(s => `# ${s.title}\n\n${s.texts.map(t => `- ${t}`).join('\n')}`).join('\n\n---\n\n');
            const blob = new Blob([mdOut], { type: 'text/markdown' });
            this.outputItems = [{ name: `${this.sourceName}.md`, blob, url: URL.createObjectURL(blob), mime: 'text/markdown', textPreview: mdOut }];
          } else if (dst === 'html') {
            const htmlOut = markdownToHtml(slides.map(s => `# ${s.title}\n\n${s.texts.map(t => `- ${t}`).join('\n')}`).join('\n\n---\n\n'));
            const blob = new Blob([htmlOut], { type: 'text/html' });
            this.outputItems = [{ name: `${this.sourceName}.html`, blob, url: URL.createObjectURL(blob), mime: 'text/html', textPreview: htmlOut }];
          } else {
            const txtOut = slides.map(s => `[Slide ${s.num}] ${s.title}\n${s.texts.map(t => `  • ${t}`).join('\n')}`).join('\n\n');
            const blob = new Blob([txtOut], { type: 'text/plain' });
            this.outputItems = [{ name: `${this.sourceName}.txt`, blob, url: URL.createObjectURL(blob), mime: 'text/plain', textPreview: txtOut }];
          }
        }

        // 6. HTML / Markdown / Plain Text / EPUB Sources
        else if (['html', 'md', 'txt', 'epub'].includes(src)) {
          let htmlContent = '';
          let mdContent = '';
          let txtContent = '';

          if (src === 'epub') {
            await ensureLibs.jszip();
            const zip = await window.JSZip.loadAsync(this.sourceBuffer);
            const htmlFiles = Object.keys(zip.files)
              .filter(f => /\.(x?html?|xml)$/i.test(f) && !/container\.xml|toc\.ncx|\.opf$/i.test(f))
              .sort();
            if (dst === 'zip') {
              const entries = [];
              for (const fname of Object.keys(zip.files)) {
                const entry = zip.files[fname];
                if (!entry.dir) entries.push({ name: fname, blob: await entry.async('blob') });
              }
              this.zipArchiveEntries = entries;
              this.outputItems = entries.map(e => ({ name: e.name, blob: e.blob, url: URL.createObjectURL(e.blob), mime: e.blob.type || 'application/octet-stream' }));
            } else {
              const parts = [];
              for (const hf of htmlFiles.slice(0, 40)) {
                const raw = await zip.files[hf].async('text');
                const bodyM = raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
                parts.push(bodyM ? bodyM[1] : raw);
              }
              const joined = parts.join('<hr>');
              htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:Georgia,serif;line-height:1.7;padding:36px;color:#0f172a;background:#fff;max-width:780px;margin:0 auto}</style></head><body>${joined}</body></html>`;
              txtContent = htmlToPlainText(joined);
              mdContent = htmlToMarkdown(joined);
            }
          } else if (src === 'html') {
            htmlContent = this.sourceText;
            mdContent = htmlToMarkdown(this.sourceText);
            txtContent = htmlToPlainText(this.sourceText);
          } else if (src === 'md') {
            mdContent = this.sourceText;
            htmlContent = markdownToHtml(this.sourceText);
            txtContent = htmlToPlainText(htmlContent);
          } else {
            txtContent = this.sourceText;
            mdContent = this.sourceText;
            htmlContent = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;padding:32px;white-space:pre-wrap;line-height:1.6}</style></head><body>${escapeHtml(this.sourceText)}</body></html>`;
          }

          if (dst !== 'zip') {
            if (['png', 'jpg', 'webp', 'bmp'].includes(dst)) {
              const canvases = (src === 'txt')
                ? renderDocumentTextCanvases(this.sourceName, txtContent, opts)
                : await renderHtmlToCanvases(htmlContent, this.sourceName, opts);
              this.outputItems = await canvasesToImageOutputs(canvases, this.sourceName, dst, quality);
            } else if (dst === 'pdf') {
              const jsPDF = await ensureLibs.jspdf();
              const doc = new jsPDF({ orientation: pdfOrient, unit: 'pt', format: pdfSize });
              const canvases = (src === 'txt')
                ? renderDocumentTextCanvases(this.sourceName, txtContent, { scale: 2, theme: 'light' })
                : await renderHtmlToCanvases(htmlContent, this.sourceName, { scale: 2, theme: 'light' });
              const pw = doc.internal.pageSize.getWidth();
              const ph = doc.internal.pageSize.getHeight();
              canvases.forEach((c, i) => {
                if (i > 0) doc.addPage();
                const ratio = Math.min((pw - 40) / c.width, (ph - 40) / c.height);
                doc.addImage(c.toDataURL('image/jpeg', 0.95), 'JPEG', 20, 20, c.width * ratio, c.height * ratio);
              });
              const blob = doc.output('blob');
              this.outputItems = [{ name: `${this.sourceName}.pdf`, blob, url: URL.createObjectURL(blob), mime: 'application/pdf' }];
            } else if (dst === 'docx') {
              const wordDoc = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'></head><body>${htmlContent}</body></html>`;
              const blob = new Blob([wordDoc], { type: 'application/msword' });
              this.outputItems = [{ name: `${this.sourceName}.docx`, blob, url: URL.createObjectURL(blob), mime: 'application/msword' }];
            } else if (dst === 'html') {
              const blob = new Blob([htmlContent], { type: 'text/html' });
              this.outputItems = [{ name: `${this.sourceName}.html`, blob, url: URL.createObjectURL(blob), mime: 'text/html', textPreview: htmlContent }];
            } else if (dst === 'md') {
              const blob = new Blob([mdContent], { type: 'text/markdown' });
              this.outputItems = [{ name: `${this.sourceName}.md`, blob, url: URL.createObjectURL(blob), mime: 'text/markdown', textPreview: mdContent }];
            } else if (dst === 'json') {
              const jOut = JSON.stringify(txtContent.split('\n'), null, 2);
              const blob = new Blob([jOut], { type: 'application/json' });
              this.outputItems = [{ name: `${this.sourceName}.json`, blob, url: URL.createObjectURL(blob), mime: 'application/json', textPreview: jOut }];
            } else if (dst === 'csv') {
              const cOut = serializeDelimited(txtContent.split('\n').map((l, i) => ({ line: i + 1, text: l })), ',');
              const blob = new Blob([cOut], { type: 'text/csv' });
              this.outputItems = [{ name: `${this.sourceName}.csv`, blob, url: URL.createObjectURL(blob), mime: 'text/csv', textPreview: cOut }];
            } else if (dst === 'yaml') {
              const yOut = serializeYaml({ lines: txtContent.split('\n') });
              const blob = new Blob([yOut], { type: 'text/yaml' });
              this.outputItems = [{ name: `${this.sourceName}.yaml`, blob, url: URL.createObjectURL(blob), mime: 'text/yaml', textPreview: yOut }];
            } else {
              const blob = new Blob([txtContent], { type: 'text/plain' });
              this.outputItems = [{ name: `${this.sourceName}.txt`, blob, url: URL.createObjectURL(blob), mime: 'text/plain', textPreview: txtContent }];
            }
          }
        }

        // 7. Subtitles (SRT / VTT)
        else if (['srt', 'vtt'].includes(src)) {
          const cues = parseSubtitles(this.sourceText);
          let outText = '';
          if (dst === 'srt') outText = serializeSrt(cues);
          else if (dst === 'vtt') outText = serializeVtt(cues);
          else if (dst === 'json') outText = JSON.stringify(cues, null, 2);
          else if (dst === 'csv') outText = serializeDelimited(cues, ',');
          else if (dst === 'html') outText = markdownToHtml(`# ${this.sourceName}\n\n` + cues.map(c => `**${c.start} → ${c.end}**: ${c.text}`).join('\n\n'));
          else if (dst === 'pdf') {
            const jsPDF = await ensureLibs.jspdf();
            const doc = new jsPDF({ orientation: pdfOrient, unit: 'pt', format: pdfSize });
            doc.setFontSize(11);
            const lines = doc.splitTextToSize(cues.map(c => `[${c.start} - ${c.end}] ${c.text}`).join('\n'), 510);
            doc.text(lines, 40, 48);
            const blob = doc.output('blob');
            this.outputItems = [{ name: `${this.sourceName}.pdf`, blob, url: URL.createObjectURL(blob), mime: 'application/pdf' }];
          } else {
            outText = cues.map(c => c.text).join('\n');
          }
          if (dst !== 'pdf') {
            const blob = new Blob([outText], { type: FORMAT_META[dst]?.mime || 'text/plain' });
            this.outputItems = [{ name: `${this.sourceName}.${dst}`, blob, url: URL.createObjectURL(blob), mime: blob.type, textPreview: outText }];
          }
        }

        // 8. Audio & Video Sources
        else if (AUDIO_INPUTS.includes(src) || VIDEO_INPUTS.includes(src)) {
          if (VIDEO_INPUTS.includes(src) && ['png', 'jpg', 'webp'].includes(dst)) {
            const vidUrl = URL.createObjectURL(this.sourceFile);
            const video = document.createElement('video');
            video.muted = true;
            video.playsInline = true;
            video.src = vidUrl;
            await new Promise((res, rej) => {
              video.onloadeddata = () => { video.currentTime = Math.min(1, (video.duration || 2) / 3); };
              video.onseeked = res;
              video.onerror = () => rej(new Error('Could not decode video frame'));
            });
            const c = document.createElement('canvas');
            c.width = video.videoWidth || 640;
            c.height = video.videoHeight || 360;
            c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
            URL.revokeObjectURL(vidUrl);
            this.outputItems = await canvasesToImageOutputs([c], this.sourceName, dst, quality);
          } else if (VIDEO_INPUTS.includes(src) && dst === 'gif') {
            // Simple multi-frame animated GIF via canvas palette + LZW
            const vidUrl = URL.createObjectURL(this.sourceFile);
            const video = document.createElement('video');
            video.muted = true;
            video.playsInline = true;
            video.src = vidUrl;
            await new Promise((res, rej) => { video.onloadedmetadata = res; video.onerror = () => rej(new Error('Failed to load video')); });
            const clipDur = Math.min(4, video.duration || 2);
            const fps = 8;
            const totalFrames = Math.max(4, Math.floor(clipDur * fps));
            const targetW = 320;
            const targetH = Math.round(((video.videoHeight || 180) / (video.videoWidth || 320)) * targetW);
            const c = document.createElement('canvas');
            c.width = targetW; c.height = targetH;
            const ctx = c.getContext('2d');
            const frames = [];
            for (let i = 0; i < totalFrames; i++) {
              video.currentTime = (i / fps);
              await new Promise(res => { video.onseeked = res; });
              ctx.drawImage(video, 0, 0, targetW, targetH);
              frames.push(ctx.getImageData(0, 0, targetW, targetH));
            }
            URL.revokeObjectURL(vidUrl);
            const gifBlob = buildSimpleGif(frames, targetW, targetH, Math.round(100 / fps));
            this.outputItems = [{ name: `${this.sourceName}.gif`, blob: gifBlob, url: URL.createObjectURL(gifBlob), mime: 'image/gif' }];
          } else {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioCtx();
            const audioBuffer = await ctx.decodeAudioData(this.sourceBuffer.slice(0));
            await ctx.close().catch(() => {});

            if (dst === 'png') {
              const c = renderAudioWaveformCanvas(audioBuffer, this.sourceName, opts);
              this.outputItems = await canvasesToImageOutputs([c], `${this.sourceName}_waveform`, 'png', 1);
            } else if (dst === 'mp3') {
              await ensureLibs.lamejs();
              const bitrate = parseInt(els.mp3Bitrate?.value || '192', 10) || 192;
              const blob = encodeMp3Buffer(audioBuffer, bitrate);
              this.outputItems = [{ name: `${this.sourceName}.mp3`, blob, url: URL.createObjectURL(blob), mime: 'audio/mp3' }];
            } else {
              const blob = encodeWavBuffer(audioBuffer);
              this.outputItems = [{ name: `${this.sourceName}.wav`, blob, url: URL.createObjectURL(blob), mime: 'audio/wav' }];
            }
          }
        }

        // 9. ZIP Archive Unpack
        else if (src === 'zip') {
          await ensureLibs.jszip();
          const zip = await window.JSZip.loadAsync(this.sourceBuffer);
          const entries = [];
          for (const fname of Object.keys(zip.files)) {
            const entry = zip.files[fname];
            if (!entry.dir) entries.push({ name: fname, blob: await entry.async('blob') });
          }
          this.zipArchiveEntries = entries;
          this.outputItems = entries.map(e => ({ name: e.name, blob: e.blob, url: URL.createObjectURL(e.blob), mime: e.blob.type || 'application/octet-stream' }));
        }

        this.lastDurationMs = Math.max(1, Math.round(performance.now() - t0));
        const edge = findConversionTargets(src).find(t => t.to === dst);
        this.lastChainLabel = edge?.viaLabel || `${src.toUpperCase()} ➔ ${dst.toUpperCase()}`;
        renderPreviewOutputs();
        this.app?.showToast?.(`Converted ${src.toUpperCase()} to ${dst.toUpperCase()}!`, 'success');
      } catch (err) {
        console.error('Universal converter error:', err);
        hideAllOutputs();
        if (els.emptyPreview) {
          els.emptyPreview.style.display = 'block';
          els.emptyPreview.innerHTML = `<div style="color: var(--accent-rose); font-weight: 700; margin-bottom: 6px;">⚠️ Conversion Error</div><div style="font-size: 12px;">${escapeHtml(err.message)}</div>`;
        }
        this.app?.showToast?.(`Conversion failed: ${err.message}`, 'error');
      } finally {
        this.isConverting = false;
        els.convertBtn.disabled = false;
      }
    };

    const renderPreviewOutputs = () => {
      hideAllOutputs();
      if (!this.outputItems.length) {
        if (els.emptyPreview) els.emptyPreview.style.display = 'block';
        return;
      }

      const dst = this.targetFormat;
      const totalBytes = this.outputItems.reduce((s, it) => s + (it.blob?.size || 0), 0);
      if (els.statsBar) els.statsBar.style.display = 'grid';
      if (els.statFormat) els.statFormat.textContent = dst.toUpperCase();
      if (els.statSize) els.statSize.textContent = formatBytes(totalBytes);
      if (els.statMeta) els.statMeta.textContent = `${this.outputItems.length} item${this.outputItems.length > 1 ? 's' : ''} • ${this.lastDurationMs} ms`;
      els.downloadBtn.disabled = false;

      const first = this.outputItems[0];
      const isArchiveMode = dst === 'zip' && this.zipArchiveEntries.length > 0;
      const isImageMode = ['png', 'jpg', 'webp', 'bmp', 'ico'].includes(dst) || dst === 'gif';
      const isAudioMode = ['mp3', 'wav'].includes(dst);

      if (isArchiveMode && els.archiveOutput) {
        els.archiveOutput.style.display = 'flex';
        els.archiveOutput.innerHTML = `
          <div style="font-size: 12px; font-weight: 700; color: var(--accent-cyan); margin-bottom: 4px;">Extracted ${this.outputItems.length} Files from Archive:</div>
          ${this.outputItems.map((it, idx) => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-color); border-radius: 6px; gap: 10px;">
              <span style="font-size: 12px; color: var(--text-main); font-family: var(--font-mono); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(it.name)}</span>
              <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
                <span style="font-size: 11px; color: var(--text-muted);">${formatBytes(it.blob.size)}</span>
                <button type="button" class="tool-btn secondary uc-arch-dl" data-idx="${idx}" style="font-size: 11px; padding: 3px 8px;">Save</button>
              </div>
            </div>
          `).join('')}
        `;
        els.archiveOutput.querySelectorAll('.uc-arch-dl').forEach(b => {
          b.addEventListener('click', () => {
            const it = this.outputItems[parseInt(b.dataset.idx, 10)];
            if (it) triggerBlobDownload(it.blob, it.name.split('/').pop());
          });
        });
        els.downloadBtn.textContent = '📥 Download .ZIP';
      } else if (isImageMode && els.imageOutput && els.previewImg) {
        els.imageOutput.style.display = 'flex';
        this.activePreviewIdx = 0;
        els.previewImg.src = first.url;
        if (els.pagePills) {
          if (this.outputItems.length > 1) {
            els.pagePills.style.display = 'flex';
            els.pagePills.innerHTML = this.outputItems.map((it, idx) => `
              <button type="button" class="keyboard-tab ${idx === 0 ? 'active' : ''} uc-page-pill" data-idx="${idx}" style="font-size: 11px; padding: 3px 9px;">Page ${idx + 1}</button>
            `).join('');
            els.pagePills.querySelectorAll('.uc-page-pill').forEach(btn => {
              btn.addEventListener('click', () => {
                const i = parseInt(btn.dataset.idx, 10);
                this.activePreviewIdx = i;
                els.previewImg.src = this.outputItems[i].url;
                els.pagePills.querySelectorAll('.uc-page-pill').forEach((p, pi) => p.classList.toggle('active', pi === i));
              });
            });
          } else {
            els.pagePills.style.display = 'none';
          }
        }
        els.downloadBtn.textContent = (this.outputItems.length > 1 && els.bundleZip?.checked)
          ? `📥 Download ${this.outputItems.length} ${dst.toUpperCase()}s (.ZIP)`
          : `📥 Download .${dst.toUpperCase()}`;
      } else if (first.textPreview !== undefined && els.textOutput) {
        this.lastTextOutput = first.textPreview;
        els.textOutput.value = first.textPreview;
        els.textOutput.style.display = 'block';
        if (els.copyBtn) els.copyBtn.style.display = 'inline-flex';
        els.downloadBtn.textContent = `📥 Download .${dst.toUpperCase()}`;
      } else if (isAudioMode && els.audioOutput && els.audioPlayer) {
        els.audioOutput.style.display = 'block';
        if (els.audioTitle) els.audioTitle.textContent = first.name;
        els.audioPlayer.src = first.url;
        els.downloadBtn.textContent = `📥 Download .${dst.toUpperCase()}`;
      } else if (els.fileReadyCard) {
        els.fileReadyCard.style.display = 'block';
        if (els.fileReadyTitle) els.fileReadyTitle.textContent = `${first.name} Ready!`;
        if (els.fileReadyDesc) els.fileReadyDesc.textContent = `${formatBytes(first.blob.size)} • ${this.lastChainLabel}`;
        els.downloadBtn.textContent = `📥 Download .${dst.toUpperCase()}`;
      }
    };

    const downloadCurrentOutput = async () => {
      if (!this.outputItems.length) return;
      if (this.outputItems.length > 1 && (els.bundleZip?.checked || this.targetFormat === 'zip')) {
        await ensureLibs.jszip();
        const zip = new window.JSZip();
        this.outputItems.forEach(it => zip.file(it.name, it.blob));
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        triggerBlobDownload(zipBlob, `${this.sourceName}_${this.targetFormat}.zip`);
        this.app?.showToast?.('Downloaded ZIP archive!', 'success');
        return;
      }
      const item = this.outputItems[this.activePreviewIdx] || this.outputItems[0];
      triggerBlobDownload(item.blob, item.name);
      this.app?.showToast?.(`Saved ${item.name}!`, 'success');
    };

    // Bind UI Events
    els.modeFileBtn?.addEventListener('click', () => {
      this.inputMode = 'file';
      els.modeFileBtn.classList.add('active');
      els.modeTextBtn?.classList.remove('active');
      if (els.fileZone) els.fileZone.style.display = 'flex';
      if (els.textZone) els.textZone.style.display = 'none';
    });

    els.modeTextBtn?.addEventListener('click', () => {
      this.inputMode = 'text';
      els.modeTextBtn.classList.add('active');
      els.modeFileBtn?.classList.remove('active');
      if (els.textZone) els.textZone.style.display = 'flex';
      if (els.fileZone) els.fileZone.style.display = 'none';
      if (els.textInput?.value?.trim()) setSourceFromText(els.textInput.value, els.textFmt?.value || 'auto');
    });

    els.dropzone?.addEventListener('click', () => els.fileInput?.click());
    els.dropzone?.addEventListener('dragover', (e) => { e.preventDefault(); els.dropzone.style.borderColor = 'var(--accent-cyan)'; });
    els.dropzone?.addEventListener('dragleave', () => { els.dropzone.style.borderColor = 'rgba(0, 242, 254, 0.35)'; });
    els.dropzone?.addEventListener('drop', (e) => {
      e.preventDefault();
      els.dropzone.style.borderColor = 'rgba(0, 242, 254, 0.35)';
      if (e.dataTransfer?.files?.[0]) setSourceFromFile(e.dataTransfer.files[0]);
    });
    els.fileInput?.addEventListener('change', (e) => {
      if (e.target?.files?.[0]) setSourceFromFile(e.target.files[0]);
    });

    els.textInput?.addEventListener('input', () => {
      setSourceFromText(els.textInput.value, els.textFmt?.value || 'auto');
    });
    els.textFmt?.addEventListener('change', () => {
      if (els.textInput?.value?.trim()) setSourceFromText(els.textInput.value, els.textFmt.value);
    });

    container.querySelectorAll?.('.uc-sample-btn')?.forEach(btn => {
      btn.addEventListener('click', () => {
        const s = this.SAMPLES[btn.dataset.sample];
        if (!s) return;
        this.inputMode = 'text';
        els.modeTextBtn?.classList.add('active');
        els.modeFileBtn?.classList.remove('active');
        if (els.textZone) els.textZone.style.display = 'flex';
        if (els.fileZone) els.fileZone.style.display = 'none';
        if (els.textInput) els.textInput.value = s.text;
        if (els.textFmt) els.textFmt.value = s.format;
        setSourceFromText(s.text, s.format, s.name);
        this.app?.showToast?.(`Loaded ${s.format.toUpperCase()} sample!`, 'info');
      });
    });

    els.targetSelect.addEventListener('change', updateTargetContext);
    els.imgQuality?.addEventListener('input', (e) => {
      if (els.imgQualityVal) els.imgQualityVal.textContent = `${e.target.value}%`;
    });

    els.convertBtn.addEventListener('click', executeConversion);
    els.downloadBtn.addEventListener('click', downloadCurrentOutput);
    els.heroDownloadBtn?.addEventListener('click', downloadCurrentOutput);
    els.copyBtn?.addEventListener('click', () => {
      if (this.lastTextOutput) this.app?.copyText?.(this.lastTextOutput);
    });

    els.resetBtn?.addEventListener('click', () => {
      revokeOutputs();
      hideAllOutputs();
      this.sourceFile = null;
      this.sourceBuffer = null;
      this.sourceText = '';
      this.sourceFormat = '';
      this.targetFormat = '';
      this.presetTarget = null;
      this.workbook = null;
      if (els.fileInput) els.fileInput.value = '';
      if (els.textInput) els.textInput.value = '';
      if (els.dropTitle) els.dropTitle.textContent = 'Drop ANY file here or click to browse';
      if (els.dropSub) els.dropSub.textContent = 'Excel (.xlsx/.csv/.ods), Word (.docx), PowerPoint (.pptx), PDF, HTML, Markdown, EPUB, PNG/JPG/WebP/SVG/HEIC/BMP, JSON/YAML/XML/TOML/INI, SRT/VTT, MP3/WAV/MP4, ZIP';
      if (els.sourceCard) els.sourceCard.style.display = 'none';
      if (els.statsBar) els.statsBar.style.display = 'none';
      if (els.emptyPreview) els.emptyPreview.style.display = 'block';
      els.downloadBtn.disabled = true;
      refreshTargets();
    });

    appInstance?.registerTabSwitcher?.('universal-converter', (tabId) => {
      const norm = normalizeFormat(tabId);
      if (!FORMAT_META[norm]) return;
      this.presetTarget = norm;
      applyPresetBanner(norm);
      if (this.sourceFormat) {
        refreshTargets();
      } else {
        this.app?.showToast?.(`Target preset set to .${FORMAT_META[norm].ext.toUpperCase()} — drop any file or sample!`, 'info');
      }
    });
  },

  cleanup() {
    (this.outputItems || []).forEach(it => {
      if (it?.url && typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
        try { URL.revokeObjectURL(it.url); } catch (_) {}
      }
    });
    this.outputItems = [];
  }
};

// ============================================================================
// Pure Audio & Simple GIF Binary Helpers
// ============================================================================

function encodeWavBuffer(audioBuffer) {
  const numCh = Math.min(2, audioBuffer.numberOfChannels);
  const sr = audioBuffer.sampleRate;
  const left = audioBuffer.getChannelData(0);
  const right = numCh > 1 ? audioBuffer.getChannelData(1) : left;
  const len = left.length;
  const blockAlign = numCh * 2;
  const buf = new ArrayBuffer(44 + len * blockAlign);
  const view = new DataView(buf);
  const ws = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); view.setUint32(4, 36 + len * blockAlign, true);
  ws(8, 'WAVE'); ws(12, 'fmt '); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, numCh, true);
  view.setUint32(24, sr, true); view.setUint32(28, sr * blockAlign, true);
  view.setUint16(32, blockAlign, true); view.setUint16(34, 16, true);
  ws(36, 'data'); view.setUint32(40, len * blockAlign, true);
  let off = 44;
  for (let i = 0; i < len; i++) {
    const sL = Math.max(-1, Math.min(1, left[i]));
    view.setInt16(off, sL < 0 ? sL * 0x8000 : sL * 0x7FFF, true); off += 2;
    if (numCh === 2) {
      const sR = Math.max(-1, Math.min(1, right[i]));
      view.setInt16(off, sR < 0 ? sR * 0x8000 : sR * 0x7FFF, true); off += 2;
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function encodeMp3Buffer(audioBuffer, bitrate = 192) {
  const numCh = Math.min(2, audioBuffer.numberOfChannels);
  const enc = new window.lamejs.Mp3Encoder(numCh, audioBuffer.sampleRate, bitrate);
  const left = audioBuffer.getChannelData(0);
  const right = numCh > 1 ? audioBuffer.getChannelData(1) : left;
  const l16 = new Int16Array(left.length);
  const r16 = numCh === 2 ? new Int16Array(right.length) : null;
  for (let i = 0; i < left.length; i++) {
    const sL = Math.max(-1, Math.min(1, left[i]));
    l16[i] = sL < 0 ? sL * 0x8000 : sL * 0x7FFF;
    if (numCh === 2) {
      const sR = Math.max(-1, Math.min(1, right[i]));
      r16[i] = sR < 0 ? sR * 0x8000 : sR * 0x7FFF;
    }
  }
  const chunks = [];
  for (let i = 0; i < l16.length; i += 1152) {
    const lc = l16.subarray(i, i + 1152);
    const out = numCh === 1 ? enc.encodeBuffer(lc) : enc.encodeBuffer(lc, r16.subarray(i, i + 1152));
    if (out.length) chunks.push(out);
  }
  const tail = enc.flush();
  if (tail.length) chunks.push(tail);
  return new Blob(chunks, { type: 'audio/mp3' });
}

// Compact GIF89a 64-color (2-bit per channel RGB) LZW encoder
function buildSimpleGif(frames, width, height, delayCs = 12) {
  const bytes = [];
  const pushStr = (s) => { for (let i = 0; i < s.length; i++) bytes.push(s.charCodeAt(i)); };
  const push16 = (v) => { bytes.push(v & 0xff, (v >> 8) & 0xff); };

  pushStr('GIF89a');
  push16(width); push16(height);
  bytes.push(0xD5, 0x00, 0x00); // Global Color Table (64 colors = 2^(5+1))

  // 64-color uniform 4x4x4 RGB palette
  for (let r = 0; r < 4; r++) {
    for (let g = 0; g < 4; g++) {
      for (let b = 0; b < 4; b++) {
        bytes.push(r * 85, g * 85, b * 85);
      }
    }
  }

  // NETSCAPE2.0 infinite loop
  bytes.push(0x21, 0xFF, 0x0B);
  pushStr('NETSCAPE2.0');
  bytes.push(0x03, 0x01, 0x00, 0x00, 0x00);

  for (const frame of frames) {
    bytes.push(0x21, 0xF9, 0x04, 0x04);
    push16(delayCs);
    bytes.push(0x00, 0x00);
    bytes.push(0x2C);
    push16(0); push16(0); push16(width); push16(height);
    bytes.push(0x00);

    const indices = new Uint8Array(width * height);
    const d = frame.data;
    for (let p = 0; p < indices.length; p++) {
      const r = d[p * 4] >> 6;
      const g = d[p * 4 + 1] >> 6;
      const b = d[p * 4 + 2] >> 6;
      indices[p] = (r << 4) | (g << 2) | b;
    }

    const minCodeSize = 6;
    bytes.push(minCodeSize);
    const clearCode = 1 << minCodeSize;
    const eoiCode = clearCode + 1;
    let bitBuf = 0, bitLen = 0;
    const subBlock = [];
    const emitCode = (code, size) => {
      bitBuf |= code << bitLen;
      bitLen += size;
      while (bitLen >= 8) {
        subBlock.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitLen -= 8;
        if (subBlock.length === 255) {
          bytes.push(255, ...subBlock);
          subBlock.length = 0;
        }
      }
    };

    // Uncompressed-style clear+pixel stream (guaranteed valid LZW without overflow)
    let codeSize = minCodeSize + 1;
    emitCode(clearCode, codeSize);
    let count = 0;
    for (let i = 0; i < indices.length; i++) {
      emitCode(indices[i], codeSize);
      count++;
      if (count >= 60) {
        emitCode(clearCode, codeSize);
        count = 0;
      }
    }
    emitCode(eoiCode, codeSize);
    if (bitLen > 0) subBlock.push(bitBuf & 0xff);
    if (subBlock.length > 0) bytes.push(subBlock.length, ...subBlock);
    bytes.push(0x00);
  }
  bytes.push(0x3B);
  return new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
}
