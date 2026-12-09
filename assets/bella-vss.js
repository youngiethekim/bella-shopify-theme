/* Virtual staging services page: before/after photos and the price calculator. */
(function () {
  'use strict';

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- before / after ---- */
  function initCompare(el) {
    var range = el.querySelector('.vss-ba__range');
    var dragging = false, raf = null;

    function set(p, fromRange) {
      p = Math.max(0, Math.min(100, p));
      el.style.setProperty('--pos', p + '%');
      if (range && !fromRange) range.value = Math.round(p);
      el.classList.toggle('is-lo', p < 15);
      el.classList.toggle('is-hi', p > 85);
    }
    function fromX(x) {
      var r = el.getBoundingClientRect();
      if (r.width) set(((x - r.left) / r.width) * 100);
    }
    function stopIntro() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    function release() { dragging = false; el.classList.remove('is-drag'); }

    el.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      dragging = true;
      stopIntro();
      el.classList.add('is-drag');
      /* a finger may be starting a page scroll, so only a mouse jumps the divider on press */
      if (e.pointerType !== 'touch') { fromX(e.clientX); e.preventDefault(); }
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });
    el.addEventListener('pointermove', function (e) { if (dragging) fromX(e.clientX); });
    el.addEventListener('pointerup', release);
    el.addEventListener('pointercancel', release);
    el.addEventListener('lostpointercapture', release);
    if (range) range.addEventListener('input', function () { stopIntro(); set(+range.value, true); });

    /* one quiet sweep on the hero photo, so it reads as draggable */
    if (el.hasAttribute('data-intro') && !reduce) {
      var keys = [[0, 50], [0.34, 24], [0.74, 68], [1, 50]], dur = 2800, t0 = null;
      var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
      var frame = function (now) {
        if (t0 === null) t0 = now;
        var t = Math.min(1, (now - t0) / dur), i = 1;
        while (i < keys.length - 1 && t > keys[i][0]) i++;
        var a = keys[i - 1], b = keys[i], k = (t - a[0]) / (b[0] - a[0]);
        set(a[1] + (b[1] - a[1]) * ease(Math.max(0, Math.min(1, k))));
        raf = t < 1 ? requestAnimationFrame(frame) : null;
      };
      var start = function () { setTimeout(function () { if (!dragging) raf = requestAnimationFrame(frame); }, 700); };
      if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-vss-ba]'), initCompare);

  /* ---- price calculator ---- */
  var calc = document.querySelector('[data-vss-calc]');
  if (calc) {
    var base = parseFloat(calc.getAttribute('data-base')) || 0;       /* cents, visitor's currency */
    var code = calc.getAttribute('data-code') || '';
    var symbol = calc.getAttribute('data-symbol') || '$';
    var qty = parseInt(calc.getAttribute('data-qty'), 10) || 1;
    var rangeEl = calc.querySelector('[data-vss-range]');
    var nEl = calc.querySelector('[data-vss-n]');
    var eachEl = calc.querySelector('[data-vss-each]');
    var pctEl = calc.querySelector('[data-vss-pct]');
    var totalEl = calc.querySelector('[data-vss-total]');
    var noteEl = calc.querySelector('[data-vss-note]');
    var noteBase = noteEl ? noteEl.textContent.replace(/^You save[^.]*\.\s*/, '').trim() : '';
    var tiers = Array.prototype.map.call(calc.querySelectorAll('[data-vss-tier]'), function (row) {
      return { row: row, min: +row.getAttribute('data-min'), pct: +row.getAttribute('data-pct') };
    });
    var maxQty = 99;

    var money = function (cents) {
      var v = (Math.round(cents) / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return symbol + v;
    };

    var render = function () {
      var tier = tiers[0], next = null;
      tiers.forEach(function (t, i) { if (qty >= t.min) { tier = t; next = tiers[i + 1] || null; } });
      var each = Math.round(base * (100 - tier.pct) / 100);
      var total = each * qty, saved = base * qty - total;

      nEl.textContent = qty;
      eachEl.textContent = money(each);
      pctEl.textContent = tier.pct > 0 ? tier.pct + '% off' : 'None yet';
      totalEl.textContent = money(total);
      tiers.forEach(function (t) { t.row.classList.toggle('is-on', t === tier); });

      var bits = [];
      if (saved > 0) bits.push('You save ' + money(saved) + ' ' + code + ' on this order.');
      if (next) {
        var more = next.min - qty;
        bits.push(more + ' more photo' + (more === 1 ? '' : 's') + ' takes ' + next.pct + '% off every photo.');
      }
      if (noteEl) noteEl.textContent = (bits.length ? bits.join(' ') + ' ' : '') + noteBase;

      if (rangeEl) {
        var rMin = +rangeEl.min, rMax = +rangeEl.max, v = Math.min(qty, rMax);
        rangeEl.value = v;
        rangeEl.style.setProperty('--fill', ((v - rMin) / (rMax - rMin)) * 100 + '%');
        rangeEl.setAttribute('aria-valuetext', qty + (qty === 1 ? ' photo' : ' photos'));
      }
    };

    Array.prototype.forEach.call(calc.querySelectorAll('[data-vss-step]'), function (btn) {
      btn.addEventListener('click', function () {
        qty = Math.max(1, Math.min(maxQty, qty + (+btn.getAttribute('data-vss-step'))));
        render();
      });
    });
    if (rangeEl) rangeEl.addEventListener('input', function () { qty = +rangeEl.value; render(); });
    if (base > 0 && tiers.length) render();
  }
})();
