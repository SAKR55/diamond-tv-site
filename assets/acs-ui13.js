/* DIAMOND Accounting System — UI part 13: Odoo-style sales & purchase cycles (quote validity, sent status, invoice dialog, linked docs, KPIs) + invoice barcode */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, opt = U.opt;
  function today() { return A.today(); }
  function S() { return A.logiEnsure(); }

  /* ================= Code 39 barcode (SVG) ================= */
  var C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn', '$': 'nwnwnwnnn', '/': 'nwnwnnnwn', '+': 'nwnnnwnwn', '%': 'nnnwnwnwn' };
  U.barcode = function (txt, h) {
    var s = '*' + String(txt).toUpperCase().replace(/[^0-9A-Z\-. $\/+%]/g, '-') + '*', x = 0, W = 3, N = 1, bars = '';
    for (var i = 0; i < s.length; i++) { var p = C39[s[i]]; for (var k = 0; k < 9; k++) { var w = p[k] === 'w' ? W : N; if (k % 2 === 0) bars += '<rect x="' + x + '" y="0" width="' + w + '" height="' + (h || 46) + '"/>'; x += w; } x += N; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + x + ' ' + (h || 46) + '" width="' + Math.min(260, x * 1.4) + '" height="' + (h || 46) + '" fill="#000" preserveAspectRatio="none">' + bars + '</svg>';
  };
  var oh = U.docHTML;
  U.docHTML = function (d, pr) { var h = oh(d, pr); if (!d || !d.no || !A.S.co.bc) return h; return h + '<div style="text-align:center;margin-top:14px;direction:ltr">' + U.barcode(d.no) + '<div style="font-size:.78rem;letter-spacing:.12em">' + esc(d.no) + '</div></div>'; };
  /* scan an invoice barcode (keyboard-wedge scanner types the number + Enter) */
  function openByNo(no) { no = String(no || '').trim().toUpperCase(); var d = A.S.docs.find(function (x) { return String(x.no).toUpperCase() === no; }); if (!d) return U.toast('⚠ ' + T('لا يوجد مستند بالرقم ', 'No document numbered ') + no); U.acts.viewdoc({ dataset: { id: d.id } }); }
  document.addEventListener('keydown', function (e) { if (e.target && e.target.id === 'bc-scan' && e.key === 'Enter') { e.preventDefault(); var v = e.target.value; e.target.value = ''; openByNo(v); } });

  /* ================= status: Odoo-like ================= */
  function billed(d) { var o = A.orderProg(d); return o; }
  function invState(d) {
    var pol = A.S.co.invPol || 'ord', full = A.fullyBilled(d); if (full) return T('مفوتر بالكامل', 'Fully invoiced');
    var rem = A.remLines(d, pol); return rem.length ? T('للفوترة', 'To invoice') : T('لا شيء للفوترة', 'Nothing to invoice');
  }
  var sh = U.stHook;
  U.stHook = function (d) {
    if (d.type === 'qt' && !d.conv) { if (d.exp && d.exp < today()) return ['pill bad', T('منتهي الصلاحية', 'Expired')]; return d.sent ? ['pill', T('عرض مُرسل', 'Quotation sent')] : null; }
    var r = sh ? sh(d) : null; if (!r) return null;
    if ((d.type === 'so' || d.type === 'po') && !d.conf) { if (d.exp && d.exp < today()) return ['pill bad', T('منتهي الصلاحية', 'Expired')]; if (d.sent) return ['pill', d.type === 'so' ? T('عرض مُرسل', 'Quotation sent') : T('طلب مُرسل (RFQ)', 'RFQ sent')]; return r; }
    if (d.conf && !(d.conv && r[1] === T('منجز', 'Done'))) r[1] += ' · ' + invState(d);
    return r;
  };

  /* ================= extra fields on quotes/orders: validity + delivery date ================= */
  var dm = U.docModal;
  U.docModal = function (type, id, pre) {
    dm(type, id, pre);
    var ex = id ? A.doc(id) : null, ty = ex ? ex.type : type; if (ty !== 'qt' && ty !== 'so' && ty !== 'po') return;
    var n = $('#dm-n'); if (!n) return; var d = ex || pre || {}, host = n.closest('label') || n.parentNode;
    host.insertAdjacentHTML('beforebegin', '<div class="frow">' + (ty !== 'po' ? U.field('dm-exp', T('صلاحية العرض حتى', 'Quotation valid until'), '<input id="dm-exp" type="date" value="' + (d.exp || '') + '">') : '') + U.field('dm-del', ty === 'po' ? T('تاريخ الاستلام المتوقع', 'Expected arrival') : T('تاريخ التسليم المتوقع', 'Expected delivery'), '<input id="dm-del" type="date" value="' + (d.del || '') + '">') + (ty === 'po' ? U.field('dm-vr', T('مرجع المورد', 'Vendor reference'), '<input id="dm-vr" value="' + esc(d.vref || '') + '">') : '') + '</div>');
    var go = function () { var no = ($('#dm-no') || { value: '' }).value.trim(), ex2 = ($('#dm-exp') || { value: '' }).value, dl = $('#dm-del').value, vr = ($('#dm-vr') || { value: '' }).value; setTimeout(function () { var x = id ? A.doc(id) : A.S.docs.find(function (y) { return y.no === no && y.type === ty; }); if (x && x.id) { x.exp = ex2; x.del = dl; if (ty === 'po') x.vref = vr; A.save(); } }, 0); };
    ['#dm-s', '#dm-sd', '#dm-sp'].forEach(function (s) { var b = $(s); if (b) b.addEventListener('click', go, true); });
  };

  /* ================= menu: send/mark sent, deliver-all, create-invoice dialog ================= */
  var mh = U.menuHook;
  U.menuHook = function (d, b) {
    if (mh) mh(d, b);
    if ((d.type === 'qt' || d.type === 'so' || d.type === 'po') && !d.cancel && !d.conf) b('✉', d.type === 'po' ? T('إرسال طلب عرض السعر (RFQ)', 'Send RFQ') : T('إرسال العرض', 'Send quotation'), 'sendmark');
    if ((d.type === 'so' || d.type === 'po') && d.conf && !d.cancel) { var rd = A.orderPicks(d).filter(function (p) { return A.pickSt(p) === 'ready'; }); if (rd.length) b('📦', d.type === 'so' ? T('تسليم الكل (اعتماد التحويل)', 'Deliver all') : T('استلام الكل', 'Receive all'), 'recvall'); }
  };
  U.acts.sendmark = function (el) {
    var d = A.doc(el.dataset.id), p = A.party(d.party) || {}, txt = A.docTitle(d.type) + ' ' + d.no + ' — ' + m(A.docTotals(d).total) + ' ' + d.cur + (d.exp ? T(' (صالح حتى ', ' (valid until ') + d.exp + ')' : '');
    var ph = U.waNum ? U.waNum(p.ph) : '', url = ph ? 'https://wa.me/' + ph + '?text=' + encodeURIComponent(txt) : (p.email ? 'mailto:' + p.email + '?subject=' + encodeURIComponent(A.docTitle(d.type) + ' ' + d.no) + '&body=' + encodeURIComponent(txt) : '');
    d.sent = true; A.docLog && A.docLog(d, T('أُرسل', 'Sent')); A.mutate('sent ' + d.no); U.render(); if (url) window.open(url, '_blank', 'noopener'); else U.toast('✓ ' + T('عُلّم كمُرسل (لا يوجد هاتف/بريد للشريك)', 'Marked sent (partner has no phone/email)'));
  };
  U.acts.recvall = function (el) {
    var d = A.doc(el.dataset.id), n = 0; try { A.orderPicks(d).forEach(function (p) { if (A.pickSt(p) !== 'ready') return; A.validatePick(p.id, p.lines.map(function (l) { return l.q; }), false, p.lines.map(function (l) { return []; })); n++; }); U.render(); U.toast('✓ ' + n + ' ' + T('تحويل', 'transfer(s)')); } catch (e) { U.err(e.message && /Lot|دفعات/.test(e.message) ? e : T('أصناف متتبَّعة تحتاج إدخال الدفعات يدويًا من التحويل', 'Tracked items need lots entered in the transfer')); }
  };
  function mkDown(so, amt, label) {
    var o = JSON.parse(JSON.stringify(so)); o.id = A.uid(); o.type = 'inv'; o.no = ''; o.conv = ''; o.fromQ = ''; o.downOf = so.id; o.d = today(); o.log = []; o.conf = false; o.draft = true; o.items = [{ n: label + ' — ' + so.no, q: 1, p: A.r(amt, 2), vr: (so.items[0] || {}).vr }]; U.docModal('inv', null, o);
  }
  var oldConv = U.acts.conv;
  U.acts.conv = function (el) {
    var so = A.doc(el.dataset.id); if (so.type !== 'so') return oldConv(el);
    var net = A.docTotals(so).net, ov = U.modal(T('إنشاء فاتورة — ', 'Create invoice — ') + so.no,
      '<div style="display:grid;gap:8px"><label><input type="radio" name="ci" value="reg" checked> ' + T('فاتورة عادية (حسب سياسة الفوترة)', 'Regular invoice (per invoicing policy)') + '</label><label><input type="radio" name="ci" value="pct"> ' + T('دفعة مقدمة (نسبة %)', 'Down payment (percentage)') + '</label><label><input type="radio" name="ci" value="fix"> ' + T('دفعة مقدمة (مبلغ ثابت)', 'Down payment (fixed amount)') + '</label></div>' +
      '<div class="frow">' + U.field('ci-v', T('القيمة', 'Value'), '<input id="ci-v" type="number" step="any" value="30">') + '</div><p class="hint">' + T('صافي الأمر: ', 'Order net: ') + m(net) + '</p><div class="acts"><button class="btn" id="ci-s">' + T('إنشاء', 'Create') + '</button></div>', { sm: 1 });
    $('#ci-s', ov).onclick = function () { var k = (ov.querySelector('input[name=ci]:checked') || {}).value, v = U.num($('#ci-v', ov).value); U.close(); if (k === 'reg') return oldConv(el); if (!(v > 0)) return U.err(T('أدخل قيمة', 'Enter a value')); if (k === 'pct' && v > 100) return U.err(T('نسبة غير صحيحة', 'Invalid percent')); mkDown(so, k === 'pct' ? net * v / 100 : v, k === 'pct' ? T('دفعة مقدمة ' + v + '%', 'Down payment ' + v + '%') : T('دفعة مقدمة', 'Down payment')); };
  };

  /* ================= linked documents (smart-button style) ================= */
  var lg = U.docLogHTML;
  U.docLogHTML = function (d) {
    var h = '';
    if (d.type === 'so' || d.type === 'po') {
      var ty = d.type === 'so' ? 'inv' : 'bill', L = A.S.docs.filter(function (x) { return !x.cancel && (x.fromQ === d.id || x.downOf === d.id) && x.type === ty; });
      if (L.length) h = '<h3>' + (d.type === 'so' ? T('الفواتير المرتبطة', 'Linked invoices') : T('فواتير الموردين المرتبطة', 'Linked bills')) + '</h3>' + U.table([T('الرقم', 'No.'), T('التاريخ', 'Date'), T('الإجمالي', 'Total'), T('المتبقي', 'Remaining'), ''], L.map(function (x) { var s = A.isDraft(x) ? null : A.docState(x.id); return [esc(x.no) + (x.downOf ? ' <span class="pill">' + T('دفعة مقدمة', 'Down pmt') + '</span>' : ''), x.d, m(A.docTotals(x).total), s ? m(s.remFc) : T('مسودة', 'Draft'), '<button class="btn alt sm" data-act="viewdoc" data-id="' + x.id + '">' + T('فتح', 'Open') + '</button>']; }), { n: [2, 3] });
    }
    return h + lg(d);
  };

  /* ================= overview cards on Sales / Purchases ================= */
  function cards(kind) {
    var D = A.S.docs.filter(function (d) { return !d.cancel; }), t = today(), c = [];
    if (kind === 'sales') {
      var qt = D.filter(function (d) { return d.type === 'qt' && !d.conv && !(d.exp && d.exp < t); }), so = D.filter(function (d) { return d.type === 'so' && d.conf; }), toDel = so.filter(function (d) { var o = A.orderProg(d); return o.stock && o.dp < 1; }), toInv = so.filter(function (d) { return !A.fullyBilled(d) && A.remLines(d, A.S.co.invPol || 'ord').length; }), over = D.filter(function (d) { return d.type === 'inv' && !d.draft && (d.due || d.d) < t && A.docState(d.id).remFc > 1e-9; });
      c = [[T('عروض أسعار مفتوحة', 'Open quotations'), qt.length, qt.reduce(function (s, d) { return s + A.docTotals(d).total; }, 0)], [T('أوامر بيع للتسليم', 'Orders to deliver'), toDel.length], [T('أوامر للفوترة', 'Orders to invoice'), toInv.length, toInv.reduce(function (s, d) { return s + A.docTotals(d).total; }, 0)], [T('فواتير متأخرة', 'Overdue invoices'), over.length, over.reduce(function (s, d) { return s + A.docState(d.id).remB; }, 0)]];
    } else {
      var rf = D.filter(function (d) { return d.type === 'po' && !d.conf; }), po = D.filter(function (d) { return d.type === 'po' && d.conf; }), toRec = po.filter(function (d) { var o = A.orderProg(d); return o.stock && o.dp < 1; }), toBill = po.filter(function (d) { return !A.fullyBilled(d) && A.remLines(d, A.S.co.invPol || 'ord').length; }), lateP = toRec.filter(function (d) { return d.del && d.del < t; }), due = D.filter(function (d) { return d.type === 'bill' && !d.draft && (d.due || d.d) <= A.addDays(t, 7) && A.docState(d.id).remFc > 1e-9; });
      c = [[T('طلبات عروض أسعار', 'RFQs'), rf.length], [T('أوامر شراء للاستلام', 'To receive'), toRec.length, 0], [T('أوامر للفوترة', 'To bill'), toBill.length, toBill.reduce(function (s, d) { return s + A.docTotals(d).total; }, 0)], [T('استلام متأخر', 'Late receipts'), lateP.length], [T('فواتير تستحق خلال 7 أيام', 'Bills due in 7 days'), due.length, due.reduce(function (s, d) { return s + A.docState(d.id).remB; }, 0)]];
    }
    return '<div class="grid g4" style="margin-bottom:10px">' + c.map(function (x) { return '<div class="kpi"><span>' + x[0] + '</span><b>' + x[1] + '</b>' + (x[2] ? '<small dir="ltr">' + m(x[2]) + '</small>' : '') + '</div>'; }).join('') + '</div>';
  }
  ['sales', 'purchases'].forEach(function (k) { var v = U.views[k]; U.views[k] = function () { var h = v(); return h.replace(/(<h2 class="vt">.*?<\/h2>)/, '$1' + cards(k)); }; });

  var rv = U.views.reports; U.views.reports = function () { var h = rv(), rg = U.range(); return h.replace(/<div id="rep-body"><h3 style="margin-top:0">(.*?)<\/h3>/, function (x, t) { return '<div id="rep-body"><div class="rp-head"><h3>' + t + '</h3><small>' + rg.from + ' → ' + rg.to + ' · ' + esc(A.S.co.base) + '</small></div>'; }); };
  /* barcode scan box on the Sales list */
  var sv = U.views.sales; U.views.sales = function () { var h = sv(); return h.replace('<div class="acts">', '<div class="acts"><input id="bc-scan" placeholder="▥ ' + T('امسح باركود فاتورة (Enter)', 'Scan invoice barcode (Enter)') + '" autocomplete="off" style="max-width:230px">'); };
})(window);
