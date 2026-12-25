(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  if (params.get('a')) $('amount').value = params.get('a');
  if (params.get('c') && AmountWords.CURRENCIES[params.get('c')]) $('currency').value = params.get('c');

  function update() {
    var code = $('currency').value;
    try {
      var r = AmountWords.toWords($('amount').value, code, { only: $('only').checked, upper: $('upper').checked });
      $('error').hidden = true;
      $('en').textContent = r.en;
      $('ar').textContent = r.ar;
      var minorStr = String(r.minor).padStart(r.decimals, '0');
      $('digits').textContent = code + ' ' + r.whole.toLocaleString('en-US') + '.' + minorStr;
      try { history.replaceState(null, '', '?a=' + encodeURIComponent($('amount').value) + '&c=' + code); } catch (_) { /* file:// */ }
    } catch (e) {
      $('error').hidden = false;
      $('error').textContent = e.message;
      $('en').textContent = ''; $('ar').textContent = ''; $('digits').textContent = '';
    }
  }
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
