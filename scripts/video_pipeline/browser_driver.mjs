import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const CHROME_PATH = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const DPR = 1.25;
const CSS_W = 1536;
const CSS_H = 864;
const PHYS_W = 1920; // 1536 * 1.25
const PHYS_H = 1080; // 864 * 1.25

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', `http://${req.headers.host}`);
    let pathname = decodeURIComponent(reqUrl.pathname);
    if (pathname === '/') pathname = '/index.html';

    let target = path.normalize(path.join(ROOT, pathname));
    if (!target.startsWith(ROOT)) {
      res.writeHead(403).end('Forbidden');
      return;
    }
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      const idx = path.join(target, 'index.html');
      if (fs.existsSync(idx)) target = idx;
    } else if (!fs.existsSync(target) && fs.existsSync(target + '.html')) {
      target = target + '.html';
    } else if (!fs.existsSync(target)) {
      // SPA fallback for /tool/*, /category/*, /plans
      target = path.join(ROOT, 'index.html');
    }

    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(target).pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function easeInOutCubic(u) {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function clampRect(x1, y1, x2, y2) {
  let w = Math.min(PHYS_W, Math.max(120, x2 - x1));
  let h = Math.min(PHYS_H, Math.max(120, y2 - y1));
  let nx1 = Math.max(0, Math.min(PHYS_W - w, x1));
  let ny1 = Math.max(0, Math.min(PHYS_H - h, y1));
  return [Math.round(nx1), Math.round(ny1), Math.round(nx1 + w), Math.round(ny1 + h)];
}

function make16x9RectAround(cx, cy, zoom) {
  const w = PHYS_W / zoom;
  const h = PHYS_H / zoom;
  return clampRect(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
}

function make9x16RectAround(cx, cy, targetW = 940) {
  const aspect = 1020 / 1170; // matches compositor stage
  const w = Math.min(PHYS_W, Math.max(520, targetW));
  const h = Math.min(PHYS_H, w / aspect);
  const actualW = h * aspect;
  return clampRect(cx - actualW / 2, cy - h / 2, cx + actualW / 2, cy + h / 2);
}

class StudioRecorder {
  constructor(cdpFn, framesDir, timeline) {
    this.cdp = cdpFn;
    this.framesDir = framesDir;
    this.timeline = timeline;
    this.frames = [];
    this.cursorSamples = [];
    this.clicks = [];
    this.sfxEvents = [];
    this.cameraKeyframes = [];
    this.frameCounter = 0;
    this.curX = 960;
    this.curY = 540;
    this.curVisible = true;
    this.virtualT = 0.0;
    fs.mkdirSync(framesDir, { recursive: true });
  }

  stepById(id) {
    const s = this.timeline.steps.find((st) => st.id === id);
    if (!s) throw new Error(`Missing step in timeline: ${id}`);
    return s;
  }

  logCursor(t_s, x = this.curX, y = this.curY, visible = this.curVisible) {
    this.curX = x;
    this.curY = y;
    this.curVisible = visible;
    this.cursorSamples.push({ t_s: Number(t_s.toFixed(4)), x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), visible });
  }

  addCamera(t_s, mode, rect) {
    this.cameraKeyframes.push({ t_s: Number(t_s.toFixed(4)), mode, rect: rect.map((v) => Math.round(v)) });
  }

  panCamera(tStart, tEnd, mode, targetRect) {
    const kfs = this.cameraKeyframes.filter((k) => k.mode === mode);
    const prevRect = kfs.length ? kfs[kfs.length - 1].rect : [0, 0, PHYS_W, PHYS_H];
    const t0 = Number(tStart.toFixed(4));
    const t1 = Number(Math.max(tStart + 0.05, tEnd).toFixed(4));
    if (!kfs.length || kfs[kfs.length - 1].t_s < t0 - 0.005) {
      this.cameraKeyframes.push({ t_s: t0, mode, rect: [...prevRect] });
    }
    this.cameraKeyframes.push({ t_s: t1, mode, rect: targetRect.map((v) => Math.round(v)) });
  }

  async captureFrame(t_s) {
    const idx = ++this.frameCounter;
    const filename = `frame_${String(idx).padStart(5, '0')}.png`;
    const outPath = path.join(this.framesDir, filename);
    const res = await this.cdp('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(outPath, Buffer.from(res.result.data, 'base64'));
    this.frames.push({ t_s: Number(t_s.toFixed(4)), path: outPath });
    return outPath;
  }

  async evalJs(expression) {
    const res = await this.cdp('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res?.result?.result?.value;
  }

  async waitForSelector(selector, timeoutMs = 12000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const ok = await this.evalJs(`(() => {
        const el = document.querySelector(${JSON.stringify(selector)});
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
      })()`);
      if (ok) return true;
      await new Promise((r) => setTimeout(r, 80));
    }
    throw new Error(`Timeout waiting for selector: ${selector}`);
  }

  async getPanelBox(index) {
    const box = await this.evalJs(`(() => {
      const panels = Array.from(document.querySelectorAll('.tool-content-layout.split-view > .tool-panel:not(.tool-guide-card)'));
      const el = panels[${index}];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        cssX: r.left + r.width / 2,
        cssY: r.top + r.height / 2,
        x: (r.left + r.width / 2) * ${DPR},
        y: (r.top + r.height / 2) * ${DPR},
        left: r.left * ${DPR},
        top: r.top * ${DPR},
        right: r.right * ${DPR},
        bottom: r.bottom * ${DPR},
        width: r.width * ${DPR},
        height: r.height * ${DPR}
      };
    })()`);
    if (!box) throw new Error('Panel not found at index ' + index);
    return box;
  }

  async getBox(selector) {
    const box = await this.evalJs(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        cssX: r.left + r.width / 2,
        cssY: r.top + r.height / 2,
        x: (r.left + r.width / 2) * ${DPR},
        y: (r.top + r.height / 2) * ${DPR},
        left: r.left * ${DPR},
        top: r.top * ${DPR},
        right: r.right * ${DPR},
        bottom: r.bottom * ${DPR},
        width: r.width * ${DPR},
        height: r.height * ${DPR}
      };
    })()`);
    if (!box) throw new Error(`Element not found: ${selector}`);
    return box;
  }

  async moveMouseHuman(tStart, tEnd, targetX, targetY, captureSteps = 0) {
    const sx = this.curX;
    const sy = this.curY;
    const dx = targetX - sx;
    const dy = targetY - sy;
    const dist = Math.hypot(dx, dy);
    // Subtle organic arc perpendicular to path
    const arcSign = dx >= 0 ? -1 : 1;
    const arcMag = Math.min(44, dist * 0.085) * arcSign;
    const nx = dist > 1 ? -dy / dist : 0;
    const ny = dist > 1 ? dx / dist : 0;
    const ctrlX = (sx + targetX) / 2 + nx * arcMag;
    const ctrlY = (sy + targetY) / 2 + ny * arcMag;

    const samples = Math.max(12, Math.round((tEnd - tStart) * 60));
    for (let i = 0; i <= samples; i++) {
      const u = i / samples;
      const e = easeInOutCubic(u);
      const t = tStart + (tEnd - tStart) * u;
      // Quadratic bezier
      const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * ctrlX + e * e * targetX;
      const y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * ctrlY + e * e * targetY;
      this.logCursor(t, x, y, true);
    }

    // Move real browser mouse at destination so :hover states illuminate!
    await this.cdp('Input.dispatchMouseEvent', {
      type: 'mouseMoved',
      x: targetX / DPR,
      y: targetY / DPR,
    });
    if (captureSteps > 0) {
      await new Promise((r) => setTimeout(r, 45));
      await this.captureFrame(tEnd);
    }
  }

  async clickAt(t_s, targetX, targetY) {
    this.logCursor(t_s, targetX, targetY, true);
    this.clicks.push({ t_s: Number(t_s.toFixed(4)), x: Number(targetX.toFixed(1)), y: Number(targetY.toFixed(1)) });
    this.sfxEvents.push({ t_s: Number(t_s.toFixed(4)), kind: 'click' });

    const cssX = targetX / DPR;
    const cssY = targetY / DPR;
    await this.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: cssX, y: cssY });
    await this.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: cssX, y: cssY, button: 'left', clickCount: 1 });
    await this.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cssX, y: cssY, button: 'left', clickCount: 1 });
    await new Promise((r) => setTimeout(r, 90));
    await this.captureFrame(t_s + 0.03);
  }

  async clickSelector(t_s, selector) {
    const box = await this.getBox(selector);
    await this.clickAt(t_s, box.x, box.y);
    return box;
  }

  async typeHuman(tStart, tEnd, selector, text) {
    await this.evalJs(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (el) el.focus();
    })()`);

    const chars = Array.from(text);
    const totalSpan = Math.max(0.25, tEnd - tStart);
    // Natural variable weights (spaces slightly slower, common letters brisk)
    const weights = chars.map((ch) => (ch === ' ' ? 1.45 : (/[A-Z]/.test(ch) ? 1.2 : 0.85 + Math.random() * 0.35)));
    const wSum = weights.reduce((a, b) => a + b, 0);

    let acc = 0;
    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];
      const charT = tStart + totalSpan * (acc / wSum);
      acc += weights[i];

      await this.cdp('Input.dispatchKeyEvent', { type: 'keyDown', text: ch, key: ch });
      await this.cdp('Input.dispatchKeyEvent', { type: 'keyUp', text: ch, key: ch });
      this.sfxEvents.push({ t_s: Number(charT.toFixed(4)), kind: 'key' });
      await new Promise((r) => setTimeout(r, 25));
      await this.captureFrame(charT);
    }
  }

  async drawWaveOnCanvas(tStart, tEnd, selector) {
    const box = await this.getBox(selector);
    const sx = box.left + box.width * 0.18;
    const sy = box.top + box.height * 0.62;
    const steps = 28;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = sx + box.width * 0.62 * u;
      // Smooth cursive signature wave
      const y = sy - Math.sin(u * Math.PI * 3.1) * (box.height * 0.24) * (1 - 0.25 * u) - u * box.height * 0.14;
      pts.push({ x, y, t: tStart + (tEnd - tStart) * u });
    }

    await this.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pts[0].x / DPR, y: pts[0].y / DPR });
    await this.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', x: pts[0].x / DPR, y: pts[0].y / DPR, button: 'left', clickCount: 1 });
    this.logCursor(tStart, pts[0].x, pts[0].y, true);

    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      await this.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x / DPR, y: p.y / DPR, button: 'left' });
      this.logCursor(p.t, p.x, p.y, true);
      if (i % 2 === 0 || i === pts.length - 1) {
        await this.captureFrame(p.t);
      }
    }
    const last = pts[pts.length - 1];
    await this.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', x: last.x / DPR, y: last.y / DPR, button: 'left', clickCount: 1 });
    await this.captureFrame(tEnd);
  }

  async saveMetadata(outPath, extra = {}) {
    const payload = {
      total_duration_s: this.timeline.total_duration_s,
      subtitles: this.timeline.subtitles,
      frames: this.frames,
      cursor_samples: this.cursorSamples,
      clicks: this.clicks,
      sfx_events: this.sfxEvents,
      camera_keyframes: this.cameraKeyframes,
      ...extra,
    };
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
  }
}

async function runPdfSignModule(rec, baseUrl, downloadDir) {
  const samplePdf = path.join(ROOT, 'promo_videos', 'sample_pdfs', 'Freelance_Service_Contract_2026.pdf');

  // Pre-seed clean localStorage & suppress splash screen so frame 00:00 is crisp & ready
  await rec.cdp('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      localStorage.setItem('omnitool_pwa_dismissed', '1');
      document.addEventListener('DOMContentLoaded', () => {
        const sp = document.getElementById('app-splash-screen');
        if (sp) sp.style.display = 'none';
        const st = document.createElement('style');
        st.textContent = \`
          ::-webkit-scrollbar { width: 6px; height: 6px; }
          ::-webkit-scrollbar-track { background: rgba(15, 20, 32, 0.4); }
          ::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.35); border-radius: 999px; }
        \`;
        document.head.appendChild(st);
      });
    `
  });

  await rec.cdp('Page.navigate', { url: baseUrl + '/' });
  await rec.waitForSelector('#header-search-btn');
  await new Promise((r) => setTimeout(r, 900));

  // ---------- STEP 01: Open Studio via Search ----------
  const s1 = rec.stepById('01_open_studio');
  const t1 = s1.start_s;
  const v1 = s1.voice_start_s;
  const e1 = s1.voice_end_s;

  rec.logCursor(t1, 960, 500, true);
  rec.addCamera(t1, '16x9', [0, 0, PHYS_W, PHYS_H]);
  rec.addCamera(t1, '9x16', make9x16RectAround(960, 420, 1080));
  await rec.captureFrame(t1);

  const searchBtn = await rec.getBox('#header-search-btn');
  await rec.moveMouseHuman(t1 + 0.1, v1 + 0.8, searchBtn.x, searchBtn.y, 1);
  await rec.clickAt(v1 + 0.9, searchBtn.x, searchBtn.y);
  await rec.waitForSelector('#cp-search-input');
  await rec.captureFrame(v1 + 1.0);

  // Zoom gently onto the command palette modal (hold steady until click!)
  const modalBox = await rec.getBox('.cp-modal-content');
  rec.panCamera(v1 + 0.95, v1 + 1.50, '16x9', make16x9RectAround(modalBox.x, modalBox.y, 1.24));
  rec.panCamera(v1 + 0.95, v1 + 1.40, '9x16', make9x16RectAround(modalBox.x, modalBox.y - 20, 960));

  // Move cursor neatly aside while typing
  await rec.moveMouseHuman(v1 + 1.05, v1 + 1.45, modalBox.right - 90, modalBox.top + 48, 0);
  await rec.typeHuman(v1 + 1.6, v1 + 2.35, '#cp-search-input', 'sign pdf');
  await new Promise((r) => setTimeout(r, 250));

  // Locate PDF Editor Studio result item
  const resItemSel = '#cp-results-list .cp-item';
  await rec.waitForSelector(resItemSel);
  const studioItem = await rec.evalJs(`(() => {
    const items = Array.from(document.querySelectorAll('#cp-results-list .cp-item'));
    const target = items.find(el => /PDF Editor|Sign/i.test(el.textContent || '')) || items[0];
    if (!target) return null;
    const r = target.getBoundingClientRect();
    return { x: (r.left + r.width * 0.42) * ${DPR}, y: (r.top + r.height / 2) * ${DPR} };
  })()`);
  await rec.moveMouseHuman(v1 + 2.45, Math.max(v1 + 3.2, e1 - 0.9), studioItem.x, studioItem.y, 1);
  await rec.clickAt(Math.max(v1 + 3.3, e1 - 0.8), studioItem.x, studioItem.y);

  // Wait cleanly in background until PDF Studio panels are fully mounted!
  await rec.waitForSelector('#sp-dropzone');
  await new Promise((r) => setTimeout(r, 450));
  rec.panCamera(s1.end_s - 0.55, s1.end_s - 0.10, '16x9', [0, 0, PHYS_W, PHYS_H]);
  await rec.captureFrame(s1.end_s - 0.10);

  // ---------- STEP 02: Load Contract & Inspect Signature Line ----------
  const s2 = rec.stepById('02_load_contract');
  const dzBox = await rec.getBox('#sp-dropzone');
  const leftPanelBox = await rec.getPanelBox(0);
  const rightPanelBox = await rec.getPanelBox(1);

  rec.panCamera(s2.start_s, s2.start_s + 0.45, '9x16', make9x16RectAround(leftPanelBox.x, leftPanelBox.top + 430, 880));
  await rec.captureFrame(s2.start_s);

  await rec.moveMouseHuman(s2.start_s + 0.15, s2.voice_start_s + 0.55, dzBox.x, dzBox.y, 1);
  await rec.clickAt(s2.voice_start_s + 0.62, dzBox.x, dzBox.y);

  // Trigger real file upload into #sp-file-input
  const docRes = await rec.cdp('DOM.getDocument', { depth: -1 });
  const inputNode = await rec.cdp('DOM.querySelector', {
    nodeId: docRes.result.root.nodeId,
    selector: '#sp-file-input',
  });
  await rec.cdp('DOM.setFileInputFiles', {
    nodeId: inputNode.result.nodeId,
    files: [samplePdf],
  });

  // Wait for PDF.js to finish rendering #sp-pdf-canvas cleanly (hidden wait!)
  await rec.waitForSelector('#sp-page-canvas-wrapper');
  await rec.evalJs(`new Promise(res => {
    const check = () => {
      const c = document.getElementById('sp-pdf-canvas');
      if (c && c.width > 100 && getComputedStyle(document.getElementById('sp-page-canvas-wrapper')).display !== 'none') return res(true);
      setTimeout(check, 60);
    };
    check();
  })`);
  await new Promise((r) => setTimeout(r, 350));

  rec.sfxEvents.push({ t_s: Number((s2.voice_start_s + 0.95).toFixed(4)), kind: 'toast' });
  await rec.captureFrame(s2.voice_start_s + 0.95);

  // Pan smoothly to right preview panel & scroll down to reveal Elena Vance + blank Client Signature line
  rec.panCamera(s2.voice_start_s + 1.25, s2.voice_start_s + 1.85, '9x16', make9x16RectAround(rightPanelBox.x, rightPanelBox.top + 450, 900));
  rec.panCamera(s2.voice_start_s + 1.95, s2.voice_start_s + 2.65, '16x9', make16x9RectAround(rightPanelBox.x + 12, rightPanelBox.top + 470, 1.18));

  await rec.moveMouseHuman(s2.voice_start_s + 1.2, s2.voice_start_s + 2.1, rightPanelBox.x + 80, rightPanelBox.top + 360, 1);

  // Smooth scroll inside #sp-preview-viewport to show bottom signature block
  const scrollSteps = 16;
  const maxScroll = await rec.evalJs(`(() => {
    const vp = document.getElementById('sp-preview-viewport');
    return vp ? Math.max(0, vp.scrollHeight - vp.clientHeight) : 0;
  })()`);
  const targetScroll = Math.round(maxScroll * 0.72);
  for (let i = 1; i <= scrollSteps; i++) {
    const u = easeInOutCubic(i / scrollSteps);
    await rec.evalJs(`document.getElementById('sp-preview-viewport').scrollTop = ${Math.round(targetScroll * u)};`);
    const tSnap = s2.voice_start_s + 2.2 + ((s2.end_s - 0.4 - (s2.voice_start_s + 2.2)) * i) / scrollSteps;
    await rec.captureFrame(tSnap);
  }
  await rec.captureFrame(s2.end_s - 0.15);

  // ---------- STEP 03: Show Draw Ink + Type Cursive Style ----------
  const s3 = rec.stepById('03_draw_and_type');
  const v3 = s3.voice_start_s;
  const d3 = s3.voice_dur_s;

  rec.panCamera(s3.start_s, s3.start_s + 0.55, '16x9', make16x9RectAround(leftPanelBox.x + 10, leftPanelBox.top + 375, 1.24));
  rec.panCamera(s3.start_s, s3.start_s + 0.55, '9x16', make9x16RectAround(leftPanelBox.x, leftPanelBox.top + 430, 880));

  // Click Blue Ink dot
  const blueInkBtn = await rec.getBox('.sp-ink-btn[data-color="#1d4ed8"]');
  await rec.moveMouseHuman(s3.start_s, v3 + d3 * 0.12, blueInkBtn.x, blueInkBtn.y, 1);
  await rec.clickAt(v3 + d3 * 0.14, blueInkBtn.x, blueInkBtn.y);

  // Quick live cursive stroke on Draw pad
  await rec.drawWaveOnCanvas(v3 + d3 * 0.18, v3 + d3 * 0.38, '#sp-pad-canvas');

  // Switch to Type mode
  const typeBtn = await rec.getBox('.sp-mode-btn[data-mode="type"]');
  await rec.moveMouseHuman(v3 + d3 * 0.40, v3 + d3 * 0.49, typeBtn.x, typeBtn.y, 1);
  await rec.clickAt(v3 + d3 * 0.50, typeBtn.x, typeBtn.y);
  await rec.waitForSelector('#sp-type-input');

  // Click input, move cursor aside, and type Alex Morgan naturally
  const typeInputBox = await rec.getBox('#sp-type-input');
  await rec.moveMouseHuman(v3 + d3 * 0.51, v3 + d3 * 0.57, typeInputBox.x - 100, typeInputBox.y, 1);
  await rec.clickAt(v3 + d3 * 0.58, typeInputBox.x - 100, typeInputBox.y);
  await rec.moveMouseHuman(v3 + d3 * 0.59, v3 + d3 * 0.62, typeInputBox.right - 20, typeInputBox.bottom + 14, 0);
  await rec.typeHuman(v3 + d3 * 0.62, v3 + d3 * 0.78, '#sp-type-input', 'Alex Morgan');

  // Pick Signature 2 cursive card
  const sig2Box = await rec.getBox('.sp-cursive-card[data-font="cursive-2"]');
  await rec.moveMouseHuman(v3 + d3 * 0.80, v3 + d3 * 0.90, sig2Box.x, sig2Box.y, 1);
  await rec.clickAt(v3 + d3 * 0.91, sig2Box.x, sig2Box.y);
  await rec.captureFrame(s3.end_s - 0.1);

  // ---------- STEP 04: Place, Adjust & Sign PDF ----------
  const s4 = rec.stepById('04_place_and_sign');
  const v4 = s4.voice_start_s;
  const d4 = s4.voice_dur_s;

  // Detect exact pixel of Client Signature horizontal line inside #sp-pdf-canvas using longest contiguous dark run!
  const sigTarget = await rec.evalJs(`(() => {
    const c = document.getElementById('sp-pdf-canvas');
    const r = c.getBoundingClientRect();
    const ctx = c.getContext('2d');
    const img = ctx.getImageData(0, 0, c.width, c.height);
    const data = img.data;
    const xMin = Math.floor(c.width * 0.52);
    const xMax = Math.floor(c.width * 0.89);
    const yMin = Math.floor(c.height * 0.65);
    const yMax = Math.floor(c.height * 0.88);
    let bestY = Math.floor(c.height * 0.74);
    let bestRun = 0;
    for (let y = yMin; y < yMax; y++) {
      let run = 0;
      let maxRun = 0;
      for (let x = xMin; x < xMax; x++) {
        const idx = (y * c.width + x) * 4;
        if (data[idx] < 130 && data[idx + 1] < 130 && data[idx + 2] < 130) {
          run++;
          if (run > maxRun) maxRun = run;
        } else {
          run = 0;
        }
      }
      if (maxRun > bestRun) {
        bestRun = maxRun;
        bestY = y;
      }
    }
    const lineCenterCssX = r.left + r.width * 0.69;
    const lineCssY = r.top + (bestY / c.height) * r.height - 14;
    return {
      firstX: (lineCenterCssX - 42) * ${DPR},
      firstY: (lineCssY - 8) * ${DPR},
      finalX: lineCenterCssX * ${DPR},
      finalY: lineCssY * ${DPR},
      cx: (r.left + r.width * 0.55) * ${DPR},
      cy: (r.top + (bestY / c.height) * r.height - 32) * ${DPR},
      bestRun,
      bestYRatio: bestY / c.height,
    };
  })()`);
  console.log('Detected signature underline:', sigTarget);

  // Glance at Stamp Scale, then pan cleanly to signature line
  const scaleBox = await rec.getBox('#sp-scale-select');
  rec.panCamera(v4 + d4 * 0.16, v4 + d4 * 0.34, '16x9', make16x9RectAround(sigTarget.finalX - 90, sigTarget.finalY - 15, 1.28));
  rec.panCamera(v4 + d4 * 0.16, v4 + d4 * 0.34, '9x16', make9x16RectAround(rightPanelBox.x, rightPanelBox.top + 520, 900));

  await rec.moveMouseHuman(s4.start_s + 0.05, v4 + d4 * 0.15, scaleBox.x, scaleBox.y, 1);
  await rec.moveMouseHuman(v4 + d4 * 0.18, v4 + d4 * 0.36, sigTarget.firstX, sigTarget.firstY, 1);
  await rec.clickAt(v4 + d4 * 0.38, sigTarget.firstX, sigTarget.firstY);

  // Subtle repositioning click to demonstrate adjustability!
  await rec.moveMouseHuman(v4 + d4 * 0.44, v4 + d4 * 0.54, sigTarget.finalX, sigTarget.finalY, 1);
  await rec.clickAt(v4 + d4 * 0.56, sigTarget.finalX, sigTarget.finalY);

  // Scroll Left Panel down cleanly so Sign & Download PDF sits comfortably above bottom captions
  await rec.evalJs(`(() => {
    const p = document.querySelector('.tool-content-layout.split-view > .tool-panel:not(.tool-guide-card)');
    if (p) p.scrollTop = Math.min(90, p.scrollHeight - p.clientHeight);
  })()`);
  const applyBtnBox = await rec.getBox('#sp-apply-btn');

  rec.panCamera(v4 + d4 * 0.60, v4 + d4 * 0.74, '16x9', [0, 0, PHYS_W, PHYS_H]);
  rec.panCamera(v4 + d4 * 0.60, v4 + d4 * 0.74, '9x16', make9x16RectAround(leftPanelBox.x, leftPanelBox.top + 510, 880));
  await rec.moveMouseHuman(v4 + d4 * 0.60, v4 + d4 * 0.78, applyBtnBox.x, applyBtnBox.y, 1);
  await rec.clickAt(v4 + d4 * 0.80, applyBtnBox.x, applyBtnBox.y);

  // Wait for downloaded signed PDF on disk + toast!
  const expectedPdf = path.join(downloadDir, 'Freelance_Service_Contract_2026-signed.pdf');
  const dlDeadline = Date.now() + 10000;
  while (Date.now() < dlDeadline && !fs.existsSync(expectedPdf)) {
    await new Promise((r) => setTimeout(r, 80));
  }
  await new Promise((r) => setTimeout(r, 450));
  rec.sfxEvents.push({ t_s: Number((v4 + d4 * 0.88).toFixed(4)), kind: 'toast' });
  await rec.captureFrame(v4 + d4 * 0.90);
  await rec.captureFrame(s4.end_s - 0.1);

  // ---------- STEP 05: Verify Downloaded PDF ("Document Implementation") ----------
  const s5 = rec.stepById('05_verify_pdf');
  const v5 = s5.voice_start_s;
  const d5 = s5.voice_dur_s;

  if (!fs.existsSync(expectedPdf)) {
    throw new Error(`Expected downloaded signed PDF not found: ${expectedPdf}`);
  }

  // Launch a dedicated clean Chrome PDF Viewer session so Chrome renders the PDF natively without target-swap stall
  const pdfFileUrl = 'file:///' + expectedPdf.replace(/\\/g, '/');
  const pdfProf = path.join(path.dirname(downloadDir), 'chrome_pdf_view_prof');
  try { fs.rmSync(pdfProf, { recursive: true, force: true }); } catch {}
  const pdfChrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${pdfProf}`,
    '--remote-debugging-port=0',
    `--window-size=${CSS_W},${CSS_H}`,
    `--force-device-scale-factor=${DPR}`,
    pdfFileUrl,
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  let pdfWsUrl = null;
  const pdfDeadline = Date.now() + 15000;
  while (Date.now() < pdfDeadline && !pdfWsUrl) {
    await new Promise((r) => setTimeout(r, 150));
    const pf = path.join(pdfProf, 'DevToolsActivePort');
    if (fs.existsSync(pf)) {
      const pPort = fs.readFileSync(pf, 'utf8').trim().split(/\r?\n/)[0];
      const targets = await fetch(`http://127.0.0.1:${pPort}/json/list`).then((r) => r.json()).catch(() => []);
      const pg = targets.find((t) => t.type === 'page');
      if (pg) pdfWsUrl = pg.webSocketDebuggerUrl;
    }
  }
  if (!pdfWsUrl) throw new Error('Chrome PDF viewer failed to open downloaded PDF');

  const pdfWs = new WebSocket(pdfWsUrl);
  await new Promise((res) => pdfWs.addEventListener('open', res));
  let pid = 1;
  const ppend = new Map();
  pdfWs.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && ppend.has(m.id)) {
      ppend.get(m.id)(m);
      ppend.delete(m.id);
    }
  });
  const pCdp = (method, params = {}) => new Promise((resolve) => {
    const i = pid++;
    ppend.set(i, resolve);
    pdfWs.send(JSON.stringify({ id: i, method, params }));
  });
  await pCdp('Page.enable');
  await pCdp('Emulation.setDeviceMetricsOverride', {
    width: CSS_W,
    height: CSS_H,
    deviceScaleFactor: DPR,
    mobile: false,
  });
  await new Promise((r) => setTimeout(r, 1200));

  // Temporarily swap rec.cdp to PDF Viewer session for captures & wheel scroll
  const origCdp = rec.cdp;
  rec.cdp = pCdp;
  try {
    rec.logCursor(s5.start_s, 1140, 420, true);
    rec.panCamera(s5.start_s, s5.start_s + 0.25, '16x9', [0, 0, PHYS_W, PHYS_H]);
    rec.panCamera(s5.start_s, s5.start_s + 0.25, '9x16', make9x16RectAround(1140, 540, 960));
    await rec.captureFrame(s5.start_s);

    for (let i = 1; i <= 8; i++) {
      await pCdp('Input.dispatchMouseEvent', {
        type: 'mouseWheel',
        x: 900,
        y: 450,
        deltaX: 0,
        deltaY: 48,
      });
      await new Promise((r) => setTimeout(r, 70));
      await rec.captureFrame(v5 + d5 * (0.08 + 0.045 * i));
    }

    // Smooth zoom straight onto the Accepted & Agreed signature block showing Elena Vance + newly embedded Alex Morgan!
    rec.panCamera(v5 + d5 * 0.45, v5 + d5 * 0.65, '16x9', make16x9RectAround(1140, 635, 1.36));
    rec.panCamera(v5 + d5 * 0.45, v5 + d5 * 0.65, '9x16', make9x16RectAround(1140, 650, 1060));

    await rec.moveMouseHuman(v5 + d5 * 0.48, v5 + d5 * 0.72, 1360, 695, 1);
    await rec.captureFrame(s5.end_s - 0.1);
  } finally {
    rec.cdp = origCdp;
    pdfWs.close();
    pdfChrome.kill();
    await new Promise((r) => setTimeout(r, 300));
    try { fs.rmSync(pdfProf, { recursive: true, force: true }); } catch {}
  }

  const outroStep = rec.timeline.steps.find((s) => s.is_outro);
  return { outro_start_s: outroStep ? outroStep.start_s : null };
}

const MODULES = {
  pdf_sign_tutorial: runPdfSignModule,
};

async function main() {
  const [, , moduleId, timelinePath, workDir] = process.argv;
  if (!moduleId || !MODULES[moduleId]) {
    throw new Error(`Unknown module "${moduleId}". Available: ${Object.keys(MODULES).join(', ')}`);
  }

  const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
  const framesDir = path.join(workDir, 'frames');
  const downloadDir = path.join(workDir, 'downloads');
  const profDir = path.join(workDir, 'chrome_prof');
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.rmSync(downloadDir, { recursive: true, force: true });
  fs.rmSync(profDir, { recursive: true, force: true });
  fs.mkdirSync(downloadDir, { recursive: true });

  const { server, baseUrl } = await startStaticServer();
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profDir}`,
    '--remote-debugging-port=0',
    `--window-size=${CSS_W},${CSS_H}`,
    `--force-device-scale-factor=${DPR}`,
    'about:blank',
  ], { stdio: ['ignore', 'pipe', 'pipe'] });

  let wsUrl = null;
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline && !wsUrl) {
    await new Promise((r) => setTimeout(r, 150));
    const portFile = path.join(profDir, 'DevToolsActivePort');
    if (fs.existsSync(portFile)) {
      const port = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/)[0];
      const targets = await fetch(`http://127.0.0.1:${port}/json/list`).then((r) => r.json()).catch(() => []);
      const page = targets.find((t) => t.type === 'page');
      if (page) wsUrl = page.webSocketDebuggerUrl;
    }
  }
  if (!wsUrl) throw new Error('Chrome DevTools failed to start');

  const ws = new WebSocket(wsUrl);
  await new Promise((res) => ws.addEventListener('open', res));
  let idSeq = 1;
  const pending = new Map();
  ws.addEventListener('message', (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  });
  const cdp = (method, params = {}) => new Promise((resolve) => {
    const id = idSeq++;
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('DOM.enable');
  await cdp('Browser.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: downloadDir,
    eventsEnabled: true,
  });
  await cdp('Emulation.setDeviceMetricsOverride', {
    width: CSS_W,
    height: CSS_H,
    deviceScaleFactor: DPR,
    mobile: false,
  });

  const rec = new StudioRecorder(cdp, framesDir, timeline);
  try {
    const extra = await MODULES[moduleId](rec, baseUrl, downloadDir);
    await rec.saveMetadata(path.join(workDir, 'events.json'), extra);
    console.log(`Captured ${rec.frames.length} keyframes and ${rec.cursorSamples.length} 60Hz cursor samples.`);
  } finally {
    ws.close();
    chrome.kill();
    server.close();
    await new Promise((r) => setTimeout(r, 350));
    try { fs.rmSync(profDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
