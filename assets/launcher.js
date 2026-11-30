/* لوحة «ما الذي تحتاجه اليوم؟» في الرئيسية: بحث بكلماتك + تبويبات الأدوار. */
(function () {
  var q = document.getElementById('lc-q'), res = document.getElementById('lc-res'); if (!q) return;
  var S = window.DHSearch, tm;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    var v = q.value.trim(); if (v.length < 3) { res.innerHTML = ''; return; }
    S.load().then(function () {
      var r = S.match(v).slice(0, 5);
      if (!r.length) { res.innerHTML = '<div class="lc-none">لا توجد أداة قريبة من وصفك. <a href="/tools/request/?q=' + encodeURIComponent(v) + '"><b>اطلبها ←</b></a></div>'; return; }
      res.innerHTML = r.map(function (m) { return '<a class="lc-r" href="' + m.x.u + '"><span><b>' + esc(m.x.t) + '</b><small>' + esc(m.x.d) + '</small></span><em>افتح ←</em></a>'; }).join('') +
        '<div class="lc-none" style="padding:9px;font-size:.9rem">ليست هذه ما تريد؟ <a href="/tools/request/?q=' + encodeURIComponent(v) + '"><b>اطلب أداة</b></a> · <a href="/tools/?q=' + encodeURIComponent(v) + '">كل الأدوات</a></div>';
    });
  }
  q.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(run, 180); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = res.querySelector('.lc-r'); if (a) location.href = a.href; } });
  [].forEach.call(document.querySelectorAll('.lc-quick button'), function (b) { b.onclick = function () { q.value = b.textContent; run(); q.focus(); }; });
  var tabs = [].slice.call(document.querySelectorAll('.lc-tabs [role=tab]'));
  function sel(i) { tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); var p = document.getElementById(t.getAttribute('aria-controls')); if (p) p.classList.toggle('on', k === i); }); }
  tabs.forEach(function (t, i) { t.onclick = function () { sel(i); }; t.onkeydown = function (e) { var n = e.key === 'ArrowLeft' ? i + 1 : e.key === 'ArrowRight' ? i - 1 : -1; if (n >= 0 && n < tabs.length) { sel(n); tabs[n].focus(); } }; });
})();
