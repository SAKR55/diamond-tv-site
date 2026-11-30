/* DIAMOND Accounting System — UI part 9: Odoo-inspired extras — credit limit, down payments, barcode scan, margin / funnel / ABC / cover reports */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$;
  function today() { return A.today(); }
  function party(id) { return (A.party(id) || {}).n || '—'; }
  function iname(id) { var i = A.S.items.find(function (x) { return x.id === id; }); return i ? i.n : '—'; }

  /* ---- credit limit ---- */
  var pm = U.partyModal;
  U.partyModal = function (k, id, cb) {
    pm(k, id, cb);
    var d = $('#pf-d'); if (!d) return; var host = d.closest('label') || d.parentNode, p = id ? A.party(id) : null;
    if (!(p ? p.k === 'c' : k === 'c')) return;
    host.insertAdjacentHTML('afterend', U.field('pf-cl', T('حد الائتمان (0 = بلا حد)', 'Credit limit (0 = none)'), '<input id="pf-cl" type="number" step="any" value="' + ((p && p.limit) || '') + '">'));
    var ok = $('#pf-ok'); if (ok) ok.addEventListener('click', function () { var n = $('#pf-n') ? $('#pf-n').value.trim() : '', lim = U.num($('#pf-cl').value); setTimeout(function () { var q = id ? A.party(id) : A.S.parties.find(function (x) { return x.n === n && x.k === 'c'; }); if (q) { q.limit = lim; A.save(); } }, 0); }, true);
  };
  function over(d) {
    var p = A.party(d.party); if (!p || !(p.limit > 0)) return null;
    var exp = (A.partyBalance(p.id) || 0) + A.docTotals(d).total * (+d.fx || 1);
    return exp > p.limit ? { p: p, exp: exp } : null;
  }
  function guard(name, test) {
    var o = U.acts[name]; U.acts[name] = function (el, e) {
      var d = A.doc(el.dataset.id), v = test(d) && over(d);
      if (v) return U.confirm(T('تجاوز حد الائتمان للعميل ', 'Credit limit exceeded for ') + esc(v.p.n) + ': ' + m(v.exp) + ' > ' + m(v.p.limit) + '<br>' + T('المتابعة رغم ذلك؟', 'Continue anyway?'), function () { U.close(); o(el, e); });
      o(el, e);
    };
  }
  guard('soconf', function (d) { return d.type === 'so'; });
  guard('docconf', function (d) { return d.type === 'inv'; });

  /* ---- down payment ---- */
  var mh = U.menuHook;
  U.menuHook = function (d, b) { if (mh) mh(d, b); if (d.type === 'so' && d.conf && !d.cancel && !d.conv) b('💳', T('فاتورة دفعة مقدمة', 'Down payment invoice'), 'sodown'); };
  U.acts.sodown = function (el) {
    var so = A.doc(el.dataset.id), ov = U.modal(T('دفعة مقدمة — ', 'Down payment — ') + so.no, '<div class="frow">' + U.field('dp-p', T('النسبة %', 'Percent %'), '<input id="dp-p" type="number" value="30" min="1" max="100">') + '</div><p class="hint">' + T('تُخصم تلقائيًا من الفاتورة النهائية لأمر البيع.', 'Deducted automatically from the final invoice of this order.') + '</p><div class="acts"><button class="btn" id="dp-s">' + T('إنشاء الفاتورة', 'Create invoice') + '</button></div>', { sm: 1 });
    $('#dp-s', ov).onclick = function () {
      var pc = U.num($('#dp-p', ov).value); if (!(pc > 0 && pc <= 100)) return U.err(T('نسبة غير صحيحة', 'Invalid percent'));
      var net = A.docTotals(so).net, o = JSON.parse(JSON.stringify(so)); o.id = A.uid(); o.type = 'inv'; o.no = ''; o.conv = ''; o.fromQ = ''; o.downOf = so.id; o.d = today(); o.log = []; o.conf = false; o.draft = true;
      o.items = [{ n: T('دفعة مقدمة ' + pc + '% — ', 'Down payment ' + pc + '% — ') + so.no, q: 1, p: Math.round(net * pc) / 100, vr: (so.items[0] || {}).vr }];
      U.close(); U.docModal('inv', null, o);
    };
  };

  /* ---- barcode scan inside a transfer ---- */
  var po = U.acts.pkopen;
  U.acts.pkopen = function (el) {
    po(el); var v = $('#pk-v'); if (!v) return; var box = v.parentNode;
    box.insertAdjacentHTML('beforebegin', '<div class="frow">' + U.field('pk-sc', '▥ ' + T('مسح باركود / كود (Enter)', 'Scan barcode / code (Enter)'), '<input id="pk-sc" autocomplete="off">') + '</div>');
    var p = A.pick(el.dataset.id), inp = $('#pk-sc');
    inp.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return; e.preventDefault(); var c = inp.value.trim(); inp.value = ''; if (!c) return;
      var it = A.S.items.find(function (x) { return x.barcode === c || x.code === c; }), i = it ? p.lines.findIndex(function (l) { return l.item === it.id; }) : -1;
      if (i < 0) return U.toast('⚠ ' + T('غير موجود في هذا التحويل: ', 'Not in this transfer: ') + c);
      var q = document.querySelector('.pk-q[data-i="' + i + '"]'); if (q) { q.value = (U.num(q.dataset.sc ? q.value : 0) + 1); q.dataset.sc = 1; U.toast('✓ ' + it.n + ' = ' + q.value); }
    });
    inp.focus();
  };

  /* ---- reports ---- */
  function addRep(k, ar, en, fn) { if (!U.REPS.some(function (r) { return r[0] === k; })) U.REPS.push([k, ar, en]); U.extRep[k] = fn; }
  function rep(title, h, rows, nums) { var plain = rows.map(function (r) { return r.map(function (c) { return String(c).replace(/<[^>]+>/g, '').replace(/,/g, ''); }); }); return { title: title, html: U.table(h, rows, { n: nums || [] }), csv: [h].concat(plain) }; }
  function invDocs(rg) { return A.S.docs.filter(function (d) { return (d.type === 'inv' || d.type === 'cn') && !A.isDraft(d) && d.d >= rg.from && d.d <= rg.to; }); }
  function soldByItem(rg) {
    var R = {}; invDocs(rg).forEach(function (d) { var sg = d.type === 'cn' ? -1 : 1; A.docTotals(d).lines.forEach(function (l, i) { var it = d.items[i]; if (!it || !it.item) return; var r = R[it.item] = R[it.item] || { q: 0, rev: 0 }; r.q += sg * (+it.q || 0); r.rev += sg * l.n * (+d.fx || 1); }); }); return R;
  }
  addRep('somargin', 'هامش الربح حسب الصنف', 'Margin by product', function (rg) {
    var R = soldByItem(rg), av = {}; A.stock().forEach(function (s) { av[s.it.id] = s.avg || s.it.cost || 0; });
    var rows = Object.keys(R).map(function (k) { var r = R[k], c = r.q * (av[k] || 0), gp = r.rev - c; return [esc(iname(k)), m(r.q, 2), m(r.rev), m(c), m(gp), r.rev ? Math.round(gp / r.rev * 1000) / 10 + '%' : '—', gp]; }).sort(function (a, b) { return b[6] - a[6]; });
    return rep(T('هامش الربح حسب الصنف', 'Margin by product'), [T('الصنف', 'Item'), T('الكمية', 'Qty'), T('المبيعات', 'Sales'), T('التكلفة (متوسط حالي)', 'Cost (current avg)'), T('الربح', 'Profit'), T('الهامش', 'Margin')], rows.map(function (r) { return r.slice(0, 6); }), [1, 2, 3, 4, 5]);
  });
  addRep('abc', 'تحليل ABC للأصناف', 'ABC analysis', function (rg) {
    var R = soldByItem(rg), arr = Object.keys(R).map(function (k) { return [k, R[k].rev, R[k].q]; }).sort(function (a, b) { return b[1] - a[1]; }), tot = arr.reduce(function (s, x) { return s + x[1]; }, 0), cum = 0;
    var rows = arr.map(function (x) { cum += x[1]; var pc = tot ? cum / tot : 0, cl = pc <= 0.8 ? 'A' : pc <= 0.95 ? 'B' : 'C'; return [esc(iname(x[0])), m(x[2], 2), m(x[1]), Math.round(pc * 1000) / 10 + '%', '<span class="pill ' + (cl === 'A' ? 'ok' : cl === 'B' ? 'warn' : '') + '">' + cl + '</span>']; });
    return rep(T('تحليل ABC', 'ABC analysis'), [T('الصنف', 'Item'), T('الكمية', 'Qty'), T('المبيعات', 'Sales'), T('التراكمي', 'Cumulative'), T('الفئة', 'Class')], rows, [1, 2, 3]);
  });
  addRep('cover', 'أيام تغطية المخزون', 'Days of stock cover', function (rg) {
    var R = soldByItem(rg), days = Math.max(1, A.daysBetween(rg.from, rg.to) + 1);
    var rows = A.stock().map(function (s) { var sold = (R[s.it.id] || { q: 0 }).q, rate = sold / days, cov = rate > 0 ? s.q / rate : null; return [esc(s.it.n), m(s.q, 2), m(sold, 2), m(rate, 2), cov == null ? '—' : Math.round(cov) + ' ' + T('يوم', 'days'), cov != null && cov < 14 ? '<span class="pill bad">' + T('قارب النفاد', 'Running low') + '</span>' : (cov == null && s.q > 0 ? '<span class="pill warn">' + T('راكد', 'No sales') + '</span>' : '')]; });
    return rep(T('أيام التغطية', 'Days of cover'), [T('الصنف', 'Item'), T('المتوفر', 'On hand'), T('المباع بالفترة', 'Sold in period'), T('معدل يومي', 'Daily rate'), T('التغطية', 'Cover'), ''], rows, [1, 2, 3, 4]);
  });
  addRep('qtfunnel', 'قمع المبيعات: عرض ← أمر ← فاتورة', 'Sales funnel', function (rg) {
    var D = A.S.docs.filter(function (d) { return d.d >= rg.from && d.d <= rg.to && !d.cancel; }), qt = D.filter(function (d) { return d.type === 'qt'; }), so = D.filter(function (d) { return d.type === 'so'; }), iv = D.filter(function (d) { return d.type === 'inv' && !d.draft; });
    function v(l) { return l.reduce(function (s, d) { return s + A.docTotals(d).total * (+d.fx || 1); }, 0); }
    var conv = qt.filter(function (d) { return d.conv; }).length, rows = [[T('عروض الأسعار', 'Quotations'), qt.length, m(v(qt))], [T('حُوّلت إلى أمر/فاتورة', 'Converted'), conv, qt.length ? Math.round(conv / qt.length * 100) + '%' : '—'], [T('أوامر البيع', 'Sales orders'), so.length, m(v(so))], [T('فواتير مؤكدة', 'Confirmed invoices'), iv.length, m(v(iv))]];
    return rep(T('قمع المبيعات', 'Sales funnel'), [T('المرحلة', 'Stage'), T('العدد', 'Count'), T('القيمة / النسبة', 'Value / rate')], rows, [1, 2]);
  });
  addRep('credit', 'استخدام حد الائتمان', 'Credit limit usage', function () {
    var rows = A.S.parties.filter(function (p) { return p.k === 'c' && p.limit > 0; }).map(function (p) { var b = A.partyBalance(p.id) || 0, u = b / p.limit; return [esc(p.n), m(p.limit), m(b), Math.round(u * 100) + '%', u > 1 ? '<span class="pill bad">' + T('متجاوز', 'Over') + '</span>' : u > 0.8 ? '<span class="pill warn">' + T('قريب', 'Near') + '</span>' : '<span class="pill ok">OK</span>']; });
    return rep(T('حدود الائتمان', 'Credit limits'), [T('العميل', 'Customer'), T('الحد', 'Limit'), T('المستخدم', 'Used'), T('النسبة', 'Usage'), ''], rows, [1, 2, 3]);
  });
})(window);
