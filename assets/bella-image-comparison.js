/* Bella before/after comparison + shared homepage event helper.
   Each [data-bella-compare] is initialised once (guarded by a data flag) and
   re-initialised when the theme editor reloads a section. */
(function () {
  'use strict';

  if (!window.bellaTrack) {
    /* Pushes to the existing dataLayer (GA via gtag/GTM) and to Shopify's
       customer-events bus for custom pixels. Never send file names, photos or
       personal data through here. */
    window.bellaTrack = function (name, params) {
      var data = params || {};
      try {
        (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, data));
        if (window.Shopify && Shopify.analytics && typeof Shopify.analytics.publish === 'function') {
          Shopify.analytics.publish(name, data);
        }
      } catch (e) { /* analytics must never break the page */ }
    };
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-bella-track]');
      if (a) window.bellaTrack(a.getAttribute('data-bella-track'), { location: 'homepage_hero' });
    });
  }

  function init(root) {
    if (!root || root.dataset.bellaReady) return;
    root.dataset.bellaReady = '1';
    var range = root.querySelector('.bic__range');
    var dragging = false, reported = false;

    function set(pct) {
      pct = Math.max(0, Math.min(100, pct));
      root.style.setProperty('--pos', pct + '%');
      if (range) {
        range.value = Math.round(pct);
        range.setAttribute('aria-valuetext', Math.round(pct) + '% before');
      }
      if (!reported) { reported = true; window.bellaTrack('bella_compare_interact', { location: 'homepage_hero' }); }
    }
    function fromEvent(e) {
      var r = root.getBoundingClientRect();
      return ((e.clientX - r.left) / r.width) * 100;
    }

    if (range) range.addEventListener('input', function () { set(parseFloat(range.value)); });

    root.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      try { root.setPointerCapture(e.pointerId); } catch (err) { /* synthetic or already-released pointer */ }
      set(fromEvent(e));
      if (e.pointerType === 'mouse') e.preventDefault();
    });
    root.addEventListener('pointermove', function (e) { if (dragging) set(fromEvent(e)); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) {
      root.addEventListener(t, function () { dragging = false; });
    });
  }

  function initAll(scope) {
    (scope || document).querySelectorAll('[data-bella-compare]').forEach(init);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { initAll(); });
  else initAll();
  document.addEventListener('shopify:section:load', function (e) { initAll(e.target); });
})();
