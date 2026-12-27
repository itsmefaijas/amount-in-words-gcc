const test = require('node:test');
const assert = require('node:assert/strict');
const W = require('../words.js');

test('English numbers', () => {
  assert.equal(W.enNumber(0), 'zero');
  assert.equal(W.enNumber(15), 'fifteen');
  assert.equal(W.enNumber(21), 'twenty-one');
  assert.equal(W.enNumber(100), 'one hundred');
  assert.equal(W.enNumber(1005), 'one thousand five');
  assert.equal(W.enNumber(3500250), 'three million five hundred thousand two hundred fifty');
  assert.equal(W.enNumber(999999999999), 'nine hundred ninety-nine billion nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine');
});

test('Arabic numbers agree with the noun', () => {
  assert.equal(W.arNumber(3, 'm'), 'ثلاثة');
  assert.equal(W.arNumber(3, 'f'), 'ثلاث');
  assert.equal(W.arNumber(11, 'm'), 'أحد عشر');
  assert.equal(W.arNumber(12, 'f'), 'اثنتا عشرة');
  assert.equal(W.arNumber(15, 'm'), 'خمسة عشر');
  assert.equal(W.arNumber(15, 'f'), 'خمس عشرة');
  assert.equal(W.arNumber(21, 'f'), 'إحدى وعشرون');
  assert.equal(W.arNumber(250, 'f'), 'مائتان وخمسون');
  assert.equal(W.arNumber(125, 'm'), 'مائة وخمسة وعشرون');
});

test('Arabic thousands and millions', () => {
  assert.equal(W.arNumber(1000, 'm'), 'ألف');
  assert.equal(W.arNumber(2000, 'm'), 'ألفان');
  assert.equal(W.arNumber(3500, 'm'), 'ثلاثة آلاف وخمسمائة');
  assert.equal(W.arNumber(15000, 'm'), 'خمسة عشر ألف');
  assert.equal(W.arNumber(2000000, 'm'), 'مليونان');
  assert.equal(W.arNumber(1001001, 'm'), 'مليون وألف وواحد');
});

test('OMR with baisa', () => {
  const r = W.toWords('3,500.250', 'OMR');
  assert.equal(r.en, 'Three Thousand Five Hundred Omani Rials and Two Hundred Fifty Baisa Only');
  assert.equal(r.ar, 'فقط ثلاثة آلاف وخمسمائة ريال عماني ومائتان وخمسون بيسة لا غير');
});

test('AED, singular, zero, minor only', () => {
  assert.equal(W.toWords('1', 'AED').en, 'One UAE Dirham Only');
  assert.equal(W.toWords('1', 'AED').ar, 'فقط درهم إماراتي واحد لا غير');
  assert.equal(W.toWords('0', 'AED', { only: false }).en, 'Zero UAE Dirhams');
  assert.equal(W.toWords('0.75', 'AED').en, 'Seventy-Five Fils Only');
  assert.equal(W.toWords('.5', 'OMR').minor, 500);
  assert.equal(W.toWords('10.5', 'SAR', { upper: true }).en, 'TEN SAUDI RIYALS AND FIFTY HALALAS ONLY');
});

test('parser accepts Arabic-Indic digits and rejects bad input', () => {
  assert.deepEqual(W.parse('١٢٣٫٤٥', 2), { whole: 123, minor: 45 });
  assert.throws(() => W.parse('12.3456', 3));
  assert.throws(() => W.parse('abc', 2));
  assert.throws(() => W.parse('1000000000000', 2));
  assert.throws(() => W.toWords('1', 'XYZ'));
});

test('Indian rupees in lakh and crore', () => {
  assert.equal(W.enNumberIndian(1250000), 'twelve lakh fifty thousand');
  assert.equal(W.enNumberIndian(35000000), 'three crore fifty lakh');
  assert.equal(W.enNumberIndian(123456789012), 'twelve thousand three hundred forty-five crore sixty-seven lakh eighty-nine thousand twelve');
  const r = W.toWords('1250000.50', 'INR');
  assert.equal(r.en, 'Twelve Lakh Fifty Thousand Indian Rupees and Fifty Paise Only'); assert.equal(r.figures, '12,50,000.50');
  assert.equal(W.toWords('1250000', 'INR', { system: 'international' }).en, 'One Million Two Hundred Fifty Thousand Indian Rupees Only');
  assert.match(W.toWords('3', 'INR').ar, /ثلاث روبية هندية/);
});

test('more currencies, figures, wrapping, batch', () => {
  assert.equal(W.toWords('1.01', 'GBP').en, 'One Pound Sterling and One Penny Only');
  assert.equal(W.toWords('20.5', 'USD').en, 'Twenty US Dollars and Fifty Cents Only');
  assert.equal(W.figures(3500, 250, 3), '3,500.250'); assert.equal(W.figures(999, 5, 2), '999.05'); assert.equal(W.figures(1234567, 0, 0, true), '12,34,567');
  assert.deepEqual(W.wrapLines('Three Thousand Five Hundred Omani Rials and Two Hundred Fifty Baisa Only', 40), ['Three Thousand Five Hundred Omani Rials', 'and Two Hundred Fifty Baisa Only']);
  const b = W.batch('100\nabc\n2.5', 'AED');
  assert.equal(b.length, 3); assert.equal(b[0].en, 'One Hundred UAE Dirhams Only'); assert.ok(b[1].error); assert.equal(b[2].figures, '2.50');
  assert.match(W.csv(b), /^\uFEFFAmount,Figures,English,Arabic\r\n100,100\.00,One Hundred UAE Dirhams Only,/);
});
