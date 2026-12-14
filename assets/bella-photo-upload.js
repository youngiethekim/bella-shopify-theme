/* Bella homepage photo panel.
   PROTOTYPE BY DESIGN: files are validated and previewed in the browser only.
   Nothing is sent anywhere — Bella's real upload happens after checkout — and
   the panel never claims an upload succeeded. The number of photos chosen is
   carried to the order page as ?quantity=N. See INTEGRATION-NOTES.md. */
(function () {
  'use strict';
  var track = function (n, p) { if (window.bellaTrack) window.bellaTrack(n, p); };

  function init(panel) {
    if (!panel || panel.dataset.bellaReady) return;
    panel.dataset.bellaReady = '1';

    var input = panel.querySelector('input[type="file"]');
    var tray = document.getElementById(panel.dataset.tray);
    if (!input || !tray) return;
    var list = tray.querySelector('[data-list]');
    var status = tray.querySelector('[data-status]');
    var error = tray.querySelector('[data-error]');
    var cont = tray.querySelector('[data-continue]');
    var maxFiles = parseInt(panel.dataset.maxFiles, 10) || 50;
    var maxBytes = (parseFloat(panel.dataset.maxMb) || 50) * 1024 * 1024;
    var accept = (panel.dataset.accept || 'image/*').split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
    var orderUrl = panel.dataset.orderUrl || '/products/virtual-staging';
    var files = [];
    var started = false;

    function okType(f) {
      var name = (f.name || '').toLowerCase();
      var type = (f.type || '').toLowerCase();
      return accept.some(function (a) {
        if (a.charAt(0) === '.') return name.slice(-a.length) === a;
        if (a.slice(-2) === '/*') return type.indexOf(a.slice(0, -1)) === 0;
        return type === a;
      });
    }
    function key(f) { return f.name + '|' + f.size + '|' + f.lastModified; }

    function add(incoming) {
      if (!started) { started = true; track('bella_upload_initiated', { location: 'homepage_upload' }); }
      var rejectedType = 0, rejectedSize = 0, rejectedCount = 0, dup = 0, added = 0;
      var seen = {};
      files.forEach(function (f) { seen[key(f)] = true; });
      Array.prototype.forEach.call(incoming, function (f) {
        if (seen[key(f)]) { dup++; return; }
        if (!okType(f)) { rejectedType++; return; }
        if (f.size > maxBytes) { rejectedSize++; return; }
        if (files.length >= maxFiles) { rejectedCount++; return; }
        files.push(f); seen[key(f)] = true; added++;
      });
      var msgs = [];
      if (rejectedType) msgs.push(rejectedType + ' file' + (rejectedType > 1 ? 's aren’t' : ' isn’t') + ' a supported photo type (JPG, PNG, WebP or HEIC).');
      if (rejectedSize) msgs.push(rejectedSize + ' file' + (rejectedSize > 1 ? 's are' : ' is') + ' larger than ' + Math.round(maxBytes / 1048576) + ' MB.');
      if (rejectedCount) msgs.push('Only ' + maxFiles + ' photos fit in one order; ' + rejectedCount + ' weren’t added. Contact us for larger projects.');
      error.textContent = msgs.join(' ');
      if (msgs.length) track('bella_upload_failed', { reason: rejectedType ? 'type' : rejectedSize ? 'size' : 'count', rejected: rejectedType + rejectedSize + rejectedCount });
      if (added) track('bella_photos_selected', { count: files.length });
      render();
    }

    function render() {
      list.querySelectorAll('img').forEach(function (img) { URL.revokeObjectURL(img.src); });
      list.innerHTML = '';
      files.forEach(function (f, i) {
        var li = document.createElement('li');
        li.className = 'bella-upload__item';
        var img = document.createElement('img');
        img.alt = 'Selected photo ' + (i + 1);
        img.src = URL.createObjectURL(f);
        img.onerror = function () { img.remove(); li.style.display = 'flex'; li.style.alignItems = 'center'; li.style.justifyContent = 'center'; li.insertAdjacentText('afterbegin', 'HEIC'); };
        var rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'bella-upload__remove';
        rm.setAttribute('aria-label', 'Remove photo ' + (i + 1));
        rm.textContent = '×';
        rm.addEventListener('click', function () {
          files.splice(i, 1);
          render();
          var next = list.querySelectorAll('.bella-upload__remove')[Math.min(i, files.length - 1)];
          (next || input).focus();
        });
        li.appendChild(img); li.appendChild(rm); list.appendChild(li);
      });
      var n = files.length;
      tray.hidden = n === 0 && !error.textContent;
      status.textContent = n ? n + ' photo' + (n > 1 ? 's' : '') + ' ready. Not uploaded yet — you’ll send the full-size files after checkout.' : '';
      cont.hidden = n === 0;
      var sep = orderUrl.indexOf('?') === -1 ? '?' : '&';
      cont.href = n ? orderUrl + sep + 'quantity=' + n : orderUrl;
    }

    input.addEventListener('change', function () { if (input.files && input.files.length) add(input.files); input.value = ''; });
    cont.addEventListener('click', function () { track('bella_order_initiated', { count: files.length, location: 'homepage_upload' }); });

    var depth = 0;
    panel.addEventListener('dragenter', function (e) { e.preventDefault(); depth++; panel.classList.add('is-over'); });
    panel.addEventListener('dragover', function (e) { e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; });
    panel.addEventListener('dragleave', function () { depth = Math.max(0, depth - 1); if (!depth) panel.classList.remove('is-over'); });
    panel.addEventListener('drop', function (e) {
      e.preventDefault(); depth = 0; panel.classList.remove('is-over');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) add(e.dataTransfer.files);
    });
    /* the whole panel opens the picker, except the label (which already does) */
    panel.addEventListener('click', function (e) { if (!e.target.closest('label, input, a, button')) input.click(); });
  }

  function initAll(scope) { (scope || document).querySelectorAll('[data-bella-upload]').forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { initAll(); });
  else initAll();
  document.addEventListener('shopify:section:load', function (e) { initAll(e.target); });
})();
