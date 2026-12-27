(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  if (params.get('a')) $('amount').value = params.get('a');
  if (params.get('c') && AmountWords.CURRENCIES[params.get('c')]) $('currency').value = params.get('c');

  function update() {
    var code = $('currency').value;
    try {
      $('sysWrap').hidden = !AmountWords.CURRENCIES[code].indian;
      var r = AmountWords.toWords($('amount').value, code, { only: $('only').checked, upper: $('upper').checked, system: $('intl').checked ? 'international' : 'indian' });
      $('error').hidden = true;
      $('en').textContent = r.en;
      $('ar').textContent = r.ar;
      $('digits').textContent = code + ' ' + r.figures;
      cheque(r, code);
      try { history.replaceState(null, '', '?a=' + encodeURIComponent($('amount').value) + '&c=' + code); } catch (_) { /* file:// */ }
    } catch (e) {
      $('error').hidden = false;
      $('error').textContent = e.message;
      $('en').textContent = ''; $('ar').textContent = ''; $('digits').textContent = '';
    }
  }
  function cheque(r, code) {
    var words = $('chLang').value === 'ar' ? r.ar : r.en, box = $('chWords'); box.textContent = ''; box.dir = $('chLang').value === 'ar' ? 'rtl' : 'ltr';
    AmountWords.wrapLines(words, +$('lineLen').value).forEach(function (l) { var d = document.createElement('div'); d.textContent = l; box.appendChild(d); });
    $('chFig').textContent = code + ' ' + r.figures + ' /-'; $('chPayee').textContent = $('payee').value.trim() || '…';
    var d = $('cdate').value; $('chDate').textContent = d ? d.split('-').reverse().join('/') : '__/__/____';
  }
  $('printCheque').onclick = function () { document.body.classList.add('printCheque'); window.print(); setTimeout(function () { document.body.classList.remove('printCheque'); }, 500); };
  var rows = [];
  $('batchGo').onclick = function () {
    rows = AmountWords.batch($('batchIn').value, $('currency').value, { only: $('only').checked, upper: $('upper').checked, system: $('intl').checked ? 'international' : 'indian' });
    var tb = $('batchOut'); tb.textContent = '';
    rows.forEach(function (r) { var tr = document.createElement('tr'); [r.figures || r.input, r.en || r.error, r.ar || ''].forEach(function (v, i) { var td = document.createElement('td'); td.textContent = v; if (i === 2) { td.dir = 'rtl'; td.lang = 'ar'; } if (r.error && i === 1) td.className = 'error'; tr.appendChild(td); }); tb.appendChild(tr); });
    $('batchCsv').disabled = !rows.length;
  };
  $('batchCsv').onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([AmountWords.csv(rows)], { type: 'text/csv;charset=utf-8' })); a.download = 'amounts-in-words-' + $('currency').value + '.csv'; a.click(); };
  ['payee', 'cdate', 'lineLen', 'chLang', 'intl'].forEach(function (id) { $(id).addEventListener('input', update); $(id).addEventListener('change', update); });
  ['amount', 'currency', 'only', 'upper'].forEach(function (id) {
    $(id).addEventListener('input', update);
    $(id).addEventListener('change', update);
  });
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var text = $(b.dataset.copy).textContent;
      if (!text) return;
      navigator.clipboard.writeText(text).then(function () {
        var old = b.textContent; b.textContent = '✓'; setTimeout(function () { b.textContent = old; }, 1200);
      });
    });
  });
  update();
})();
