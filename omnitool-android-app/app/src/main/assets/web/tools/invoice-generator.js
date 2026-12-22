// OmniTool Hub - Client-Side Invoice, Receipt & Tax Quote Studio
// 100% In-Browser Financial Document Engine (PDF, High-DPI PNG, Print, Payment QR, GST/VAT, Local Vault)
// Conforms to Canonical 2-Panel Split-View Architecture (Left: Details/Items/Style/Vault, Right: Live Paper Preview & Export)

import { escapeHtml } from './utils.js';

export const CURRENCY_CONFIG = {
  USD: { code: 'USD', symbol: '$',    locale: 'en-US', label: 'USD ($) — Dollar',       major: 'Dollars',  majorSingular: 'Dollar',  minor: 'Cents',   minorSingular: 'Cent',   indianWords: false },
  INR: { code: 'INR', symbol: '₹',    locale: 'en-IN', label: 'INR (₹) — Indian Rupee', major: 'Rupees',   majorSingular: 'Rupee',   minor: 'Paise',   minorSingular: 'Paisa',  indianWords: true  },
  EUR: { code: 'EUR', symbol: '€',    locale: 'en-IE', label: 'EUR (€) — Euro',         major: 'Euros',    majorSingular: 'Euro',    minor: 'Cents',   minorSingular: 'Cent',   indianWords: false },
  GBP: { code: 'GBP', symbol: '£',    locale: 'en-GB', label: 'GBP (£) — Pound',        major: 'Pounds',   majorSingular: 'Pound',   minor: 'Pence',   minorSingular: 'Penny',  indianWords: false },
  AED: { code: 'AED', symbol: 'AED ', locale: 'en-AE', label: 'AED — UAE Dirham',       major: 'Dirhams',  majorSingular: 'Dirham',  minor: 'Fils',    minorSingular: 'Fils',   indianWords: false },
  AUD: { code: 'AUD', symbol: 'A$',   locale: 'en-AU', label: 'AUD (A$) — Aust. Dollar',major: 'Dollars',  majorSingular: 'Dollar',  minor: 'Cents',   minorSingular: 'Cent',   indianWords: false },
  CAD: { code: 'CAD', symbol: 'C$',   locale: 'en-CA', label: 'CAD (C$) — Can. Dollar', major: 'Dollars',  majorSingular: 'Dollar',  minor: 'Cents',   minorSingular: 'Cent',   indianWords: false },
  SGD: { code: 'SGD', symbol: 'S$',   locale: 'en-SG', label: 'SGD (S$) — Sing. Dollar',major: 'Dollars',  majorSingular: 'Dollar',  minor: 'Cents',   minorSingular: 'Cent',   indianWords: false },
  JPY: { code: 'JPY', symbol: '¥',    locale: 'ja-JP', label: 'JPY (¥) — Japanese Yen', major: 'Yen',      majorSingular: 'Yen',     minor: '',        minorSingular: '',       indianWords: false, zeroDecimals: true },
  CHF: { code: 'CHF', symbol: 'CHF ', locale: 'de-CH', label: 'CHF — Swiss Franc',      major: 'Francs',   majorSingular: 'Franc',   minor: 'Rappen',  minorSingular: 'Rappen', indianWords: false },
  SAR: { code: 'SAR', symbol: 'SAR ', locale: 'en-SA', label: 'SAR — Saudi Riyal',      major: 'Riyals',   majorSingular: 'Riyal',   minor: 'Halalas', minorSingular: 'Halala', indianWords: false }
};

export const DOC_I18N = {
  en: {
    docTitles: { invoice: 'INVOICE', 'tax-invoice': 'TAX INVOICE', receipt: 'PAYMENT RECEIPT', quote: 'QUOTE / ESTIMATE', proforma: 'PROFORMA INVOICE', po: 'PURCHASE ORDER', 'credit-note': 'CREDIT NOTE' },
    billLabels: { invoice: 'Bill To', 'tax-invoice': 'Billed To', receipt: 'Received From', quote: 'Prepared For', proforma: 'Consignee', po: 'Vendor', 'credit-note': 'Issued To' },
    ctaVerbs: { invoice: 'Pay Invoice', 'tax-invoice': 'Tax Invoice Total', receipt: 'Total Paid', quote: 'Estimated Total', proforma: 'Proforma Total', po: 'Order Total', 'credit-note': 'Credit Amount' },
    qtyCols: { po: 'Order Qty', default: 'Qty' },
    from: 'From', shipTo: 'Ship To', poRef: 'PO / Ref', issueDate: 'Issue Date', dueDate: 'Due Date', status: 'Status',
    description: 'Description', hsnCol: 'HSN/SKU', rate: 'Rate', disc: 'Disc', tax: 'Tax', taxLabel: 'Tax', included: 'Included', includedShort: 'incl.',
    amount: 'Amount', itemCol: 'ITEM', qtyShort: 'QTY', priceCol: 'PRICE', amtShort: 'AMT', customer: 'Customer',
    subtotal: 'Subtotal', discount: 'Discount', shipping: 'Shipping', roundOff: 'Round Off', total: 'TOTAL',
    lessTds: 'Less TDS / Withholding', amountPaid: 'Amount Paid', balanceDue: 'Balance Due', reverseCharge: 'Reverse Charge Applicable: Yes',
    amountInWords: 'AMOUNT IN WORDS', paymentInstructions: 'PAYMENT INSTRUCTIONS', notesTerms: 'NOTES & TERMS',
    scanUpi: 'Scan with Any UPI App', scanUrl: 'Scan to Pay Online', hsnSummaryTitle: 'HSN / SAC Tax Summary',
    taxableVal: 'Taxable Val', totalTax: 'Total Tax', authorizedSig: 'Authorized Signatory', continuation: 'Continuation',
    pageOf: (p, n) => `Page ${p} / ${n}`,
    statusLabels: { Pending: 'Pending', Paid: 'Paid', Partial: 'Partially Paid', Overdue: 'Overdue', Draft: 'Draft', Quote: 'Quote' },
    stamps: { PAID: 'PAID', DRAFT: 'DRAFT', VOID: 'VOID', OVERDUE: 'OVERDUE' }
  },
  es: {
    docTitles: { invoice: 'FACTURA', 'tax-invoice': 'FACTURA FISCAL', receipt: 'RECIBO DE PAGO', quote: 'PRESUPUESTO', proforma: 'FACTURA PROFORMA', po: 'ORDEN DE COMPRA', 'credit-note': 'NOTA DE CRÉDITO' },
    billLabels: { invoice: 'Facturar a', 'tax-invoice': 'Facturado a', receipt: 'Recibido de', quote: 'Preparado para', proforma: 'Destinatario', po: 'Proveedor', 'credit-note': 'Emitido a' },
    ctaVerbs: { invoice: 'Total a Pagar', 'tax-invoice': 'Total Fiscal', receipt: 'Total Pagado', quote: 'Total Estimado', proforma: 'Total Proforma', po: 'Total Orden', 'credit-note': 'Importe Crédito' },
    qtyCols: { po: 'Cant.', default: 'Cant.' },
    from: 'De', shipTo: 'Enviar a', poRef: 'Orden / Ref', issueDate: 'Fecha Emisión', dueDate: 'Vencimiento', status: 'Estado',
    description: 'Descripción', hsnCol: 'HSN/SKU', rate: 'Precio', disc: 'Dto.', tax: 'Imp.', taxLabel: 'Impuesto', included: 'Incluido', includedShort: 'incl.',
    amount: 'Importe', itemCol: 'ARTÍCULO', qtyShort: 'CANT', priceCol: 'PRECIO', amtShort: 'IMP.', customer: 'Cliente',
    subtotal: 'Subtotal', discount: 'Descuento', shipping: 'Envío', roundOff: 'Redondeo', total: 'TOTAL',
    lessTds: 'Menos Retención', amountPaid: 'Pagado', balanceDue: 'Saldo Pendiente', reverseCharge: 'Inversión del Sujeto Pasivo: Sí',
    amountInWords: 'IMPORTE EN LETRAS', paymentInstructions: 'INSTRUCCIONES DE PAGO', notesTerms: 'NOTAS Y CONDICIONES',
    scanUpi: 'Escanear con UPI', scanUrl: 'Escanear para Pagar', hsnSummaryTitle: 'Resumen Fiscal HSN / SAC',
    taxableVal: 'Base Imponible', totalTax: 'Total Imp.', authorizedSig: 'Firma Autorizada', continuation: 'Continuación',
    pageOf: (p, n) => `Página ${p} / ${n}`,
    statusLabels: { Pending: 'Pendiente', Paid: 'Pagado', Partial: 'Pago Parcial', Overdue: 'Vencido', Draft: 'Borrador', Quote: 'Presupuesto' },
    stamps: { PAID: 'PAGADO', DRAFT: 'BORRADOR', VOID: 'ANULADO', OVERDUE: 'VENCIDO' }
  },
  pt: {
    docTitles: { invoice: 'FATURA', 'tax-invoice': 'FATURA FISCAL', receipt: 'RECIBO DE PAGAMENTO', quote: 'ORÇAMENTO', proforma: 'FATURA PROFORMA', po: 'ORDEM DE COMPRA', 'credit-note': 'NOTA DE CRÉDITO' },
    billLabels: { invoice: 'Cobrar a', 'tax-invoice': 'Faturado a', receipt: 'Recebido de', quote: 'Preparado para', proforma: 'Destinatário', po: 'Fornecedor', 'credit-note': 'Emitido a' },
    ctaVerbs: { invoice: 'Total a Pagar', 'tax-invoice': 'Total Fiscal', receipt: 'Total Pago', quote: 'Total Estimado', proforma: 'Total Proforma', po: 'Total Ordem', 'credit-note': 'Valor Crédito' },
    qtyCols: { po: 'Qtd.', default: 'Qtd.' },
    from: 'De', shipTo: 'Entregar em', poRef: 'Pedido / Ref', issueDate: 'Emissão', dueDate: 'Vencimento', status: 'Status',
    description: 'Descrição', hsnCol: 'HSN/SKU', rate: 'Valor', disc: 'Desc.', tax: 'Imp.', taxLabel: 'Imposto', included: 'Incluso', includedShort: 'incl.',
    amount: 'Total', itemCol: 'ITEM', qtyShort: 'QTD', priceCol: 'PREÇO', amtShort: 'VALOR', customer: 'Cliente',
    subtotal: 'Subtotal', discount: 'Desconto', shipping: 'Frete', roundOff: 'Arredondamento', total: 'TOTAL',
    lessTds: 'Menos Retenção', amountPaid: 'Valor Pago', balanceDue: 'Saldo Devedor', reverseCharge: 'Autoliquidação / Reverse Charge: Sim',
    amountInWords: 'VALOR POR EXTENSO', paymentInstructions: 'INSTRUÇÕES DE PAGAMENTO', notesTerms: 'NOTAS E TERMOS',
    scanUpi: 'Pagar com UPI', scanUrl: 'Escanear para Pagar', hsnSummaryTitle: 'Resumo Fiscal HSN / SAC',
    taxableVal: 'Base Tributável', totalTax: 'Total Imp.', authorizedSig: 'Assinatura Autorizada', continuation: 'Continuação',
    pageOf: (p, n) => `Página ${p} / ${n}`,
    statusLabels: { Pending: 'Pendente', Paid: 'Pago', Partial: 'Parcialmente Pago', Overdue: 'Atrasado', Draft: 'Rascunho', Quote: 'Orçamento' },
    stamps: { PAID: 'PAGO', DRAFT: 'RASCUNHO', VOID: 'ANULADO', OVERDUE: 'ATRASADO' }
  },
  de: {
    docTitles: { invoice: 'RECHNUNG', 'tax-invoice': 'STEUERRECHNUNG', receipt: 'ZAHLUNGSBELEG', quote: 'ANGEBOT', proforma: 'PROFORMARECHNUNG', po: 'BESTELLUNG', 'credit-note': 'GUTSCHRIFT' },
    billLabels: { invoice: 'Rechnung an', 'tax-invoice': 'Rechnungsempfänger', receipt: 'Erhalten von', quote: 'Angebot für', proforma: 'Empfänger', po: 'Lieferant', 'credit-note': 'Ausgestellt für' },
    ctaVerbs: { invoice: 'Rechnungsbetrag', 'tax-invoice': 'Steuerbetrag Gesamt', receipt: 'Bezahlter Betrag', quote: 'Angebotssumme', proforma: 'Proforma-Summe', po: 'Bestellwert', 'credit-note': 'Gutschriftsbetrag' },
    qtyCols: { po: 'Menge', default: 'Menge' },
    from: 'Von', shipTo: 'Lieferadresse', poRef: 'Bestell-/Ref.-Nr.', issueDate: 'Rechnungsdatum', dueDate: 'Fällig am', status: 'Status',
    description: 'Beschreibung', hsnCol: 'HSN/SKU', rate: 'Einzelpreis', disc: 'Rabatt', tax: 'MwSt.', taxLabel: 'MwSt.', included: 'inkl.', includedShort: 'inkl.',
    amount: 'Gesamt', itemCol: 'ARTIKEL', qtyShort: 'MENGE', priceCol: 'PREIS', amtShort: 'BETRAG', customer: 'Kunde',
    subtotal: 'Zwischensumme', discount: 'Rabatt', shipping: 'Versand', roundOff: 'Rundung', total: 'GESAMT',
    lessTds: 'Abzgl. Quellensteuer', amountPaid: 'Bereits bezahlt', balanceDue: 'Restbetrag', reverseCharge: 'Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge)',
    amountInWords: 'BETRAG IN WORTEN', paymentInstructions: 'ZAHLUNGSHINWEISE', notesTerms: 'HINWEISE & BEDINGUNGEN',
    scanUpi: 'Mit UPI bezahlen', scanUrl: 'Online bezahlen', hsnSummaryTitle: 'Steuerübersicht (HSN / SAC)',
    taxableVal: 'Nettobetrag', totalTax: 'Steuern Gesamt', authorizedSig: 'Unterschrift', continuation: 'Fortsetzung',
    pageOf: (p, n) => `Seite ${p} / ${n}`,
    statusLabels: { Pending: 'Offen', Paid: 'Bezahlt', Partial: 'Teilweise bezahlt', Overdue: 'Überfällig', Draft: 'Entwurf', Quote: 'Angebot' },
    stamps: { PAID: 'BEZAHLT', DRAFT: 'ENTWURF', VOID: 'UNGÜLTIG', OVERDUE: 'ÜBERFÄLLIG' }
  },
  fr: {
    docTitles: { invoice: 'FACTURE', 'tax-invoice': 'FACTURE FISCALE', receipt: 'REÇU DE PAIEMENT', quote: 'DEVIS', proforma: 'FACTURE PROFORMA', po: 'BON DE COMMANDE', 'credit-note': 'AVOIR' },
    billLabels: { invoice: 'Facturer à', 'tax-invoice': 'Facturé à', receipt: 'Reçu de', quote: 'Préparé pour', proforma: 'Destinataire', po: 'Fournisseur', 'credit-note': 'Émis pour' },
    ctaVerbs: { invoice: 'Net à Payer', 'tax-invoice': 'Total Fiscal', receipt: 'Montant Payé', quote: 'Total Estimé', proforma: 'Total Proforma', po: 'Total Commande', 'credit-note': 'Montant Avoir' },
    qtyCols: { po: 'Qté', default: 'Qté' },
    from: 'De', shipTo: 'Livrer à', poRef: 'Réf / Commande', issueDate: 'Date émission', dueDate: 'Échéance', status: 'Statut',
    description: 'Description', hsnCol: 'HSN/SKU', rate: 'Prix unit.', disc: 'Rem.', tax: 'TVA', taxLabel: 'TVA', included: 'TTC', includedShort: 'incl.',
    amount: 'Montant', itemCol: 'ARTICLE', qtyShort: 'QTÉ', priceCol: 'PRIX', amtShort: 'MONTANT', customer: 'Client',
    subtotal: 'Sous-total', discount: 'Remise', shipping: 'Livraison', roundOff: 'Arrondi', total: 'TOTAL',
    lessTds: 'Moins Retenue', amountPaid: 'Montant payé', balanceDue: 'Solde dû', reverseCharge: 'Autoliquidation de la TVA : Oui',
    amountInWords: 'MONTANT EN LETTRES', paymentInstructions: 'INSTRUCTIONS DE PAIEMENT', notesTerms: 'NOTES & CONDITIONS',
    scanUpi: 'Payer via UPI', scanUrl: 'Scanner pour payer', hsnSummaryTitle: 'Récapitulatif Fiscal HSN / SAC',
    taxableVal: 'Base HT', totalTax: 'Total Taxes', authorizedSig: 'Signature Autorisée', continuation: 'Suite',
    pageOf: (p, n) => `Page ${p} / ${n}`,
    statusLabels: { Pending: 'En attente', Paid: 'Payé', Partial: 'Partiellement payé', Overdue: 'En retard', Draft: 'Brouillon', Quote: 'Devis' },
    stamps: { PAID: 'PAYÉ', DRAFT: 'BROUILLON', VOID: 'ANNULÉ', OVERDUE: 'EN RETARD' }
  }
};

export function resolveCurrencyConfig(currencyOrState = 'USD') {
  if (currencyOrState && typeof currencyOrState === 'object') {
    if (currencyOrState.currency === 'CUSTOM') {
      const c = currencyOrState.customCurrency || {};
      const code = String(c.code || 'USD').trim().toUpperCase().slice(0, 6) || 'USD';
      const symbol = String(c.symbol ?? '$').slice(0, 8);
      const zeroDecimals = Number(c.decimals) === 0;
      const majorRaw = String(c.major || code || 'Units').trim() || 'Units';
      const majorSingular = String(c.majorSingular || (majorRaw.endsWith('s') && majorRaw.length > 2 ? majorRaw.slice(0, -1) : majorRaw)).trim();
      const minorRaw = zeroDecimals ? '' : (String(c.minor || 'Cents').trim() || 'Cents');
      const minorSingular = zeroDecimals ? '' : String(c.minorSingular || (minorRaw.endsWith('s') && minorRaw.length > 2 ? minorRaw.slice(0, -1) : minorRaw)).trim();
      return {
        code,
        symbol,
        locale: 'en-US',
        label: `${code} (${symbol.trim()})`,
        major: majorRaw,
        majorSingular,
        minor: minorRaw,
        minorSingular,
        indianWords: false,
        zeroDecimals
      };
    }
    return CURRENCY_CONFIG[currencyOrState.currency] || CURRENCY_CONFIG.USD;
  }
  return CURRENCY_CONFIG[currencyOrState] || CURRENCY_CONFIG.USD;
}

function resolveDocCopy(state) {
  return DOC_I18N[state?.docLang] || DOC_I18N.en;
}

function resolveDocTitle(state, docCopy = resolveDocCopy(state)) {
  const custom = String(state?.customDocTitle || '').trim();
  if (custom) return custom;
  const dt = state?.docType || 'invoice';
  return docCopy.docTitles[dt] || DOC_TYPES[dt]?.title || 'INVOICE';
}

function resolveTaxLabel(state, docCopy = resolveDocCopy(state)) {
  const custom = String(state?.taxLabel || '').trim();
  return custom || docCopy.taxLabel || 'Tax';
}

export function incrementDocNumber(numStr, docType = 'invoice') {
  const raw = String(numStr || '').trim();
  const m = raw.match(/^(.*?)(\d+)$/);
  if (m) {
    return `${m[1]}${String(parseInt(m[2], 10) + 1).padStart(m[2].length, '0')}`;
  }
  const prefix = DOC_TYPES[docType]?.numPrefix || 'INV';
  return `${prefix}-${new Date().getFullYear()}-001`;
}

export const DOC_TYPES = {
  invoice:       { title: 'INVOICE',          numPrefix: 'INV',   billLabel: 'Bill To',   qtyCol: 'Qty',   ctaVerb: 'Pay Invoice' },
  'tax-invoice': { title: 'TAX INVOICE',      numPrefix: 'TAX',   billLabel: 'Billed To', qtyCol: 'Qty',   ctaVerb: 'Tax Invoice Total' },
  receipt:       { title: 'PAYMENT RECEIPT',  numPrefix: 'RCPT',  billLabel: 'Received From', qtyCol: 'Qty', ctaVerb: 'Total Paid' },
  quote:         { title: 'QUOTE / ESTIMATE', numPrefix: 'QUO',   billLabel: 'Prepared For',  qtyCol: 'Qty', ctaVerb: 'Estimated Total' },
  proforma:      { title: 'PROFORMA INVOICE', numPrefix: 'PI',    billLabel: 'Consignee', qtyCol: 'Qty',   ctaVerb: 'Proforma Total' },
  po:            { title: 'PURCHASE ORDER',   numPrefix: 'PO',    billLabel: 'Vendor',    qtyCol: 'Order Qty', ctaVerb: 'Order Total' },
  'credit-note': { title: 'CREDIT NOTE',      numPrefix: 'CN',    billLabel: 'Issued To', qtyCol: 'Qty',   ctaVerb: 'Credit Amount' }
};

export const TEMPLATES = {
  executive: { id: 'executive', name: 'Executive Navy',     desc: 'Clean dark header bar & bold KPI total' },
  modern:    { id: 'modern',    name: 'Modern Stripe',      desc: 'Crisp minimalist SaaS typography' },
  gst:       { id: 'gst',       name: 'GST Compliance Grid',desc: 'Structured bordered tax & HSN grid' },
  thermal:   { id: 'thermal',   name: 'POS Receipt (80mm)', desc: 'Compact retail receipt strip format' },
  creative:  { id: 'creative',  name: 'Studio Accent Bar',  desc: 'Left vertical accent bar & modern cards' }
};

const STORAGE_KEYS = {
  draft: 'omnitool_inv_active_draft_v1',
  profiles: 'omnitool_inv_profiles_v1',
  clients: 'omnitool_inv_clients_v1',
  history: 'omnitool_inv_history_v1'
};

function todayIso(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

function round2(n) {
  return Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
}

export function formatInvoiceMoney(amount, currencyOrState = 'USD') {
  const cfg = resolveCurrencyConfig(currencyOrState);
  const val = Number(amount) || 0;
  const abs = Math.abs(val);
  const decimals = cfg.zeroDecimals ? 0 : 2;
  let formatted;
  try {
    formatted = abs.toLocaleString(cfg.locale, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  } catch (_) {
    formatted = abs.toFixed(decimals);
  }
  return `${val < 0 ? '-' : ''}${cfg.symbol}${formatted}`;
}

export function numberToWords(amount, currencyOrState = 'USD') {
  const cfg = resolveCurrencyConfig(currencyOrState);
  const abs = Math.abs(round2(amount));
  const whole = Math.floor(abs);
  const cents = cfg.zeroDecimals ? 0 : Math.round((abs - whole) * 100);

  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  const twoDigits = (n) => {
    if (n === 0) return '';
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ' ' + ones[n % 10] : ''}`;
  };

  const threeDigits = (n) => {
    if (n === 0) return '';
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return `${h ? ones[h] + ' Hundred' : ''}${h && rem ? ' ' : ''}${twoDigits(rem)}`.trim();
  };

  const convertInt = (n) => {
    if (n === 0) return 'Zero';
    if (cfg.indianWords) {
      const crore = Math.floor(n / 10000000);
      const lakh = Math.floor((n % 10000000) / 100000);
      const thousand = Math.floor((n % 100000) / 1000);
      const rest = n % 1000;
      const parts = [];
      if (crore) parts.push(`${convertInt(crore)} Crore`);
      if (lakh) parts.push(`${twoDigits(lakh)} Lakh`);
      if (thousand) parts.push(`${twoDigits(thousand)} Thousand`);
      if (rest) parts.push(threeDigits(rest));
      return parts.join(' ').replace(/\s+/g, ' ').trim();
    } else {
      const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
      let rem = n;
      let idx = 0;
      const parts = [];
      while (rem > 0 && idx < scales.length) {
        const chunk = rem % 1000;
        if (chunk > 0) {
          parts.unshift(`${threeDigits(chunk)}${scales[idx] ? ' ' + scales[idx] : ''}`);
        }
        rem = Math.floor(rem / 1000);
        idx++;
      }
      return parts.join(' ').replace(/\s+/g, ' ').trim();
    }
  };

  const prefixNeg = amount < 0 ? 'Minus ' : '';
  const majorUnit = whole === 1 ? (cfg.majorSingular || cfg.major) : cfg.major;
  const minorUnit = cents === 1 ? (cfg.minorSingular || cfg.minor) : cfg.minor;
  const majorWords = `${convertInt(whole)} ${majorUnit}`.trim();
  const minorWords = cents > 0 && minorUnit ? ` and ${convertInt(cents)} ${minorUnit}` : '';
  return `${prefixNeg}${majorWords}${minorWords} Only`.replace(/\s+/g, ' ').trim();
}

export function calculateInvoiceTotals(data) {
  const items = Array.isArray(data?.items) ? data.items : [];
  const taxMode = data?.taxMode || 'single';       // 'none' | 'single' | 'per-item' | 'gst-cgst-sgst' | 'gst-igst'
  const taxCalc = data?.taxCalc === 'inclusive' ? 'inclusive' : 'exclusive';
  const showItemDiscount = Boolean(data?.showItemDiscount);
  const globalTaxRate = Math.max(0, Number(data?.globalTaxRate) || 0);
  const discountType = data?.discountType === 'fixed' ? 'fixed' : 'pct';
  const discountValue = Math.max(0, Number(data?.discountValue) || 0);
  const shipping = Math.max(0, Number(data?.shipping) || 0);
  const amountPaidInput = Math.max(0, Number(data?.amountPaid) || 0);
  const enableRoundOff = Boolean(data?.enableRoundOff);

  let rawGrossSubtotal = 0;
  let itemDiscountTotal = 0;
  const computedLines = items.map(it => {
    const qty = Math.max(0, Number(it?.qty) || 0);
    const rate = Math.max(0, Number(it?.rate) || 0);
    const lineGross = qty * rate;
    const itemDiscPct = showItemDiscount ? Math.min(100, Math.max(0, Number(it?.discountPct) || 0)) : 0;
    const itemDiscAmt = lineGross * (itemDiscPct / 100);
    const afterItemDisc = Math.max(0, lineGross - itemDiscAmt);
    const effectiveTaxPct =
      taxMode === 'none' ? 0 :
      (taxMode === 'per-item' || taxMode === 'gst-cgst-sgst' || taxMode === 'gst-igst')
        ? Math.max(0, Number(it?.taxPct ?? globalTaxRate) || 0)
        : globalTaxRate;

    rawGrossSubtotal += lineGross;
    itemDiscountTotal += itemDiscAmt;

    return {
      id: it?.id || '',
      description: String(it?.description || ''),
      hsn: String(it?.hsn || ''),
      unit: String(it?.unit || ''),
      qty,
      rate,
      discountPct: itemDiscPct,
      discountAmount: round2(itemDiscAmt),
      afterItemDisc,
      taxPct: effectiveTaxPct,
      taxAmount: 0,
      taxableAmount: 0,
      lineTotal: 0
    };
  });

  const subtotalAfterItemDiscounts = computedLines.reduce((s, l) => s + l.afterItemDisc, 0);
  const globalDiscountAmount = discountType === 'fixed'
    ? Math.min(subtotalAfterItemDiscounts, discountValue)
    : subtotalAfterItemDiscounts * (Math.min(100, discountValue) / 100);

  const globalDiscRatio = subtotalAfterItemDiscounts > 0
    ? Math.max(0, (subtotalAfterItemDiscounts - globalDiscountAmount) / subtotalAfterItemDiscounts)
    : 1;

  let taxableSubtotal = 0;
  let totalTax = 0;
  let cgstAmount = 0;
  let sgstAmount = 0;
  let igstAmount = 0;
  const hsnSummaryMap = new Map();

  for (const line of computedLines) {
    const netAfterAllDiscounts = line.afterItemDisc * globalDiscRatio;
    const rate = line.taxPct;
    let base = netAfterAllDiscounts;
    let tax = 0;

    if (rate > 0) {
      if (taxCalc === 'inclusive') {
        base = netAfterAllDiscounts / (1 + rate / 100);
        tax = netAfterAllDiscounts - base;
      } else {
        base = netAfterAllDiscounts;
        tax = netAfterAllDiscounts * (rate / 100);
      }
    }

    line.taxableAmount = round2(base);
    line.taxAmount = round2(tax);
    line.lineNetWithTax = round2(base + tax);
    // Keep lineTotal aligned with the table's pre-global-discount Amount column so sum(Amount) === Subtotal
    line.lineTotal = round2(line.afterItemDisc);

    taxableSubtotal += base;
    totalTax += tax;

    if (taxMode === 'gst-cgst-sgst') {
      cgstAmount += tax / 2;
      sgstAmount += tax / 2;
    } else if (taxMode === 'gst-igst') {
      igstAmount += tax;
    }

    if (line.hsn) {
      const key = `${line.hsn}|${rate}`;
      const existing = hsnSummaryMap.get(key) || { hsn: line.hsn, rate, taxable: 0, tax: 0 };
      existing.taxable += base;
      existing.tax += tax;
      hsnSummaryMap.set(key, existing);
    }
  }

  const preRoundTotal = taxableSubtotal + totalTax + shipping;
  const exactTotal = round2(preRoundTotal);
  const roundedTotal = enableRoundOff ? Math.round(exactTotal) : exactTotal;
  const roundOff = enableRoundOff ? round2(roundedTotal - exactTotal) : 0;
  const grandTotal = Math.max(0, round2(roundedTotal));

  const tdsRate = Math.min(100, Math.max(0, Number(data?.tdsRate) || 0));
  const tdsAmount = tdsRate > 0 ? round2(taxableSubtotal * (tdsRate / 100)) : 0;
  const netReceivable = Math.max(0, round2(grandTotal - tdsAmount));

  const isReceipt = data?.docType === 'receipt';
  const amountPaid = isReceipt ? netReceivable : Math.min(netReceivable, round2(amountPaidInput));
  const balanceDue = Math.max(0, round2(netReceivable - amountPaid));

  let effectiveStatus = data?.status || 'Pending';
  if (isReceipt || (netReceivable > 0 && balanceDue === 0)) {
    effectiveStatus = 'Paid';
  } else if (amountPaid > 0 && balanceDue > 0 && !['Overdue', 'Draft', 'Quote'].includes(effectiveStatus)) {
    effectiveStatus = 'Partial';
  }

  return {
    lines: computedLines,
    grossSubtotal: round2(rawGrossSubtotal),
    itemDiscountTotal: round2(itemDiscountTotal),
    subtotal: round2(taxCalc === 'inclusive' ? taxableSubtotal : subtotalAfterItemDiscounts),
    displaySubtotal: round2(subtotalAfterItemDiscounts),
    globalDiscountAmount: round2(globalDiscountAmount),
    totalDiscount: round2(itemDiscountTotal + globalDiscountAmount),
    taxableSubtotal: round2(taxableSubtotal),
    totalTax: round2(totalTax),
    cgstAmount: round2(cgstAmount),
    sgstAmount: round2(sgstAmount),
    igstAmount: round2(igstAmount),
    shipping: round2(shipping),
    roundOff,
    grandTotal,
    tdsRate,
    tdsAmount,
    netReceivable,
    amountPaid,
    balanceDue,
    effectiveStatus,
    hsnSummary: Array.from(hsnSummaryMap.values()).map(h => ({
      ...h,
      taxable: round2(h.taxable),
      tax: round2(h.tax)
    }))
  };
}

export function buildPaymentUri(data, totals) {
  const mode = data?.qrMode || 'none';
  if (mode === 'upi' && String(data?.upiId || '').trim()) {
    const curCfg = resolveCurrencyConfig(data);
    const pa = encodeURIComponent(String(data.upiId).trim());
    const pn = encodeURIComponent(String(data?.from?.name || 'Merchant').trim().slice(0, 50));
    const amt = (totals?.balanceDue > 0 ? totals.balanceDue : totals?.netReceivable ?? totals?.grandTotal ?? 0).toFixed(2);
    const tn = encodeURIComponent(`Invoice ${data?.invoiceNumber || ''}`.trim());
    return `upi://pay?pa=${pa}&pn=${pn}&am=${amt}&cu=${curCfg.code || 'INR'}&tn=${tn}`;
  }
  if (mode === 'url' && String(data?.paymentLinkUrl || '').trim()) {
    return String(data.paymentLinkUrl).trim();
  }
  return '';
}

export function serializeInvoiceCsv(data, totals) {
  const q = (v) => {
    const s = String(v ?? '');
    return (s.includes(',') || s.includes('"') || s.includes('\n')) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const curCode = resolveCurrencyConfig(data).code;
  const docTitle = resolveDocTitle(data);
  const header = ['Invoice Number', 'Doc Type', 'Issue Date', 'Due Date', 'Currency', 'Client', 'Item', 'HSN/SKU', 'Qty', 'Unit', 'Rate', 'Disc %', 'Tax %', 'Taxable Value', 'Tax Amount', 'Line Total'];
  const rows = [header.join(',')];
  const lines = totals?.lines || [];
  lines.forEach(l => {
    rows.push([
      q(data?.invoiceNumber),
      q(docTitle),
      q(data?.issueDate),
      q(data?.dueDate),
      q(curCode),
      q(data?.to?.name),
      q(l.description),
      q(l.hsn),
      l.qty,
      q(l.unit),
      l.rate.toFixed(2),
      l.discountPct.toFixed(2),
      l.taxPct.toFixed(2),
      (l.taxableAmount ?? l.lineTotal).toFixed(2),
      l.taxAmount.toFixed(2),
      (l.lineNetWithTax ?? l.lineTotal).toFixed(2)
    ].join(','));
  });
  rows.push(['', '', '', '', q(curCode), q('GRAND TOTAL'), '', '', '', '', '', '', '', totals.taxableSubtotal.toFixed(2), totals.totalTax.toFixed(2), totals.grandTotal.toFixed(2)].join(','));
  if (totals.tdsAmount > 0) {
    rows.push(['', '', '', '', q(curCode), q(`LESS TDS (${totals.tdsRate}%)`), '', '', '', '', '', '', '', '', '', (-totals.tdsAmount).toFixed(2)].join(','));
  }
  rows.push(['', '', '', '', q(curCode), q('BALANCE DUE'), '', '', '', '', '', '', '', '', '', totals.balanceDue.toFixed(2)].join(','));
  return rows.join('\n');
}

export function parseInvoiceJson(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.items)) {
    throw new Error('Invalid invoice backup JSON (missing items array).');
  }
  return parsed;
}

export function buildOfflinePdfFromCanvases(canvases, wPt, hPt) {
  const enc = new TextEncoder();
  const header = enc.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const chunks = [header];
  let byteOffset = header.length;
  const objOffsets = [0]; // 1-indexed after obj 0 placeholder

  const pushStr = (str) => {
    const b = enc.encode(str);
    chunks.push(b);
    byteOffset += b.length;
  };
  const pushBytes = (bytes) => {
    chunks.push(bytes);
    byteOffset += bytes.length;
  };

  const count = canvases.length;
  const pageIds = [];
  for (let i = 0; i < count; i++) pageIds.push(3 + i * 3);

  // 1: Catalog
  objOffsets.push(byteOffset);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // 2: Pages
  objOffsets.push(byteOffset);
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${count} >>\nendobj\n`);

  canvases.forEach((c, idx) => {
    const pageId = 3 + idx * 3;
    const contentId = pageId + 1;
    const imgId = pageId + 2;

    let jpgBytes = new Uint8Array(0);
    if (typeof c?.toDataURL === 'function') {
      const dataUrl = c.toDataURL('image/jpeg', 0.96);
      const b64 = dataUrl.split(',')[1] || '';
      if (b64 && typeof atob === 'function') {
        const bin = atob(b64);
        jpgBytes = new Uint8Array(bin.length);
        for (let j = 0; j < bin.length; j++) jpgBytes[j] = bin.charCodeAt(j);
      }
    }

    objOffsets.push(byteOffset);
    pushStr(`${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${wPt.toFixed(2)} ${hPt.toFixed(2)}] /Resources << /XObject << /Im${idx} ${imgId} 0 R >> /ProcSet [/PDF /ImageC] >> /Contents ${contentId} 0 R >>\nendobj\n`);

    const streamCmd = `q ${wPt.toFixed(2)} 0 0 ${hPt.toFixed(2)} 0 0 cm /Im${idx} Do Q`;
    objOffsets.push(byteOffset);
    pushStr(`${contentId} 0 obj\n<< /Length ${streamCmd.length} >>\nstream\n${streamCmd}\nendstream\nendobj\n`);

    objOffsets.push(byteOffset);
    pushStr(`${imgId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${Math.max(1, c?.width || 1)} /Height ${Math.max(1, c?.height || 1)} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpgBytes.length} >>\nstream\n`);
    pushBytes(jpgBytes);
    pushStr('\nendstream\nendobj\n');
  });

  const xrefOffset = byteOffset;
  let xref = `xref\n0 ${objOffsets.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objOffsets.length; i++) {
    xref += String(objOffsets[i]).padStart(10, '0') + ' 00000 n \n';
  }
  xref += `trailer\n<< /Size ${objOffsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  pushStr(xref);

  const out = new Uint8Array(byteOffset);
  let pos = 0;
  for (const ch of chunks) {
    out.set(ch, pos);
    pos += ch.length;
  }
  return out;
}

export function createPresetState(presetId = 'freelance') {
  const freedomDefaults = {
    docLang: 'en',
    customDocTitle: '',
    taxLabel: '',
    tdsRate: 0,
    reverseCharge: false,
    showFooterNote: false,
    customFooterText: '',
    customCurrency: { code: 'BRL', symbol: 'R$', decimals: 2, major: 'Reais', majorSingular: 'Real', minor: 'Centavos', minorSingular: 'Centavo' }
  };
  const baseFrom = {
    name: 'Apex Digital Studio',
    tagline: 'Product Engineering & Design Systems',
    email: 'billing@apexstudio.io',
    phone: '+1 (415) 890-4410',
    taxId: '',
    address: '548 Market Street, Suite 4200\nSan Francisco, CA 94104, USA',
    logoDataUrl: ''
  };
  const baseTo = {
    name: 'Northstar Ventures LLC',
    contact: 'Elena Vance, VP Operations',
    email: 'ap@northstar.vc',
    phone: '+1 (212) 555-0194',
    taxId: '',
    address: '350 Fifth Avenue, Floor 24\nNew York, NY 10118',
    shipAddress: ''
  };

  if (presetId === 'gst') {
    return {
      ...freedomDefaults,
      docType: 'tax-invoice',
      template: 'gst',
      paperSize: 'a4',
      accentColor: '#0f766e',
      fontPair: 'sans',
      currency: 'INR',
      invoiceNumber: 'GST-2026-042',
      poNumber: 'PO-IND-881',
      issueDate: todayIso(0),
      dueDate: todayIso(15),
      termsPreset: '15',
      status: 'Pending',
      stampOverride: 'auto',
      taxMode: 'gst-cgst-sgst',
      taxCalc: 'exclusive',
      globalTaxRate: 18,
      showHsn: true,
      showUnit: true,
      showItemDiscount: true,
      showShipTo: false,
      showAmountInWords: true,
      enableRoundOff: true,
      discountType: 'pct',
      discountValue: 0,
      shipping: 0,
      amountPaid: 0,
      qrMode: 'upi',
      upiId: 'worldsneed@okaxis',
      paymentLinkUrl: '',
      bankDetails: 'HDFC Bank • A/C: 50200048192011 • IFSC: HDFC0000240\nUPI ID: worldsneed@okaxis',
      notes: 'Thank you for partnering with WorldsNeed Digital Services!',
      terms: '1. Goods/services supplied under SAC 998314.\n2. Please remit within 15 days via NEFT/IMPS or scan the UPI QR code.\n3. Subject to Bengaluru Jurisdiction.',
      signatureType: 'typed',
      signatureName: 'Ravi Kumar',
      signatureTitle: 'Authorized Signatory',
      signatureDataUrl: '',
      from: {
        name: 'WorldsNeed Tech Solutions Pvt. Ltd.',
        tagline: 'Enterprise Cloud & Software Consulting',
        email: 'accounts@worldsneed.com',
        phone: '+91 98765 43210',
        taxId: 'GSTIN: 29AAACW1234F1Z5',
        address: '42 Outer Ring Road, Bellandur\nBengaluru, Karnataka 560103, India',
        logoDataUrl: ''
      },
      to: {
        name: 'Aarav FinTech Systems Pvt. Ltd.',
        contact: 'Vikram Mehta, Finance Head',
        email: 'finance@aaravfintech.in',
        phone: '+91 98201 11223',
        taxId: 'GSTIN: 27AABCA9012D1Z9',
        address: 'Bandra Kurla Complex, Tower B\nMumbai, Maharashtra 400051, India',
        shipAddress: ''
      },
      items: [
        { id: 'i1', description: 'Custom Web Application Architecture & UI Kit', hsn: '998314', qty: 1, unit: 'project', rate: 85000, discountPct: 0, taxPct: 18 },
        { id: 'i2', description: 'Payment Gateway & Invoice Engine Integration', hsn: '998313', qty: 40, unit: 'hrs', rate: 1250, discountPct: 10, taxPct: 18 },
        { id: 'i3', description: 'Technical SEO Audit & Cloudflare Edge Setup', hsn: '998319', qty: 1, unit: 'lot', rate: 25000, discountPct: 0, taxPct: 18 }
      ]
    };
  }

  if (presetId === 'receipt') {
    return {
      ...freedomDefaults,
      docType: 'receipt',
      template: 'thermal',
      paperSize: 'a4',
      accentColor: '#10b981',
      fontPair: 'mono',
      currency: 'USD',
      invoiceNumber: 'RCPT-88412',
      poNumber: 'POS-TERM-04',
      issueDate: todayIso(0),
      dueDate: todayIso(0),
      termsPreset: '0',
      status: 'Paid',
      stampOverride: 'PAID',
      taxMode: 'single',
      taxCalc: 'exclusive',
      globalTaxRate: 8.25,
      showHsn: true,
      showUnit: false,
      showItemDiscount: false,
      showShipTo: false,
      showAmountInWords: false,
      enableRoundOff: false,
      discountType: 'fixed',
      discountValue: 10,
      shipping: 0,
      amountPaid: 0,
      qrMode: 'url',
      upiId: '',
      paymentLinkUrl: 'https://omnitool.worldsneed.com/tool/invoice-generator',
      bankDetails: 'Paid via Visa **** 4242 • Auth Code: 910482',
      notes: 'All digital & hardware items verified at counter.',
      terms: 'Returns accepted within 14 days with original receipt.',
      signatureType: 'none',
      signatureName: 'Cashier #04',
      signatureTitle: 'Store Manager',
      signatureDataUrl: '',
      from: {
        name: 'Metro Roast & Hardware Co.',
        tagline: 'Flagship Retail Counter #04',
        email: 'receipts@metroroast.co',
        phone: '+1 (512) 555-0188',
        taxId: 'TAX ID: TX-8492011',
        address: '412 South Congress Ave\nAustin, TX 78704',
        logoDataUrl: ''
      },
      to: {
        name: 'Walk-in Customer',
        contact: 'Order #88412',
        email: 'customer@example.com',
        phone: '',
        taxId: '',
        address: 'Paid at Counter • Terminal POS-04',
        shipAddress: ''
      },
      items: [
        { id: 'r1', description: 'Pro Ergonomic Mechanical Keyboard (65%)', hsn: 'SKU-401', qty: 1, unit: 'pcs', rate: 149.00, discountPct: 0, taxPct: 8.25 },
        { id: 'r2', description: 'USB-C Braided Studio Cable (2m)', hsn: 'SKU-118', qty: 2, unit: 'pcs', rate: 24.50, discountPct: 0, taxPct: 8.25 },
        { id: 'r3', description: 'Extended 2-Year Desk Care Warranty', hsn: 'SVC-02', qty: 1, unit: 'plan', rate: 29.00, discountPct: 0, taxPct: 8.25 }
      ]
    };
  }

  if (presetId === 'quote') {
    return {
      ...freedomDefaults,
      docType: 'quote',
      template: 'creative',
      paperSize: 'a4',
      accentColor: '#7c3aed',
      fontPair: 'sans',
      currency: 'EUR',
      invoiceNumber: 'QUO-2026-109',
      poNumber: 'RFP-EU-44',
      issueDate: todayIso(0),
      dueDate: todayIso(30),
      termsPreset: '30',
      status: 'Quote',
      stampOverride: 'none',
      taxMode: 'per-item',
      taxCalc: 'exclusive',
      globalTaxRate: 19,
      showHsn: false,
      showUnit: true,
      showItemDiscount: true,
      showShipTo: false,
      showAmountInWords: true,
      enableRoundOff: false,
      discountType: 'pct',
      discountValue: 5,
      shipping: 0,
      amountPaid: 0,
      qrMode: 'none',
      upiId: '',
      paymentLinkUrl: '',
      bankDetails: 'DE89 3704 0044 0532 0130 00 • BIC: COBADEFFXXX',
      notes: 'Scope valid for 30 days. 40% kickoff deposit upon acceptance.',
      terms: 'Milestone delivery across 4 sprints. Source repository transferred in full upon final milestone settlement.',
      signatureType: 'typed',
      signatureName: 'Marcus Weber',
      signatureTitle: 'Managing Partner',
      signatureDataUrl: '',
      from: {
        name: 'NordicCraft Digital GmbH',
        tagline: 'Design Systems & Web Engineering',
        email: 'hello@nordiccraft.de',
        phone: '+49 30 901820',
        taxId: 'USt-IdNr: DE319482011',
        address: 'Torstraße 112\n10119 Berlin, Germany',
        logoDataUrl: ''
      },
      to: {
        name: 'Klara Labs BV',
        contact: 'Sander De Vries, CTO',
        email: 'finance@klaralabs.eu',
        phone: '+31 20 794 0800',
        taxId: 'VAT: NL859201441B01',
        address: 'Herengracht 420\n1017 BZ Amsterdam, Netherlands',
        shipAddress: ''
      },
      items: [
        { id: 'q1', description: 'Brand & Design Token System Architecture', hsn: '', qty: 1, unit: 'sprint', rate: 3200, discountPct: 0, taxPct: 19 },
        { id: 'q2', description: 'Frontend Component Library (35 WCAG AA Components)', hsn: '', qty: 60, unit: 'hrs', rate: 110, discountPct: 10, taxPct: 19 },
        { id: 'q3', description: 'Performance Optimization & Lighthouse 99 Audit', hsn: '', qty: 1, unit: 'audit', rate: 1400, discountPct: 0, taxPct: 0 }
      ]
    };
  }

  // Default: 'freelance'
  return {
    ...freedomDefaults,
    docType: 'invoice',
    template: 'executive',
    paperSize: 'a4',
    accentColor: '#0284c7',
    fontPair: 'sans',
    currency: 'USD',
    invoiceNumber: 'INV-2026-001',
    poNumber: 'PO-9024',
    issueDate: todayIso(0),
    dueDate: todayIso(15),
    termsPreset: '15',
    status: 'Partial',
    stampOverride: 'auto',
    taxMode: 'single',
    taxCalc: 'exclusive',
    globalTaxRate: 8,
    showHsn: true,
    showUnit: true,
    showItemDiscount: true,
    showShipTo: false,
    showAmountInWords: true,
    enableRoundOff: false,
    discountType: 'pct',
    discountValue: 5,
    shipping: 0,
    amountPaid: 500,
    qrMode: 'url',
    upiId: '',
    paymentLinkUrl: 'https://omnitool.worldsneed.com/plans',
    bankDetails: 'Silicon Valley Commercial Bank\nRouting: 121140399 • Account: 8839201944\nPayPal / Wire: billing@apexstudio.io',
    notes: 'Thank you for your business! All deliverables have been pushed to main.',
    terms: 'Payment is due within 15 days of invoice date. Please quote invoice # on wire transfer.',
    signatureType: 'typed',
    signatureName: 'Jordan Lee',
    signatureTitle: 'Principal Consultant',
    signatureDataUrl: '',
    from: baseFrom,
    to: baseTo,
    items: [
      { id: 'f1', description: 'Full-Stack Web Application Engineering & API Layer', hsn: 'DEV-101', qty: 32, unit: 'hrs', rate: 95, discountPct: 0, taxPct: 8 },
      { id: 'f2', description: 'Responsive UI/UX Polish & Accessibility Remediation', hsn: 'DES-204', qty: 14, unit: 'hrs', rate: 85, discountPct: 10, taxPct: 8 },
      { id: 'f3', description: 'Cloudflare Edge Caching & Performance Tuning', hsn: 'INF-302', qty: 1, unit: 'pkg', rate: 650, discountPct: 0, taxPct: 8 }
    ]
  };
}

// Script loader helper (reuses browser globals cleanly)
function loadScriptOnce(globalName, srcUrl) {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window[globalName]) return Promise.resolve(window[globalName]);
  return new Promise((resolve, reject) => {
    const existing = Array.from(document.querySelectorAll('script')).find(s => s.src === srcUrl);
    if (existing) {
      existing.addEventListener('load', () => resolve(window[globalName]));
      existing.addEventListener('error', () => reject(new Error(`Failed to load ${globalName}`)));
      return;
    }
    const sc = document.createElement('script');
    sc.src = srcUrl;
    sc.async = true;
    sc.onload = () => window[globalName] ? resolve(window[globalName]) : reject(new Error(`${globalName} undefined`));
    sc.onerror = () => reject(new Error(`Could not load ${srcUrl}`));
    document.head.appendChild(sc);
  });
}

function loadImageElement(src) {
  if (!src || typeof Image === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(ctx, text, maxW) {
  const paragraphs = String(text ?? '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  for (const p of paragraphs) {
    if (!p.trim()) { out.push(''); continue; }
    const words = p.split(/(\s+)/);
    let line = '';
    for (const part of words) {
      const cand = line + part;
      if (ctx.measureText(cand).width <= maxW) {
        line = cand;
      } else {
        if (line.trim()) out.push(line.trimEnd());
        if (ctx.measureText(part.trimStart()).width > maxW) {
          let chunk = '';
          for (const ch of part.trimStart()) {
            if (ctx.measureText(chunk + ch).width > maxW && chunk) { out.push(chunk); chunk = ch; }
            else chunk += ch;
          }
          line = chunk;
        } else {
          line = part.trimStart();
        }
      }
    }
    if (line.trim()) out.push(line.trimEnd());
  }
  return out;
}

// High-DPI Multi-Page Canvas Renderer (Used for crisp PNG & multi-page Vector/Raster PDF export)
async function renderInvoiceCanvases(state, totals, options = {}) {
  const scale = options.scale || 2;
  const isThermal = state.template === 'thermal';
  const paperSize = options.paperSize || state.paperSize || 'a4';
  const pageW = isThermal ? 420 : (paperSize === 'letter' ? 816 : 794);
  const pageH = isThermal ? 1200 : (paperSize === 'letter' ? 1056 : 1123);
  const marginX = isThermal ? 22 : 44;
  const marginY = isThermal ? 22 : 40;
  const innerW = pageW - marginX * 2;
  const docMeta = DOC_TYPES[state.docType] || DOC_TYPES.invoice;
  const docCopy = resolveDocCopy(state);
  const docTitle = resolveDocTitle(state, docCopy);
  const billLabel = docCopy.billLabels[state.docType] || docMeta.billLabel;
  const ctaVerb = docCopy.ctaVerbs[state.docType] || docMeta.ctaVerb;
  const qtyColLabel = state.docType === 'po' ? (docCopy.qtyCols.po || docMeta.qtyCol) : (docCopy.qtyCols.default || docMeta.qtyCol);
  const customTaxLabel = resolveTaxLabel(state, docCopy);
  const curCfg = resolveCurrencyConfig(state);
  const accent = state.accentColor || '#0284c7';
  const fontFam = state.fontPair === 'mono'
    ? "'JetBrains Mono', monospace"
    : (state.fontPair === 'serif' ? "Georgia, 'Times New Roman', serif" : "'Plus Jakarta Sans', system-ui, sans-serif");

  const logoImg = await loadImageElement(state.from?.logoDataUrl);
  const sigImg = state.signatureType === 'draw' || state.signatureType === 'upload'
    ? await loadImageElement(state.signatureDataUrl)
    : null;

  let qrMatrix = null;
  const qrPayload = buildPaymentUri(state, totals);
  if (qrPayload) {
    try {
      if (typeof window !== 'undefined' && window.OmniQRCode?.generate) {
        qrMatrix = window.OmniQRCode.generate(qrPayload, 'M', 1);
      } else {
        const mod = await import('./qr-generator.js');
        const qrGen = mod.QRCode || (typeof window !== 'undefined' ? window.OmniQRCode : null);
        if (qrGen?.generate) qrMatrix = qrGen.generate(qrPayload, 'M', 1);
      }
    } catch (_) {}
  }

  const probe = document.createElement('canvas').getContext('2d');

  const showHsn = !isThermal && state.showHsn;
  const showDisc = !isThermal && state.showItemDiscount;
  const showTaxCol = !isThermal && state.taxMode !== 'none';
  const fixedCols = isThermal
    ? [
        { key: 'desc', label: docCopy.itemCol, align: 'left', w: innerW * 0.46 },
        { key: 'qty', label: docCopy.qtyShort, align: 'right', w: innerW * 0.14 },
        { key: 'rate', label: docCopy.priceCol, align: 'right', w: innerW * 0.19 },
        { key: 'total', label: docCopy.amtShort, align: 'right', w: innerW * 0.21 }
      ]
    : (() => {
        const cols = [{ key: 'desc', label: docCopy.description, align: 'left', w: 0 }];
        let used = 0;
        if (showHsn) { cols.push({ key: 'hsn', label: docCopy.hsnCol, align: 'left', w: 72 }); used += 72; }
        cols.push({ key: 'qty', label: qtyColLabel, align: 'right', w: 66 }); used += 66;
        cols.push({ key: 'rate', label: docCopy.rate, align: 'right', w: 86 }); used += 86;
        if (showDisc) { cols.push({ key: 'disc', label: docCopy.disc, align: 'right', w: 54 }); used += 54; }
        if (showTaxCol) { cols.push({ key: 'tax', label: customTaxLabel.slice(0, 8), align: 'right', w: 56 }); used += 56; }
        cols.push({ key: 'total', label: docCopy.amount, align: 'right', w: 98 }); used += 98;
        cols[0].w = Math.max(150, innerW - used);
        return cols;
      })();

  const rowMetas = totals.lines.map((l, idx) => {
    probe.font = `600 ${isThermal ? 11 : 12}px ${fontFam}`;
    const descLines = wrapCanvasText(probe, l.description || `Item ${idx + 1}`, fixedCols[0].w - 14);
    const h = Math.max(isThermal ? 24 : 30, descLines.length * (isThermal ? 14 : 16) + 12);
    return { line: l, idx, descLines, h };
  });

  // Pre-measure first page header & summary footer requirements for accurate unclipped pagination
  const shipActive = !isThermal && state.showShipTo && Boolean(String(state.to?.shipAddress || '').trim());
  const showHsnBox = !isThermal && state.showHsn && totals.hsnSummary?.length > 0 && ['gst-cgst-sgst', 'gst-igst'].includes(state.taxMode);
  const totalsW = isThermal ? innerW : Math.min(286, innerW * 0.44);
  const leftBlockW = isThermal ? innerW : (innerW - totalsW - 24);
  const isDarkHeader = state.template === 'executive';

  const colBW = innerW * 0.34;
  probe.font = `500 10.5px ${fontFam}`;
  const preFromBlock = wrapCanvasText(probe, `${state.from?.address || ''}\n${state.from?.email || ''}${state.from?.phone ? ' • ' + state.from.phone : ''}`, innerW * 0.31).filter(Boolean);
  probe.font = `700 12px ${fontFam}`;
  const preToNameLines = wrapCanvasText(probe, state.to?.name || 'Client Name', colBW).slice(0, 2);
  probe.font = `500 10.5px ${fontFam}`;
  const toExtraStr = [state.to?.contact, state.to?.taxId, state.to?.address, state.to?.email || state.to?.phone].filter(Boolean).join('\n');
  const preToBlock = wrapCanvasText(probe, toExtraStr, colBW).filter(Boolean);
  probe.font = `500 10px ${fontFam}`;
  const preShipLines = shipActive ? wrapCanvasText(probe, state.to.shipAddress, colBW).filter(Boolean) : [];

  const headerTopY = isDarkHeader ? 138 : 122;
  const estAY = headerTopY + 15 + preFromBlock.length * 14;
  const estBY = headerTopY + 15 + preToNameLines.length * 15 + preToBlock.length * 14 + (shipActive ? (16 + preShipLines.length * 13) : 0);
  const estMY = headerTopY + 17 * (state.docType !== 'receipt' ? 4 : 3) + (state.reverseCharge ? 16 : 0);
  const firstHeaderBase = Math.max(estAY, estBY, estMY) + 18;
  const contHeaderBase = 36 + 32;

  probe.font = `600 9.5px ${fontFam}`;
  const wordsLines = (state.showAmountInWords && !isThermal) ? wrapCanvasText(probe, numberToWords(totals.grandTotal, state), leftBlockW - 20) : [];
  probe.font = `500 9.5px ${fontFam}`;
  const bankLinesAll = state.bankDetails ? wrapCanvasText(probe, state.bankDetails, isThermal ? innerW : leftBlockW) : [];
  const combinedNotesStr = `${state.notes || ''}${state.notes && state.terms ? '\n' : ''}${state.terms || ''}`;
  const notesLinesAll = combinedNotesStr.trim() ? wrapCanvasText(probe, combinedNotesStr, isThermal ? innerW : innerW * 0.62) : [];

  const measureFooterH = () => {
    let tH = 18;
    if (totals.globalDiscountAmount > 0) tH += 18;
    if (state.taxMode === 'gst-cgst-sgst' && totals.totalTax > 0) tH += 36;
    else if (totals.totalTax > 0) tH += 18;
    if (totals.shipping > 0) tH += 18;
    if (totals.roundOff !== 0) tH += 18;
    tH += 38;
    if (totals.tdsAmount > 0) tH += 18;
    if (state.docType !== 'receipt' && (totals.amountPaid > 0 || totals.tdsAmount > 0)) tH += 44;
    if (!isThermal && state.signatureType !== 'none' && (sigImg || state.signatureName)) tH += 84;

    let lH = 0;
    if (wordsLines.length > 0) lH += Math.max(46, 24 + wordsLines.length * 12) + 10;
    if (qrMatrix) lH += 90;
    if (bankLinesAll.length > 0 && !isThermal) lH += 22 + bankLinesAll.length * 13;
    const hsnH = showHsnBox ? (42 + totals.hsnSummary.length * 20) : 0;
    const notesH = notesLinesAll.length > 0 ? (26 + notesLinesAll.length * 13) : 0;
    return 18 + Math.max(tH, lH) + hsnH + notesH + 22;
  };

  const footerNeededH = measureFooterH();
  const thH = isThermal ? 24 : 30;

  const pages = [];
  if (isThermal) {
    pages.push({ rows: rowMetas, isFirst: true, isLast: true });
  } else {
    let curIdx = 0;
    while (curIdx < rowMetas.length || pages.length === 0) {
      const isFirst = pages.length === 0;
      const startY = (isFirst ? firstHeaderBase : contHeaderBase) + thH;
      const bottomLimit = pageH - 36;
      const chunk = [];
      let yCursor = startY;
      while (curIdx < rowMetas.length) {
        const rm = rowMetas[curIdx];
        if (chunk.length > 0 && yCursor + rm.h > bottomLimit) break;
        chunk.push(rm);
        yCursor += rm.h;
        curIdx++;
      }
      pages.push({ rows: chunk, isFirst, isLast: false, endY: yCursor });
      if (curIdx >= rowMetas.length) break;
    }
    const lastPage = pages[pages.length - 1];
    if (lastPage.endY + footerNeededH <= pageH - 34) {
      lastPage.isLast = true;
    } else {
      pages.push({ rows: [], isFirst: false, isLast: true, endY: contHeaderBase });
    }
  }

  return pages.map((pg, pgIdx) => {
    let dynamicThermalH = pageH;
    if (isThermal) {
      probe.font = `500 10px ${fontFam}`;
      const fromExtraLines = wrapCanvasText(probe, `${state.from?.address || ''}\n${state.from?.phone || ''} ${state.from?.taxId || ''}`, innerW - 12).filter(Boolean).length;
      const headerEst = 96 + (logoImg ? 44 : 0) + fromExtraLines * 13 + (state.to?.name ? 15 : 0);
      const rowsSum = rowMetas.reduce((s, r) => s + r.h, 0);
      let summaryEst = 24 + 18 + 34;
      if (totals.globalDiscountAmount > 0) summaryEst += 18;
      if (totals.totalTax > 0) summaryEst += 18;
      if (totals.shipping > 0) summaryEst += 18;
      if (totals.roundOff !== 0) summaryEst += 18;
      if (totals.tdsAmount > 0) summaryEst += 18;
      if (state.docType !== 'receipt' && (totals.amountPaid > 0 || totals.tdsAmount > 0)) summaryEst += 42;
      const qrEst = qrMatrix ? 96 : 0;
      const bankEst = bankLinesAll.length > 0 ? (24 + bankLinesAll.length * 13) : 0;
      const notesEst = notesLinesAll.length > 0 ? (26 + notesLinesAll.length * 13) : 0;
      dynamicThermalH = Math.max(460, headerEst + thH + rowsSum + summaryEst + qrEst + bankEst + notesEst + 64);
    }
    const targetH = isThermal ? dynamicThermalH : pageH;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(pageW * scale);
    canvas.height = Math.round(targetH * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageW, targetH);

    if (!isThermal) {
      if (state.template === 'executive') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, pageW, 118);
        ctx.fillStyle = accent;
        ctx.fillRect(0, 115, pageW, 4);
      } else if (state.template === 'creative') {
        ctx.fillStyle = accent;
        ctx.fillRect(0, 0, 10, targetH);
      } else {
        ctx.fillStyle = accent;
        ctx.fillRect(0, 0, pageW, 6);
      }
    }

    let y = isThermal ? 24 : 36;

    if (pg.isFirst) {
      if (isThermal) {
        ctx.textAlign = 'center';
        let ty = y;
        if (logoImg) {
          const lw = Math.min(80, logoImg.width * (36 / Math.max(1, logoImg.height)));
          ctx.drawImage(logoImg, (pageW - lw) / 2, ty, lw, 36);
          ty += 44;
        }
        ctx.fillStyle = '#0f172a';
        ctx.font = `800 15px ${fontFam}`;
        wrapCanvasText(ctx, state.from?.name || 'Business Name', innerW - 12).slice(0, 2).forEach(ln => {
          ctx.fillText(ln, pageW / 2, ty + 14);
          ty += 18;
        });
        ty += 4;
        ctx.fillStyle = '#475569';
        ctx.font = `500 10px ${fontFam}`;
        const fromLines = wrapCanvasText(ctx, `${state.from?.address || ''}\n${state.from?.phone || ''} ${state.from?.taxId || ''}`, innerW - 12);
        fromLines.forEach(ln => { if (ln) { ctx.fillText(ln, pageW / 2, ty + 10); ty += 13; } });

        ty += 8;
        ctx.strokeStyle = '#cbd5e1';
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(marginX, ty); ctx.lineTo(pageW - marginX, ty); ctx.stroke();
        ctx.setLineDash([]);
        ty += 16;

        const localizedStatus = docCopy.statusLabels[totals.effectiveStatus] || totals.effectiveStatus;
        ctx.fillStyle = '#0f172a';
        ctx.font = `800 13px ${fontFam}`;
        ctx.fillText(docTitle, pageW / 2, ty);
        ty += 16;
        ctx.font = `500 10px ${fontFam}`;
        ctx.fillStyle = '#334155';
        ctx.fillText(`#${state.invoiceNumber || ''} • ${state.issueDate || ''} • ${localizedStatus}`, pageW / 2, ty);
        ty += 16;
        if (state.to?.name) {
          ctx.fillText(`${docCopy.customer}: ${state.to.name}`, pageW / 2, ty);
          ty += 15;
        }
        ctx.textAlign = 'left';
        y = ty + 8;
      } else {
        const leftY = y;
        let textX = marginX;
        let logoWUsed = 0;
        if (logoImg) {
          const maxLogoH = 54;
          const lw = Math.min(125, logoImg.width * (maxLogoH / Math.max(1, logoImg.height)));
          ctx.drawImage(logoImg, marginX, leftY, lw, maxLogoH);
          textX += lw + 14;
          logoWUsed = lw + 14;
        }
        ctx.font = `800 24px ${fontFam}`;
        const rawTitleW = ctx.measureText(docTitle).width;
        const titleFontPx = rawTitleW > 260 ? 18 : (rawTitleW > 210 ? 20 : 24);
        ctx.font = `800 ${titleFontPx}px ${fontFam}`;
        const titleW = Math.max(150, ctx.measureText(docTitle).width);
        const leftMaxW = Math.max(170, innerW - logoWUsed - titleW - 24);

        ctx.fillStyle = isDarkHeader ? '#ffffff' : '#0f172a';
        ctx.font = `800 18px ${fontFam}`;
        const nameLines = wrapCanvasText(ctx, state.from?.name || 'Your Business Name', leftMaxW).slice(0, 2);
        let nameCursor = leftY + 18;
        nameLines.forEach(ln => {
          ctx.fillText(ln, textX, nameCursor);
          nameCursor += 20;
        });
        if (state.from?.tagline) {
          ctx.fillStyle = isDarkHeader ? '#cbd5e1' : '#64748b';
          ctx.font = `500 10.5px ${fontFam}`;
          const tagLn = wrapCanvasText(ctx, state.from.tagline, leftMaxW)[0] || '';
          ctx.fillText(tagLn, textX, nameCursor - 2);
          nameCursor += 15;
        }
        if (state.from?.taxId) {
          ctx.fillStyle = isDarkHeader ? '#38bdf8' : accent;
          ctx.font = `700 10.5px ${fontFam}`;
          const tidLn = wrapCanvasText(ctx, state.from.taxId, leftMaxW)[0] || '';
          ctx.fillText(tidLn, textX, nameCursor);
        }

        // Right Document Title & Number
        ctx.textAlign = 'right';
        ctx.fillStyle = isDarkHeader ? '#ffffff' : accent;
        ctx.font = `800 ${titleFontPx}px ${fontFam}`;
        ctx.fillText(docTitle, pageW - marginX, leftY + 24);
        ctx.fillStyle = isDarkHeader ? '#e2e8f0' : '#334155';
        ctx.font = `700 12.5px ${fontFam}`;
        ctx.fillText(`#${state.invoiceNumber || 'INV-001'}`, pageW - marginX, leftY + 44);
        if (state.poNumber) {
          ctx.fillStyle = isDarkHeader ? '#94a3b8' : '#64748b';
          ctx.font = `500 10.5px ${fontFam}`;
          ctx.fillText(`${docCopy.poRef}: ${state.poNumber}`, pageW - marginX, leftY + 60);
        }
        ctx.textAlign = 'left';

        y = isDarkHeader ? 138 : 122;

        const colA = marginX;
        const colB = marginX + innerW * 0.34;
        const colC = pageW - marginX;

        ctx.fillStyle = '#64748b';
        ctx.font = `700 9.5px ${fontFam}`;
        ctx.fillText(docCopy.from.toUpperCase(), colA, y);
        ctx.fillText(billLabel.toUpperCase(), colB, y);

        let aY = y + 15;
        ctx.fillStyle = '#334155';
        ctx.font = `500 10.5px ${fontFam}`;
        preFromBlock.forEach(ln => { ctx.fillText(ln, colA, aY); aY += 14; });

        let bY = y + 15;
        ctx.fillStyle = '#0f172a';
        ctx.font = `700 12px ${fontFam}`;
        preToNameLines.forEach(ln => {
          ctx.fillText(ln, colB, bY);
          bY += 15;
        });
        ctx.fillStyle = '#334155';
        ctx.font = `500 10.5px ${fontFam}`;
        preToBlock.forEach(ln => { ctx.fillText(ln, colB, bY); bY += 14; });
        if (shipActive) {
          bY += 4;
          ctx.fillStyle = '#64748b'; ctx.font = `700 9px ${fontFam}`;
          ctx.fillText(`${docCopy.shipTo.toUpperCase()}:`, colB, bY);
          bY += 12;
          ctx.fillStyle = '#334155'; ctx.font = `500 10px ${fontFam}`;
          preShipLines.forEach(ln => { ctx.fillText(ln, colB, bY); bY += 13; });
        }

        ctx.textAlign = 'right';
        let mY = y;
        const drawMetaPair = (lbl, val, highlight) => {
          ctx.fillStyle = '#64748b'; ctx.font = `600 10px ${fontFam}`;
          ctx.fillText(lbl, colC - 98, mY);
          ctx.fillStyle = highlight || '#0f172a'; ctx.font = `700 10.5px ${fontFam}`;
          ctx.fillText(val || '-', colC, mY);
          mY += 17;
        };
        const localizedStatus = docCopy.statusLabels[totals.effectiveStatus] || totals.effectiveStatus;
        drawMetaPair(`${docCopy.issueDate}:`, state.issueDate);
        if (state.docType !== 'receipt') drawMetaPair(`${docCopy.dueDate}:`, state.dueDate);
        drawMetaPair(`${docCopy.status}:`, localizedStatus, totals.effectiveStatus === 'Paid' ? '#059669' : accent);
        drawMetaPair(`${ctaVerb}:`, formatInvoiceMoney(state.docType === 'receipt' ? totals.netReceivable : totals.balanceDue, state), accent);
        if (state.reverseCharge) {
          ctx.fillStyle = '#0f172a'; ctx.font = `700 9px ${fontFam}`;
          ctx.fillText(docCopy.reverseCharge, colC, mY);
          mY += 16;
        }
        ctx.textAlign = 'left';

        y = Math.max(aY, bY, mY) + 18;
      }
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.font = `700 13px ${fontFam}`;
      ctx.fillText(`${docTitle} #${state.invoiceNumber} — ${docCopy.continuation}`, marginX, y + 14);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#64748b';
      ctx.font = `500 10.5px ${fontFam}`;
      ctx.fillText(docCopy.pageOf(pgIdx + 1, pages.length), pageW - marginX, y + 14);
      ctx.textAlign = 'left';
      y += 32;
    }

    if (pg.rows.length > 0) {
      // Table Header
      ctx.fillStyle = isThermal ? '#f1f5f9' : (state.template === 'gst' ? '#0f172a' : accent);
      ctx.fillRect(marginX, y, innerW, thH);
      ctx.fillStyle = isThermal ? '#0f172a' : '#ffffff';
      ctx.font = `700 ${isThermal ? 9.5 : 10.5}px ${fontFam}`;
      let cx = marginX;
      fixedCols.forEach((col, cIdx) => {
        if (state.template === 'gst' && cIdx > 0) {
          ctx.strokeStyle = 'rgba(255,255,255,0.25)';
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y + thH); ctx.stroke();
        }
        if (col.align === 'right') {
          ctx.textAlign = 'right';
          ctx.fillText(col.label, cx + col.w - 8, y + thH / 2 + 4);
        } else {
          ctx.textAlign = 'left';
          ctx.fillText(col.label, cx + 8, y + thH / 2 + 4);
        }
        cx += col.w;
      });
      ctx.textAlign = 'left';
      y += thH;

      // Table Rows
      pg.rows.forEach((rm, rIdx) => {
        const l = rm.line;
        if (rIdx % 2 === 1 && !isThermal) {
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(marginX, y, innerW, rm.h);
        }
        if (state.template === 'gst') {
          ctx.strokeStyle = '#cbd5e1';
          ctx.lineWidth = 0.8;
          ctx.strokeRect(marginX, y, innerW, rm.h);
        } else {
          ctx.strokeStyle = '#e2e8f0';
          ctx.lineWidth = 0.8;
          ctx.beginPath(); ctx.moveTo(marginX, y + rm.h); ctx.lineTo(marginX + innerW, y + rm.h); ctx.stroke();
        }

        let rx = marginX;
        fixedCols.forEach((col, cIdx) => {
          if (state.template === 'gst' && cIdx > 0) {
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineWidth = 0.8;
            ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx, y + rm.h); ctx.stroke();
          }
          ctx.fillStyle = '#0f172a';
          ctx.font = `500 ${isThermal ? 10.5 : 11}px ${fontFam}`;
          if (col.key === 'desc') {
            ctx.textAlign = 'left';
            rm.descLines.forEach((ln, li) => {
              ctx.fillText(ln, rx + 8, y + 17 + li * (isThermal ? 14 : 16));
            });
          } else {
            let valText = '';
            if (col.key === 'hsn') valText = l.hsn || '—';
            else if (col.key === 'qty') valText = state.showUnit && l.unit && !isThermal ? `${l.qty} ${l.unit}` : String(l.qty);
            else if (col.key === 'rate') valText = formatInvoiceMoney(l.rate, state);
            else if (col.key === 'disc') valText = l.discountPct ? `${l.discountPct}%` : '—';
            else if (col.key === 'tax') valText = l.taxPct ? `${l.taxPct}%` : '0%';
            else if (col.key === 'total') {
              ctx.font = `700 ${isThermal ? 10.5 : 11}px ${fontFam}`;
              valText = formatInvoiceMoney(l.lineTotal, state);
            }

            if (col.align === 'right') {
              ctx.textAlign = 'right';
              ctx.fillText(valText, rx + col.w - 8, y + 18);
            } else {
              ctx.textAlign = 'left';
              ctx.fillText(valText, rx + 8, y + 18);
            }
          }
          rx += col.w;
        });
        ctx.textAlign = 'left';
        y += rm.h;
      });
    }

    // Totals, HSN Summary, QR, Amount-in-Words, Notes & Signature on Final Page
    if (pg.isLast) {
      y += 16;
      const totalsX = isThermal ? marginX : (marginX + innerW - totalsW);

      let tY = y;
      const drawSummaryRow = (label, val, bold = false, color = '#0f172a', big = false) => {
        ctx.font = `${bold ? '800' : '500'} ${big ? 13.5 : 11}px ${fontFam}`;
        ctx.fillStyle = bold ? color : '#475569';
        ctx.textAlign = 'left';
        ctx.fillText(label, totalsX + (isThermal ? 0 : 8), tY + 12);
        ctx.fillStyle = color;
        ctx.textAlign = 'right';
        ctx.fillText(val, totalsX + totalsW - (isThermal ? 0 : 8), tY + 12);
        ctx.textAlign = 'left';
        tY += big ? 24 : 18;
      };

      drawSummaryRow(`${docCopy.subtotal}:`, formatInvoiceMoney(totals.displaySubtotal, state));
      if (totals.globalDiscountAmount > 0) {
        drawSummaryRow(`${docCopy.discount}:`, `-${formatInvoiceMoney(totals.globalDiscountAmount, state)}`, false, '#dc2626');
      }
      if (state.taxMode === 'gst-cgst-sgst' && totals.totalTax > 0) {
        drawSummaryRow('CGST:', formatInvoiceMoney(totals.cgstAmount, state));
        drawSummaryRow('SGST:', formatInvoiceMoney(totals.sgstAmount, state));
      } else if (state.taxMode === 'gst-igst' && totals.totalTax > 0) {
        drawSummaryRow('IGST:', formatInvoiceMoney(totals.igstAmount, state));
      } else if (totals.totalTax > 0) {
        drawSummaryRow(`${customTaxLabel}${state.taxCalc === 'inclusive' ? ` (${docCopy.includedShort})` : ''}:`, formatInvoiceMoney(totals.totalTax, state));
      }
      if (totals.shipping > 0) drawSummaryRow(`${docCopy.shipping}:`, formatInvoiceMoney(totals.shipping, state));
      if (totals.roundOff !== 0) drawSummaryRow(`${docCopy.roundOff}:`, formatInvoiceMoney(totals.roundOff, state));

      tY += 4;
      ctx.fillStyle = accent;
      ctx.fillRect(totalsX, tY - 2, totalsW, 28);
      ctx.fillStyle = '#ffffff';
      ctx.font = `800 13px ${fontFam}`;
      ctx.textAlign = 'left';
      ctx.fillText(`${docCopy.total}:`, totalsX + 10, tY + 16);
      ctx.textAlign = 'right';
      ctx.fillText(formatInvoiceMoney(totals.grandTotal, state), totalsX + totalsW - 10, tY + 16);
      ctx.textAlign = 'left';
      tY += 34;

      if (totals.tdsAmount > 0) {
        drawSummaryRow(`${docCopy.lessTds} (${totals.tdsRate}%):`, `-${formatInvoiceMoney(totals.tdsAmount, state)}`, false, '#dc2626');
      }
      if (state.docType !== 'receipt' && (totals.amountPaid > 0 || totals.tdsAmount > 0)) {
        if (totals.amountPaid > 0) {
          drawSummaryRow(`${docCopy.amountPaid}:`, `-${formatInvoiceMoney(totals.amountPaid, state)}`, true, '#059669');
        }
        drawSummaryRow(`${docCopy.balanceDue}:`, formatInvoiceMoney(totals.balanceDue, state), true, accent, true);
      }

      // Left column: Amount in Words + Payment QR + Bank Instructions (zero silent clipping)
      let lY = isThermal ? (tY + 10) : y;
      if (wordsLines.length > 0) {
        const boxH = Math.max(44, 24 + wordsLines.length * 12);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(marginX, lY, leftBlockW, boxH);
        ctx.strokeStyle = '#e2e8f0';
        ctx.strokeRect(marginX, lY, leftBlockW, boxH);
        ctx.fillStyle = '#64748b'; ctx.font = `700 9px ${fontFam}`;
        ctx.fillText(docCopy.amountInWords, marginX + 10, lY + 13);
        ctx.fillStyle = '#0f172a'; ctx.font = `600 9.5px ${fontFam}`;
        wordsLines.forEach((wLn, wi) => {
          ctx.fillText(wLn, marginX + 10, lY + 26 + wi * 12);
        });
        lY += boxH + 10;
      }

      if (qrMatrix) {
        const qrSize = 76;
        const qrX = isThermal ? (pageW - qrSize) / 2 : marginX;
        const modules = qrMatrix.modules;
        const n = modules.length;
        const cell = (qrSize - 8) / n;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(qrX, lY, qrSize, qrSize);
        ctx.strokeStyle = '#cbd5e1';
        ctx.strokeRect(qrX, lY, qrSize, qrSize);
        ctx.fillStyle = '#0f172a';
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            if (modules[r][c]) ctx.fillRect(qrX + 4 + c * cell, lY + 4 + r * cell, cell, cell);
          }
        }
        if (!isThermal) {
          ctx.fillStyle = '#0f172a'; ctx.font = `700 10.5px ${fontFam}`;
          ctx.fillText(state.qrMode === 'upi' ? docCopy.scanUpi : docCopy.scanUrl, qrX + qrSize + 12, lY + 20);
          ctx.fillStyle = '#475569'; ctx.font = `500 9.5px ${fontFam}`;
          const qrSub = wrapCanvasText(ctx, state.qrMode === 'upi' ? (state.upiId || '') : (state.paymentLinkUrl || ''), leftBlockW - qrSize - 16);
          qrSub.slice(0, 3).forEach((ln, i) => ctx.fillText(ln, qrX + qrSize + 12, lY + 35 + i * 13));
        }
        lY += qrSize + 14;
      }

      if (bankLinesAll.length > 0) {
        ctx.fillStyle = '#475569'; ctx.font = `700 9.5px ${fontFam}`;
        ctx.fillText(docCopy.paymentInstructions, marginX, lY + 10);
        lY += 16;
        ctx.font = `500 9.5px ${fontFam}`;
        bankLinesAll.forEach(ln => {
          ctx.fillText(ln, marginX, lY + 8); lY += 13;
        });
        lY += 6;
      }

      // GST HSN/SAC Tax Summary Table (if active)
      let bottomY = Math.max(lY, tY) + 10;
      if (showHsnBox) {
        ctx.fillStyle = '#0f172a'; ctx.font = `700 9.5px ${fontFam}`;
        ctx.fillText(docCopy.hsnSummaryTitle.toUpperCase(), marginX, bottomY + 10);
        bottomY += 16;
        const isSplit = state.taxMode === 'gst-cgst-sgst';
        const hCols = isSplit
          ? [
              { label: docCopy.hsnCol, w: innerW * 0.22, align: 'left' },
              { label: docCopy.taxableVal, w: innerW * 0.24, align: 'right' },
              { label: docCopy.rate, w: innerW * 0.12, align: 'right' },
              { label: 'CGST', w: innerW * 0.14, align: 'right' },
              { label: 'SGST', w: innerW * 0.14, align: 'right' },
              { label: docCopy.totalTax, w: innerW * 0.14, align: 'right' }
            ]
          : [
              { label: docCopy.hsnCol, w: innerW * 0.28, align: 'left' },
              { label: docCopy.taxableVal, w: innerW * 0.30, align: 'right' },
              { label: 'IGST %', w: innerW * 0.16, align: 'right' },
              { label: 'IGST Amount', w: innerW * 0.26, align: 'right' }
            ];
        ctx.fillStyle = '#f1f5f9';
        ctx.fillRect(marginX, bottomY, innerW, 20);
        ctx.strokeStyle = '#cbd5e1';
        ctx.strokeRect(marginX, bottomY, innerW, 20);
        ctx.fillStyle = '#334155'; ctx.font = `700 9px ${fontFam}`;
        let hx = marginX;
        hCols.forEach(hc => {
          ctx.textAlign = hc.align;
          ctx.fillText(hc.label, hc.align === 'right' ? hx + hc.w - 6 : hx + 6, bottomY + 13);
          hx += hc.w;
        });
        ctx.textAlign = 'left';
        bottomY += 20;

        totals.hsnSummary.forEach(hr => {
          ctx.strokeStyle = '#e2e8f0';
          ctx.strokeRect(marginX, bottomY, innerW, 19);
          ctx.fillStyle = '#0f172a'; ctx.font = `500 9.5px ${fontFam}`;
          const vals = isSplit
            ? [hr.hsn, formatInvoiceMoney(hr.taxable, state), `${hr.rate}%`, formatInvoiceMoney(hr.tax / 2, state), formatInvoiceMoney(hr.tax / 2, state), formatInvoiceMoney(hr.tax, state)]
            : [hr.hsn, formatInvoiceMoney(hr.taxable, state), `${hr.rate}%`, formatInvoiceMoney(hr.tax, state)];
          let rx = marginX;
          hCols.forEach((hc, idx) => {
            ctx.textAlign = hc.align;
            ctx.fillText(vals[idx], hc.align === 'right' ? rx + hc.w - 6 : rx + 6, bottomY + 13);
            rx += hc.w;
          });
          ctx.textAlign = 'left';
          bottomY += 19;
        });
        bottomY += 10;
      }

      if (notesLinesAll.length > 0) {
        ctx.fillStyle = '#0f172a'; ctx.font = `700 9.5px ${fontFam}`;
        ctx.fillText(docCopy.notesTerms, marginX, bottomY + 10);
        bottomY += 16;
        ctx.fillStyle = '#475569'; ctx.font = `500 9.5px ${fontFam}`;
        notesLinesAll.forEach(ln => {
          ctx.fillText(ln, marginX, bottomY + 8); bottomY += 13;
        });
      }

      if (!isThermal && state.signatureType !== 'none' && (sigImg || state.signatureName)) {
        const sigX = pageW - marginX - 180;
        const sigY = Math.min(targetH - 96, Math.max(tY + 12, bottomY - 58));
        if (sigImg) {
          ctx.drawImage(sigImg, sigX + 20, sigY, 140, 44);
        } else if (state.signatureName) {
          ctx.fillStyle = '#0f172a';
          ctx.font = 'italic 22px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(state.signatureName, sigX + 90, sigY + 34);
          ctx.textAlign = 'left';
        }
        ctx.strokeStyle = '#94a3b8';
        ctx.beginPath(); ctx.moveTo(sigX, sigY + 48); ctx.lineTo(sigX + 180, sigY + 48); ctx.stroke();
        ctx.fillStyle = '#475569'; ctx.font = `700 9.5px ${fontFam}`;
        ctx.textAlign = 'center';
        ctx.fillText(state.signatureTitle || docCopy.authorizedSig, sigX + 90, sigY + 62);
        ctx.textAlign = 'left';
      }

      const rawStamp = state.stampOverride === 'auto'
        ? (totals.effectiveStatus === 'Paid' ? 'PAID' : (state.status === 'Overdue' ? 'OVERDUE' : ''))
        : (state.stampOverride !== 'none' ? state.stampOverride : '');
      const activeStamp = rawStamp ? (docCopy.stamps[rawStamp] || rawStamp) : '';
      if (activeStamp && !isThermal) {
        ctx.save();
        ctx.translate(pageW - 140, Math.min(tY - 30, targetH - 180));
        ctx.rotate(-0.26);
        const stColor = rawStamp === 'PAID' ? 'rgba(5, 150, 105, 0.25)' : 'rgba(220, 38, 38, 0.22)';
        ctx.strokeStyle = stColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(-72, -24, 144, 48);
        ctx.fillStyle = stColor;
        ctx.font = `900 24px ${fontFam}`;
        ctx.textAlign = 'center';
        ctx.fillText(activeStamp, 0, 9);
        ctx.restore();
      }
    }

    // White-label footer (zero forced branding; user-controlled text + multi-page numbering)
    ctx.fillStyle = '#94a3b8';
    ctx.font = `500 9px ${fontFam}`;
    if (state.showFooterNote && String(state.customFooterText || '').trim()) {
      ctx.fillText(String(state.customFooterText).trim(), marginX, targetH - 16);
    }
    if (!isThermal && pages.length > 1) {
      ctx.textAlign = 'right';
      ctx.fillText(docCopy.pageOf(pgIdx + 1, pages.length), pageW - marginX, targetH - 16);
      ctx.textAlign = 'left';
    }

    return canvas;
  });
}

function triggerDownload(blob, filename) {
  if (typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function' || typeof document === 'undefined') return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body?.appendChild?.(a);
  a.click();
  a.remove?.();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const TRANSPARENT_PX = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function downscaleImageDataUrl(rawUrl, maxDim = 480) {
  if (!rawUrl || typeof document === 'undefined' || typeof Image === 'undefined') return Promise.resolve(rawUrl);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        if (!w || !h || (w <= maxDim && h <= maxDim)) {
          resolve(rawUrl);
          return;
        }
        const ratio = Math.min(maxDim / w, maxDim / h);
        const cw = Math.max(1, Math.round(w * ratio));
        const ch = Math.max(1, Math.round(h * ratio));
        const c = document.createElement('canvas');
        c.width = cw;
        c.height = ch;
        const ctx = c.getContext('2d');
        if (!ctx) { resolve(rawUrl); return; }
        ctx.drawImage(img, 0, 0, cw, ch);
        resolve(c.toDataURL('image/png'));
      } catch (_) {
        resolve(rawUrl);
      }
    };
    img.onerror = () => resolve(rawUrl);
    img.src = rawUrl;
  });
}

export default {
  id: 'invoice-generator',
  name: 'Invoice, Receipt & Tax Quote Studio',

  state: null,
  activeLeftTab: 'details',
  previewZoomed: false,
  _activeQrDataUrl: '',
  _sigDrawing: false,

  renderUI() {
    return `
      <div class="tool-content-layout split-view">
        <!-- LEFT PANEL: Invoice Details, Line Items, Tax, Styling & Local Vault -->
        <div class="tool-panel">
          <div class="panel-header" style="flex-wrap: wrap; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="inv-badge-pill">Pro Finance</span>
              <h3 style="margin: 0;">Invoice &amp; Receipt Studio</h3>
            </div>
            <div style="display: flex; gap: 6px; flex-wrap: wrap; width: 100%; margin-top: 4px;" id="inv-left-tabs">
              <button type="button" class="keyboard-tab active" data-inv-tab="details" style="font-size: 11.5px; padding: 4px 10px;">🧾 Details</button>
              <button type="button" class="keyboard-tab" data-inv-tab="items" style="font-size: 11.5px; padding: 4px 10px;">📦 Items &amp; Tax</button>
              <button type="button" class="keyboard-tab" data-inv-tab="style" style="font-size: 11.5px; padding: 4px 10px;">🎨 Style, QR &amp; Sign</button>
              <button type="button" class="keyboard-tab" data-inv-tab="saved" style="font-size: 11.5px; padding: 4px 10px;">💾 Saved Vault</button>
            </div>
          </div>

          <!-- TAB 1: DETAILS (PRESETS, META, FROM, BILL TO) -->
          <div id="inv-tab-details" class="tab-control-panel" style="display: flex; flex-direction: column; gap: 12px;">
            <div class="inv-preset-bar" style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
              <span style="font-size: 11px; color: var(--text-muted); font-weight: 700;">Quick Start:</span>
              <button type="button" class="tool-btn secondary inv-preset-btn" data-preset="freelance" style="font-size: 11px; padding: 3px 9px;">💼 SaaS / Freelance</button>
              <button type="button" class="tool-btn secondary inv-preset-btn" data-preset="gst" style="font-size: 11px; padding: 3px 9px;">🇮🇳 GST Invoice</button>
              <button type="button" class="tool-btn secondary inv-preset-btn" data-preset="receipt" style="font-size: 11px; padding: 3px 9px;">🛍️ POS Receipt</button>
              <button type="button" class="tool-btn secondary inv-preset-btn" data-preset="quote" style="font-size: 11px; padding: 3px 9px;">📐 Euro Quote</button>
            </div>

            <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
              <div class="form-group">
                <label for="inv-doc-type" style="font-size: 11.5px;">Document Type</label>
                <select id="inv-doc-type" class="form-select">
                  ${Object.entries(DOC_TYPES).map(([k, m]) => `<option value="${k}">${escapeHtml(m.title)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="inv-currency" style="font-size: 11.5px;">Currency &amp; Locale</label>
                <select id="inv-currency" class="form-select">
                  ${Object.values(CURRENCY_CONFIG).map(c => `<option value="${c.code}">${escapeHtml(c.label)}</option>`).join('')}
                  <option value="CUSTOM">Custom Currency (Symbol / Code)</option>
                </select>
              </div>
            </div>

            <div id="inv-custom-cur-wrap" class="inv-vault-box" style="display: none; padding: 10px;">
              <div class="inv-meta-grid-4">
                <div class="form-group">
                  <label for="inv-cur-symbol" style="font-size: 10.5px;">Symbol</label>
                  <input type="text" id="inv-cur-symbol" class="form-input" style="font-size: 12px;" placeholder="R$, ₦, zł">
                </div>
                <div class="form-group">
                  <label for="inv-cur-code" style="font-size: 10.5px;">ISO Code</label>
                  <input type="text" id="inv-cur-code" class="form-input" style="font-size: 12px; text-transform: uppercase;" placeholder="BRL">
                </div>
                <div class="form-group">
                  <label for="inv-cur-decimals" style="font-size: 10.5px;">Decimals</label>
                  <select id="inv-cur-decimals" class="form-select" style="font-size: 12px;">
                    <option value="2">2 (0.00)</option>
                    <option value="0">0 (Whole)</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="inv-cur-major" style="font-size: 10.5px;">Word Unit</label>
                  <input type="text" id="inv-cur-major" class="form-input" style="font-size: 12px;" placeholder="Reais / Units">
                </div>
              </div>
            </div>

            <div class="form-row" style="display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 10px;">
              <div class="form-group">
                <label for="inv-doc-lang" style="font-size: 11.5px;">Document Language</label>
                <select id="inv-doc-lang" class="form-select" style="font-size: 12px;">
                  <option value="en">English (Document Output)</option>
                  <option value="es">Español (Documento)</option>
                  <option value="pt">Português (Documento)</option>
                  <option value="de">Deutsch (Dokument)</option>
                  <option value="fr">Français (Document)</option>
                </select>
              </div>
              <div class="form-group">
                <label for="inv-custom-title" style="font-size: 11.5px;">Custom Title Override</label>
                <input type="text" id="inv-custom-title" class="form-input" style="font-size: 12px;" placeholder="Auto (or e.g. Statement, Retainer)">
              </div>
            </div>

            <style id="inv-studio-scoped-css">
              .tool-panel:has(#inv-left-tabs) {
                overflow-x: hidden;
              }
              .inv-badge-pill {
                display: inline-flex;
                align-items: center;
                padding: 3px 9px;
                border-radius: 999px;
                font-size: 10.5px;
                font-weight: 800;
                letter-spacing: 0.4px;
                text-transform: uppercase;
                background: rgba(16, 185, 129, 0.14);
                color: #34d399;
                border: 1px solid rgba(16, 185, 129, 0.35);
                white-space: nowrap;
              }
              [data-theme="light"] .inv-badge-pill {
                background: rgba(5, 150, 105, 0.1);
                color: #047857;
                border-color: rgba(5, 150, 105, 0.3);
              }
              [data-theme="light"] #inv-left-tabs .keyboard-tab {
                color: #334155 !important;
                background: rgba(15, 23, 42, 0.04);
                border-color: rgba(15, 23, 42, 0.14);
              }
              [data-theme="light"] #inv-left-tabs .keyboard-tab.active {
                color: #0f172a !important;
                background: #ffffff;
                border-color: rgba(2, 132, 199, 0.45);
              }
              .inv-fieldset,
              .inv-vault-box {
                border: 1px solid var(--border-color);
                border-radius: 10px;
                padding: 12px;
                background: rgba(255, 255, 255, 0.02);
                min-width: 0;
                max-width: 100%;
                box-sizing: border-box;
              }
              [data-theme="light"] .inv-fieldset,
              [data-theme="light"] .inv-vault-box {
                background: rgba(15, 23, 42, 0.025);
              }
              .inv-fieldset legend {
                padding: 0 6px;
                font-size: 11.5px;
                font-weight: 700;
                color: var(--accent-cyan);
              }
              [data-theme="light"] .inv-fieldset legend {
                color: #0284c7;
              }
              .inv-swatch {
                width: 22px;
                height: 22px;
                border-radius: 50%;
                border: 2px solid rgba(255, 255, 255, 0.25);
                cursor: pointer;
                padding: 0;
                transition: transform 0.15s ease;
              }
              [data-theme="light"] .inv-swatch {
                border-color: rgba(15, 23, 42, 0.22);
              }
              .inv-swatch:hover {
                transform: scale(1.12);
              }
              .inv-vault-row {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 4px;
                padding: 4px 6px;
                border-radius: 6px;
                background: rgba(255, 255, 255, 0.03);
                border: 1px solid rgba(255, 255, 255, 0.06);
                font-size: 11px;
              }
              [data-theme="light"] .inv-vault-row {
                background: #ffffff;
                border-color: rgba(15, 23, 42, 0.1);
              }
              .inv-vault-link-btn {
                background: transparent;
                border: none;
                color: var(--text-main);
                font-size: 11.5px;
                font-weight: 600;
                cursor: pointer;
                padding: 2px 4px;
                text-align: left;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
                flex: 1;
                font-family: inherit;
              }
              .inv-vault-link-btn:hover {
                color: var(--accent-cyan);
                text-decoration: underline;
              }
              .inv-kpi-strip {
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 8px;
                margin-bottom: 10px;
              }
              @media (max-width: 560px) {
                .inv-kpi-strip {
                  grid-template-columns: repeat(2, minmax(0, 1fr));
                }
              }
              .inv-kpi-card {
                background: rgba(255, 255, 255, 0.03);
                border: 1px solid var(--border-color);
                border-radius: 10px;
                padding: 8px 6px;
                text-align: center;
                min-width: 0;
              }
              [data-theme="light"] .inv-kpi-card {
                background: #f8fafc;
                border-color: rgba(15, 23, 42, 0.12);
              }
              .inv-paper-stage {
                background: #0b0f19;
                border: 1px solid var(--border-color);
                border-radius: 10px;
                padding: 14px;
                overflow: auto;
                flex: 1;
                min-height: 280px;
                width: 100%;
                box-sizing: border-box;
              }
              [data-theme="light"] .inv-paper-stage {
                background: #e2e8f0;
              }
              .inv-privacy-banner {
                margin-top: auto;
                padding: 10px 12px;
                background: rgba(16, 185, 129, 0.06);
                border: 1px solid rgba(16, 185, 129, 0.22);
                border-radius: 8px;
                font-size: 11px;
                color: var(--text-muted);
                line-height: 1.45;
              }
              .tool-panel:has(#inv-left-tabs) .form-group {
                display: flex;
                flex-direction: column;
                gap: 4px;
                min-width: 0;
                margin: 0;
              }
              .tool-panel:has(#inv-left-tabs) .form-input,
              .tool-panel:has(#inv-left-tabs) .form-select,
              .tool-panel:has(#inv-left-tabs) .input-textarea,
              .inv-item-row .form-input {
                width: 100%;
                min-width: 0;
                max-width: 100%;
                box-sizing: border-box;
                padding: 7px 10px;
                min-height: 36px;
                font-size: 12.5px;
              }
              .tool-panel:has(#inv-left-tabs) .form-select {
                min-height: 36px;
                padding-right: 28px !important;
              }
              .tool-panel:has(#inv-left-tabs) input[type="date"].form-input {
                color-scheme: dark;
              }
              [data-theme="light"] .tool-panel:has(#inv-left-tabs) input[type="date"].form-input {
                color-scheme: light;
              }
              .inv-item-row {
                min-width: 0;
                max-width: 100%;
                box-sizing: border-box;
                border: 1px solid var(--border-color);
                border-radius: 10px;
                padding: 10px;
                background: rgba(255, 255, 255, 0.025);
                display: flex;
                flex-direction: column;
                gap: 6px;
              }
              [data-theme="light"] .inv-item-row {
                background: rgba(15, 23, 42, 0.02);
              }
              .inv-meta-grid-3 {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
                gap: 8px;
                align-items: end;
                min-width: 0;
              }
              .inv-meta-grid-3-equal {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
                gap: 8px;
                min-width: 0;
              }
              .inv-meta-grid-4 {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(112px, 1fr));
                gap: 8px;
                align-items: end;
                min-width: 0;
              }
              .inv-item-subgrid {
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(76px, 1fr));
                gap: 6px;
                min-width: 0;
              }
              .inv-item-subgrid > div {
                display: flex;
                flex-direction: column;
                gap: 3px;
                min-width: 0;
              }
              .inv-item-subgrid > div > label {
                display: block;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                line-height: 1.2;
              }
              #inv-paper-sheet {
                container-type: inline-size;
                container-name: inv-paper;
              }
              .inv-doc-header {
                padding: 22px 26px;
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                gap: 16px;
                flex-wrap: wrap;
              }
              .inv-doc-title-col {
                text-align: right;
              }
              .inv-parties-grid {
                padding: 18px 26px;
                display: grid;
                grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(176px, 0.95fr);
                gap: 14px;
                border-bottom: 1px solid #e2e8f0;
              }
              .inv-meta-box {
                font-size: 11.5px;
                display: flex;
                flex-direction: column;
                gap: 5px;
                background: #f8fafc;
                padding: 10px 12px;
                border-radius: 8px;
                border: 1px solid #e2e8f0;
                min-width: 0;
              }
              .inv-meta-row {
                display: flex;
                justify-content: space-between;
                align-items: baseline;
                gap: 8px;
                white-space: nowrap;
              }
              .inv-meta-row strong {
                white-space: nowrap;
              }
              .inv-table-wrap {
                padding: 16px 26px 0;
                overflow-x: auto;
                max-width: 100%;
                box-sizing: border-box;
              }
              .inv-items-table {
                width: 100%;
                border-collapse: collapse;
                font-size: 12px;
              }
              .inv-bottom-grid {
                padding: 18px 26px 24px;
                display: grid;
                grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
                gap: 22px;
                align-items: start;
              }
              .inv-hsn-wrap {
                padding: 12px 26px 0;
                overflow-x: auto;
                max-width: 100%;
                box-sizing: border-box;
              }
              @container inv-paper (max-width: 650px) {
                .inv-doc-header {
                  padding: 16px;
                  gap: 10px;
                }
                .inv-parties-grid {
                  padding: 14px 16px;
                  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
                  gap: 12px;
                }
                .inv-meta-box {
                  grid-column: 1 / -1;
                  display: grid;
                  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
                  gap: 6px 12px;
                  padding: 8px 12px;
                }
                .inv-meta-row {
                  border-top: none !important;
                  padding-top: 0 !important;
                  margin-top: 0 !important;
                }
                .inv-table-wrap,
                .inv-hsn-wrap {
                  padding: 12px 16px 0;
                }
                .inv-items-table {
                  font-size: 10.5px;
                }
                .inv-items-table th,
                .inv-items-table td {
                  padding: 6px 4px !important;
                }
                .inv-items-table td.inv-col-qty,
                .inv-items-table td.inv-col-rate {
                  white-space: normal !important;
                }
                .inv-items-table th:first-child,
                .inv-items-table td:first-child {
                  padding-left: 6px !important;
                  min-width: 82px;
                }
                .inv-items-table th:last-child,
                .inv-items-table td:last-child {
                  padding-right: 6px !important;
                }
                .inv-bottom-grid {
                  padding: 14px 16px 18px;
                  grid-template-columns: minmax(0, 1fr);
                  gap: 14px;
                }
              }
              @container inv-paper (max-width: 440px) {
                .inv-doc-header {
                  flex-direction: column;
                  align-items: stretch;
                }
                .inv-doc-title-col {
                  text-align: left;
                }
                .inv-parties-grid {
                  grid-template-columns: minmax(0, 1fr);
                }
              }
            </style>
            <div class="inv-meta-grid-3">
              <div class="form-group">
                <label for="inv-number" style="font-size: 11.5px;">Document #</label>
                <div style="display: flex; gap: 4px;">
                  <input type="text" id="inv-number" class="form-input" style="font-family: var(--font-mono); font-size: 12.5px;" placeholder="INV-2026-001">
                  <button type="button" id="inv-bump-num" class="tool-btn secondary" title="Increment number (+1)" style="padding: 6px 8px; font-size: 11px;">+1</button>
                </div>
              </div>
              <div class="form-group">
                <label for="inv-po" style="font-size: 11.5px;">PO / Ref #</label>
                <input type="text" id="inv-po" class="form-input" style="font-size: 12.5px;" placeholder="Optional">
              </div>
              <div class="form-group">
                <label for="inv-status" style="font-size: 11.5px;">Status Label</label>
                <select id="inv-status" class="form-select" style="font-size: 12.5px;">
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Partial">Partially Paid</option>
                  <option value="Overdue">Overdue</option>
                  <option value="Draft">Draft</option>
                  <option value="Quote">Quote / Estimate</option>
                </select>
              </div>
            </div>

            <div class="inv-meta-grid-3-equal">
              <div class="form-group">
                <label for="inv-issue-date" style="font-size: 11.5px;">Issue Date</label>
                <input type="date" id="inv-issue-date" class="form-input" style="font-size: 12px;">
              </div>
              <div class="form-group">
                <label for="inv-terms-preset" style="font-size: 11.5px;">Terms</label>
                <select id="inv-terms-preset" class="form-select" style="font-size: 12px;">
                  <option value="0">Due on Receipt</option>
                  <option value="7">Net 7 Days</option>
                  <option value="15">Net 15 Days</option>
                  <option value="30">Net 30 Days</option>
                  <option value="60">Net 60 Days</option>
                  <option value="custom">Custom Due Date</option>
                </select>
              </div>
              <div class="form-group">
                <label for="inv-due-date" style="font-size: 11.5px;">Due Date</label>
                <input type="date" id="inv-due-date" class="form-input" style="font-size: 12px;">
              </div>
            </div>

            <!-- FROM SECTION -->
            <fieldset class="inv-fieldset">
              <legend>From (Your Business)</legend>
              <div style="display: grid; grid-template-columns: 1fr auto; gap: 8px; align-items: center; margin-bottom: 8px;">
                <input type="file" id="inv-logo-input" accept="image/*" style="display: none;">
                <button type="button" id="inv-logo-btn" class="tool-btn secondary" style="font-size: 11.5px; padding: 5px 10px; justify-content: center;">🖼️ Upload Business Logo</button>
                <button type="button" id="inv-logo-clear" class="tool-btn secondary" style="font-size: 11px; padding: 5px 9px; display: none;">Remove Logo</button>
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                <div class="form-group">
                  <label for="inv-from-name" style="font-size: 11px;">Business / Legal Name</label>
                  <input type="text" id="inv-from-name" class="form-input" style="font-size: 12.5px;">
                </div>
                <div class="form-group">
                  <label for="inv-from-taxid" style="font-size: 11px;">GSTIN / VAT / EIN</label>
                  <input type="text" id="inv-from-taxid" class="form-input" style="font-size: 12.5px;" placeholder="Optional tax ID">
                </div>
                <div class="form-group">
                  <label for="inv-from-email" style="font-size: 11px;">Email</label>
                  <input type="email" id="inv-from-email" class="form-input" style="font-size: 12.5px;">
                </div>
                <div class="form-group">
                  <label for="inv-from-phone" style="font-size: 11px;">Phone</label>
                  <input type="tel" id="inv-from-phone" class="form-input" style="font-size: 12.5px;">
                </div>
              </div>
              <div class="form-group" style="margin-top: 8px;">
                <label for="inv-from-tagline" style="font-size: 11px;">Tagline / Subtitle</label>
                <input type="text" id="inv-from-tagline" class="form-input" style="font-size: 12px;">
              </div>
              <div class="form-group" style="margin-top: 8px;">
                <label for="inv-from-address" style="font-size: 11px;">Business Address</label>
                <textarea id="inv-from-address" class="input-textarea" rows="2" style="min-height: 48px; font-size: 12px; resize: vertical;"></textarea>
              </div>
            </fieldset>

            <!-- BILL TO SECTION -->
            <fieldset class="inv-fieldset">
              <legend>Bill To (Client / Customer)</legend>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
                <div class="form-group">
                  <label for="inv-to-name" style="font-size: 11px;">Client / Company Name</label>
                  <input type="text" id="inv-to-name" class="form-input" style="font-size: 12.5px;">
                </div>
                <div class="form-group">
                  <label for="inv-to-contact" style="font-size: 11px;">Attention / Contact Person</label>
                  <input type="text" id="inv-to-contact" class="form-input" style="font-size: 12.5px;">
                </div>
                <div class="form-group">
                  <label for="inv-to-email" style="font-size: 11px;">Client Email</label>
                  <input type="email" id="inv-to-email" class="form-input" style="font-size: 12.5px;">
                </div>
                <div class="form-group">
                  <label for="inv-to-taxid" style="font-size: 11px;">Client GSTIN / VAT</label>
                  <input type="text" id="inv-to-taxid" class="form-input" style="font-size: 12.5px;">
                </div>
              </div>
              <div class="form-group" style="margin-top: 8px;">
                <label for="inv-to-address" style="font-size: 11px;">Billing Address</label>
                <textarea id="inv-to-address" class="input-textarea" rows="2" style="min-height: 48px; font-size: 12px; resize: vertical;"></textarea>
              </div>
              <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; cursor: pointer; margin-top: 8px;">
                <input type="checkbox" id="inv-show-shipto"> Add Separate Shipping Address
              </label>
              <div id="inv-shipto-wrap" class="form-group" style="display: none; margin-top: 6px;">
                <label for="inv-to-ship" style="font-size: 11px;">Ship To Address</label>
                <textarea id="inv-to-ship" class="input-textarea" rows="2" style="min-height: 46px; font-size: 12px; resize: vertical;" placeholder="Delivery address if different from billing..."></textarea>
              </div>
            </fieldset>
          </div>

          <!-- TAB 2: LINE ITEMS, TAX, DISCOUNT & PAYMENTS -->
          <div id="inv-tab-items" class="tab-control-panel" style="display: none; flex-direction: column; gap: 12px;">
            <fieldset class="inv-fieldset">
              <legend>Tax &amp; Column Rules</legend>
              <div style="display: grid; grid-template-columns: 1.3fr 0.7fr 1fr; gap: 8px; align-items: end;">
                <div class="form-group">
                  <label for="inv-tax-mode" style="font-size: 11px;">Tax Mode</label>
                  <select id="inv-tax-mode" class="form-select" style="font-size: 12px;">
                    <option value="single">Flat Document Tax %</option>
                    <option value="per-item">Per-Item Tax % (VAT/Sales)</option>
                    <option value="gst-cgst-sgst">India GST (CGST + SGST Split)</option>
                    <option value="gst-igst">India GST (Interstate IGST)</option>
                    <option value="none">No Tax (0%)</option>
                  </select>
                </div>
                <div class="form-group" id="inv-global-tax-wrap">
                  <label for="inv-global-tax" style="font-size: 11px;">Rate (%)</label>
                  <input type="number" id="inv-global-tax" class="form-input" min="0" max="100" step="0.5" style="font-size: 12px;">
                </div>
                <div class="form-group">
                  <label for="inv-tax-calc" style="font-size: 11px;">Calculation</label>
                  <select id="inv-tax-calc" class="form-select" style="font-size: 12px;">
                    <option value="exclusive">Tax Exclusive (+Add)</option>
                    <option value="inclusive">Tax Inclusive</option>
                  </select>
                </div>
              </div>
              <div style="display: grid; grid-template-columns: 1.2fr 0.8fr auto; gap: 8px; align-items: end; margin-top: 8px;">
                <div class="form-group">
                  <label for="inv-tax-label" style="font-size: 11px;">Custom Tax Label</label>
                  <input type="text" id="inv-tax-label" class="form-input" style="font-size: 12px;" placeholder="Tax (or VAT, HST, IVA, MwSt)">
                </div>
                <div class="form-group">
                  <label for="inv-tds-rate" style="font-size: 11px;">TDS / Withholding %</label>
                  <input type="number" id="inv-tds-rate" class="form-input" min="0" max="100" step="0.5" style="font-size: 12px;">
                </div>
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; cursor: pointer; min-height: 36px;">
                  <input type="checkbox" id="inv-reverse-charge"> Reverse Charge
                </label>
              </div>
              <div style="display: flex; gap: 14px; flex-wrap: wrap; margin-top: 8px;">
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; cursor: pointer;">
                  <input type="checkbox" id="inv-show-hsn"> Show HSN / SKU Col
                </label>
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; cursor: pointer;">
                  <input type="checkbox" id="inv-show-disc"> Item Discount %
                </label>
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; cursor: pointer;">
                  <input type="checkbox" id="inv-show-unit"> Show Unit (hrs/pcs)
                </label>
              </div>
            </fieldset>

            <div style="display: flex; justify-content: space-between; align-items: center;">
              <strong style="font-size: 12.5px; color: var(--text-main);">Line Items</strong>
              <button type="button" id="inv-add-item-btn" class="tool-btn accent-emerald" style="font-size: 11.5px; padding: 5px 12px;">+ Add Line Item</button>
            </div>

            <div id="inv-items-editor" style="display: flex; flex-direction: column; gap: 8px;"></div>

            <fieldset class="inv-fieldset">
              <legend>Discounts, Shipping &amp; Advance Payment</legend>
              <div class="inv-meta-grid-4">
                <div class="form-group">
                  <label for="inv-disc-type" style="font-size: 11px;">Discount Type</label>
                  <select id="inv-disc-type" class="form-select" style="font-size: 12px;">
                    <option value="pct">% Percent</option>
                    <option value="fixed">Flat Amount</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="inv-disc-val" style="font-size: 11px;">Discount Val</label>
                  <input type="number" id="inv-disc-val" class="form-input" min="0" step="0.01" style="font-size: 12px;">
                </div>
                <div class="form-group">
                  <label for="inv-shipping" style="font-size: 11px;">Shipping</label>
                  <input type="number" id="inv-shipping" class="form-input" min="0" step="0.01" style="font-size: 12px;">
                </div>
                <div class="form-group">
                  <label for="inv-paid" style="font-size: 11px;">Paid / Deposit</label>
                  <input type="number" id="inv-paid" class="form-input" min="0" step="0.01" style="font-size: 12px;">
                </div>
              </div>
              <div style="display: flex; gap: 16px; flex-wrap: wrap; margin-top: 8px;">
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; cursor: pointer;">
                  <input type="checkbox" id="inv-show-words"> Show Amount in Words
                </label>
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; cursor: pointer;">
                  <input type="checkbox" id="inv-round-off"> Auto Round-Off Total
                </label>
              </div>
            </fieldset>
          </div>

          <!-- TAB 3: STYLE, PAYMENT QR, BANK DETAILS & SIGNATURE -->
          <div id="inv-tab-style" class="tab-control-panel" style="display: none; flex-direction: column; gap: 12px;">
            <div class="inv-meta-grid-3-equal">
              <div class="form-group">
                <label for="inv-template" style="font-size: 11.5px;">Invoice Template Layout</label>
                <select id="inv-template" class="form-select">
                  ${Object.values(TEMPLATES).map(t => `<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('')}
                </select>
              </div>
              <div class="form-group">
                <label for="inv-font-pair" style="font-size: 11.5px;">Typography Style</label>
                <select id="inv-font-pair" class="form-select">
                  <option value="sans">Modern Sans (Jakarta)</option>
                  <option value="serif">Executive Classic Serif</option>
                  <option value="mono">Receipt / Technical Mono</option>
                </select>
              </div>
              <div class="form-group">
                <label for="inv-paper-size" style="font-size: 11.5px;">Paper Size</label>
                <select id="inv-paper-size" class="form-select">
                  <option value="a4">A4 Portrait (210×297mm)</option>
                  <option value="letter">US Letter (8.5×11 in)</option>
                </select>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
              <div style="display: flex; align-items: center; gap: 6px;">
                <label for="inv-accent-color" style="font-size: 11.5px; font-weight: 700;">Accent:</label>
                <input type="color" id="inv-accent-color" value="#0284c7" style="width: 32px; height: 28px; border: 1px solid var(--border-color); background: transparent; border-radius: 6px; cursor: pointer;">
                <button type="button" class="inv-swatch" data-color="#0284c7" title="Sky Blue" style="background: #0284c7;"></button>
                <button type="button" class="inv-swatch" data-color="#0f766e" title="Teal" style="background: #0f766e;"></button>
                <button type="button" class="inv-swatch" data-color="#4f46e5" title="Indigo" style="background: #4f46e5;"></button>
                <button type="button" class="inv-swatch" data-color="#0f172a" title="Obsidian" style="background: #0f172a;"></button>
                <button type="button" class="inv-swatch" data-color="#be123c" title="Crimson" style="background: #be123c;"></button>
              </div>
              <div class="form-group" style="display: flex; flex-direction: row; align-items: center; gap: 6px;">
                <label for="inv-stamp" style="font-size: 11.5px; margin: 0;">Stamp:</label>
                <select id="inv-stamp" class="form-select" style="font-size: 12px; width: auto;">
                  <option value="auto">Auto (Paid / Overdue)</option>
                  <option value="none">No Stamp</option>
                  <option value="PAID">PAID</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="VOID">VOID</option>
                  <option value="OVERDUE">OVERDUE</option>
                </select>
              </div>
            </div>

            <!-- PAYMENT QR BUILDER -->
            <fieldset class="inv-fieldset" style="background: rgba(0, 242, 254, 0.03);">
              <legend>Offline Payment QR Code</legend>
              <div style="display: grid; grid-template-columns: 1fr 1.2fr; gap: 8px;">
                <div class="form-group">
                  <label for="inv-qr-mode" style="font-size: 11px;">QR Payment Mode</label>
                  <select id="inv-qr-mode" class="form-select" style="font-size: 12px;">
                    <option value="url">Payment Link URL (Stripe/PayPal)</option>
                    <option value="upi">UPI Scan &amp; Pay (India NPCI)</option>
                    <option value="none">No QR Code</option>
                  </select>
                </div>
                <div class="form-group" id="inv-upi-wrap" style="display: none;">
                  <label for="inv-upi-id" style="font-size: 11px;">Merchant UPI ID (VPA)</label>
                  <input type="text" id="inv-upi-id" class="form-input" style="font-size: 12px;" placeholder="merchant@okaxis">
                </div>
                <div class="form-group" id="inv-url-wrap">
                  <label for="inv-pay-url" style="font-size: 11px;">Payment Link URL</label>
                  <input type="url" id="inv-pay-url" class="form-input" style="font-size: 12px;" placeholder="https://buy.stripe.com/...">
                </div>
              </div>
            </fieldset>

            <!-- SIGNATURE PAD -->
            <fieldset class="inv-fieldset">
              <legend>Authorized Signature</legend>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 8px;">
                <div class="form-group">
                  <label for="inv-sig-type" style="font-size: 11px;">Signature Method</label>
                  <select id="inv-sig-type" class="form-select" style="font-size: 12px;">
                    <option value="typed">Typed Cursive Name</option>
                    <option value="draw">Draw Signature Below</option>
                    <option value="upload">Upload Signature Image</option>
                    <option value="none">Hide Signature Block</option>
                  </select>
                </div>
                <div class="form-group">
                  <label for="inv-sig-title" style="font-size: 11px;">Title / Label</label>
                  <input type="text" id="inv-sig-title" class="form-input" style="font-size: 12px;" placeholder="Authorized Signatory">
                </div>
              </div>
              <div id="inv-sig-typed-wrap" class="form-group">
                <label for="inv-sig-name" style="font-size: 11px;">Signatory Name</label>
                <input type="text" id="inv-sig-name" class="form-input" style="font-size: 13px;">
              </div>
              <div id="inv-sig-draw-wrap" style="display: none; flex-direction: column; gap: 6px;">
                <canvas id="inv-sig-canvas" width="640" height="168" style="width: 100%; height: 84px; background: #ffffff; border: 1px dashed #64748b; border-radius: 8px; cursor: crosshair; touch-action: none;"></canvas>
                <button type="button" id="inv-sig-clear" class="tool-btn secondary" style="font-size: 11px; padding: 4px 10px; align-self: flex-end;">Clear Pad</button>
              </div>
              <div id="inv-sig-upload-wrap" style="display: none; margin-top: 4px;">
                <input type="file" id="inv-sig-file" accept="image/*" style="font-size: 11.5px;">
              </div>
            </fieldset>

            <div class="form-group">
              <label for="inv-bank" style="font-size: 11.5px;">Bank / Wire / Payment Instructions</label>
              <textarea id="inv-bank" class="input-textarea" rows="2" style="min-height: 48px; font-size: 12px; resize: vertical;"></textarea>
            </div>
            <div class="form-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <div class="form-group">
                <label for="inv-notes" style="font-size: 11.5px;">Customer Notes</label>
                <textarea id="inv-notes" class="input-textarea" rows="2" style="min-height: 50px; font-size: 12px;"></textarea>
              </div>
              <div class="form-group">
                <label for="inv-terms" style="font-size: 11.5px;">Terms &amp; Conditions</label>
                <textarea id="inv-terms" class="input-textarea" rows="2" style="min-height: 50px; font-size: 12px;"></textarea>
              </div>
            </div>
            <div class="inv-vault-box" style="padding: 10px 12px;">
              <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; margin-bottom: 6px;">
                <label style="display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700; cursor: pointer; margin: 0;">
                  <input type="checkbox" id="inv-show-footer"> Custom Bottom Footer (White-Label)
                </label>
                <span style="font-size: 10.5px; color: var(--text-muted);">No watermarks by default</span>
              </div>
              <input type="text" id="inv-footer-text" class="form-input" style="font-size: 12px;" placeholder="e.g. Company Reg #992814 • bank.example.com • Thank you!">
            </div>
          </div>

          <!-- TAB 4: LOCAL BROWSER VAULT (PROFILES, CLIENTS, HISTORY & BACKUP) -->
          <div id="inv-tab-saved" class="tab-control-panel" style="display: none; flex-direction: column; gap: 12px;">
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button type="button" id="inv-save-history-btn" class="tool-btn primary" style="font-size: 12px; padding: 7px 14px;">💾 Save to History</button>
              <button type="button" id="inv-to-invoice-btn" class="tool-btn secondary" style="font-size: 12px; padding: 7px 12px;">🧾 Quote → Invoice</button>
              <button type="button" id="inv-mark-receipt-btn" class="tool-btn accent-emerald" style="font-size: 12px; padding: 7px 14px;">✅ Convert to Paid Receipt</button>
              <button type="button" id="inv-clear-blank-btn" class="tool-btn secondary" style="font-size: 12px; padding: 7px 12px;">🧹 New Blank</button>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
              <div class="inv-vault-box">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <strong style="font-size: 11.5px;">Business Profiles</strong>
                  <button type="button" id="inv-save-profile-btn" class="tool-btn secondary" style="font-size: 10.5px; padding: 3px 8px;">+ Save Current</button>
                </div>
                <div id="inv-profiles-list" style="display: flex; flex-direction: column; gap: 4px; max-height: 140px; overflow-y: auto;"></div>
              </div>
              <div class="inv-vault-box">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                  <strong style="font-size: 11.5px;">Saved Clients</strong>
                  <button type="button" id="inv-save-client-btn" class="tool-btn secondary" style="font-size: 10.5px; padding: 3px 8px;">+ Save Current</button>
                </div>
                <div id="inv-clients-list" style="display: flex; flex-direction: column; gap: 4px; max-height: 140px; overflow-y: auto;"></div>
              </div>
            </div>

            <div class="inv-vault-box">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; flex-wrap: wrap; gap: 6px;">
                <strong style="font-size: 12px;">Saved Invoices &amp; Receipts (Local Browser Storage)</strong>
                <div style="display: flex; gap: 6px;">
                  <button type="button" id="inv-export-json-btn" class="tool-btn secondary" style="font-size: 10.5px; padding: 3px 8px;">⬇ JSON Backup</button>
                  <button type="button" id="inv-import-json-btn" class="tool-btn secondary" style="font-size: 10.5px; padding: 3px 8px;">⬆ Restore JSON</button>
                  <input type="file" id="inv-import-json-input" accept=".json,application/json" style="display: none;">
                </div>
              </div>
              <div id="inv-history-list" style="display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow-y: auto;"></div>
            </div>
          </div>

          <div class="inv-privacy-banner">
            🔒 <strong style="color: #10b981;">Zero Cloud Accounting Risk</strong>: Drafts, client lists, logos, UPI QRs, signatures, and generated PDFs/PNGs stay 100% inside your browser.
          </div>
        </div>

        <!-- RIGHT PANEL: Live Crisp Paper Preview & Multi-Format Exporter -->
        <div class="tool-panel">
          <div class="panel-header" style="flex-wrap: wrap; gap: 8px;">
            <h3>Live Invoice Preview</h3>
            <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
              <button type="button" class="tool-btn secondary" id="inv-copy-summary-btn" style="font-size: 11.5px; padding: 5px 10px;">📋 Copy Text</button>
              <button type="button" class="tool-btn secondary" id="inv-wa-btn" style="font-size: 11.5px; padding: 5px 9px;" title="Share summary via WhatsApp">💬 WhatsApp</button>
              <button type="button" class="tool-btn secondary" id="inv-email-btn" style="font-size: 11.5px; padding: 5px 9px;" title="Open prefilled email summary">✉️ Email</button>
              <button type="button" class="tool-btn secondary" id="inv-export-csv-btn" style="font-size: 11.5px; padding: 5px 10px;">📊 CSV</button>
              <button type="button" class="tool-btn secondary" id="inv-print-btn" style="font-size: 11.5px; padding: 5px 10px;">🖨️ Print</button>
              <button type="button" class="tool-btn secondary" id="inv-download-png-btn" style="font-size: 11.5px; padding: 5px 10px;">🖼️ PNG</button>
              <button type="button" class="tool-btn accent-emerald" id="inv-download-pdf-btn" style="font-size: 12px; padding: 6px 14px;">📄 Download PDF</button>
            </div>
          </div>

          <!-- KPI Summary Strip -->
          <div class="inv-kpi-strip">
            <div class="inv-kpi-card">
              <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">SUBTOTAL</div>
              <div id="inv-kpi-sub" style="font-size: 13px; font-weight: 700; color: var(--text-main); font-variant-numeric: tabular-nums;">$0.00</div>
            </div>
            <div class="inv-kpi-card">
              <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">DISCOUNT</div>
              <div id="inv-kpi-disc" style="font-size: 13px; font-weight: 700; color: #f87171; font-variant-numeric: tabular-nums;">$0.00</div>
            </div>
            <div class="inv-kpi-card">
              <div style="font-size: 10px; color: var(--text-muted); font-weight: 700;">TAX TOTAL</div>
              <div id="inv-kpi-tax" style="font-size: 13px; font-weight: 700; color: var(--accent-cyan); font-variant-numeric: tabular-nums;">$0.00</div>
            </div>
            <div class="inv-kpi-card">
              <div id="inv-kpi-due" style="font-size: 13.5px; font-weight: 800; color: #10b981; font-variant-numeric: tabular-nums;">$0.00</div>
              <div id="inv-kpi-due-lbl" style="font-size: 10px; color: var(--text-muted); font-weight: 700;">BALANCE DUE</div>
            </div>
          </div>

          <!-- Printable Paper Stage inside Canonical preview-area-container -->
          <div class="preview-area-container" style="flex: 1; min-height: 280px; display: flex; flex-direction: column;">
            <div class="inv-paper-stage">
              <div id="inv-paper-sheet" style="background: #ffffff; color: #0f172a; margin: 0 auto; border-radius: 6px; box-shadow: 0 10px 30px rgba(0,0,0,0.38); overflow: hidden; transition: max-width 0.2s ease;"></div>
            </div>
          </div>
        </div>

        <!-- BOTTOM GUIDE CARD -->
        <div class="tool-guide-card" style="flex-basis: 100%;">
          <div class="tool-guide-header">
            <div class="tool-guide-title">
              <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
              <span>Quick Guide: Client-Side Invoice, Receipt &amp; Tax Quote Studio</span>
            </div>
          </div>
          <div class="tool-guide-steps">
            <div class="tool-guide-step"><span class="tool-guide-step-num">1</span><div class="tool-guide-step-text"><strong>Choose Preset &amp; Enter Parties</strong>: Pick a preset (Freelance, India GST CGST+SGST, POS Receipt 80mm, or Euro Quote), upload your logo, and enter business &amp; client details.</div></div>
            <div class="tool-guide-step"><span class="tool-guide-step-num">2</span><div class="tool-guide-step-text"><strong>Add Line Items &amp; Tax Rules</strong>: Configure inclusive/exclusive GST or per-item tax, HSN/SKU columns, item/global discounts, shipping, advance deposits, and automatic amount-in-words.</div></div>
            <div class="tool-guide-step"><span class="tool-guide-step-num">3</span><div class="tool-guide-step-text"><strong>Add Payment QR &amp; Export Locally</strong>: Embed an offline UPI or payment link QR, draw or type your signature, save drafts locally, and export crisp A4 PDF, Retina PNG, Print, or CSV with zero server uploads.</div></div>
          </div>
        </div>
      </div>
    `;
  },

  init(container, appInstance) {
    this.container = container;
    this.app = appInstance;

    const initialTab = appInstance?.activeSubtab ? String(appInstance.activeSubtab).trim().toLowerCase() : '';
    const loadDraft = () => {
      try {
        if (typeof localStorage !== 'undefined') {
          const saved = localStorage.getItem(STORAGE_KEYS.draft);
          if (saved) return JSON.parse(saved);
        }
      } catch (_) {}
      return null;
    };

    const presetFromSubtab = ['gst', 'receipt', 'quote', 'freelance'].includes(initialTab) ? initialTab : '';
    this.state = presetFromSubtab ? createPresetState(presetFromSubtab) : (loadDraft() || createPresetState('freelance'));
    if (initialTab === 'tax-invoice') {
      this.state = createPresetState('gst');
    } else if (initialTab === 'proforma') {
      this.state.docType = 'proforma';
    }
    if (appInstance) appInstance.activeSubtab = null;

    const q = (sel) => container?.querySelector?.(sel) || null;
    const qa = (sel) => Array.from(container?.querySelectorAll?.(sel) || []);

    const els = {
      leftTabs: q('#inv-left-tabs'),
      tabPanels: {
        details: q('#inv-tab-details'),
        items: q('#inv-tab-items'),
        style: q('#inv-tab-style'),
        saved: q('#inv-tab-saved')
      },
      docType: q('#inv-doc-type'),
      currency: q('#inv-currency'),
      customCurWrap: q('#inv-custom-cur-wrap'),
      curSymbol: q('#inv-cur-symbol'),
      curCode: q('#inv-cur-code'),
      curDecimals: q('#inv-cur-decimals'),
      curMajor: q('#inv-cur-major'),
      docLang: q('#inv-doc-lang'),
      customTitle: q('#inv-custom-title'),
      number: q('#inv-number'),
      bumpNum: q('#inv-bump-num'),
      po: q('#inv-po'),
      status: q('#inv-status'),
      issueDate: q('#inv-issue-date'),
      termsPreset: q('#inv-terms-preset'),
      dueDate: q('#inv-due-date'),
      logoInput: q('#inv-logo-input'),
      logoBtn: q('#inv-logo-btn'),
      logoClear: q('#inv-logo-clear'),
      fromName: q('#inv-from-name'),
      fromTaxId: q('#inv-from-taxid'),
      fromEmail: q('#inv-from-email'),
      fromPhone: q('#inv-from-phone'),
      fromTagline: q('#inv-from-tagline'),
      fromAddress: q('#inv-from-address'),
      toName: q('#inv-to-name'),
      toContact: q('#inv-to-contact'),
      toEmail: q('#inv-to-email'),
      toTaxId: q('#inv-to-taxid'),
      toAddress: q('#inv-to-address'),
      showShipTo: q('#inv-show-shipto'),
      shipToWrap: q('#inv-shipto-wrap'),
      toShip: q('#inv-to-ship'),
      taxMode: q('#inv-tax-mode'),
      globalTaxWrap: q('#inv-global-tax-wrap'),
      globalTax: q('#inv-global-tax'),
      taxCalc: q('#inv-tax-calc'),
      taxLabel: q('#inv-tax-label'),
      tdsRate: q('#inv-tds-rate'),
      reverseCharge: q('#inv-reverse-charge'),
      showHsn: q('#inv-show-hsn'),
      showDisc: q('#inv-show-disc'),
      showUnit: q('#inv-show-unit'),
      addItemBtn: q('#inv-add-item-btn'),
      itemsEditor: q('#inv-items-editor'),
      discType: q('#inv-disc-type'),
      discVal: q('#inv-disc-val'),
      shipping: q('#inv-shipping'),
      paid: q('#inv-paid'),
      showWords: q('#inv-show-words'),
      roundOff: q('#inv-round-off'),
      template: q('#inv-template'),
      fontPair: q('#inv-font-pair'),
      paperSize: q('#inv-paper-size'),
      accentColor: q('#inv-accent-color'),
      stamp: q('#inv-stamp'),
      qrMode: q('#inv-qr-mode'),
      upiWrap: q('#inv-upi-wrap'),
      upiId: q('#inv-upi-id'),
      urlWrap: q('#inv-url-wrap'),
      payUrl: q('#inv-pay-url'),
      sigType: q('#inv-sig-type'),
      sigTitle: q('#inv-sig-title'),
      sigTypedWrap: q('#inv-sig-typed-wrap'),
      sigName: q('#inv-sig-name'),
      sigDrawWrap: q('#inv-sig-draw-wrap'),
      sigCanvas: q('#inv-sig-canvas'),
      sigClear: q('#inv-sig-clear'),
      sigUploadWrap: q('#inv-sig-upload-wrap'),
      sigFile: q('#inv-sig-file'),
      bank: q('#inv-bank'),
      notes: q('#inv-notes'),
      terms: q('#inv-terms'),
      showFooter: q('#inv-show-footer'),
      footerText: q('#inv-footer-text'),
      saveHistoryBtn: q('#inv-save-history-btn'),
      toInvoiceBtn: q('#inv-to-invoice-btn'),
      markReceiptBtn: q('#inv-mark-receipt-btn'),
      clearBlankBtn: q('#inv-clear-blank-btn'),
      saveProfileBtn: q('#inv-save-profile-btn'),
      saveClientBtn: q('#inv-save-client-btn'),
      profilesList: q('#inv-profiles-list'),
      clientsList: q('#inv-clients-list'),
      historyList: q('#inv-history-list'),
      exportJsonBtn: q('#inv-export-json-btn'),
      importJsonBtn: q('#inv-import-json-btn'),
      importJsonInput: q('#inv-import-json-input'),
      copySummaryBtn: q('#inv-copy-summary-btn'),
      waBtn: q('#inv-wa-btn'),
      emailBtn: q('#inv-email-btn'),
      exportCsvBtn: q('#inv-export-csv-btn'),
      printBtn: q('#inv-print-btn'),
      downloadPngBtn: q('#inv-download-png-btn'),
      downloadPdfBtn: q('#inv-download-pdf-btn'),
      kpiSub: q('#inv-kpi-sub'),
      kpiDisc: q('#inv-kpi-disc'),
      kpiTax: q('#inv-kpi-tax'),
      kpiDue: q('#inv-kpi-due'),
      kpiDueLbl: q('#inv-kpi-due-lbl'),
      paperSheet: q('#inv-paper-sheet')
    };

    if (!els.paperSheet || !els.docType) return;

    const readVault = (key) => {
      try {
        if (typeof localStorage !== 'undefined') return JSON.parse(localStorage.getItem(key) || '[]');
      } catch (_) {}
      return [];
    };
    const writeVault = (key, arr) => {
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, JSON.stringify(arr));
      } catch (_) {}
    };

    const persistDraft = () => {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(this.state));
        }
      } catch (_) {}
    };

    const updateQrPreviewImage = async (totals) => {
      const uri = buildPaymentUri(this.state, totals);
      if (!uri || typeof document === 'undefined') {
        this._activeQrDataUrl = '';
        return;
      }
      try {
        let qrGen = typeof window !== 'undefined' ? window.OmniQRCode : null;
        if (!qrGen?.generate) {
          const mod = await import('./qr-generator.js');
          qrGen = mod.QRCode || (typeof window !== 'undefined' ? window.OmniQRCode : null);
        }
        if (qrGen?.generate) {
          const qr = qrGen.generate(uri, 'M', 1);
          const canvas = document.createElement('canvas');
          const size = 148;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          if (ctx && qr?.modules) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, size, size);
            const n = qr.modules.length;
            const pad = 12;
            const cell = (size - pad * 2) / n;
            ctx.fillStyle = '#0f172a';
            for (let r = 0; r < n; r++) {
              for (let c = 0; c < n; c++) {
                if (qr.modules[r][c]) ctx.fillRect(pad + c * cell, pad + r * cell, cell, cell);
              }
            }
            this._activeQrDataUrl = canvas.toDataURL('image/png');
            const imgEl = q('#inv-live-qr-img');
            if (imgEl && imgEl.getAttribute('src') !== this._activeQrDataUrl) imgEl.src = this._activeQrDataUrl;
          }
        }
      } catch (_) {
        this._activeQrDataUrl = '';
      }
    };

    const renderPaperPreview = () => {
      const s = this.state;
      const totals = calculateInvoiceTotals(s);
      const docCopy = resolveDocCopy(s);
      const docTitle = resolveDocTitle(s, docCopy);
      const billLabel = docCopy.billLabels[s.docType] || (DOC_TYPES[s.docType] || DOC_TYPES.invoice).billLabel;
      const ctaVerb = docCopy.ctaVerbs[s.docType] || (DOC_TYPES[s.docType] || DOC_TYPES.invoice).ctaVerb;
      const qtyColLabel = s.docType === 'po' ? (docCopy.qtyCols.po || 'Order Qty') : (docCopy.qtyCols.default || 'Qty');
      const customTaxLabel = resolveTaxLabel(s, docCopy);
      const localizedStatus = docCopy.statusLabels[totals.effectiveStatus] || totals.effectiveStatus;
      const accent = s.accentColor || '#0284c7';
      const isThermal = s.template === 'thermal';
      const isDarkExec = s.template === 'executive';
      const isGstGrid = s.template === 'gst';
      const fontCss = s.fontPair === 'mono'
        ? 'var(--font-mono), monospace'
        : (s.fontPair === 'serif' ? 'Georgia, Times, serif' : 'var(--font-sans), system-ui, sans-serif');

      // Update live KPI ribbon
      if (els.kpiSub) els.kpiSub.textContent = formatInvoiceMoney(totals.displaySubtotal, s);
      if (els.kpiDisc) els.kpiDisc.textContent = `-${formatInvoiceMoney(totals.totalDiscount, s)}`;
      if (els.kpiTax) els.kpiTax.textContent = formatInvoiceMoney(totals.totalTax, s);
      if (els.kpiDue) els.kpiDue.textContent = formatInvoiceMoney(s.docType === 'receipt' ? totals.netReceivable : totals.balanceDue, s);
      if (els.kpiDueLbl) els.kpiDueLbl.textContent = s.docType === 'receipt' ? 'TOTAL PAID' : 'BALANCE DUE';

      const rawStamp = s.stampOverride === 'auto'
        ? (totals.effectiveStatus === 'Paid' ? 'PAID' : (s.status === 'Overdue' ? 'OVERDUE' : ''))
        : (s.stampOverride !== 'none' ? s.stampOverride : '');
      const stampText = rawStamp ? (docCopy.stamps[rawStamp] || rawStamp) : '';

      const stampHtml = stampText ? `
        <div style="position: absolute; right: ${isThermal ? '14px' : '38px'}; ${isThermal ? 'top: 14px;' : 'bottom: 118px;'} transform: rotate(-14deg); border: 3px solid ${rawStamp === 'PAID' ? 'rgba(5,150,105,0.32)' : 'rgba(220,38,38,0.28)'}; color: ${rawStamp === 'PAID' ? 'rgba(5,150,105,0.35)' : 'rgba(220,38,38,0.30)'}; font-weight: 900; font-size: ${isThermal ? '15px' : '22px'}; letter-spacing: 2px; padding: ${isThermal ? '2px 10px' : '4px 14px'}; border-radius: 6px; pointer-events: none; user-select: none;">${escapeHtml(stampText)}</div>
      ` : '';

      els.paperSheet.style.maxWidth = isThermal ? '340px' : '100%';
      els.paperSheet.style.fontFamily = fontCss;
      els.paperSheet.style.borderLeft = s.template === 'creative' && !isThermal ? `8px solid ${accent}` : 'none';
      els.paperSheet.style.borderTop = (!isDarkExec && !isThermal) ? `5px solid ${accent}` : 'none';
      els.paperSheet.style.position = 'relative';

      const qrUri = buildPaymentUri(s, totals);
      const qrSectionHtml = qrUri ? `
        <div style="display: flex; align-items: center; gap: 10px; margin-top: 10px; padding: 8px 10px; border: 1px solid #e2e8f0; border-radius: 8px; background: #f8fafc;">
          <img id="inv-live-qr-img" src="${this._activeQrDataUrl || TRANSPARENT_PX}" alt="Payment QR" style="width: 64px; height: 64px; border: 1px solid #cbd5e1; border-radius: 4px; background: #fff; flex-shrink: 0;">
          <div style="min-width: 0; font-size: 11px; color: #334155;">
            <strong style="display: block; color: #0f172a;">${escapeHtml(s.qrMode === 'upi' ? docCopy.scanUpi : docCopy.scanUrl)}</strong>
            <span style="word-break: break-all; color: #64748b;">${escapeHtml(s.qrMode === 'upi' ? (s.upiId || '') : (s.paymentLinkUrl || ''))}</span>
          </div>
        </div>
      ` : '';

      const sigHtml = (!isThermal && s.signatureType !== 'none' && ((s.signatureType === 'draw' || s.signatureType === 'upload') ? s.signatureDataUrl : s.signatureName)) ? `
        <div style="text-align: center; min-width: 150px;">
          ${(s.signatureType === 'draw' || s.signatureType === 'upload') && s.signatureDataUrl
            ? `<img src="${s.signatureDataUrl}" alt="Signature" style="max-height: 44px; max-width: 150px; object-fit: contain; display: block; margin: 0 auto 4px;">`
            : `<div style="font-family: Georgia, serif; font-style: italic; font-size: 20px; color: #0f172a; margin-bottom: 4px;">${escapeHtml(s.signatureName || '')}</div>`
          }
          <div style="border-top: 1px solid #94a3b8; padding-top: 4px; font-size: 10.5px; font-weight: 700; color: #475569;">${escapeHtml(s.signatureTitle || docCopy.authorizedSig)}</div>
        </div>
      ` : '';

      const showHsnSummary = !isThermal && s.showHsn && totals.hsnSummary?.length > 0 && ['gst-cgst-sgst', 'gst-igst'].includes(s.taxMode);
      const isCgstSplit = s.taxMode === 'gst-cgst-sgst';
      const hsnTableHtml = showHsnSummary ? `
        <div class="inv-hsn-wrap">
          <div style="font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px;">${escapeHtml(docCopy.hsnSummaryTitle)}</div>
          <table class="inv-items-table" style="font-size: 11px; border: 1px solid #cbd5e1;">
            <thead>
              <tr style="background: #f1f5f9; color: #334155; border-bottom: 1px solid #cbd5e1;">
                <th style="padding: 6px 8px; text-align: left;">${escapeHtml(docCopy.hsnCol)}</th>
                <th style="padding: 6px 8px; text-align: right;">${escapeHtml(docCopy.taxableVal)}</th>
                <th style="padding: 6px 8px; text-align: right;">${escapeHtml(docCopy.rate)}</th>
                ${isCgstSplit
                  ? '<th style="padding: 6px 8px; text-align: right;">CGST</th><th style="padding: 6px 8px; text-align: right;">SGST</th>'
                  : '<th style="padding: 6px 8px; text-align: right;">IGST</th>'}
                <th style="padding: 6px 8px; text-align: right;">${escapeHtml(docCopy.totalTax)}</th>
              </tr>
            </thead>
            <tbody>
              ${totals.hsnSummary.map(hr => `
                <tr style="border-bottom: 1px solid #e2e8f0;">
                  <td style="padding: 5px 8px; font-family: monospace;">${escapeHtml(hr.hsn)}</td>
                  <td style="padding: 5px 8px; text-align: right; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(hr.taxable, s))}</td>
                  <td style="padding: 5px 8px; text-align: right;">${hr.rate}%</td>
                  ${isCgstSplit
                    ? `<td style="padding: 5px 8px; text-align: right; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(hr.tax / 2, s))}</td><td style="padding: 5px 8px; text-align: right; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(hr.tax / 2, s))}</td>`
                    : `<td style="padding: 5px 8px; text-align: right; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(hr.tax, s))}</td>`}
                  <td style="padding: 5px 8px; text-align: right; font-weight: 700; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(hr.tax, s))}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : '';

      const tableRowsHtml = totals.lines.map((l, i) => `
        <tr style="background: ${i % 2 === 1 && !isThermal ? '#f8fafc' : '#ffffff'}; border-bottom: 1px solid ${isGstGrid ? '#cbd5e1' : '#e2e8f0'};">
          <td style="padding: ${isThermal ? '6px 4px' : '8px 10px'}; vertical-align: top; border-right: ${isGstGrid ? '1px solid #e2e8f0' : 'none'}; white-space: pre-wrap;">${escapeHtml(l.description || `Item ${i + 1}`)}</td>
          ${!isThermal && s.showHsn ? `<td style="padding: 8px; color: #475569; font-family: monospace; font-size: 11px; border-right: ${isGstGrid ? '1px solid #e2e8f0' : 'none'};">${escapeHtml(l.hsn || '—')}</td>` : ''}
          <td class="inv-col-qty" style="padding: ${isThermal ? '6px 4px' : '8px 10px'}; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; border-right: ${isGstGrid ? '1px solid #e2e8f0' : 'none'};">${l.qty}${!isThermal && s.showUnit && l.unit ? ' ' + escapeHtml(l.unit) : ''}</td>
          <td class="inv-col-rate" style="padding: ${isThermal ? '6px 4px' : '8px 10px'}; text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; border-right: ${isGstGrid ? '1px solid #e2e8f0' : 'none'};">${escapeHtml(formatInvoiceMoney(l.rate, s))}</td>
          ${!isThermal && s.showItemDiscount ? `<td style="padding: 8px; text-align: right; color: #64748b; border-right: ${isGstGrid ? '1px solid #e2e8f0' : 'none'};">${l.discountPct ? l.discountPct + '%' : '—'}</td>` : ''}
          ${!isThermal && s.taxMode !== 'none' ? `<td style="padding: 8px; text-align: right; color: #64748b; border-right: ${isGstGrid ? '1px solid #e2e8f0' : 'none'};">${l.taxPct}%</td>` : ''}
          <td style="padding: ${isThermal ? '6px 4px' : '8px 10px'}; text-align: right; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(l.lineTotal, s))}</td>
        </tr>
      `).join('');

      const customFooterHtml = (s.showFooterNote && String(s.customFooterText || '').trim())
        ? `<div style="padding: 0 ${isThermal ? '18px 14px' : '26px 16px'}; text-align: ${isThermal ? 'center' : 'left'}; font-size: 10px; color: #64748b;">${escapeHtml(s.customFooterText.trim())}</div>`
        : '';

      if (isThermal) {
        els.paperSheet.innerHTML = `
          <div style="padding: 20px 18px; position: relative;">
            ${stampHtml}
            <div style="text-align: center; border-bottom: 1px dashed #cbd5e1; padding-bottom: 12px; margin-bottom: 12px;">
              ${s.from?.logoDataUrl ? `<img src="${s.from.logoDataUrl}" alt="Logo" style="max-height: 36px; margin: 0 auto 6px; display: block;">` : ''}
              <div style="font-size: 16px; font-weight: 800; color: #0f172a;">${escapeHtml(s.from?.name || 'Business Name')}</div>
              <div style="font-size: 10.5px; color: #64748b; white-space: pre-line; margin-top: 3px;">${escapeHtml(s.from?.address || '')}</div>
              <div style="font-size: 10.5px; color: #475569; margin-top: 2px;">${escapeHtml([s.from?.phone, s.from?.taxId].filter(Boolean).join(' • '))}</div>
            </div>
            <div style="text-align: center; margin-bottom: 12px;">
              <div style="font-size: 13px; font-weight: 800; letter-spacing: 0.8px; color: ${accent};">${escapeHtml(docTitle)}</div>
              <div style="font-size: 11px; color: #334155;">#${escapeHtml(s.invoiceNumber)} • ${escapeHtml(s.issueDate)} • <strong>${escapeHtml(localizedStatus)}</strong></div>
              ${s.to?.name ? `<div style="font-size: 11px; color: #475569; margin-top: 2px;">${escapeHtml(billLabel)}: ${escapeHtml(s.to.name)}</div>` : ''}
            </div>
            <div style="overflow-x: auto;">
              <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
                <thead>
                  <tr style="background: #f1f5f9; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; color: #0f172a;">
                    <th style="padding: 5px 4px; text-align: left;">${escapeHtml(docCopy.itemCol)}</th>
                    <th style="padding: 5px 4px; text-align: right;">${escapeHtml(docCopy.qtyShort)}</th>
                    <th style="padding: 5px 4px; text-align: right;">${escapeHtml(docCopy.priceCol)}</th>
                    <th style="padding: 5px 4px; text-align: right;">${escapeHtml(docCopy.amtShort)}</th>
                  </tr>
                </thead>
                <tbody>${tableRowsHtml}</tbody>
              </table>
            </div>
            <div style="margin-top: 10px; border-top: 1px dashed #cbd5e1; padding-top: 8px; font-size: 11.5px; display: flex; flex-direction: column; gap: 4px;">
              <div style="display: flex; justify-content: space-between;"><span>${escapeHtml(docCopy.subtotal)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.displaySubtotal, s))}</span></div>
              ${totals.globalDiscountAmount > 0 ? `<div style="display: flex; justify-content: space-between; color: #dc2626;"><span>${escapeHtml(docCopy.discount)}</span><span style="font-variant-numeric: tabular-nums;">-${escapeHtml(formatInvoiceMoney(totals.globalDiscountAmount, s))}</span></div>` : ''}
              ${totals.totalTax > 0 ? `<div style="display: flex; justify-content: space-between;"><span>${escapeHtml(customTaxLabel)}${s.taxCalc === 'inclusive' ? ` (${escapeHtml(docCopy.includedShort)})` : ''}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.totalTax, s))}</span></div>` : ''}
              ${totals.shipping > 0 ? `<div style="display: flex; justify-content: space-between;"><span>${escapeHtml(docCopy.shipping)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.shipping, s))}</span></div>` : ''}
              ${totals.roundOff !== 0 ? `<div style="display: flex; justify-content: space-between;"><span>${escapeHtml(docCopy.roundOff)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.roundOff, s))}</span></div>` : ''}
              <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: 800; color: ${accent}; border-top: 1px solid #0f172a; padding-top: 6px; margin-top: 4px;">
                <span>${escapeHtml(docCopy.total)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.grandTotal, s))}</span>
              </div>
              ${totals.tdsAmount > 0 ? `<div style="display: flex; justify-content: space-between; color: #dc2626;"><span>${escapeHtml(docCopy.lessTds)} (${totals.tdsRate}%)</span><span style="font-variant-numeric: tabular-nums;">-${escapeHtml(formatInvoiceMoney(totals.tdsAmount, s))}</span></div>` : ''}
              ${s.docType !== 'receipt' && (totals.amountPaid > 0 || totals.tdsAmount > 0) ? `
                ${totals.amountPaid > 0 ? `<div style="display: flex; justify-content: space-between; color: #059669;"><span>${escapeHtml(docCopy.amountPaid)}</span><span style="font-variant-numeric: tabular-nums;">-${escapeHtml(formatInvoiceMoney(totals.amountPaid, s))}</span></div>` : ''}
                <div style="display: flex; justify-content: space-between; font-weight: 800; color: ${accent};"><span>${escapeHtml(docCopy.balanceDue)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.balanceDue, s))}</span></div>
              ` : ''}
            </div>
            ${qrSectionHtml}
            ${s.bankDetails ? `<div style="margin-top: 10px; font-size: 10px; color: #475569; white-space: pre-line; text-align: center;">${escapeHtml(s.bankDetails)}</div>` : ''}
            ${s.notes || s.terms ? `<div style="margin-top: 10px; font-size: 10.5px; color: #475569; text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 8px; white-space: pre-line;">${escapeHtml([s.notes, s.terms].filter(Boolean).join('\n'))}</div>` : ''}
          </div>
          ${customFooterHtml}
        `;
      } else {
        els.paperSheet.innerHTML = `
          <div style="position: relative;">
            ${stampHtml}
            <!-- Document Header -->
            <div class="inv-doc-header" style="background: ${isDarkExec ? '#0f172a' : '#ffffff'}; color: ${isDarkExec ? '#ffffff' : '#0f172a'}; border-bottom: 3px solid ${accent};">
              <div style="display: flex; gap: 12px; align-items: center; min-width: 0; flex: 1 1 240px;">
                ${s.from?.logoDataUrl ? `<img src="${s.from.logoDataUrl}" alt="Business Logo" style="max-height: 52px; max-width: 120px; object-fit: contain; border-radius: 6px;">` : ''}
                <div style="min-width: 0;">
                  <div style="font-size: 19px; font-weight: 800; line-height: 1.2; word-break: break-word;">${escapeHtml(s.from?.name || 'Your Business Name')}</div>
                  ${s.from?.tagline ? `<div style="font-size: 11.5px; color: ${isDarkExec ? '#cbd5e1' : '#64748b'}; margin-top: 2px;">${escapeHtml(s.from.tagline)}</div>` : ''}
                  ${s.from?.taxId ? `<div style="font-size: 11px; font-weight: 700; color: ${isDarkExec ? '#38bdf8' : accent}; margin-top: 3px;">${escapeHtml(s.from.taxId)}</div>` : ''}
                </div>
              </div>
              <div class="inv-doc-title-col">
                <div style="font-size: 22px; font-weight: 800; letter-spacing: 0.5px; color: ${isDarkExec ? '#ffffff' : accent};">${escapeHtml(docTitle)}</div>
                <div style="font-size: 13px; font-weight: 700; color: ${isDarkExec ? '#e2e8f0' : '#334155'}; margin-top: 2px; font-family: monospace;">#${escapeHtml(s.invoiceNumber)}</div>
                ${s.poNumber ? `<div style="font-size: 11px; color: ${isDarkExec ? '#94a3b8' : '#64748b'};">${escapeHtml(docCopy.poRef)}: ${escapeHtml(s.poNumber)}</div>` : ''}
              </div>
            </div>

            <!-- Parties & Meta Strip -->
            <div class="inv-parties-grid">
              <div>
                <div style="font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 4px;">${escapeHtml(docCopy.from)}</div>
                <div style="font-size: 11.5px; color: #334155; white-space: pre-line; line-height: 1.45;">${escapeHtml(s.from?.address || '')}</div>
                <div style="font-size: 11px; color: #475569; margin-top: 4px;">${escapeHtml([s.from?.email, s.from?.phone].filter(Boolean).join(' • '))}</div>
              </div>
              <div>
                <div style="font-size: 10px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 4px;">${escapeHtml(billLabel)}</div>
                <div style="font-size: 13px; font-weight: 700; color: #0f172a; word-break: break-word;">${escapeHtml(s.to?.name || 'Client Name')}</div>
                ${s.to?.contact ? `<div style="font-size: 11.5px; color: #334155;">${escapeHtml(s.to.contact)}</div>` : ''}
                ${s.to?.taxId ? `<div style="font-size: 11px; font-weight: 600; color: ${accent};">${escapeHtml(s.to.taxId)}</div>` : ''}
                <div style="font-size: 11.5px; color: #334155; white-space: pre-line; line-height: 1.45; margin-top: 2px;">${escapeHtml(s.to?.address || '')}</div>
                ${s.to?.email ? `<div style="font-size: 11px; color: #64748b; margin-top: 2px; word-break: break-word;">${escapeHtml(s.to.email)}</div>` : ''}
                ${s.showShipTo && s.to?.shipAddress ? `
                  <div style="margin-top: 8px; padding-top: 6px; border-top: 1px dashed #cbd5e1;">
                    <div style="font-size: 9.5px; font-weight: 800; color: #64748b; text-transform: uppercase;">${escapeHtml(docCopy.shipTo)}</div>
                    <div style="font-size: 11px; color: #334155; white-space: pre-line;">${escapeHtml(s.to.shipAddress)}</div>
                  </div>
                ` : ''}
              </div>
              <div class="inv-meta-box">
                <div class="inv-meta-row"><span style="color: #64748b;">${escapeHtml(docCopy.issueDate)}:</span><strong>${escapeHtml(s.issueDate || '-')}</strong></div>
                ${s.docType !== 'receipt' ? `<div class="inv-meta-row"><span style="color: #64748b;">${escapeHtml(docCopy.dueDate)}:</span><strong>${escapeHtml(s.dueDate || '-')}</strong></div>` : ''}
                <div class="inv-meta-row"><span style="color: #64748b;">${escapeHtml(docCopy.status)}:</span><strong style="color: ${totals.effectiveStatus === 'Paid' ? '#059669' : accent};">${escapeHtml(localizedStatus)}</strong></div>
                <div class="inv-meta-row" style="border-top: 1px solid #e2e8f0; padding-top: 5px; margin-top: 2px;"><span style="color: #334155; font-weight: 700;">${escapeHtml(ctaVerb)}:</span><strong style="color: ${accent}; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(s.docType === 'receipt' ? totals.netReceivable : totals.balanceDue, s))}</strong></div>
                ${s.reverseCharge ? `<div style="font-size: 10px; font-weight: 700; color: #0f172a; border-top: 1px dashed #cbd5e1; padding-top: 4px;">${escapeHtml(docCopy.reverseCharge)}</div>` : ''}
              </div>
            </div>

            <!-- Line Items Table -->
            <div class="inv-table-wrap">
              <table class="inv-items-table" style="border: ${isGstGrid ? '1px solid #cbd5e1' : 'none'};">
                <thead>
                  <tr style="background: ${isGstGrid ? '#0f172a' : accent}; color: #ffffff;">
                    <th style="padding: 8px 10px; text-align: left;">${escapeHtml(docCopy.description)}</th>
                    ${s.showHsn ? `<th style="padding: 8px; text-align: left;">${escapeHtml(docCopy.hsnCol)}</th>` : ''}
                    <th style="padding: 8px 10px; text-align: right;">${escapeHtml(qtyColLabel)}</th>
                    <th style="padding: 8px 10px; text-align: right;">${escapeHtml(docCopy.rate)}</th>
                    ${s.showItemDiscount ? `<th style="padding: 8px; text-align: right;">${escapeHtml(docCopy.disc)}</th>` : ''}
                    ${s.taxMode !== 'none' ? `<th style="padding: 8px; text-align: right;">${escapeHtml(customTaxLabel)}</th>` : ''}
                    <th style="padding: 8px 10px; text-align: right;">${escapeHtml(docCopy.amount)}</th>
                  </tr>
                </thead>
                <tbody>${tableRowsHtml}</tbody>
              </table>
            </div>

            ${hsnTableHtml}

            <!-- Bottom Summary & QR -->
            <div class="inv-bottom-grid">
              <div style="min-width: 0;">
                ${s.showAmountInWords ? `
                  <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 9px 12px; margin-bottom: 10px;">
                    <div style="font-size: 9.5px; font-weight: 800; color: #64748b; letter-spacing: 0.5px;">${escapeHtml(docCopy.amountInWords)}</div>
                    <div style="font-size: 11.5px; font-weight: 600; color: #0f172a; margin-top: 2px;">${escapeHtml(numberToWords(totals.grandTotal, s))}</div>
                  </div>
                ` : ''}
                ${qrSectionHtml}
                ${s.bankDetails ? `
                  <div style="margin-top: 10px; font-size: 11px; color: #475569; white-space: pre-line; line-height: 1.45; word-break: break-word;">
                    <strong style="display: block; color: #0f172a; font-size: 10px; letter-spacing: 0.5px; margin-bottom: 2px;">${escapeHtml(docCopy.paymentInstructions)}</strong>
                    ${escapeHtml(s.bankDetails)}
                  </div>
                ` : ''}
                ${s.notes || s.terms ? `
                  <div style="margin-top: 10px; font-size: 11px; color: #475569; white-space: pre-line; line-height: 1.45; word-break: break-word;">
                    <strong style="display: block; color: #0f172a; font-size: 10px; letter-spacing: 0.5px; margin-bottom: 2px;">${escapeHtml(docCopy.notesTerms)}</strong>
                    ${escapeHtml([s.notes, s.terms].filter(Boolean).join('\n'))}
                  </div>
                ` : ''}
              </div>

              <div style="display: flex; flex-direction: column; gap: 16px; min-width: 0;">
                <div style="border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden; font-size: 12px;">
                  <div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9;">
                    <span style="color: #475569;">${escapeHtml(docCopy.subtotal)}</span>
                    <strong style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.displaySubtotal, s))}</strong>
                  </div>
                  ${totals.globalDiscountAmount > 0 ? `
                    <div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9; color: #dc2626;">
                      <span>${escapeHtml(docCopy.discount)}</span>
                      <span style="font-variant-numeric: tabular-nums;">-${escapeHtml(formatInvoiceMoney(totals.globalDiscountAmount, s))}</span>
                    </div>
                  ` : ''}
                  ${s.taxMode === 'gst-cgst-sgst' && totals.totalTax > 0 ? `
                    <div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9;"><span>CGST</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.cgstAmount, s))}</span></div>
                    <div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9;"><span>SGST</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.sgstAmount, s))}</span></div>
                  ` : (s.taxMode === 'gst-igst' && totals.totalTax > 0 ? `
                    <div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9;"><span>IGST</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.igstAmount, s))}</span></div>
                  ` : (totals.totalTax > 0 ? `
                    <div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9;"><span>${escapeHtml(customTaxLabel)}${s.taxCalc === 'inclusive' ? ` (${escapeHtml(docCopy.included)})` : ''}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.totalTax, s))}</span></div>
                  ` : ''))}
                  ${totals.shipping > 0 ? `<div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9;"><span>${escapeHtml(docCopy.shipping)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.shipping, s))}</span></div>` : ''}
                  ${totals.roundOff !== 0 ? `<div style="padding: 7px 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #f1f5f9;"><span>${escapeHtml(docCopy.roundOff)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.roundOff, s))}</span></div>` : ''}
                  <div style="padding: 10px 12px; background: ${accent}; color: #ffffff; display: flex; justify-content: space-between; font-size: 14px; font-weight: 800;">
                    <span>${escapeHtml(docCopy.total)}</span>
                    <span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.grandTotal, s))}</span>
                  </div>
                  ${totals.tdsAmount > 0 ? `<div style="padding: 7px 12px; display: flex; justify-content: space-between; color: #dc2626; border-bottom: 1px solid #f1f5f9;"><span>${escapeHtml(docCopy.lessTds)} (${totals.tdsRate}%)</span><span style="font-variant-numeric: tabular-nums;">-${escapeHtml(formatInvoiceMoney(totals.tdsAmount, s))}</span></div>` : ''}
                  ${s.docType !== 'receipt' && (totals.amountPaid > 0 || totals.tdsAmount > 0) ? `
                    ${totals.amountPaid > 0 ? `<div style="padding: 7px 12px; display: flex; justify-content: space-between; color: #059669; border-bottom: 1px solid #f1f5f9;"><span>${escapeHtml(docCopy.amountPaid)}</span><span style="font-variant-numeric: tabular-nums;">-${escapeHtml(formatInvoiceMoney(totals.amountPaid, s))}</span></div>` : ''}
                    <div style="padding: 9px 12px; display: flex; justify-content: space-between; font-weight: 800; color: ${accent}; background: #f8fafc;"><span>${escapeHtml(docCopy.balanceDue)}</span><span style="font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(totals.balanceDue, s))}</span></div>
                  ` : ''}
                </div>
                <div style="display: flex; justify-content: flex-end; padding-top: 8px;">
                  ${sigHtml}
                </div>
              </div>
            </div>
            ${customFooterHtml}
          </div>
        `;
      }
      updateQrPreviewImage(totals);
      persistDraft();
    };

    const renderItemsEditor = () => {
      if (!els.itemsEditor) return;
      const items = this.state.items || [];
      els.itemsEditor.innerHTML = items.map((it, idx) => `
        <div class="inv-item-row" data-idx="${idx}">
          <div style="display: flex; gap: 5px; align-items: center;">
            <span style="font-size: 11px; font-weight: 800; color: var(--accent-cyan); min-width: 22px;">#${idx + 1}</span>
            <input type="text" class="form-input inv-li-desc" data-idx="${idx}" value="${escapeHtml(it.description)}" placeholder="Service or product description..." style="flex: 1; font-size: 12.5px;">
            <button type="button" class="tool-btn secondary inv-li-up" data-idx="${idx}" title="Move item up" ${idx === 0 ? 'disabled style="padding: 4px 6px; font-size: 11px; opacity: 0.4;"' : 'style="padding: 4px 6px; font-size: 11px;"'}>↑</button>
            <button type="button" class="tool-btn secondary inv-li-down" data-idx="${idx}" title="Move item down" ${idx === items.length - 1 ? 'disabled style="padding: 4px 6px; font-size: 11px; opacity: 0.4;"' : 'style="padding: 4px 6px; font-size: 11px;"'}>↓</button>
            <button type="button" class="tool-btn secondary inv-li-dup" data-idx="${idx}" title="Duplicate item" style="padding: 4px 7px; font-size: 11px;">⧉</button>
            <button type="button" class="tool-btn secondary inv-li-del" data-idx="${idx}" title="Remove item" style="padding: 4px 7px; font-size: 11px; color: #f87171;">✕</button>
          </div>
          <div class="inv-item-subgrid">
            ${this.state.showHsn ? `<div><label style="font-size: 10px; color: var(--text-muted);">HSN/SKU</label><input type="text" class="form-input inv-li-hsn" data-idx="${idx}" value="${escapeHtml(it.hsn || '')}" style="font-size: 11.5px;"></div>` : ''}
            <div><label style="font-size: 10px; color: var(--text-muted);">Qty</label><input type="number" class="form-input inv-li-qty" data-idx="${idx}" value="${it.qty}" min="0" step="0.01" style="font-size: 11.5px;"></div>
            ${this.state.showUnit ? `<div><label style="font-size: 10px; color: var(--text-muted);">Unit</label><input type="text" class="form-input inv-li-unit" data-idx="${idx}" value="${escapeHtml(it.unit || '')}" placeholder="hrs" style="font-size: 11.5px;"></div>` : ''}
            <div><label style="font-size: 10px; color: var(--text-muted);">Rate</label><input type="number" class="form-input inv-li-rate" data-idx="${idx}" value="${it.rate}" min="0" step="0.01" style="font-size: 11.5px;"></div>
            ${this.state.showItemDiscount ? `<div><label style="font-size: 10px; color: var(--text-muted);">Disc %</label><input type="number" class="form-input inv-li-disc" data-idx="${idx}" value="${it.discountPct || 0}" min="0" max="100" step="0.5" style="font-size: 11.5px;"></div>` : ''}
            ${['per-item', 'gst-cgst-sgst', 'gst-igst'].includes(this.state.taxMode) ? `<div><label style="font-size: 10px; color: var(--text-muted);">Tax %</label><input type="number" class="form-input inv-li-tax" data-idx="${idx}" value="${it.taxPct ?? this.state.globalTaxRate}" min="0" max="100" step="0.5" style="font-size: 11.5px;"></div>` : ''}
          </div>
        </div>
      `).join('');

      qa('.inv-li-desc').forEach(el => el.addEventListener('input', (e) => { this.state.items[+e.target.dataset.idx].description = e.target.value; renderPaperPreview(); }));
      qa('.inv-li-hsn').forEach(el => el.addEventListener('input', (e) => { this.state.items[+e.target.dataset.idx].hsn = e.target.value; renderPaperPreview(); }));
      qa('.inv-li-qty').forEach(el => el.addEventListener('input', (e) => { this.state.items[+e.target.dataset.idx].qty = Math.max(0, Number(e.target.value) || 0); renderPaperPreview(); }));
      qa('.inv-li-unit').forEach(el => el.addEventListener('input', (e) => { this.state.items[+e.target.dataset.idx].unit = e.target.value; renderPaperPreview(); }));
      qa('.inv-li-rate').forEach(el => el.addEventListener('input', (e) => { this.state.items[+e.target.dataset.idx].rate = Math.max(0, Number(e.target.value) || 0); renderPaperPreview(); }));
      qa('.inv-li-disc').forEach(el => el.addEventListener('input', (e) => { this.state.items[+e.target.dataset.idx].discountPct = Math.min(100, Math.max(0, Number(e.target.value) || 0)); renderPaperPreview(); }));
      qa('.inv-li-tax').forEach(el => el.addEventListener('input', (e) => { this.state.items[+e.target.dataset.idx].taxPct = Math.min(100, Math.max(0, Number(e.target.value) || 0)); renderPaperPreview(); }));
      qa('.inv-li-up').forEach(el => el.addEventListener('click', (e) => {
        const idx = +e.currentTarget.dataset.idx;
        if (idx <= 0) return;
        const arr = this.state.items;
        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
        renderItemsEditor();
        renderPaperPreview();
      }));
      qa('.inv-li-down').forEach(el => el.addEventListener('click', (e) => {
        const idx = +e.currentTarget.dataset.idx;
        const arr = this.state.items;
        if (idx >= arr.length - 1) return;
        [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
        renderItemsEditor();
        renderPaperPreview();
      }));
      qa('.inv-li-dup').forEach(el => el.addEventListener('click', (e) => {
        const idx = +e.currentTarget.dataset.idx;
        const copy = { ...this.state.items[idx], id: `i_${Date.now()}` };
        this.state.items.splice(idx + 1, 0, copy);
        renderItemsEditor();
        renderPaperPreview();
      }));
      qa('.inv-li-del').forEach(el => el.addEventListener('click', (e) => {
        if (this.state.items.length <= 1) {
          this.app?.showToast?.('Keep at least one line item.', 'info');
          return;
        }
        this.state.items.splice(+e.currentTarget.dataset.idx, 1);
        renderItemsEditor();
        renderPaperPreview();
      }));
    };

    const renderVaultLists = () => {
      const profiles = readVault(STORAGE_KEYS.profiles);
      if (els.profilesList) {
        els.profilesList.innerHTML = profiles.length
          ? profiles.map((p, i) => `
              <div class="inv-vault-row">
                <button type="button" class="inv-vault-link-btn inv-load-prof" data-idx="${i}">${escapeHtml(p.name)}</button>
                <button type="button" class="inv-del-prof" data-idx="${i}" style="background: none; border: none; color: #f87171; cursor: pointer;">✕</button>
              </div>
            `).join('')
          : '<div style="font-size: 11px; color: var(--text-muted);">No saved business profiles yet.</div>';
        qa('.inv-load-prof').forEach(b => b.addEventListener('click', (e) => {
          const p = readVault(STORAGE_KEYS.profiles)[+e.currentTarget.dataset.idx];
          if (p) { this.state.from = { ...p }; syncInputsFromState(); renderPaperPreview(); this.app?.showToast?.(`Loaded ${p.name}!`, 'success'); }
        }));
        qa('.inv-del-prof').forEach(b => b.addEventListener('click', (e) => {
          const arr = readVault(STORAGE_KEYS.profiles);
          arr.splice(+e.currentTarget.dataset.idx, 1);
          writeVault(STORAGE_KEYS.profiles, arr);
          renderVaultLists();
        }));
      }

      const clients = readVault(STORAGE_KEYS.clients);
      if (els.clientsList) {
        els.clientsList.innerHTML = clients.length
          ? clients.map((c, i) => `
              <div class="inv-vault-row">
                <button type="button" class="inv-vault-link-btn inv-load-cli" data-idx="${i}">${escapeHtml(c.name)}</button>
                <button type="button" class="inv-del-cli" data-idx="${i}" style="background: none; border: none; color: #f87171; cursor: pointer;">✕</button>
              </div>
            `).join('')
          : '<div style="font-size: 11px; color: var(--text-muted);">No saved clients yet.</div>';
        qa('.inv-load-cli').forEach(b => b.addEventListener('click', (e) => {
          const c = readVault(STORAGE_KEYS.clients)[+e.currentTarget.dataset.idx];
          if (c) { this.state.to = { ...c }; syncInputsFromState(); renderPaperPreview(); this.app?.showToast?.(`Loaded client ${c.name}!`, 'success'); }
        }));
        qa('.inv-del-cli').forEach(b => b.addEventListener('click', (e) => {
          const arr = readVault(STORAGE_KEYS.clients);
          arr.splice(+e.currentTarget.dataset.idx, 1);
          writeVault(STORAGE_KEYS.clients, arr);
          renderVaultLists();
        }));
      }

      const hist = readVault(STORAGE_KEYS.history);
      if (els.historyList) {
        els.historyList.innerHTML = hist.length
          ? hist.map((h, i) => {
              const t = calculateInvoiceTotals(h);
              return `
                <div style="display: flex; justify-content: space-between; align-items: center; gap: 6px; padding: 6px 8px; border: 1px solid var(--border-color); border-radius: 6px; font-size: 11.5px;">
                  <div style="min-width: 0; flex: 1;">
                    <strong style="color: var(--text-main);">${escapeHtml(h.invoiceNumber)}</strong>
                    <span style="color: var(--text-muted);"> • ${escapeHtml(h.to?.name || 'Client')}</span>
                  </div>
                  <strong style="color: #10b981; font-variant-numeric: tabular-nums;">${escapeHtml(formatInvoiceMoney(t.grandTotal, h))}</strong>
                  <button type="button" class="tool-btn secondary inv-clone-hist" data-idx="${i}" title="Clone as next numbered invoice" style="font-size: 10.5px; padding: 3px 7px;">Clone</button>
                  <button type="button" class="tool-btn secondary inv-load-hist" data-idx="${i}" style="font-size: 10.5px; padding: 3px 8px;">Load</button>
                  <button type="button" class="inv-del-hist" data-idx="${i}" style="background: none; border: none; color: #f87171; cursor: pointer;">✕</button>
                </div>
              `;
            }).join('')
          : '<div style="font-size: 11px; color: var(--text-muted);">No saved invoices yet — click "Save to History" to keep local records.</div>';
        qa('.inv-clone-hist').forEach(b => b.addEventListener('click', (e) => {
          const doc = readVault(STORAGE_KEYS.history)[+e.currentTarget.dataset.idx];
          if (doc) {
            const cloned = JSON.parse(JSON.stringify(doc));
            cloned.invoiceNumber = incrementDocNumber(cloned.invoiceNumber, cloned.docType);
            cloned.issueDate = todayIso(0);
            const termsDays = parseInt(cloned.termsPreset, 10);
            if (!isNaN(termsDays)) cloned.dueDate = todayIso(termsDays);
            cloned.amountPaid = 0;
            cloned.status = cloned.docType === 'quote' ? 'Quote' : 'Pending';
            cloned.stampOverride = 'auto';
            this.state = cloned;
            syncInputsFromState();
            renderItemsEditor();
            renderPaperPreview();
            this.app?.showToast?.(`Cloned as ${cloned.invoiceNumber}!`, 'success');
          }
        }));
        qa('.inv-load-hist').forEach(b => b.addEventListener('click', (e) => {
          const doc = readVault(STORAGE_KEYS.history)[+e.currentTarget.dataset.idx];
          if (doc) {
            this.state = JSON.parse(JSON.stringify(doc));
            syncInputsFromState();
            renderItemsEditor();
            renderPaperPreview();
            this.app?.showToast?.(`Loaded ${doc.invoiceNumber}!`, 'success');
          }
        }));
        qa('.inv-del-hist').forEach(b => b.addEventListener('click', (e) => {
          const arr = readVault(STORAGE_KEYS.history);
          arr.splice(+e.currentTarget.dataset.idx, 1);
          writeVault(STORAGE_KEYS.history, arr);
          renderVaultLists();
        }));
      }
    };

    const syncVisibility = () => {
      if (els.customCurWrap) els.customCurWrap.style.display = this.state.currency === 'CUSTOM' ? 'block' : 'none';
      if (els.footerText) els.footerText.disabled = !this.state.showFooterNote;
      if (els.logoClear) els.logoClear.style.display = this.state.from?.logoDataUrl ? 'inline-flex' : 'none';
      if (els.shipToWrap) els.shipToWrap.style.display = this.state.showShipTo ? 'flex' : 'none';
      if (els.globalTaxWrap) els.globalTaxWrap.style.display = this.state.taxMode === 'none' ? 'none' : 'block';
      if (els.paid) els.paid.disabled = this.state.docType === 'receipt';
      if (els.upiWrap) els.upiWrap.style.display = this.state.qrMode === 'upi' ? 'block' : 'none';
      if (els.urlWrap) els.urlWrap.style.display = this.state.qrMode === 'url' ? 'block' : 'none';
      const st = this.state.signatureType;
      if (els.sigTypedWrap) els.sigTypedWrap.style.display = st === 'typed' ? 'block' : 'none';
      if (els.sigDrawWrap) els.sigDrawWrap.style.display = st === 'draw' ? 'flex' : 'none';
      if (els.sigUploadWrap) els.sigUploadWrap.style.display = st === 'upload' ? 'block' : 'none';
    };

    const restoreSignaturePad = () => {
      if (!els.sigCanvas || typeof els.sigCanvas.getContext !== 'function') return;
      const sCtx = els.sigCanvas.getContext('2d');
      sCtx.clearRect(0, 0, els.sigCanvas.width, els.sigCanvas.height);
      if (this.state.signatureType === 'draw' && this.state.signatureDataUrl && typeof Image !== 'undefined') {
        const img = new Image();
        img.onload = () => {
          sCtx.clearRect(0, 0, els.sigCanvas.width, els.sigCanvas.height);
          sCtx.drawImage(img, 0, 0, els.sigCanvas.width, els.sigCanvas.height);
        };
        img.src = this.state.signatureDataUrl;
      }
    };

    const syncInputsFromState = () => {
      const s = this.state;
      els.docType.value = s.docType || 'invoice';
      els.currency.value = s.currency || 'USD';
      if (els.curSymbol) els.curSymbol.value = s.customCurrency?.symbol ?? 'R$';
      if (els.curCode) els.curCode.value = s.customCurrency?.code || 'BRL';
      if (els.curDecimals) els.curDecimals.value = String(s.customCurrency?.decimals ?? 2);
      if (els.curMajor) els.curMajor.value = s.customCurrency?.major || '';
      if (els.docLang) els.docLang.value = s.docLang || 'en';
      if (els.customTitle) els.customTitle.value = s.customDocTitle || '';
      els.number.value = s.invoiceNumber || '';
      if (els.po) els.po.value = s.poNumber || '';
      if (els.status) els.status.value = s.status || 'Pending';
      if (els.issueDate) els.issueDate.value = s.issueDate || '';
      if (els.termsPreset) els.termsPreset.value = s.termsPreset || '15';
      if (els.dueDate) els.dueDate.value = s.dueDate || '';
      if (els.fromName) els.fromName.value = s.from?.name || '';
      if (els.fromTaxId) els.fromTaxId.value = s.from?.taxId || '';
      if (els.fromEmail) els.fromEmail.value = s.from?.email || '';
      if (els.fromPhone) els.fromPhone.value = s.from?.phone || '';
      if (els.fromTagline) els.fromTagline.value = s.from?.tagline || '';
      if (els.fromAddress) els.fromAddress.value = s.from?.address || '';
      if (els.toName) els.toName.value = s.to?.name || '';
      if (els.toContact) els.toContact.value = s.to?.contact || '';
      if (els.toEmail) els.toEmail.value = s.to?.email || '';
      if (els.toTaxId) els.toTaxId.value = s.to?.taxId || '';
      if (els.toAddress) els.toAddress.value = s.to?.address || '';
      if (els.showShipTo) els.showShipTo.checked = Boolean(s.showShipTo);
      if (els.toShip) els.toShip.value = s.to?.shipAddress || '';
      if (els.taxMode) els.taxMode.value = s.taxMode || 'single';
      if (els.globalTax) els.globalTax.value = s.globalTaxRate ?? 0;
      if (els.taxCalc) els.taxCalc.value = s.taxCalc || 'exclusive';
      if (els.taxLabel) els.taxLabel.value = s.taxLabel || '';
      if (els.tdsRate) els.tdsRate.value = s.tdsRate ?? 0;
      if (els.reverseCharge) els.reverseCharge.checked = Boolean(s.reverseCharge);
      if (els.showHsn) els.showHsn.checked = Boolean(s.showHsn);
      if (els.showDisc) els.showDisc.checked = Boolean(s.showItemDiscount);
      if (els.showUnit) els.showUnit.checked = Boolean(s.showUnit);
      if (els.discType) els.discType.value = s.discountType || 'pct';
      if (els.discVal) els.discVal.value = s.discountValue ?? 0;
      if (els.shipping) els.shipping.value = s.shipping ?? 0;
      if (els.paid) els.paid.value = s.amountPaid ?? 0;
      if (els.showWords) els.showWords.checked = Boolean(s.showAmountInWords);
      if (els.roundOff) els.roundOff.checked = Boolean(s.enableRoundOff);
      if (els.template) els.template.value = s.template || 'executive';
      if (els.fontPair) els.fontPair.value = s.fontPair || 'sans';
      if (els.paperSize) els.paperSize.value = s.paperSize || 'a4';
      if (els.accentColor) els.accentColor.value = s.accentColor || '#0284c7';
      if (els.stamp) els.stamp.value = s.stampOverride || 'auto';
      if (els.qrMode) els.qrMode.value = s.qrMode || 'none';
      if (els.upiId) els.upiId.value = s.upiId || '';
      if (els.payUrl) els.payUrl.value = s.paymentLinkUrl || '';
      if (els.sigType) els.sigType.value = s.signatureType || 'typed';
      if (els.sigTitle) els.sigTitle.value = s.signatureTitle || 'Authorized Signatory';
      if (els.sigName) els.sigName.value = s.signatureName || '';
      if (els.bank) els.bank.value = s.bankDetails || '';
      if (els.notes) els.notes.value = s.notes || '';
      if (els.terms) els.terms.value = s.terms || '';
      if (els.showFooter) els.showFooter.checked = Boolean(s.showFooterNote);
      if (els.footerText) els.footerText.value = s.customFooterText || '';
      syncVisibility();
      restoreSignaturePad();
    };

    // Left Tabs Switcher
    qa('#inv-left-tabs [data-inv-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.invTab;
        this.activeLeftTab = t;
        qa('#inv-left-tabs [data-inv-tab]').forEach(b => b.classList.toggle('active', b === btn));
        Object.entries(els.tabPanels).forEach(([k, p]) => { if (p) p.style.display = k === t ? 'flex' : 'none'; });
      });
    });

    // Presets Switcher
    qa('.inv-preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.state = createPresetState(btn.dataset.preset);
        syncInputsFromState();
        renderItemsEditor();
        renderPaperPreview();
        this.app?.showToast?.(`Loaded ${btn.textContent.trim()} preset!`, 'success');
      });
    });

    // Bind scalar form inputs
    const bindField = (el, pathFn, evt = 'input') => {
      el?.addEventListener(evt, () => {
        pathFn(el);
        syncVisibility();
        renderPaperPreview();
      });
    };

    bindField(els.docType, el => { this.state.docType = el.value; }, 'change');
    bindField(els.currency, el => {
      this.state.currency = el.value;
      if (el.value === 'INR' && this.state.qrMode === 'url' && this.state.upiId) this.state.qrMode = 'upi';
    }, 'change');
    const ensureCustomCur = () => {
      if (!this.state.customCurrency || typeof this.state.customCurrency !== 'object') {
        this.state.customCurrency = { code: 'BRL', symbol: 'R$', decimals: 2, major: 'Reais', minor: 'Centavos' };
      }
      return this.state.customCurrency;
    };
    bindField(els.curSymbol, el => { ensureCustomCur().symbol = el.value; });
    bindField(els.curCode, el => { ensureCustomCur().code = el.value.toUpperCase(); });
    bindField(els.curDecimals, el => { ensureCustomCur().decimals = Number(el.value) === 0 ? 0 : 2; }, 'change');
    bindField(els.curMajor, el => { ensureCustomCur().major = el.value; });
    bindField(els.docLang, el => { this.state.docLang = el.value; }, 'change');
    bindField(els.customTitle, el => { this.state.customDocTitle = el.value; });
    bindField(els.number, el => { this.state.invoiceNumber = el.value; });
    bindField(els.po, el => { this.state.poNumber = el.value; });
    bindField(els.status, el => {
      this.state.status = el.value;
      const totals = calculateInvoiceTotals(this.state);
      if (el.value === 'Paid' && this.state.docType !== 'receipt') {
        this.state.amountPaid = totals.grandTotal;
        if (els.paid) els.paid.value = this.state.amountPaid;
      } else if (['Pending', 'Overdue', 'Draft', 'Quote'].includes(el.value) && this.state.amountPaid >= totals.grandTotal && totals.grandTotal > 0) {
        this.state.amountPaid = 0;
        if (els.paid) els.paid.value = 0;
      }
    }, 'change');
    bindField(els.issueDate, el => {
      this.state.issueDate = el.value;
      if (els.termsPreset?.value !== 'custom' && el.value) {
        const d = new Date(el.value);
        if (!isNaN(d.getTime())) {
          d.setDate(d.getDate() + (parseInt(els.termsPreset.value, 10) || 0));
          this.state.dueDate = d.toISOString().slice(0, 10);
          if (els.dueDate) els.dueDate.value = this.state.dueDate;
        }
      }
    }, 'change');
    bindField(els.termsPreset, el => {
      this.state.termsPreset = el.value;
      if (el.value !== 'custom' && this.state.issueDate) {
        const d = new Date(this.state.issueDate);
        if (!isNaN(d.getTime())) {
          d.setDate(d.getDate() + (parseInt(el.value, 10) || 0));
          this.state.dueDate = d.toISOString().slice(0, 10);
          if (els.dueDate) els.dueDate.value = this.state.dueDate;
        }
      }
    }, 'change');
    bindField(els.dueDate, el => {
      this.state.dueDate = el.value;
      this.state.termsPreset = 'custom';
      if (els.termsPreset) els.termsPreset.value = 'custom';
    }, 'change');

    els.bumpNum?.addEventListener('click', () => {
      this.state.invoiceNumber = incrementDocNumber(this.state.invoiceNumber, this.state.docType);
      if (els.number) els.number.value = this.state.invoiceNumber;
      renderPaperPreview();
    });

    bindField(els.fromName, el => { this.state.from.name = el.value; });
    bindField(els.fromTaxId, el => { this.state.from.taxId = el.value; });
    bindField(els.fromEmail, el => { this.state.from.email = el.value; });
    bindField(els.fromPhone, el => { this.state.from.phone = el.value; });
    bindField(els.fromTagline, el => { this.state.from.tagline = el.value; });
    bindField(els.fromAddress, el => { this.state.from.address = el.value; });
    bindField(els.toName, el => { this.state.to.name = el.value; });
    bindField(els.toContact, el => { this.state.to.contact = el.value; });
    bindField(els.toEmail, el => { this.state.to.email = el.value; });
    bindField(els.toTaxId, el => { this.state.to.taxId = el.value; });
    bindField(els.toAddress, el => { this.state.to.address = el.value; });
    bindField(els.showShipTo, el => { this.state.showShipTo = el.checked; }, 'change');
    bindField(els.toShip, el => { this.state.to.shipAddress = el.value; });

    bindField(els.taxMode, el => { this.state.taxMode = el.value; renderItemsEditor(); }, 'change');
    bindField(els.globalTax, el => {
      const v = Math.max(0, Number(el.value) || 0);
      this.state.globalTaxRate = v;
      this.state.items.forEach(it => { it.taxPct = v; });
      renderItemsEditor();
    });
    bindField(els.taxCalc, el => { this.state.taxCalc = el.value; }, 'change');
    bindField(els.taxLabel, el => { this.state.taxLabel = el.value; });
    bindField(els.tdsRate, el => { this.state.tdsRate = Math.min(100, Math.max(0, Number(el.value) || 0)); });
    bindField(els.reverseCharge, el => { this.state.reverseCharge = el.checked; }, 'change');
    bindField(els.showHsn, el => { this.state.showHsn = el.checked; renderItemsEditor(); }, 'change');
    bindField(els.showDisc, el => { this.state.showItemDiscount = el.checked; renderItemsEditor(); }, 'change');
    bindField(els.showUnit, el => { this.state.showUnit = el.checked; renderItemsEditor(); }, 'change');

    els.addItemBtn?.addEventListener('click', () => {
      this.state.items.push({ id: `i_${Date.now()}`, description: '', hsn: '', qty: 1, unit: 'hrs', rate: 0, discountPct: 0, taxPct: this.state.globalTaxRate || 0 });
      renderItemsEditor();
      renderPaperPreview();
    });

    bindField(els.discType, el => { this.state.discountType = el.value; }, 'change');
    bindField(els.discVal, el => { this.state.discountValue = Math.max(0, Number(el.value) || 0); });
    bindField(els.shipping, el => { this.state.shipping = Math.max(0, Number(el.value) || 0); });
    bindField(els.paid, el => { this.state.amountPaid = Math.max(0, Number(el.value) || 0); });
    bindField(els.showWords, el => { this.state.showAmountInWords = el.checked; }, 'change');
    bindField(els.roundOff, el => { this.state.enableRoundOff = el.checked; }, 'change');

    bindField(els.template, el => { this.state.template = el.value; }, 'change');
    bindField(els.fontPair, el => { this.state.fontPair = el.value; }, 'change');
    bindField(els.paperSize, el => { this.state.paperSize = el.value; }, 'change');
    bindField(els.accentColor, el => { this.state.accentColor = el.value; });
    qa('.inv-swatch').forEach(btn => btn.addEventListener('click', () => {
      this.state.accentColor = btn.dataset.color;
      if (els.accentColor) els.accentColor.value = btn.dataset.color;
      renderPaperPreview();
    }));
    bindField(els.stamp, el => { this.state.stampOverride = el.value; }, 'change');
    bindField(els.qrMode, el => { this.state.qrMode = el.value; }, 'change');
    bindField(els.upiId, el => { this.state.upiId = el.value; });
    bindField(els.payUrl, el => { this.state.paymentLinkUrl = el.value; });
    bindField(els.sigType, el => { this.state.signatureType = el.value; }, 'change');
    bindField(els.sigTitle, el => { this.state.signatureTitle = el.value; });
    bindField(els.sigName, el => { this.state.signatureName = el.value; });
    bindField(els.bank, el => { this.state.bankDetails = el.value; });
    bindField(els.notes, el => { this.state.notes = el.value; });
    bindField(els.terms, el => { this.state.terms = el.value; });
    bindField(els.showFooter, el => { this.state.showFooterNote = el.checked; }, 'change');
    bindField(els.footerText, el => { this.state.customFooterText = el.value; });

    // Business Logo Upload (downscaled safely for localStorage budget)
    els.logoBtn?.addEventListener('click', () => els.logoInput?.click());
    els.logoInput?.addEventListener('change', (e) => {
      const f = e.target?.files?.[0];
      if (!f || typeof FileReader === 'undefined') return;
      const fr = new FileReader();
      fr.onload = async () => {
        this.state.from.logoDataUrl = await downscaleImageDataUrl(String(fr.result || ''), 480);
        syncVisibility();
        renderPaperPreview();
      };
      fr.readAsDataURL(f);
    });
    els.logoClear?.addEventListener('click', () => {
      this.state.from.logoDataUrl = '';
      if (els.logoInput) els.logoInput.value = '';
      syncVisibility();
      renderPaperPreview();
    });

    // Drawn Signature Canvas (2x internal resolution + smooth curve strokes)
    if (els.sigCanvas && typeof els.sigCanvas.getContext === 'function') {
      const sCtx = els.sigCanvas.getContext('2d');
      let lastPt = null;
      const getPos = (ev) => {
        const rect = els.sigCanvas.getBoundingClientRect();
        return {
          x: ((ev.clientX - rect.left) / Math.max(1, rect.width)) * els.sigCanvas.width,
          y: ((ev.clientY - rect.top) / Math.max(1, rect.height)) * els.sigCanvas.height
        };
      };
      els.sigCanvas.addEventListener('pointerdown', (ev) => {
        this._sigDrawing = true;
        try { els.sigCanvas.setPointerCapture?.(ev.pointerId); } catch (_) {}
        const p = getPos(ev);
        lastPt = p;
        sCtx.strokeStyle = '#0f172a';
        sCtx.lineWidth = 4.2;
        sCtx.lineCap = 'round';
        sCtx.lineJoin = 'round';
        sCtx.beginPath();
        sCtx.moveTo(p.x, p.y);
        sCtx.lineTo(p.x + 0.25, p.y + 0.25);
        sCtx.stroke();
      });
      els.sigCanvas.addEventListener('pointermove', (ev) => {
        if (!this._sigDrawing) return;
        const p = getPos(ev);
        if (lastPt && typeof sCtx.quadraticCurveTo === 'function') {
          const midX = (lastPt.x + p.x) / 2;
          const midY = (lastPt.y + p.y) / 2;
          sCtx.quadraticCurveTo(lastPt.x, lastPt.y, midX, midY);
        } else {
          sCtx.lineTo(p.x, p.y);
        }
        sCtx.stroke();
        lastPt = p;
      });
      const finishSig = () => {
        if (!this._sigDrawing) return;
        this._sigDrawing = false;
        lastPt = null;
        this.state.signatureDataUrl = els.sigCanvas.toDataURL('image/png');
        renderPaperPreview();
      };
      els.sigCanvas.addEventListener('pointerup', finishSig);
      els.sigCanvas.addEventListener('pointercancel', finishSig);
      els.sigClear?.addEventListener('click', () => {
        sCtx.clearRect(0, 0, els.sigCanvas.width, els.sigCanvas.height);
        this.state.signatureDataUrl = '';
        renderPaperPreview();
      });
    }

    els.sigFile?.addEventListener('change', (e) => {
      const f = e.target?.files?.[0];
      if (!f || typeof FileReader === 'undefined') return;
      const fr = new FileReader();
      fr.onload = async () => {
        this.state.signatureDataUrl = await downscaleImageDataUrl(String(fr.result || ''), 480);
        renderPaperPreview();
      };
      fr.readAsDataURL(f);
    });

    // Vault Operations
    els.saveProfileBtn?.addEventListener('click', () => {
      const profName = String(this.state.from?.name || '').trim();
      if (!profName) {
        this.app?.showToast?.('Enter a Business Name before saving profile.', 'error');
        return;
      }
      const arr = readVault(STORAGE_KEYS.profiles).filter(p => p.name !== profName);
      arr.unshift({ ...this.state.from, name: profName });
      writeVault(STORAGE_KEYS.profiles, arr.slice(0, 15));
      renderVaultLists();
      this.app?.showToast?.('Saved business profile locally!', 'success');
    });
    els.saveClientBtn?.addEventListener('click', () => {
      const cliName = String(this.state.to?.name || '').trim();
      if (!cliName) {
        this.app?.showToast?.('Enter a Client Name before saving client.', 'error');
        return;
      }
      const arr = readVault(STORAGE_KEYS.clients).filter(c => c.name !== cliName);
      arr.unshift({ ...this.state.to, name: cliName });
      writeVault(STORAGE_KEYS.clients, arr.slice(0, 30));
      renderVaultLists();
      this.app?.showToast?.('Saved client contact locally!', 'success');
    });
    els.saveHistoryBtn?.addEventListener('click', () => {
      const arr = readVault(STORAGE_KEYS.history).filter(h => h.invoiceNumber !== this.state.invoiceNumber);
      arr.unshift(JSON.parse(JSON.stringify(this.state)));
      writeVault(STORAGE_KEYS.history, arr.slice(0, 40));
      renderVaultLists();
      this.app?.showToast?.(`Saved ${this.state.invoiceNumber} to browser history!`, 'success');
    });
    els.toInvoiceBtn?.addEventListener('click', () => {
      const isGst = ['gst-cgst-sgst', 'gst-igst'].includes(this.state.taxMode);
      const nextPrefix = isGst ? 'TAX' : 'INV';
      this.state.docType = isGst ? 'tax-invoice' : 'invoice';
      this.state.status = 'Pending';
      this.state.stampOverride = 'auto';
      this.state.issueDate = todayIso(0);
      const dDays = parseInt(this.state.termsPreset, 10);
      if (!isNaN(dDays)) this.state.dueDate = todayIso(dDays);
      const curNum = String(this.state.invoiceNumber || '').trim();
      if (/^(QUO|PI|EST|DRAFT)(?=[-_\s\d])/i.test(curNum)) {
        this.state.invoiceNumber = curNum.replace(/^(QUO|PI|EST|DRAFT)/i, nextPrefix);
      } else if (!new RegExp(`^${nextPrefix}`, 'i').test(curNum)) {
        this.state.invoiceNumber = incrementDocNumber('', this.state.docType);
      }
      syncInputsFromState();
      renderPaperPreview();
      this.app?.showToast?.(`Converted to ${resolveDocTitle(this.state)} #${this.state.invoiceNumber}!`, 'success');
    });
    els.markReceiptBtn?.addEventListener('click', () => {
      const totals = calculateInvoiceTotals(this.state);
      this.state.docType = 'receipt';
      this.state.status = 'Paid';
      this.state.stampOverride = 'PAID';
      this.state.amountPaid = totals.netReceivable;
      const curNum = String(this.state.invoiceNumber || '').trim();
      if (/^(INV|TAX|GST|QUO|PI|PO|CN)(?=[-_\s\d])/i.test(curNum)) {
        this.state.invoiceNumber = curNum.replace(/^(INV|TAX|GST|QUO|PI|PO|CN)/i, 'RCPT');
      } else if (!/^RCPT/i.test(curNum)) {
        this.state.invoiceNumber = curNum ? `RCPT-${curNum}` : 'RCPT-001';
      }
      syncInputsFromState();
      renderPaperPreview();
      this.app?.showToast?.('Converted invoice into Paid Receipt!', 'success');
    });
    els.clearBlankBtn?.addEventListener('click', () => {
      const preservedFrom = { ...(this.state.from || createPresetState('freelance').from) };
      const nextNum = incrementDocNumber(this.state.invoiceNumber, this.state.docType);
      this.state = {
        ...createPresetState('freelance'),
        docLang: this.state.docLang || 'en',
        currency: this.state.currency || 'USD',
        customCurrency: this.state.customCurrency ? { ...this.state.customCurrency } : createPresetState('freelance').customCurrency,
        template: this.state.template || 'executive',
        paperSize: this.state.paperSize || 'a4',
        fontPair: this.state.fontPair || 'sans',
        accentColor: this.state.accentColor || '#0284c7',
        taxMode: this.state.taxMode || 'single',
        taxCalc: this.state.taxCalc || 'exclusive',
        taxLabel: this.state.taxLabel || '',
        globalTaxRate: this.state.globalTaxRate ?? 0,
        showFooterNote: Boolean(this.state.showFooterNote),
        customFooterText: this.state.customFooterText || '',
        qrMode: this.state.qrMode || 'none',
        upiId: this.state.upiId || '',
        paymentLinkUrl: this.state.paymentLinkUrl || '',
        bankDetails: this.state.bankDetails || '',
        signatureType: this.state.signatureType || 'typed',
        signatureName: this.state.signatureName || '',
        signatureTitle: this.state.signatureTitle || 'Authorized Signatory',
        signatureDataUrl: this.state.signatureDataUrl || '',
        from: preservedFrom,
        invoiceNumber: nextNum,
        poNumber: '',
        status: 'Pending',
        stampOverride: 'auto',
        amountPaid: 0,
        discountValue: 0,
        shipping: 0,
        tdsRate: 0,
        reverseCharge: false,
        notes: '',
        items: [{ id: `b_${Date.now()}`, description: '', hsn: '', qty: 1, unit: 'hrs', rate: 0, discountPct: 0, taxPct: this.state.globalTaxRate ?? 0 }],
        to: { name: '', contact: '', email: '', phone: '', taxId: '', address: '', shipAddress: '' }
      };
      syncInputsFromState();
      renderItemsEditor();
      renderPaperPreview();
      this.app?.showToast?.('Started blank document (kept your business profile)!', 'info');
    });

    els.exportJsonBtn?.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
      triggerDownload(blob, `${this.state.invoiceNumber || 'invoice'}_backup.json`);
    });
    els.importJsonBtn?.addEventListener('click', () => els.importJsonInput?.click());
    els.importJsonInput?.addEventListener('change', async (e) => {
      const f = e.target?.files?.[0];
      if (!f) return;
      try {
        const obj = parseInvoiceJson(await f.text());
        this.state = obj;
        syncInputsFromState();
        renderItemsEditor();
        renderPaperPreview();
        this.app?.showToast?.('Imported invoice JSON backup!', 'success');
      } catch (err) {
        this.app?.showToast?.(err.message, 'error');
      }
    });

    // Export Bar Actions (Summary, Share, CSV, Print, PNG, PDF)
    const buildSummaryPayload = () => {
      const totals = calculateInvoiceTotals(this.state);
      const docCopy = resolveDocCopy(this.state);
      const title = resolveDocTitle(this.state, docCopy);
      const text = [
        `${title} #${this.state.invoiceNumber}`,
        `${docCopy.from}: ${this.state.from?.name || ''}`,
        `${docCopy.billLabels[this.state.docType] || 'To'}: ${this.state.to?.name || ''}`,
        `${docCopy.issueDate}: ${this.state.issueDate} | ${docCopy.dueDate}: ${this.state.dueDate}`,
        `${docCopy.total}: ${formatInvoiceMoney(totals.grandTotal, this.state)}`,
        `${this.state.docType === 'receipt' ? `${docCopy.status}: ${docCopy.statusLabels.Paid}` : `${docCopy.balanceDue}: ${formatInvoiceMoney(totals.balanceDue, this.state)}`}`,
        this.state.paymentLinkUrl ? `Pay Link: ${this.state.paymentLinkUrl}` : (this.state.upiId ? `UPI ID: ${this.state.upiId}` : '')
      ].filter(Boolean).join('\n');
      return { title, text, totals };
    };

    els.copySummaryBtn?.addEventListener('click', () => {
      const { text } = buildSummaryPayload();
      this.app?.copyText?.(text);
    });

    els.waBtn?.addEventListener('click', () => {
      const { text } = buildSummaryPayload();
      if (typeof window !== 'undefined') window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });

    els.emailBtn?.addEventListener('click', () => {
      const { title, text } = buildSummaryPayload();
      const subject = `${title} #${this.state.invoiceNumber || ''} — ${this.state.from?.name || ''}`.trim();
      const toEmail = encodeURIComponent(this.state.to?.email || '');
      if (typeof window !== 'undefined') window.location.href = `mailto:${toEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    });

    els.exportCsvBtn?.addEventListener('click', () => {
      const totals = calculateInvoiceTotals(this.state);
      const csv = serializeInvoiceCsv(this.state, totals);
      triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `${this.state.invoiceNumber || 'invoice'}_items.csv`);
      this.app?.showToast?.('Exported CSV line items!', 'success');
    });

    els.printBtn?.addEventListener('click', async () => {
      try {
        const totals = calculateInvoiceTotals(this.state);
        const paperSize = this.state.paperSize || 'a4';
        const canvases = await renderInvoiceCanvases(this.state, totals, { scale: 2, paperSize });
        const win = typeof window !== 'undefined' ? window.open('', '_blank', 'width=900,height=950') : null;
        if (!win) {
          this.app?.showToast?.('Popup blocked — use Download PDF instead!', 'info');
          return;
        }
        const pageSizeCss = this.state.template === 'thermal' ? '' : `size:${paperSize === 'letter' ? 'letter portrait' : 'A4 portrait'};`;
        const imgs = canvases.map((c, idx) => `<img src="${c.toDataURL('image/png')}" style="width:100%;display:block;${idx < canvases.length - 1 ? 'page-break-after:always;' : ''}">`).join('');
        win.document.write(`<!DOCTYPE html><html><head><title>${escapeHtml(this.state.invoiceNumber)}</title><style>@page{margin:0;${pageSizeCss}}body{margin:0;background:#fff;}</style></head><body>${imgs}<script>window.onload=function(){setTimeout(function(){window.print();},150);}<\/script></body></html>`);
        win.document.close();
      } catch (err) {
        this.app?.showToast?.(`Print error: ${err.message}`, 'error');
      }
    });

    els.downloadPngBtn?.addEventListener('click', async () => {
      const prevTxt = els.downloadPngBtn.textContent;
      els.downloadPngBtn.textContent = '⏳ Rendering...';
      els.downloadPngBtn.disabled = true;
      try {
        const totals = calculateInvoiceTotals(this.state);
        const paperSize = this.state.paperSize || 'a4';
        const canvases = await renderInvoiceCanvases(this.state, totals, { scale: 2, paperSize });
        for (let i = 0; i < canvases.length; i++) {
          const blob = await new Promise(r => canvases[i].toBlob(r, 'image/png'));
          if (blob) {
            const suffix = canvases.length > 1 ? `_page${i + 1}` : '';
            triggerDownload(blob, `${this.state.invoiceNumber || 'invoice'}${suffix}.png`);
          }
        }
        this.app?.showToast?.(`Exported ${canvases.length} Retina PNG image${canvases.length > 1 ? 's' : ''}!`, 'success');
      } catch (err) {
        this.app?.showToast?.(`PNG export error: ${err.message}`, 'error');
      } finally {
        els.downloadPngBtn.textContent = prevTxt;
        els.downloadPngBtn.disabled = false;
      }
    });

    els.downloadPdfBtn?.addEventListener('click', async () => {
      const prevTxt = els.downloadPdfBtn.textContent;
      els.downloadPdfBtn.textContent = '⏳ Building PDF...';
      els.downloadPdfBtn.disabled = true;
      try {
        const totals = calculateInvoiceTotals(this.state);
        const paperSize = this.state.paperSize || 'a4';
        const canvases = await renderInvoiceCanvases(this.state, totals, { scale: 2, paperSize });
        const isThermal = this.state.template === 'thermal';
        const first = canvases[0];
        const wPt = isThermal ? 226 : (paperSize === 'letter' ? 612 : 595.28);
        const hPt = isThermal ? Math.round((first.height / Math.max(1, first.width)) * wPt) : (paperSize === 'letter' ? 792 : 841.89);

        let jsPDF = typeof window !== 'undefined' ? window.jspdf?.jsPDF : null;
        if (!jsPDF && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
          try {
            await Promise.race([
              loadScriptOnce('jspdf', 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'),
              new Promise((_, rej) => setTimeout(() => rej(new Error('CDN timeout')), 4500))
            ]);
            jsPDF = window.jspdf?.jsPDF || null;
          } catch (_) {
            jsPDF = null;
          }
        }

        const filename = `${this.state.invoiceNumber || 'invoice'}.pdf`;
        if (jsPDF) {
          const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: [wPt, hPt] });
          canvases.forEach((c, idx) => {
            if (idx > 0) doc.addPage([wPt, hPt], 'portrait');
            doc.addImage(c.toDataURL('image/png'), 'PNG', 0, 0, wPt, hPt);
          });
          doc.save(filename);
          this.app?.showToast?.(`Downloaded ${filename}!`, 'success');
        } else {
          // 100% Zero-CDN Offline PDF Engine fallback
          const pdfBytes = buildOfflinePdfFromCanvases(canvases, wPt, hPt);
          triggerDownload(new Blob([pdfBytes], { type: 'application/pdf' }), filename);
          this.app?.showToast?.(`Downloaded ${filename} (100% Offline PDF Engine)!`, 'success');
        }
      } catch (err) {
        this.app?.showToast?.(`PDF export error: ${err.message}`, 'error');
      } finally {
        els.downloadPdfBtn.textContent = prevTxt;
        els.downloadPdfBtn.disabled = false;
      }
    });

    appInstance?.registerTabSwitcher?.('invoice-generator', (tabId) => {
      const key = String(tabId || '').trim().toLowerCase();
      if (['gst', 'receipt', 'quote', 'freelance'].includes(key)) {
        this.state = createPresetState(key);
        syncInputsFromState();
        renderItemsEditor();
        renderPaperPreview();
      } else if (key === 'tax-invoice') {
        this.state = createPresetState('gst');
        syncInputsFromState();
        renderItemsEditor();
        renderPaperPreview();
      }
    });

    // Initial Populate & Render
    syncInputsFromState();
    renderItemsEditor();
    renderVaultLists();
    renderPaperPreview();
  },

  cleanup() {
    this._sigDrawing = false;
  }
};
