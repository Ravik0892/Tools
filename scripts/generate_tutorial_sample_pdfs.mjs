import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'promo_videos', 'sample_pdfs');
const SCRATCH_PROF = path.join(os.tmpdir(), 'omnitool_chrome_pdf_gen');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.rmSync(SCRATCH_PROF, { recursive: true, force: true });

const CHROME_PATH = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const SHARED_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif;
    color: #0f172a;
    background: #ffffff;
    padding: 42px 48px;
    line-height: 1.5;
    font-size: 13px;
  }
  .brand-bar {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    border-bottom: 2px solid #0f172a;
    padding-bottom: 14px;
    margin-bottom: 24px;
  }
  .brand-name { font-size: 20px; font-weight: 800; letter-spacing: -0.02em; color: #0f172a; }
  .brand-sub { font-size: 11px; color: #475569; text-transform: uppercase; letter-spacing: 0.08em; margin-top: 2px; }
  .doc-meta { text-align: right; font-size: 11px; color: #475569; line-height: 1.45; }
  h1 { font-size: 22px; font-weight: 800; color: #0f172a; margin-bottom: 6px; letter-spacing: -0.02em; }
  h2 { font-size: 14px; font-weight: 700; color: #0f172a; margin: 18px 0 6px; }
  p { color: #334155; margin-bottom: 10px; }
  .card {
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    border-radius: 8px;
    padding: 16px 20px;
    margin: 16px 0;
  }
  .kv-grid { display: grid; grid-template-columns: 165px 1fr; row-gap: 8px; font-size: 12.5px; }
  .kv-label { font-weight: 600; color: #475569; }
  .kv-val { font-family: 'Consolas', monospace; color: #0f172a; font-weight: 600; }
  .kv-val.sensitive { color: #991b1b; }
  table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 12.5px; }
  th { background: #0f172a; color: #ffffff; text-align: left; padding: 8px 12px; font-weight: 600; }
  td { border-bottom: 1px solid #e2e8f0; padding: 9px 12px; color: #1e293b; }
  .badge {
    display: inline-block;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 700;
    background: #e0f2fe;
    color: #0369a1;
  }
  .page-break { page-break-before: always; break-before: page; padding-top: 12px; }
`;

const HTML_DOCS = {
  'Freelance_Service_Contract_2026.pdf': `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Freelance_Service_Contract_2026.pdf</title><style>${SHARED_CSS}
    .sig-section { margin-top: 34px; border-top: 1px solid #cbd5e1; padding-top: 22px; }
    .sig-row { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-top: 28px; }
    .sig-box { display: flex; flex-direction: column; gap: 8px; }
    .sig-line { border-bottom: 1.5px solid #0f172a; height: 48px; }
    .sig-caption { font-size: 11px; color: #475569; display: flex; justify-content: space-between; }
    .provider-sig { font-family: 'Brush Script MT', 'Segoe Script', cursive; font-size: 26px; color: #1e293b; padding-top: 10px; }
  </style></head><body>
    <div class="brand-bar">
      <div>
        <div class="brand-name">NORTHSTAR LABS LLC</div>
        <div class="brand-sub">Software Engineering &amp; Advisory Agreement</div>
      </div>
      <div class="doc-meta">
        <div><strong>Contract Ref:</strong> NSL-2026-0841</div>
        <div><strong>Effective Date:</strong> Dec 08, 2026</div>
        <div><strong>Status:</strong> Pending Client Signature</div>
      </div>
    </div>
    <h1>Freelance Service &amp; NDA Agreement</h1>
    <p>This Agreement is entered into as of December 8, 2026, by and between <strong>NorthStar Labs LLC</strong> ("Provider") and <strong>Alex Morgan</strong> ("Client").</p>

    <div class="card">
      <div class="kv-grid">
        <div class="kv-label">Service Provider:</div><div class="kv-val">NorthStar Labs LLC (San Francisco, CA)</div>
        <div class="kv-label">Client Representative:</div><div class="kv-val">Alex Morgan — Product Operations</div>
        <div class="kv-label">Engagement Window:</div><div class="kv-val">Dec 15, 2026 – Mar 15, 2027 (90 Days)</div>
        <div class="kv-label">Fixed Retainer Fee:</div><div class="kv-val">$6,500.00 USD (Milestone-Based)</div>
      </div>
    </div>

    <h2>1. Scope of Consulting Services</h2>
    <p>Provider agrees to design, audit, and deliver responsive frontend architecture, privacy-preserving client-side document workflows, and automated QA verification scripts as outlined in Exhibit A.</p>

    <h2>2. Intellectual Property &amp; Confidentiality</h2>
    <p>Upon full milestone settlement, all custom deliverables transfer exclusively to Client. Both parties agree to keep proprietary designs, pricing schedules, and credentials strictly confidential for three (3) years.</p>

    <h2>3. Acceptance &amp; Electronic Execution</h2>
    <p>Electronic signatures applied locally to this PDF constitute valid execution with full legal effect under standard e-signature guidelines.</p>

    <div class="sig-section">
      <strong>ACCEPTED AND AGREED BY PARTIES:</strong>
      <div class="sig-row">
        <div class="sig-box">
          <div class="sig-line"><div class="provider-sig">Elena Vance</div></div>
          <div class="sig-caption"><span>Provider: Elena Vance, Managing Partner</span><span>Dec 08, 2026</span></div>
        </div>
        <div class="sig-box">
          <div class="sig-line"></div>
          <div class="sig-caption"><span>Client Signature: Alex Morgan</span><span>Date: Dec 08, 2026</span></div>
        </div>
      </div>
    </div>
  </body></html>`,

  'Client_Billing_Identity_Record.pdf': `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Client_Billing_Identity_Record.pdf</title><style>${SHARED_CSS}</style></head><body>
    <div class="brand-bar">
      <div>
        <div class="brand-name">MERIDIAN HEALTH &amp; PAYROLL</div>
        <div class="brand-sub">Confidential Client Verification Statement</div>
      </div>
      <div class="doc-meta">
        <div><strong>Record ID:</strong> MHP-9042-CONF</div>
        <div><strong>Generated:</strong> Dec 08, 2026</div>
        <div><span class="badge">INTERNAL AUDIT COPY</span></div>
      </div>
    </div>
    <h1>Confidential Client Billing &amp; Identity Record</h1>
    <p>Verify non-sensitive account summary fields below. Sensitive payment identifiers and personal tax details must be permanently redacted prior to external vendor sharing.</p>

    <div class="card">
      <div class="kv-grid">
        <div class="kv-label">Account Holder:</div><div class="kv-val">Alex Morgan (NorthStar Operations)</div>
        <div class="kv-label">Account Number:</div><div class="kv-val sensitive">4829-1920-8834-7712</div>
        <div class="kv-label">Direct Phone:</div><div class="kv-val sensitive">+1 (415) 890-3341</div>
        <div class="kv-label">Federal Tax ID:</div><div class="kv-val sensitive">94-3829184</div>
        <div class="kv-label">ACH Routing Code:</div><div class="kv-val sensitive">021000021-CHK</div>
        <div class="kv-label">Billing Plan:</div><div class="kv-val">Enterprise Annual — Paid in Full</div>
      </div>
    </div>

    <h2>Statement Summary</h2>
    <table>
      <thead><tr><th>Invoice Date</th><th>Description</th><th>Status</th><th>Amount</th></tr></thead>
      <tbody>
        <tr><td>Nov 01, 2026</td><td>Annual Workspace Infrastructure License</td><td>Settled</td><td>$2,400.00</td></tr>
        <tr><td>Dec 01, 2026</td><td>Security Compliance &amp; Audit Add-on</td><td>Settled</td><td>$850.00</td></tr>
      </tbody>
    </table>

    <h2>Data Sanitization Policy</h2>
    <p>All account numbers, direct telephone lines, federal tax identifiers, and routing codes displayed in red above must be permanently scrubbed before distributing this PDF to third-party reviewers.</p>
  </body></html>`,

  'Design_Proposal_Review_Draft.pdf': `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Design_Proposal_Review_Draft.pdf</title><style>${SHARED_CSS}</style></head><body>
    <div class="brand-bar">
      <div>
        <div class="brand-name">STUDIO PIXELWORKS</div>
        <div class="brand-sub">Product UI Redesign Proposal — Draft v2.1</div>
      </div>
      <div class="doc-meta">
        <div><strong>Reviewer:</strong> Design Lead</div>
        <div><strong>Cycle:</strong> Sprint 4 Review</div>
      </div>
    </div>
    <h1>Web Dashboard Redesign Proposal</h1>
    <p>This draft outlines the visual hierarchy upgrades, split-panel tool architecture, and Q1 delivery schedule for stakeholder markup.</p>
    <h2>Key Deliverables</h2>
    <table>
      <thead><tr><th>Phase</th><th>Deliverable</th><th>Timeline</th><th>Estimate</th></tr></thead>
      <tbody>
        <tr><td>Phase 1</td><td>Responsive Navigation &amp; Zero-Overflow Grid</td><td>Week 1–2</td><td>$3,200</td></tr>
        <tr><td>Phase 2</td><td>Interactive Split-Pane Workspace &amp; Dark Tokens</td><td>Week 3–4</td><td>$4,400</td></tr>
        <tr><td>Phase 3</td><td>Offline PWA Packaging &amp; Accessibility Audit</td><td>Week 5</td><td>$1,900</td></tr>
      </tbody>
    </table>
    <h2>Open Review Questions</h2>
    <p>1. Confirm whether Phase 2 includes interactive keyboard shortcuts across all utility suites.</p>
    <p>2. Approve final accent palette contrast ratios (WCAG AA 4.5:1) prior to front-end freeze.</p>
  </body></html>`,

  'Q4_Confidential_Pitch_Deck.pdf': `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Q4_Confidential_Pitch_Deck.pdf</title><style>${SHARED_CSS}
    .cover { padding-top: 120px; text-align: left; }
    .cover h1 { font-size: 32px; margin-bottom: 12px; }
    .kpi-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin: 20px 0; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; background: #f8fafc; }
    .kpi-num { font-size: 22px; font-weight: 800; color: #0369a1; }
    .kpi-lbl { font-size: 11px; color: #475569; margin-top: 2px; }
  </style></head><body>
    <div class="cover">
      <span class="badge">Q4 EXECUTIVE BRIEF</span>
      <h1>OmniTool Privacy Architecture &amp; Growth Summary</h1>
      <p>Prepared for Partner Review • December 2026 • Internal Distribution Only</p>
      <div class="kpi-row">
        <div class="kpi"><div class="kpi-num">49+</div><div class="kpi-lbl">Offline Utility Suites</div></div>
        <div class="kpi"><div class="kpi-num">0 KB</div><div class="kpi-lbl">Server Upload Footprint</div></div>
        <div class="kpi"><div class="kpi-num">99.8%</div><div class="kpi-lbl">Client Execution Speed</div></div>
      </div>
    </div>

    <div class="page-break">
      <h2>Page 2 — Architecture Overview</h2>
      <p>Every PDF signature, redaction, form fill, and conversion executes strictly inside local browser memory using WebAssembly and HTML5 Canvas APIs.</p>
      <table>
        <thead><tr><th>Module</th><th>Engine</th><th>Privacy Guarantee</th></tr></thead>
        <tbody>
          <tr><td>PDF E-Sign</td><td>pdf-lib + Canvas</td><td>Zero external API calls</td></tr>
          <tr><td>Permanent Redaction</td><td>Rasterize &amp; Burn-in</td><td>Strips underlying text streams</td></tr>
          <tr><td>AcroForm Filler</td><td>pdf-lib Interactive</td><td>Client-side form flattening</td></tr>
        </tbody>
      </table>
    </div>

    <div class="page-break">
      <h2>Page 3 — Security &amp; Compliance Benchmarks</h2>
      <p>Zero-knowledge client execution removes third-party data retention risk for legal agreements, medical records, and financial statements.</p>
      <div class="card">
        <strong>Verification Standard:</strong> Exported PDFs contain flattened rasterized redaction layers with zero recoverable text objects underneath.
      </div>
    </div>

    <div class="page-break">
      <h2>Page 4 — Q1 2027 Roadmap</h2>
      <p>Upcoming enhancements include batch multi-document signing, interactive tutorial workflows, and expanded offline PWA capabilities.</p>
    </div>
  </body></html>`
};

const chrome = spawn(CHROME_PATH, [
  '--headless=new',
  '--disable-gpu',
  '--no-first-run',
  `--user-data-dir=${SCRATCH_PROF}`,
  '--remote-debugging-port=0',
  'about:blank'
], { stdio: ['ignore', 'pipe', 'pipe'] });

let wsUrl = null;
const deadline = Date.now() + 15000;
while (Date.now() < deadline && !wsUrl) {
  await new Promise(r => setTimeout(r, 150));
  const f = path.join(SCRATCH_PROF, 'DevToolsActivePort');
  if (fs.existsSync(f)) {
    const port = fs.readFileSync(f, 'utf8').trim().split(/\r?\n/)[0];
    const list = await fetch(`http://127.0.0.1:${port}/json/list`).then(r => r.json()).catch(() => []);
    const page = list.find(t => t.type === 'page');
    if (page) wsUrl = page.webSocketDebuggerUrl;
  }
}

const ws = new WebSocket(wsUrl);
await new Promise(resolve => ws.addEventListener('open', resolve));
let idSeq = 1;
const pending = new Map();
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    pending.get(m.id)(m);
    pending.delete(m.id);
  }
});
const cdp = (method, params = {}) => new Promise(resolve => {
  const id = idSeq++;
  pending.set(id, resolve);
  ws.send(JSON.stringify({ id, method, params }));
});

await cdp('Page.enable');
await cdp('Runtime.enable');

for (const [filename, html] of Object.entries(HTML_DOCS)) {
  const dataUrl = 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
  await cdp('Page.navigate', { url: dataUrl });
  await new Promise(r => setTimeout(r, 400));
  const pdf = await cdp('Page.printToPDF', {
    printBackground: true,
    paperWidth: 8.5,
    paperHeight: 11,
    marginTop: 0.25,
    marginBottom: 0.25,
    marginLeft: 0.25,
    marginRight: 0.25
  });
  const outPath = path.join(OUT_DIR, filename);
  fs.writeFileSync(outPath, Buffer.from(pdf.result.data, 'base64'));
  console.log('Generated:', outPath);
}

// Generate interactive AcroForm PDF via pdf-lib inside Chrome
await cdp('Page.navigate', { url: 'about:blank' });
await cdp('Runtime.evaluate', {
  awaitPromise: true,
  returnByValue: true,
  expression: `(async () => {
    await new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf-lib/1.17.1/pdf-lib.min.js';
      s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    const { PDFDocument, StandardFonts, rgb } = window.PDFLib;
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([612, 792]);
    const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const reg = await pdfDoc.embedFont(StandardFonts.Helvetica);

    page.drawText('EMPLOYEE ONBOARDING FORM', { x: 50, y: 730, size: 20, font: bold, color: rgb(0.06, 0.09, 0.16) });
    page.drawText('NorthStar Labs LLC • Interactive PDF AcroForm', { x: 50, y: 710, size: 11, font: reg, color: rgb(0.28, 0.33, 0.41) });
    page.drawLine({ start: { x: 50, y: 696 }, end: { x: 562, y: 696 }, thickness: 1.5, color: rgb(0.06, 0.09, 0.16) });

    const form = pdfDoc.getForm();
    page.drawText('Full Name:', { x: 50, y: 650, size: 12, font: bold });
    const nameField = form.createTextField('full_name');
    nameField.addToPage(page, { x: 180, y: 642, width: 320, height: 24 });

    page.drawText('Work Email:', { x: 50, y: 604, size: 12, font: bold });
    const emailField = form.createTextField('work_email');
    emailField.addToPage(page, { x: 180, y: 596, width: 320, height: 24 });

    page.drawText('Department:', { x: 50, y: 558, size: 12, font: bold });
    const deptDrop = form.createDropdown('department');
    deptDrop.addOptions(['Engineering', 'Product Design', 'Security', 'Operations']);
    deptDrop.select('Engineering');
    deptDrop.addToPage(page, { x: 180, y: 550, width: 220, height: 24 });

    page.drawText('Remote Work Eligible:', { x: 50, y: 510, size: 12, font: bold });
    const remoteCheck = form.createCheckBox('remote_eligible');
    remoteCheck.addToPage(page, { x: 200, y: 506, width: 18, height: 18 });

    page.drawText('NDA & Security Policy Signed:', { x: 50, y: 468, size: 12, font: bold });
    const ndaCheck = form.createCheckBox('nda_acknowledged');
    ndaCheck.addToPage(page, { x: 240, y: 464, width: 18, height: 18 });

    const bytes = await pdfDoc.save();
    return Array.from(bytes);
  })()`
}).then(r => {
  const arr = r?.result?.result?.value;
  if (arr) {
    const outPath = path.join(OUT_DIR, 'Employee_Onboarding_Form.pdf');
    fs.writeFileSync(outPath, Buffer.from(arr));
    console.log('Generated:', outPath);
  }
});

ws.close();
chrome.kill();
await new Promise(r => setTimeout(r, 400));
try { fs.rmSync(SCRATCH_PROF, { recursive: true, force: true }); } catch {}
