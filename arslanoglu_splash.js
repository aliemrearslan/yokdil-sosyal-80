/**
 * ARSLANOĞLU GROUP — SEÇENEK 1 (KÜKREYEN ASLAN ŞOK DALGASI) WEB SPLASH JS
 *
 * Kullanım:
 *   <link rel="stylesheet" href="arslanoglu_splash.css">
 *   <script src="arslanoglu_splash.js"></script>
 *   <script>
 *     ArslanogluSplash.show({
 *       logoUrl: 'arslanoglu_logo.png',
 *       altBaslik: 'Uygulama Adınız',
 *       sureMs: 2250,
 *     });
 *   </script>
 */
(function (global) {
  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var ArslanogluSplash = {
    _timer: null,

    show: function (opts) {
      opts = opts || {};
      var logoUrl = opts.logoUrl || 'arslanoglu_logo.png';
      var anaBaslik = opts.anaBaslik || 'ARSLANOĞLU';
      var ustAltBaslik = opts.ustAltBaslik || 'YAZILIM & YÖNETİM';
      var altBaslik = opts.altBaslik || 'Kurumsal Yazılım Altyapısı';
      var altMarka = opts.altMarka || 'ARSLANOĞLU GROUP';
      var sureMs = typeof opts.sureMs === 'number' ? opts.sureMs : 2300;
      var otomatikKapat = opts.otomatikKapat !== false;

      this.hide(true);

      var el = document.createElement('div');
      el.id = 'arslanoglu-splash';
      el.innerHTML =
        '<div class="ag-stage">' +
          '<div class="ag-wave w1"></div>' +
          '<div class="ag-wave w2"></div>' +
          '<div class="ag-wave w3"></div>' +
          '<div class="ag-logo-box">' +
            '<img src="' + escapeHtml(logoUrl) + '" alt="' + escapeHtml(anaBaslik) + '">' +
            '<div class="ag-eye left"></div>' +
            '<div class="ag-eye right"></div>' +
            '<div class="ag-shimmer"></div>' +
          '</div>' +
        '</div>' +
        '<div class="ag-title">' + escapeHtml(anaBaslik) + '</div>' +
        '<div class="ag-subtitle">' + escapeHtml(ustAltBaslik) + '</div>' +
        '<div class="ag-desc">' + escapeHtml(altBaslik) + '</div>' +
        '<div class="ag-bar-track"><div class="ag-bar-fill"></div></div>' +
        '<div class="ag-foot">' + escapeHtml(altMarka) + '</div>';

      document.body.appendChild(el);

      if (otomatikKapat && sureMs > 0) {
        var self = this;
        this._timer = setTimeout(function () {
          self.hide(false);
          if (typeof opts.onComplete === 'function') opts.onComplete();
        }, sureMs);
      }
    },

    hide: function (aninda) {
      if (this._timer) {
        clearTimeout(this._timer);
        this._timer = null;
      }
      var el = document.getElementById('arslanoglu-splash');
      if (!el) return;
      if (aninda) {
        if (el.parentNode) el.parentNode.removeChild(el);
        return;
      }
      el.classList.add('ag-hidden');
      setTimeout(function () {
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }, 400);
    },
  };

  global.ArslanogluSplash = ArslanogluSplash;
})(window);
