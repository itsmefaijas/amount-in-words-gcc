/*
 * Amount in words for Gulf currencies, in English and Arabic.
 * Pure functions, no DOM. Browser: window.AmountWords. Node: require('./words.js').
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AmountWords = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // gender of the Arabic noun: 'm' or 'f'
  var CURRENCIES = {
    OMR: { decimals: 3, en: ['Omani Rial', 'Omani Rials', 'Baisa', 'Baisa'], ar: ['ريال عماني', 'بيسة'], arGender: ['m', 'f'] },
    AED: { decimals: 2, en: ['UAE Dirham', 'UAE Dirhams', 'Fil', 'Fils'], ar: ['درهم إماراتي', 'فلس'], arGender: ['m', 'm'] },
    SAR: { decimals: 2, en: ['Saudi Riyal', 'Saudi Riyals', 'Halala', 'Halalas'], ar: ['ريال سعودي', 'هللة'], arGender: ['m', 'f'] },
    QAR: { decimals: 2, en: ['Qatari Riyal', 'Qatari Riyals', 'Dirham', 'Dirhams'], ar: ['ريال قطري', 'درهم'], arGender: ['m', 'm'] },
    BHD: { decimals: 3, en: ['Bahraini Dinar', 'Bahraini Dinars', 'Fil', 'Fils'], ar: ['دينار بحريني', 'فلس'], arGender: ['m', 'm'] },
    KWD: { decimals: 3, en: ['Kuwaiti Dinar', 'Kuwaiti Dinars', 'Fil', 'Fils'], ar: ['دينار كويتي', 'فلس'], arGender: ['m', 'm'] },
    INR: { decimals: 2, indian: true, en: ['Indian Rupee', 'Indian Rupees', 'Paisa', 'Paise'], ar: ['روبية هندية', 'بيسة'], arGender: ['f', 'f'] },
    USD: { decimals: 2, en: ['US Dollar', 'US Dollars', 'Cent', 'Cents'], ar: ['دولار أمريكي', 'سنت'], arGender: ['m', 'm'] },
    EUR: { decimals: 2, en: ['Euro', 'Euros', 'Cent', 'Cents'], ar: ['يورو', 'سنت'], arGender: ['m', 'm'] },
    GBP: { decimals: 2, en: ['Pound Sterling', 'Pounds Sterling', 'Penny', 'Pence'], ar: ['جنيه إسترليني', 'بنس'], arGender: ['m', 'm'] }
  };
  var MAX = 999999999999;

  /** Parse "12,345.678" into { whole, minor } integers without floating point. */
  function parse(input, decimals) {
    var s = String(input == null ? '' : input).trim().replace(/[,\s]/g, '');
    s = s.replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); }).replace('٫', '.');
    if (!/^\d+(\.\d+)?$/.test(s) && !/^\.\d+$/.test(s)) throw new Error('Enter a number like 1250.500');
    var parts = s.split('.');
    var frac = parts[1] || '';
    if (frac.length > decimals) throw new Error('This currency has ' + decimals + ' decimal places at most');
    var whole = parseInt(parts[0] || '0', 10);
    if (whole > MAX) throw new Error('Amount is too large (max 999,999,999,999)');
    var minor = parseInt((frac + '000').slice(0, decimals) || '0', 10);
    return { whole: whole, minor: minor };
  }

  // ---------- English ----------
  var ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
    'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  var SCALES = ['', 'thousand', 'million', 'billion'];

  function enBelow1000(n) {
    var out = [];
    if (n >= 100) { out.push(ONES[Math.floor(n / 100)] + ' hundred'); n %= 100; }
    if (n >= 20) out.push(TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
    else if (n > 0) out.push(ONES[n]);
    return out.join(' ');
  }

  function enNumber(n) {
    if (n === 0) return 'zero';
    var groups = [], i = 0;
    while (n > 0) { var g = n % 1000; if (g) groups.unshift(enBelow1000(g) + (SCALES[i] ? ' ' + SCALES[i] : '')); n = Math.floor(n / 1000); i++; }
    return groups.join(' ');
  }

  // ---------- Arabic ----------
  var AR_M = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  var AR_F = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'];
  var AR_TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var AR_HUNDREDS = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  // [one, two, 3-10 plural, 11+ form]
  var AR_SCALES = [null, ['ألف', 'ألفان', 'آلاف', 'ألف'], ['مليون', 'مليونان', 'ملايين', 'مليون'], ['مليار', 'ملياران', 'مليارات', 'مليار']];

  /** 1..999 in Arabic. g = gender of the counted noun ('m' or 'f'). */
  function arBelow1000(n, g) {
    var parts = [];
    var h = Math.floor(n / 100), r = n % 100;
    if (h) parts.push(AR_HUNDREDS[h]);
    if (r) {
      var ones = r % 10, tens = Math.floor(r / 10);
      // AR_M holds the forms used with a masculine noun (so 3-10 end in ة), AR_F with a feminine noun
      if (r <= 10) parts.push(g === 'm' ? AR_M[r] : AR_F[r]);
      else if (r === 11) parts.push(g === 'm' ? 'أحد عشر' : 'إحدى عشرة');
      else if (r === 12) parts.push(g === 'm' ? 'اثنا عشر' : 'اثنتا عشرة');
      else if (r < 20) parts.push((g === 'm' ? AR_M[ones] : AR_F[ones]) + ' ' + (g === 'm' ? 'عشر' : 'عشرة'));
      else {
        var u = ones ? (ones === 1 ? (g === 'm' ? 'واحد' : 'إحدى') : ones === 2 ? (g === 'm' ? 'اثنان' : 'اثنتان') : (g === 'm' ? AR_M[ones] : AR_F[ones])) : '';
        parts.push(u ? u + ' و' + AR_TENS[tens] : AR_TENS[tens]);
      }
    }
    return parts.join(' و');
  }

  /** Whole number in Arabic words, counting a noun of gender g. */
  function arNumber(n, g) {
    if (n === 0) return 'صفر';
    var groups = [], i = 0;
    while (n > 0) {
      var v = n % 1000;
      if (v) {
        var txt;
        if (i === 0) txt = arBelow1000(v, g);
        else {
          var sc = AR_SCALES[i];
          if (v === 1) txt = sc[0];
          else if (v === 2) txt = sc[1];
          else if (v <= 10) txt = arBelow1000(v, 'm') + ' ' + sc[2];
          else txt = arBelow1000(v, 'm') + ' ' + sc[3];
        }
        groups.unshift(txt);
      }
      n = Math.floor(n / 1000); i++;
    }
    return groups.join(' و');
  }

  function cap(s) { return s.replace(/(^|[\s-])([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); }); }

  /**
   * opts: { only: true, upper: false }
   * returns { en, ar, whole, minor, decimals }
   */
  function toWords(amount, code, opts) {
    opts = opts || {};
    var c = CURRENCIES[code];
    if (!c) throw new Error('Unknown currency ' + code);
    var p = parse(amount, c.decimals);
    var only = opts.only !== false;

    // English
    var enParts = [];
    var enN = c.indian && opts.system !== 'international' ? enNumberIndian : enNumber;
    if (p.whole > 0 || p.minor === 0) enParts.push(enN(p.whole) + ' ' + (p.whole === 1 ? c.en[0] : c.en[1]));
    if (p.minor > 0) enParts.push(enNumber(p.minor) + ' ' + (p.minor === 1 ? c.en[2] : c.en[3]));
    var en = enParts.map(cap).join(' and ') + (only ? ' Only' : '');
    if (opts.upper) en = en.toUpperCase();

    // Arabic
    var arParts = [];
    if (p.whole > 0 || p.minor === 0) {
      arParts.push(p.whole === 1 ? c.ar[0] + ' ' + (c.arGender[0] === 'm' ? 'واحد' : 'واحدة')
        : p.whole === 2 ? arNumber(2, c.arGender[0]) + ' ' + c.ar[0]
        : arNumber(p.whole, c.arGender[0]) + ' ' + c.ar[0]);
    }
    if (p.minor > 0) arParts.push(arNumber(p.minor, c.arGender[1]) + ' ' + c.ar[1]);
    var ar = arParts.join(' و');
    if (only) ar = 'فقط ' + ar + ' لا غير';

    return { en: en, ar: ar, whole: p.whole, minor: p.minor, decimals: c.decimals, figures: figures(p.whole, p.minor, c.decimals, c.indian && opts.system !== 'international') };
  }


  /** English in the Indian system: lakh and crore. */
  function enNumberIndian(n) {
    if (n === 0) return 'zero';
    var parts = [], crore = Math.floor(n / 1e7), rest = n % 1e7;
    if (crore) parts.push((crore >= 1000 ? enNumberIndian(crore) : enBelow1000(crore)) + ' crore');
    var lakh = Math.floor(rest / 1e5); rest %= 1e5; if (lakh) parts.push(enBelow1000(lakh) + ' lakh');
    var th = Math.floor(rest / 1000); rest %= 1000; if (th) parts.push(enBelow1000(th) + ' thousand');
    if (rest) parts.push(enBelow1000(rest));
    return parts.join(' ');
  }
  /** Digits with grouping: 3,500.250 or 12,50,000.00 (Indian). */
  function figures(whole, minor, decimals, indian) {
    var s = String(whole), out;
    if (indian && s.length > 3) { var last = s.slice(-3), rest = s.slice(0, -3); out = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last; }
    else out = s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return out + (decimals ? '.' + String(minor).padStart(decimals, '0') : '');
  }
  /** Break words into lines of at most max characters, for the lines on a cheque. */
  function wrapLines(text, max) {
    var words = String(text || '').split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (w) { if (cur && (cur + ' ' + w).length > max) { lines.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w; });
    if (cur) lines.push(cur); return lines;
  }
  /** Many amounts at once: one per line; returns rows with words or an error. */
  function batch(text, code, opts) {
    return String(text || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (line) {
      try { var r = toWords(line, code, opts); return { input: line, figures: figures(r.whole, r.minor, r.decimals, CURRENCIES[code].indian), en: r.en, ar: r.ar }; }
      catch (e) { return { input: line, error: e.message }; }
    });
  }
  function csv(rows) { var q = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '\uFEFF' + ['Amount,Figures,English,Arabic'].concat(rows.map(function (r) { return [r.input, r.figures || '', r.en || r.error, r.ar || ''].map(q).join(','); })).join('\r\n'); }

  return { enNumberIndian: enNumberIndian, figures: figures, wrapLines: wrapLines, batch: batch, csv: csv, CURRENCIES: CURRENCIES, parse: parse, enNumber: enNumber, arNumber: arNumber, toWords: toWords };
});
