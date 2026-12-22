import assert from 'node:assert/strict';
import fs from 'node:fs';
import invoiceTool, {
  CURRENCY_CONFIG,
  DOC_TYPES,
  DOC_I18N,
  TEMPLATES,
  resolveCurrencyConfig,
  calculateInvoiceTotals,
  formatInvoiceMoney,
  numberToWords,
  buildPaymentUri,
  serializeInvoiceCsv,
  parseInvoiceJson,
  buildOfflinePdfFromCanvases,
  incrementDocNumber,
  createPresetState
} from '../tools/invoice-generator.js';
import { QRCode } from '../tools/qr-generator.js';
import { onRequest as edgeMiddleware } from '../functions/_middleware.js';

function createMockElement(id = '', tagName = 'DIV') {
  const listeners = {};
  return {
    id,
    tagName: tagName.toUpperCase(),
    value: '',
    checked: false,
    disabled: false,
    textContent: '',
    innerText: '',
    innerHTML: '',
    style: {},
    dataset: {},
    attributes: {},
    classList: {
      _set: new Set(),
      add(c) { this._set.add(c); },
      remove(c) { this._set.delete(c); },
      toggle(c, force) { force ? this._set.add(c) : this._set.delete(c); },
      contains(c) { return this._set.has(c); }
    },
    setAttribute(k, v) { this.attributes[k] = String(v); },
    getAttribute(k) { return this.attributes[k] || null; },
    addEventListener(evt, cb) { (listeners[evt] = listeners[evt] || []).push(cb); },
    click() { (listeners.click || []).forEach(fn => fn({ target: this, currentTarget: this, preventDefault() {} })); },
    dispatch(evt, extra = {}) { (listeners[evt] || []).forEach(fn => fn({ target: this, currentTarget: this, preventDefault() {}, ...extra })); },
    getContext: () => ({
      fillRect() {}, clearRect() {}, strokeRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
      stroke() {}, scale() {}, translate() {}, rotate() {}, save() {}, restore() {},
      fillText() {}, drawImage() {}, setLineDash() {}, measureText: () => ({ width: 42 })
    }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 84 }),
    toDataURL: () => 'data:image/png;base64,iVBORw0KGgo='
  };
}

function createInvoiceMockContainer() {
  const byId = new Map();
  const presets = [
    createMockElement('', 'BUTTON'),
    createMockElement('', 'BUTTON')
  ];
  presets[0].dataset.preset = 'freelance';
  presets[1].dataset.preset = 'gst';

  const get = (id) => {
    if (!byId.has(id)) byId.set(id, createMockElement(id.replace(/^#/, '')));
    return byId.get(id);
  };

  const container = {
    byId,
    presets,
    querySelector(sel) {
      if (sel.startsWith('#')) return get(sel);
      return createMockElement();
    },
    querySelectorAll(sel) {
      if (sel === '.inv-preset-btn') return presets;
      return [];
    }
  };
  return container;
}

async function run() {
  let passed = 0;
  async function test(name, fn) {
    await fn();
    passed++;
    console.log(`  ✓ ${name}`);
  }

  console.log('🧾 Running Invoice, Receipt & Tax Quote Studio tests...');

  await test('CURRENCY_CONFIG, DOC_TYPES, and TEMPLATES cover global billing workflows', () => {
    assert.ok(CURRENCY_CONFIG.USD && CURRENCY_CONFIG.INR && CURRENCY_CONFIG.EUR && CURRENCY_CONFIG.GBP);
    assert.ok(DOC_TYPES['tax-invoice'] && DOC_TYPES.receipt && DOC_TYPES.quote && DOC_TYPES.po);
    assert.ok(TEMPLATES.executive && TEMPLATES.gst && TEMPLATES.thermal);
  });

  await test('calculateInvoiceTotals handles exclusive GST CGST+SGST split with item & global discount', () => {
    const state = {
      docType: 'tax-invoice',
      currency: 'INR',
      taxMode: 'gst-cgst-sgst',
      taxCalc: 'exclusive',
      showItemDiscount: true,
      discountType: 'pct',
      discountValue: 10,
      shipping: 500,
      amountPaid: 2000,
      enableRoundOff: false,
      items: [
        { id: '1', description: 'Consulting', hsn: '998314', qty: 2, rate: 5000, discountPct: 10, taxPct: 18 }
      ]
    };
    const t = calculateInvoiceTotals(state);
    // Gross = 10000; item disc 10% = 1000 -> afterItem = 9000; global disc 10% = 900 -> taxable = 8100
    // Tax 18% of 8100 = 1458 -> CGST 729 + SGST 729; + shipping 500 = 10058; paid 2000 -> due 8058
    assert.equal(t.grossSubtotal, 10000);
    assert.equal(t.itemDiscountTotal, 1000);
    assert.equal(t.globalDiscountAmount, 900);
    assert.equal(t.taxableSubtotal, 8100);
    assert.equal(t.cgstAmount, 729);
    assert.equal(t.sgstAmount, 729);
    assert.equal(t.totalTax, 1458);
    assert.equal(t.grandTotal, 10058);
    assert.equal(t.balanceDue, 8058);
    assert.equal(t.effectiveStatus, 'Partial');
    assert.equal(t.hsnSummary.length, 1);
  });

  await test('calculateInvoiceTotals back-calculates tax-inclusive totals and receipt auto-paid state', () => {
    const tInc = calculateInvoiceTotals({
      docType: 'invoice',
      taxMode: 'gst-igst',
      taxCalc: 'inclusive',
      globalTaxRate: 18,
      enableRoundOff: true,
      items: [{ description: 'SaaS Subscription', qty: 1, rate: 1180, taxPct: 18 }]
    });
    assert.equal(tInc.taxableSubtotal, 1000);
    assert.equal(tInc.igstAmount, 180);
    assert.equal(tInc.grandTotal, 1180);

    const tRcpt = calculateInvoiceTotals({
      docType: 'receipt',
      taxMode: 'none',
      items: [{ description: 'POS Sale', qty: 2, rate: 49.5 }]
    });
    assert.equal(tRcpt.grandTotal, 99);
    assert.equal(tRcpt.amountPaid, 99);
    assert.equal(tRcpt.balanceDue, 0);
    assert.equal(tRcpt.effectiveStatus, 'Paid');
  });

  await test('numberToWords supports both Indian Lakhs/Crores and International Millions plus singular units', () => {
    assert.equal(
      numberToWords(125450.5, 'INR'),
      'One Lakh Twenty Five Thousand Four Hundred Fifty Rupees and Fifty Paise Only'
    );
    assert.equal(
      numberToWords(1250.25, 'USD'),
      'One Thousand Two Hundred Fifty Dollars and Twenty Five Cents Only'
    );
    assert.equal(numberToWords(1, 'USD'), 'One Dollar Only');
    assert.equal(numberToWords(1.01, 'INR'), 'One Rupee and One Paisa Only');
    assert.match(formatInvoiceMoney(125000, 'INR'), /₹1,25,000\.00/);
  });

  await test('Line-item Amount strictly equals displaySubtotal and Overdue/Draft status survives partial payments', () => {
    const gst = createPresetState('gst');
    const totals = calculateInvoiceTotals(gst);
    const lineSum = Number(totals.lines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2));
    assert.equal(lineSum, totals.displaySubtotal, 'Visible line Amount column sum must match Subtotal');
    assert.ok(totals.hsnSummary.length > 0, 'GST state produces HSN/SAC tax breakdown');

    const overduePartial = calculateInvoiceTotals({
      ...gst,
      status: 'Overdue',
      amountPaid: 100
    });
    assert.equal(overduePartial.effectiveStatus, 'Overdue', 'Overdue remains Overdue when partially paid');

    const draftPartial = calculateInvoiceTotals({
      ...gst,
      status: 'Draft',
      amountPaid: 50
    });
    assert.equal(draftPartial.effectiveStatus, 'Draft', 'Draft remains Draft when partially paid');
  });

  await test('buildPaymentUri and QRCode generate ISO V1-V14 matrices for long UPI payloads', () => {
    const gst = createPresetState('gst');
    const totals = calculateInvoiceTotals(gst);
    const upi = buildPaymentUri(gst, totals);
    assert.ok(upi.startsWith('upi://pay?pa=worldsneed%40okaxis'));
    assert.ok(upi.includes(`am=${totals.balanceDue.toFixed(2)}`));

    const longUpi = upi + '&tn=' + encodeURIComponent('Invoice GST-2026-042 Comprehensive Software Retainer Payment');
    assert.ok(longUpi.length > 120);
    const qr = QRCode.generate(longUpi, 'M', 1);
    assert.ok(qr.size >= 45 && (qr.size - 17) % 4 === 0, `Expected valid V7+ QR size, got ${qr.size}`);
    assert.equal(qr.modules.length, qr.size);

    const urlUri = buildPaymentUri({ qrMode: 'url', paymentLinkUrl: 'https://pay.example.com/inv1' }, totals);
    assert.equal(urlUri, 'https://pay.example.com/inv1');
  });

  await test('serializeInvoiceCsv and parseInvoiceJson preserve billing data accurately', () => {
    const state = createPresetState('freelance');
    const totals = calculateInvoiceTotals(state);
    const csv = serializeInvoiceCsv(state, totals);
    assert.ok(csv.includes('INV-2026-001'));
    assert.ok(csv.includes('Taxable Value'));
    assert.ok(csv.includes('Line Total'));
    assert.ok(csv.includes('GRAND TOTAL'));

    const roundtrip = parseInvoiceJson(JSON.stringify(state));
    assert.equal(roundtrip.invoiceNumber, state.invoiceNumber);
    assert.equal(roundtrip.items.length, state.items.length);
  });

  await test('Split-View UI layout, GST HSN table, Thermal parity, and Vault/Receipt guards work cleanly', () => {
    const html = invoiceTool.renderUI();
    assert.match(html, /class="tool-content-layout split-view"/, 'Split-view root required');
    assert.equal((html.match(/class="tool-panel"/g) || []).length, 2, 'Exactly two .tool-panel containers required');
    assert.match(html, /class="tool-guide-card"/, 'Bottom .tool-guide-card required');
    assert.match(html, /class="preview-area-container"/, 'Canonical .preview-area-container required');
    assert.match(html, /class="inv-kpi-strip"/, 'Responsive KPI strip required');
    assert.match(html, /id="inv-paper-size"/, 'Paper size selector required');
    assert.match(html, /id="inv-show-shipto"/, 'Separate shipping toggle required');
    assert.match(html, /id="inv-paper-sheet"/, 'Live printable paper preview required');

    const store = new Map();
    const prevLS = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); }
    };
    const toasts = [];
    try {
      const container = createInvoiceMockContainer();
      invoiceTool.init(container, {
        activeSubtab: 'gst',
        showToast(msg, type) { toasts.push({ msg, type }); },
        copyText() {}
      });
      assert.equal(invoiceTool.state.currency, 'INR', 'Subtab gst initializes GST INR preset');
      assert.equal(invoiceTool.state.taxMode, 'gst-cgst-sgst');

      const gstHtml = container.byId.get('#inv-paper-sheet').innerHTML;
      assert.match(gstHtml, /HSN\s*\/\s*SAC Tax Summary/, 'GST invoice HTML renders HSN / SAC summary table');

      // Receipt conversion strips GST- prefix -> RCPT-
      container.byId.get('#inv-number').value = 'GST-2026-042';
      container.byId.get('#inv-number').dispatch('input');
      container.byId.get('#inv-mark-receipt-btn').click();
      assert.equal(invoiceTool.state.docType, 'receipt');
      assert.equal(invoiceTool.state.invoiceNumber, 'RCPT-2026-042');
      assert.equal(container.byId.get('#inv-paid').disabled, true, 'Amount Paid locks cleanly when converted to Paid Receipt');

      // Empty profile save rejected
      container.byId.get('#inv-from-name').value = '   ';
      container.byId.get('#inv-from-name').dispatch('input');
      container.byId.get('#inv-save-profile-btn').click();
      assert.ok(toasts.some(t => t.type === 'error'), 'Saving empty business profile is blocked');

      // New Blank preserves business profile
      container.byId.get('#inv-from-name').value = 'My Custom Studio';
      container.byId.get('#inv-from-name').dispatch('input');
      container.byId.get('#inv-clear-blank-btn').click();
      assert.equal(invoiceTool.state.from.name, 'My Custom Studio', 'New Blank preserves business identity');
      assert.equal(invoiceTool.state.to.name, '', 'New Blank clears client identity');

      // Thermal parity renders Shipping & Round Off
      container.byId.get('#inv-template').value = 'thermal';
      container.byId.get('#inv-template').dispatch('change');
      container.byId.get('#inv-shipping').value = '45';
      container.byId.get('#inv-shipping').dispatch('input');
      container.byId.get('#inv-round-off').checked = true;
      container.byId.get('#inv-round-off').dispatch('change');
      const thermalHtml = container.byId.get('#inv-paper-sheet').innerHTML;
      assert.match(thermalHtml, /Shipping/, 'Thermal receipt displays Shipping line item');

      container.presets[0].click(); // freelance preset
      assert.equal(invoiceTool.state.currency, 'USD');
      invoiceTool.cleanup();
    } finally {
      globalThis.localStorage = prevLS;
    }
  });

  await test('White-label freedom, custom currency, 5-lang output, TDS withholding, Reverse Charge, and offline PDF builder work cleanly', () => {
    const customState = {
      ...createPresetState('freelance'),
      currency: 'CUSTOM',
      customCurrency: { code: 'BRL', symbol: 'R$', decimals: 2, major: 'Reais', majorSingular: 'Real', minor: 'Centavos', minorSingular: 'Centavo' },
      docLang: 'es',
      customDocTitle: 'FACTURA DE SERVICIOS',
      taxLabel: 'IVA',
      taxMode: 'single',
      globalTaxRate: 10,
      discountType: 'fixed',
      discountValue: 0,
      tdsRate: 5,
      amountPaid: 0,
      reverseCharge: true,
      items: [{ id: 'c1', description: 'Cloud Setup', hsn: '', qty: 1, unit: 'svc', rate: 1000, discountPct: 0, taxPct: 10 }]
    };

    const resolved = resolveCurrencyConfig(customState);
    assert.equal(resolved.code, 'BRL');
    assert.equal(formatInvoiceMoney(1000, customState), 'R$1,000.00');
    assert.equal(numberToWords(1, customState), 'One Real Only');

    const tTds = calculateInvoiceTotals(customState);
    assert.equal(tTds.grandTotal, 1100);
    assert.equal(tTds.tdsAmount, 50); // 5% of taxableSubtotal 1000
    assert.equal(tTds.balanceDue, 1050);

    const csv = serializeInvoiceCsv(customState, tTds);
    assert.ok(csv.includes('BRL'));
    assert.ok(csv.includes('FACTURA DE SERVICIOS'));
    assert.ok(csv.includes('LESS TDS (5%)'));

    assert.equal(incrementDocNumber('INV-2026-009'), 'INV-2026-010');
    assert.ok(DOC_I18N.es && DOC_I18N.pt && DOC_I18N.de && DOC_I18N.fr);

    const mockCanvas = { width: 100, height: 140, toDataURL: () => 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==' };
    const pdfBytes = buildOfflinePdfFromCanvases([mockCanvas, mockCanvas], 595.28, 841.89);
    const pdfText = Buffer.from(pdfBytes).toString('latin1');
    assert.ok(pdfText.startsWith('%PDF-1.4'), 'Offline PDF starts with %PDF-1.4');
    assert.ok(pdfText.includes('/Count 2'), 'Offline PDF writes all pages');
    assert.ok(pdfText.trim().endsWith('%%EOF'), 'Offline PDF ends cleanly with %%EOF');

    // UI freedom checks: zero watermark by default, Quote->Invoice, Custom currency toggle
    const store = new Map();
    const prevLS = globalThis.localStorage;
    globalThis.localStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); }
    };
    try {
      const container = createInvoiceMockContainer();
      invoiceTool.init(container, { activeSubtab: 'quote', showToast() {}, copyText() {} });
      const cleanHtml = container.byId.get('#inv-paper-sheet').innerHTML;
      assert.ok(!cleanHtml.includes('OmniTool'), 'White-label invoice has zero OmniTool branding by default');

      // Quote -> Invoice conversion
      assert.equal(invoiceTool.state.docType, 'quote');
      container.byId.get('#inv-to-invoice-btn').click();
      assert.equal(invoiceTool.state.docType, 'invoice');
      assert.equal(invoiceTool.state.invoiceNumber, 'INV-2026-109');

      // Document Language ES updates paper output
      container.byId.get('#inv-doc-lang').value = 'es';
      container.byId.get('#inv-doc-lang').dispatch('change');
      const esHtml = container.byId.get('#inv-paper-sheet').innerHTML;
      assert.match(esHtml, /FACTURA/, 'ES doc language renders FACTURA title');
      assert.match(esHtml, /Facturar a/, 'ES doc language renders Facturar a label');

      // Custom Footer works when user opts in
      container.byId.get('#inv-show-footer').checked = true;
      container.byId.get('#inv-show-footer').dispatch('change');
      container.byId.get('#inv-footer-text').value = 'Acme Reg #99182';
      container.byId.get('#inv-footer-text').dispatch('input');
      assert.match(container.byId.get('#inv-paper-sheet').innerHTML, /Acme Reg #99182/);

      invoiceTool.cleanup();
    } finally {
      globalThis.localStorage = prevLS;
    }
  });

  await test('Edge SSR resolves /tool/invoice-generator and alias /tool/gst-invoice-generator canonically', async () => {
    const indexHtml = fs.readFileSync('index.html', 'utf8');
    const mkNext = () => async () => new Response(indexHtml, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });

    const r1 = await edgeMiddleware({
      request: new Request('https://omnitool.worldsneed.com/tool/invoice-generator'),
      env: {},
      next: mkNext()
    });
    assert.equal(r1.status, 200);
    const h1 = await r1.text();
    assert.match(h1, /<link\s+rel="canonical"\s+href="https:\/\/omnitool\.worldsneed\.com\/tool\/invoice-generator"\s*\/?>/);

    const r2 = await edgeMiddleware({
      request: new Request('https://omnitool.worldsneed.com/tool/gst-invoice-generator'),
      env: {},
      next: mkNext()
    });
    assert.equal(r2.status, 200);
    const h2 = await r2.text();
    assert.match(h2, /<link\s+rel="canonical"\s+href="https:\/\/omnitool\.worldsneed\.com\/tool\/invoice-generator"\s*\/?>/);
    assert.match(h2, /GST Tax Invoice Generator/);
  });

  console.log(`\n🎉 All ${passed} Invoice & Receipt Studio tests passed!`);
}

run().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
