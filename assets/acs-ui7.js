/* DIAMOND Accounting System — UI part 7: Odoo-style Sales/Purchase stages, Inventory (warehouses, locations, transfers), reports */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, opt = U.opt;
  function S() { return A.logiEnsure(); }
  function today() { return A.today(); }
  function party(id) { return (A.party(id) || {}).n || '—'; }
  function iname(id) { var it = A.S.items.find(function (x) { return x.id === id; }); return it ? it.n : '—'; }
  var TYN = { in: ['استلام', 'Receipt'], out: ['تسليم', 'Delivery'], int: ['نقل داخلي', 'Internal'], adj: ['تسوية جرد', 'Adjustment'] };
  function tyn(t) { return T(TYN[t][0], TYN[t][1]); }
  function stn(p) { var s = A.pickSt(p); return { ready: ['pill warn', T('جاهز', 'Ready')], done: ['pill ok', T('تم', 'Done')], cancel: ['pill bad', T('ملغي', 'Cancelled')], draft: ['pill', T('مسودة', 'Draft')] }[s]; }
  function pill(p) { var s = stn(p); return '<span class="' + s[0] + '">' + s[1] + '</span>'; }
  function late(p) { return A.pickSt(p) === 'ready' && p.d < today(); }
  function pct(x) { return Math.round(x * 100) + '%'; }

  /* ===== order stages (status / hooks) ===== */
  U.stHook = function (d) {
    if (d.type !== 'so' && d.type !== 'po') return null;
    if (!d.conf) return ['pill', d.type === 'so' ? T('عرض سعر', 'Quotation') : T('طلب عرض سعر', 'RFQ')];
    var o = A.orderProg(d);
    if (d.conv && o.dp >= 1) return ['pill ok', T('منجز', 'Done')];
    var parts = []; if (o.stock) parts.push((d.type === 'so' ? T('تسليم ', 'Delivered ') : T('استلام ', 'Received ')) + pct(o.dp)); parts.push(T('فوترة ', 'Billed ') + pct(o.bp));
    return ['pill ' + ((o.dp > 0 || o.bp > 0) ? 'warn' : ''), (d.type === 'so' ? T('أمر بيع', 'Sales order') : T('أمر شراء', 'Purchase order')) + ' · ' + parts.join(' · ')];
  };
  U.afterConv = function (q, d) { if (q.type === 'so' || q.type === 'po') q.conv = A.fullyBilled(q) ? d.id : ''; };
  U.menuHook = function (d, b) {
    if ((d.type === 'so' || d.type === 'po') && !d.cancel) {
      if (!d.conf) b('✔', d.type === 'so' ? T('تأكيد أمر البيع', 'Confirm sales order') : T('تأكيد أمر الشراء', 'Confirm purchase order'), 'soconf', '');
      else if (A.orderPicks(d).length) b('🚚', (d.type === 'so' ? T('التسليمات', 'Deliveries') : T('الاستلامات', 'Receipts')) + ' (' + A.orderPicks(d).length + ')', 'ordpicks');
    }
  };
  var oLog = U.docLogHTML;
  U.docLogHTML = function (d) {
    var h = '';
    if ((d.type === 'so' || d.type === 'po') && d.conf) {
      var o = A.orderProg(d), ps = A.orderPicks(d);
      h = '<h3>' + (d.type === 'so' ? T('مراحل أمر البيع', 'Sales order stages') : T('مراحل أمر الشراء', 'Purchase order stages')) + '</h3><div class="hint">' + (o.stock ? (d.type === 'so' ? T('تم تسليم ', 'Delivered ') : T('تم استلام ', 'Received ')) + m(o.dn, 2) + ' / ' + m(o.ord, 2) + ' (' + pct(o.dp) + ') · ' : '') + T('تمت فوترة ', 'Invoiced ') + pct(o.bp) + '</div>' +
        (ps.length ? U.table([T('الرقم', 'No.'), T('النوع', 'Type'), T('الموعد', 'Date'), T('الحالة', 'State'), ''], ps.map(function (p) { return [esc(p.no), tyn(p.type) + (p.ret ? ' ↩' : ''), p.d, pill(p), '<button class="btn alt sm" data-act="pkopen" data-id="' + p.id + '">' + T('فتح', 'Open') + '</button>']; })) : '');
    }
    return h + oLog(d);
  };
  U.acts.soconf = function (el) { var d = A.doc(el.dataset.id); if (d.conf) return; if (!d.party) return U.err(T('حدد العميل/المورد أولًا (تعديل)', 'Set the partner first (edit)')); var p = A.confirmOrder(d); U.render(); U.toast('✓ ' + T('تم التأكيد', 'Confirmed') + (p ? ' — ' + p.no : '')); };
  U.acts.ordpicks = function (el) { var d = A.doc(el.dataset.id); U.modal(d.no, U.docLogHTML(d), {}); };
  function convTo(el, ty) {
    var q = A.doc(el.dataset.id), pol = A.S.co.invPol || 'ord'; if (!q.conf && !q.conv) { /* allow invoicing before confirm like Odoo draft->confirm */ }
    var lines = A.remLines(q, pol); if (!lines.length) return U.toast(T('لا توجد كميات متبقية للفوترة', 'Nothing left to invoice') + (pol === 'del' ? T(' (سياسة: حسب المسلَّم)', ' (policy: delivered qty)') : ''));
    var o = JSON.parse(JSON.stringify(q)); o.id = A.uid(); o.type = ty; o.no = ''; o.conv = ''; o.d = today(); o.fromQ = q.id; o.items = lines; o.log = []; o.conf = false;
    if (ty === 'inv') { var dsum = 0; A.S.docs.forEach(function (x) { if (x.downOf === q.id && !x.cancel && x.items[0]) dsum += (+x.items[0].p || 0); }); if (dsum > 0) { o.items.push({ n: T('خصم الدفعات المقدمة', 'Down payments deducted'), q: 1, p: -dsum, vr: lines[0].vr }); } } U.docModal(ty, null, o);
  }
  U.acts.conv = function (el) { var q = A.doc(el.dataset.id); if (q.type === 'so') return convTo(el, 'inv'); var o = JSON.parse(JSON.stringify(q)); o.id = A.uid(); o.type = 'inv'; o.no = ''; o.conv = ''; o.d = today(); o.fromQ = q.id; U.docModal('inv', null, o); };
  U.acts.convpo = function (el) { convTo(el, 'bill'); };

  /* ===== transfer modal (view / validate) ===== */
  function slip(p) {
    var l = U.letterhead ? U.letterhead() : '';
    return l + '<h2>' + tyn(p.type) + ' ' + esc(p.no) + '</h2><table class="dm"><tr><td>' + T('الشريك', 'Partner') + '</td><td>' + esc(party(p.party)) + '</td></tr><tr><td>' + T('من', 'From') + '</td><td>' + esc(A.locName(p.from)) + '</td></tr><tr><td>' + T('إلى', 'To') + '</td><td>' + esc(A.locName(p.to)) + '</td></tr><tr><td>' + T('التاريخ', 'Date') + '</td><td>' + (p.dd || p.d) + '</td></tr>' + (p.addr ? '<tr><td>' + T('عنوان التسليم', 'Delivery address') + '</td><td>' + esc(p.addr) + '</td></tr>' : '') + (p.carrier ? '<tr><td>' + T('الناقل', 'Carrier') + '</td><td>' + esc(p.carrier) + ' ' + esc(p.track) + '</td></tr>' : '') + '</table>' +
      U.table([T('الصنف', 'Item'), T('المطلوب', 'Demand'), T('المنجز', 'Done')], p.lines.map(function (x) { return [esc(x.n || iname(x.item)), m(x.q, 2), p.st === 'done' ? m(x.dq, 2) : '']; }), { n: [1, 2] }) + '<div class="sig"><div>' + T('المسلِّم', 'Delivered by') + '</div><div>' + T('المستلم', 'Received by') + '</div></div>';
  }
  function trk(l) { return (A.S.items.find(function (x) { return x.id === l.item; }) || {}).track || ''; }
  function lotRow(l, i, open) {
    var t = trk(l); if (!t) return '';
    if (!open) return (l.lots && l.lots.length) ? '<tr><td colspan="3" class="hint">' + (t === 'sn' ? T('أرقام تسلسلية: ', 'Serials: ') : T('دفعات: ', 'Lots: ')) + esc(l.lots.map(function (z) { return z.lot + (t === 'sn' ? '' : '×' + z.q); }).join('، ')) + '</td></tr>' : '';
    return '<tr><td colspan="3"><input class="pk-lot" data-i="' + i + '" placeholder="' + (t === 'sn' ? T('أرقام تسلسلية مفصولة بفاصلة أو سطر', 'Serial numbers separated by comma/newline') : T('دفعة:كمية، دفعة:كمية  (مثال: L1:5, L2:3)', 'lot:qty, lot:qty (e.g. L1:5, L2:3)')) + '" style="width:100%"></td></tr>';
  }
  function parseLots(v, t) {
    var out = []; String(v || '').split(/[,،\n;]+/).forEach(function (x) { x = x.trim(); if (!x) return; if (t === 'sn') out.push({ lot: x, q: 1 }); else { var a = x.split(/[:×x*]/); var q = U.num(a[1] == null ? 1 : a[1]); out.push({ lot: a[0].trim(), q: q }); } }); return out;
  }
  U.acts.pkopen = function (el) {
    var p = A.pick(el.dataset.id), st = A.pickSt(p), open = st === 'ready', rows = p.lines.map(function (l, i) { return '<tr><td>' + esc(l.n || iname(l.item)) + '</td><td class="n">' + m(l.q, 2) + '</td><td class="n">' + (open ? '<input data-i="' + i + '" class="pk-q" type="number" step="any" min="0" value="' + l.q + '" style="width:90px">' : m(l.dq, 2)) + '</td></tr>' + lotRow(l, i, open); }).join('');
    var body = '<div class="frow"><div><b>' + tyn(p.type) + '</b> ' + pill(p) + (p.ret ? ' <span class="pill">↩ ' + T('مرتجع', 'Return') + '</span>' : '') + (p.back ? ' <span class="pill">' + T('أمر متأخر', 'Backorder') + '</span>' : '') + '</div></div><div class="hint">' + esc(A.locName(p.from)) + ' ← → ' + esc(A.locName(p.to)) + ' · ' + esc(party(p.party)) + (p.origin ? ' · ' + T('المصدر: ', 'Source: ') + esc((A.doc(p.origin) || {}).no || '') : '') + ' · ' + p.d + '</div>' +
      '<div class="sc"><table class="t"><thead><tr><th>' + T('الصنف', 'Item') + '</th><th class="n">' + T('المطلوب', 'Demand') + '</th><th class="n">' + T('المنجز', 'Done') + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    if (p.type === 'out') body += '<div class="frow">' + U.field('pk-ca', T('شركة الشحن', 'Carrier'), '<input id="pk-ca" value="' + esc(p.carrier || '') + '"' + (open ? '' : ' disabled') + '>') + U.field('pk-tr', T('رقم التتبع', 'Tracking ref'), '<input id="pk-tr" value="' + esc(p.track || '') + '"' + (open ? '' : ' disabled') + '>') + U.field('pk-ad', T('عنوان التسليم', 'Delivery address'), '<input id="pk-ad" value="' + esc(p.addr || '') + '"' + (open ? '' : ' disabled') + '>') + '</div>';
    if (open) body += '<label style="display:flex;gap:6px;align-items:center;margin:6px 0"><input type="checkbox" id="pk-bo" checked> ' + T('إنشاء أمر متأخر (Backorder) للكمية المتبقية', 'Create backorder for the remaining quantity') + '</label>';
    body += '<div class="acts">' + (open ? '<button class="btn" id="pk-v">✔ ' + T('اعتماد', 'Validate') + '</button><button class="btn bad" id="pk-c">' + T('إلغاء', 'Cancel') + '</button>' : '') + (st === 'done' && p.type !== 'adj' ? '<button class="btn alt" id="pk-r">↩ ' + T('إرجاع', 'Return') + '</button>' : '') + '<button class="btn alt" id="pk-p">🖨 ' + T('طباعة إذن', 'Print slip') + '</button></div>';
    var ov = U.modal(p.no, body, {});
    function keep() { p.carrier = $('#pk-ca', ov) ? $('#pk-ca', ov).value : p.carrier; p.track = $('#pk-tr', ov) ? $('#pk-tr', ov).value : p.track; p.addr = $('#pk-ad', ov) ? $('#pk-ad', ov).value : p.addr; }
    $('#pk-p', ov).onclick = function () { U.print(p.no, slip(p)); };
    if ($('#pk-v', ov)) $('#pk-v', ov).onclick = function () {
      try { keep(); var q = []; ov.querySelectorAll('.pk-q').forEach(function (i) { q[+i.dataset.i] = U.num(i.value); }); if (p.type === 'out') p.lines.forEach(function (l, i) { /* warn only */ }); var lots = []; ov.querySelectorAll('.pk-lot').forEach(function (i) { lots[+i.dataset.i] = parseLots(i.value, trk(p.lines[+i.dataset.i])); }); var b = A.validatePick(p.id, q, $('#pk-bo', ov).checked, lots); U.close(); U.render(); U.toast('✓ ' + T('تم الاعتماد', 'Validated') + (b ? ' — ' + b.no : '')); } catch (e) { U.err(e); }
    };
    if ($('#pk-c', ov)) $('#pk-c', ov).onclick = function () { p.st = 'cancel'; A.mutate('cancel ' + p.no); U.close(); U.render(); };
    if ($('#pk-r', ov)) $('#pk-r', ov).onclick = function () { var r = A.returnPick(p.id); U.close(); U.render(); U.pkSetOpen(r.id); };
  };
  U.pkSetOpen = function (id) { setTimeout(function () { U.acts.pkopen({ dataset: { id: id } }); }, 30); };

  /* ===== helpers for locations ===== */
  function locOpts(sel, virt) { var s = S(), h = ''; s.locs.forEach(function (l) { h += opt(l.id, A.locName(l.id), sel); }); (virt || []).forEach(function (v) { h += opt(v, A.locName(v), sel); }); return h; }
  function itemOpts(sel) { return opt('', '—', sel) + A.S.items.map(function (i) { return opt(i.id, i.n, sel); }).join(''); }

  U.acts.newpick = function () {
    var ty = 'in', ls = [{ item: '', q: 1 }], ov = U.modal(T('تحويل جديد', 'New transfer'), '<div class="frow">' + U.field('np-t', T('النوع', 'Type'), '<select id="np-t"><option value="in">' + tyn('in') + '</option><option value="out">' + tyn('out') + '</option><option value="int">' + tyn('int') + '</option></select>') + U.field('np-f', T('من', 'From'), '<select id="np-f"></select>') + U.field('np-o', T('إلى', 'To'), '<select id="np-o"></select>') + U.field('np-p', T('الشريك', 'Partner'), '<select id="np-p">' + U.partyOpts(null, '') + '</select>') + U.field('np-d', T('الموعد', 'Scheduled'), '<input id="np-d" type="date" value="' + today() + '">') + '</div><div id="np-l"></div><div class="acts"><button class="btn alt" id="np-a">+ ' + T('سطر', 'Line') + '</button><button class="btn" id="np-s">' + T('إنشاء', 'Create') + '</button></div>', {});
    function sel() { ty = $('#np-t', ov).value; $('#np-f', ov).innerHTML = ty === 'in' ? locOpts('vend', ['vend']) : locOpts(A.defLoc(), []); $('#np-o', ov).innerHTML = ty === 'out' ? locOpts('cust', ['cust']) : locOpts(S().locs[S().locs.length - 1].id, []); }
    function draw() { $('#np-l', ov).innerHTML = '<table class="t"><tbody>' + ls.map(function (l, i) { return '<tr><td><select data-i="' + i + '" data-k="item">' + itemOpts(l.item) + '</select></td><td><input data-i="' + i + '" data-k="q" type="number" step="any" value="' + l.q + '" style="width:90px"></td></tr>'; }).join('') + '</tbody></table>'; }
    sel(); draw(); $('#np-t', ov).onchange = sel; $('#np-a', ov).onclick = function () { ls.push({ item: '', q: 1 }); draw(); };
    $('#np-l', ov).addEventListener('change', function (e) { var k = e.target.dataset.k; if (k) ls[+e.target.dataset.i][k] = k === 'q' ? U.num(e.target.value) : e.target.value; });
    $('#np-s', ov).onclick = function () { var L = ls.filter(function (l) { return l.item && l.q > 0; }).map(function (l) { return { item: l.item, n: iname(l.item), q: l.q, dq: 0 }; }); if (!L.length) return U.err(T('أضف صنفًا وكمية', 'Add an item and quantity')); if ($('#np-f', ov).value === $('#np-o', ov).value) return U.err(T('المصدر والوجهة متطابقان', 'Source equals destination')); var p = A.mkPick({ type: ty, party: $('#np-p', ov).value, from: $('#np-f', ov).value, to: $('#np-o', ov).value, lines: L, d: $('#np-d', ov).value }); A.mutate('pick ' + p.no); U.close(); U.render(); };
  };
  U.acts.newadj = U.acts.newadj; /* existing accounting-level adjustment kept */
  U.acts.locadj = function () {
    var s = S(), loc = s.locs[0].id, ov = U.modal(T('جرد موقع', 'Count a location'), '<div class="frow">' + U.field('la-l', T('الموقع', 'Location'), '<select id="la-l">' + locOpts(loc, []) + '</select>') + '</div><div id="la-t"></div><div class="acts"><button class="btn" id="la-s">' + T('تطبيق الفروقات', 'Apply differences') + '</button></div>', {});
    function draw() { var R = A.locStock()[$('#la-l', ov).value] || {}; $('#la-t', ov).innerHTML = '<table class="t"><thead><tr><th>' + T('الصنف', 'Item') + '</th><th class="n">' + T('بالنظام', 'On hand') + '</th><th class="n">' + T('المعدود', 'Counted') + '</th></tr></thead><tbody>' + A.S.items.map(function (i) { return '<tr><td>' + esc(i.n) + '</td><td class="n">' + m(R[i.id] || 0, 2) + '</td><td class="n"><input class="la-q" data-it="' + i.id + '" data-s="' + (R[i.id] || 0) + '" type="number" step="any" style="width:90px"></td></tr>'; }).join('') + '</tbody></table>'; }
    draw(); $('#la-l', ov).onchange = draw;
    $('#la-s', ov).onclick = function () { var l = $('#la-l', ov).value, up = [], dn = []; ov.querySelectorAll('.la-q').forEach(function (i) { if (i.value === '') return; var df = U.num(i.value) - (+i.dataset.s); if (Math.abs(df) < 1e-9) return; (df > 0 ? up : dn).push({ item: i.dataset.it, n: iname(i.dataset.it), q: Math.abs(df), dq: Math.abs(df) }); });
      if (!up.length && !dn.length) return U.err(T('لا فروقات', 'No differences'));
      if (up.length) { var p = A.mkPick({ type: 'adj', st: 'done', from: 'loss', to: l, lines: up }); p.dd = today(); } if (dn.length) { var q = A.mkPick({ type: 'adj', st: 'done', from: l, to: 'loss', lines: dn }); q.dd = today(); }
      A.mutate('loc adjust'); U.close(); U.render(); U.toast('✓'); };
  };
  U.acts.initloc = function () {
    var n = 0, st = A.stock(), dl = A.defLoc(), L = [];
    st.forEach(function (s) { var df = s.q - A.onHand(s.it.id); if (df > 1e-9) L.push({ item: s.it.id, n: s.it.n, q: df, dq: df }); });
    if (!L.length) return U.toast(T('المواقع مطابقة للمحاسبة', 'Locations already match accounting'));
    var p = A.mkPick({ type: 'adj', st: 'done', from: 'loss', to: dl, lines: L, note: T('تهيئة من رصيد المحاسبة', 'Initial from accounting stock') }); p.dd = today(); A.mutate('init loc'); U.render(); U.toast('✓ ' + L.length + ' ' + T('صنف', 'items'));
  };
  U.acts.whnew = function () {
    var ov = U.modal(T('مستودع جديد', 'New warehouse'), '<div class="frow">' + U.field('wh-n', T('الاسم', 'Name'), '<input id="wh-n">') + U.field('wh-c', T('الرمز المختصر', 'Short code'), '<input id="wh-c" maxlength="6">') + '</div><div class="acts"><button class="btn" id="wh-s">' + T('حفظ', 'Save') + '</button></div>', { sm: 1 });
    $('#wh-s', ov).onclick = function () { var n = $('#wh-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required')); var w = { id: A.uid(), n: n, c: ($('#wh-c', ov).value.trim() || n.slice(0, 3)).toUpperCase() }; S().whs.push(w); S().locs.push({ id: A.uid(), wh: w.id, n: 'المخزون' }); A.mutate('wh'); U.close(); U.render(); };
  };
  U.acts.locnew = function () {
    var ov = U.modal(T('موقع جديد', 'New location'), '<div class="frow">' + U.field('lc-w', T('المستودع', 'Warehouse'), '<select id="lc-w">' + S().whs.map(function (w) { return opt(w.id, w.n, ''); }).join('') + '</select>') + U.field('lc-n', T('اسم الموقع (رف/غرفة)', 'Location name (shelf/room)'), '<input id="lc-n">') + '</div><div class="acts"><button class="btn" id="lc-s">' + T('حفظ', 'Save') + '</button></div>', { sm: 1 });
    $('#lc-s', ov).onclick = function () { var n = $('#lc-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required')); S().locs.push({ id: A.uid(), wh: $('#lc-w', ov).value, n: n }); A.mutate('loc'); U.close(); U.render(); };
  };
  U.acts.invpol = function (el) { A.S.co.invPol = el.value; A.mutate('invpol'); U.toast('✓'); };
  U.acts.rrule = function (el) { var it = A.S.items.find(function (x) { return x.id === el.dataset.id; }); if (!it) return; it[el.dataset.k] = el.dataset.k === 'vend' ? el.value : U.num(el.value); A.mutate('rule'); U.render(); };
  function needs() { return A.S.items.map(function (it) { var f = A.forecast(it.id), mn = +it.min || 0, mx = +it.max || 0, need = (mn > 0 || mx > 0) && f < mn ? Math.max(0, (mx > mn ? mx : mn) - f) : 0; return { it: it, oh: A.onHand(it.id), f: f, need: need }; }); }
  U.acts.mkrfq = function () {
    var by = {}, skip = 0, n = 0; needs().forEach(function (x) { if (x.need <= 0) return; var v = x.it.vend; if (!v) { skip++; return; } (by[v] = by[v] || []).push(x); });
    Object.keys(by).forEach(function (v) { var d = { id: A.uid(), type: 'po', no: A.nextNo('po', 'PO-'), d: today(), due: '', party: v, cur: A.S.co.base, fx: 1, incl: A.S.co.inclTax, notes: T('من قواعد إعادة الطلب', 'From reordering rules'), items: by[v].map(function (x) { return { item: x.it.id, n: x.it.n, q: x.need, p: x.it.cost || 0, vr: x.it.vr == null ? A.S.co.rates[0] : x.it.vr }; }) }; A.S.docs.push(d); n++; });
    A.mutate('rfq'); U.render(); U.toast(n ? '✓ ' + n + ' ' + T('طلب عرض سعر أُنشئ — راجعها في المشتريات', 'RFQ(s) created — see Purchases') + (skip ? ' · ' + skip + ' ' + T('بلا مورد', 'without supplier') : '') : T('لا احتياجات (أو لا مورد محدد)', 'No needs (or no supplier set)'));
  };
  U.acts.pkflt = function (el) { U.pkf = { t: el.dataset.t || 'all', s: el.dataset.s || 'open' }; U.go('inventory', 'tr'); };

  /* ===== inventory view ===== */
  U.pkf = U.pkf || { t: 'all', s: 'open' };
  U.views.inventory = function () {
    var s = S(), sub = U.sub.inventory || 'ov', pk = s.picks.slice().sort(function (a, b) { return (b.d + b.no) < (a.d + a.no) ? -1 : 1; });
    var head = '<h2 class="vt">' + T('المخزون', 'Inventory') + '</h2>' + U.tabs([['ov', T('نظرة عامة', 'Overview')], ['prod', T('الأصناف والأرصدة', 'Items & stock')], ['tr', T('التحويلات', 'Transfers')], ['loc', T('المواقع والمستودعات', 'Warehouses & locations')], ['ro', T('قواعد إعادة الطلب', 'Reordering')], ['mv', T('حركات المخزون', 'Stock moves')], ['adj', T('تسويات الجرد', 'Adjustments')], ['st', T('الإعدادات', 'Settings')]], sub);
    if (sub === 'prod' || sub === 'adj') {
      U.sub.items = sub === 'adj' ? 'adj' : 'list'; var h = U.views.items();
      h = h.replace(/^<h2 class="vt">.*?<\/h2>/, '').replace(/<div class="tabs">.*?<\/div>/, ''); return head + h;
    }
    function cnt(t, f) { return pk.filter(function (p) { return p.type === t && f(p); }).length; }
    if (sub === 'ov') {
      var card = function (ic, ti, t) { var rd = cnt(t, function (p) { return A.pickSt(p) === 'ready'; }), lt = cnt(t, late), bo = cnt(t, function (p) { return p.back && A.pickSt(p) === 'ready'; }); return '<div class="card"><h3 style="margin-top:0">' + ic + ' ' + ti + '</h3><div style="display:grid;gap:5px"><a data-act="pkflt" data-t="' + t + '" data-s="open" style="cursor:pointer"><b>' + rd + '</b> ' + T('للمعالجة', 'to process') + '</a><a data-act="pkflt" data-t="' + t + '" data-s="late" style="cursor:pointer;color:var(--' + (lt ? 'bad' : 'mut') + ')"><b>' + lt + '</b> ' + T('متأخرة', 'late') + '</a><a data-act="pkflt" data-t="' + t + '" data-s="back" style="cursor:pointer"><b>' + bo + '</b> ' + T('أوامر متأخرة (Backorders)', 'backorders') + '</a></div></div>'; };
      var toConf = A.S.docs.filter(function (d) { return (d.type === 'so' || d.type === 'po') && !d.conf && !d.cancel; }).length, tv = 0; A.stock().forEach(function (x) { tv += x.v; });
      var nn = needs().filter(function (x) { return x.need > 0; }).length;
      return head + '<div class="grid g2">' + card('📥', T('الاستلامات', 'Receipts'), 'in') + card('🚚', T('التسليمات', 'Deliveries'), 'out') + card('🔁', T('النقل الداخلي', 'Internal'), 'int') + '</div><div class="grid g2" style="margin-top:10px"><div class="kpi"><span>' + T('قيمة المخزون', 'Stock value') + '</span><b>' + m(tv) + '</b></div><div class="kpi"><span>' + T('أوامر بانتظار التأكيد', 'Orders to confirm') + '</span><b>' + toConf + '</b></div><div class="kpi"><span>' + T('أصناف تحتاج إعادة طلب', 'Items to reorder') + '</span><b>' + nn + '</b></div></div><div class="acts" style="margin-top:12px"><button class="btn" data-act="newpick">+ ' + T('تحويل', 'Transfer') + '</button><button class="btn alt" data-act="locadj">' + T('جرد موقع', 'Count location') + '</button><button class="btn alt" data-act="initloc">' + T('تهيئة المواقع من المحاسبة', 'Init locations from accounting') + '</button></div>';
    }
    if (sub === 'tr') {
      var f = U.pkf, list = pk.filter(function (p) { if (f.t !== 'all' && p.type !== f.t) return false; var st = A.pickSt(p); if (f.s === 'open') return st === 'ready'; if (f.s === 'late') return late(p); if (f.s === 'back') return p.back && st === 'ready'; if (f.s === 'done') return st === 'done'; return true; });
      var chip = function (k, v, lab, cur) { return '<button class="btn sm ' + (cur === v ? '' : 'alt') + '" data-act="pkflt" data-t="' + (k === 't' ? v : f.t) + '" data-s="' + (k === 's' ? v : f.s) + '">' + lab + '</button>'; };
      return head + '<div class="acts"><button class="btn" data-act="newpick">+ ' + T('تحويل', 'Transfer') + '</button>' + chip('t', 'all', T('الكل', 'All'), f.t) + chip('t', 'in', tyn('in'), f.t) + chip('t', 'out', tyn('out'), f.t) + chip('t', 'int', tyn('int'), f.t) + ' | ' + chip('s', 'open', T('جاهز', 'Ready'), f.s) + chip('s', 'late', T('متأخر', 'Late'), f.s) + chip('s', 'back', T('Backorder', 'Backorder'), f.s) + chip('s', 'done', T('منجز', 'Done'), f.s) + chip('s', 'all', T('الكل', 'All'), f.s) + '</div>' +
        U.table([T('الرقم', 'No.'), T('النوع', 'Type'), T('الشريك', 'Partner'), T('المصدر', 'Source'), T('من → إلى', 'From → To'), T('الموعد', 'Date'), T('الحالة', 'State'), ''], list.map(function (p) { var o = p.origin ? (A.doc(p.origin) || {}).no || '' : ''; return [esc(p.no), tyn(p.type), esc(party(p.party)), esc(o), esc(A.locName(p.from)) + ' → ' + esc(A.locName(p.to)), '<span style="' + (late(p) ? 'color:var(--bad)' : '') + '">' + p.d + '</span>', pill(p), '<button class="btn alt sm" data-act="pkopen" data-id="' + p.id + '">' + (A.pickSt(p) === 'ready' ? T('معالجة', 'Process') : T('فتح', 'Open')) + '</button>']; }));
    }
    if (sub === 'loc') {
      var R = A.locStock(), its = A.S.items.filter(function (i) { return s.locs.some(function (l) { return (R[l.id] || {})[i.id]; }); });
      var wl = s.whs.map(function (w) { return '<div class="card"><h3 style="margin-top:0">' + esc(w.n) + ' <span class="pill">' + esc(w.c) + '</span></h3>' + s.locs.filter(function (l) { return l.wh === w.id; }).map(function (l) { return '<div>📍 ' + esc(A.locName(l.id)) + '</div>'; }).join('') + '</div>'; }).join('');
      return head + '<div class="acts"><button class="btn" data-act="whnew">+ ' + T('مستودع', 'Warehouse') + '</button><button class="btn" data-act="locnew">+ ' + T('موقع', 'Location') + '</button><button class="btn alt" data-act="locadj">' + T('جرد موقع', 'Count location') + '</button></div><div class="grid g2">' + wl + '</div><h3>' + T('المخزون حسب الموقع', 'Stock by location') + '</h3>' +
        U.table([T('الصنف', 'Item')].concat(s.locs.map(function (l) { return esc(A.locName(l.id)); })).concat([T('الإجمالي', 'Total')]), its.map(function (i) { var t = 0; return [esc(i.n)].concat(s.locs.map(function (l) { var q = (R[l.id] || {})[i.id] || 0; t += q; return m(q, 2); })).concat([m(t, 2)]); }), { n: s.locs.map(function (x, k) { return k + 1; }).concat([s.locs.length + 1]) });
    }
    if (sub === 'ro') {
      var N = needs();
      return head + '<div class="acts"><button class="btn" data-act="mkrfq">🛒 ' + T('إنشاء طلبات عروض أسعار للاحتياجات', 'Create RFQs for needs') + '</button></div><p class="hint">' + T('التوقع = المتوفر + الوارد − الصادر. عند نزوله عن الحد الأدنى يُقترح الطلب حتى الحد الأعلى.', 'Forecast = on hand + incoming − outgoing. Below min → order up to max.') + '</p>' +
        U.table([T('الصنف', 'Item'), T('المتوفر', 'On hand'), T('المتوقع', 'Forecast'), T('الحد الأدنى', 'Min'), T('الحد الأعلى', 'Max'), T('المورد', 'Supplier'), T('المقترح', 'To order')], N.map(function (x) { var id = x.it.id; return [esc(x.it.n), m(x.oh, 2), m(x.f, 2), '<input type="number" step="any" data-chg="rrule" data-id="' + id + '" data-k="min" value="' + (x.it.min || '') + '" style="width:80px">', '<input type="number" step="any" data-chg="rrule" data-id="' + id + '" data-k="max" value="' + (x.it.max || '') + '" style="width:80px">', '<select data-chg="rrule" data-id="' + id + '" data-k="vend">' + U.partyOpts('s', x.it.vend || '') + '</select>', x.need > 0 ? '<b>' + m(x.need, 2) + '</b>' : '']; }), { n: [1, 2, 3, 4, 6] });
    }
    if (sub === 'mv') {
      var mv = []; pk.forEach(function (p) { if (p.st !== 'done') return; p.lines.forEach(function (l) { if (l.dq) mv.push([p.dd || p.d, esc(p.no), esc(l.n || iname(l.item)), esc(A.locName(p.from)), esc(A.locName(p.to)), m(l.dq, 2)]); }); });
      return head + U.table([T('التاريخ', 'Date'), T('المرجع', 'Ref'), T('الصنف', 'Item'), T('من', 'From'), T('إلى', 'To'), T('الكمية', 'Qty')], mv, { n: [5] });
    }
    return head + '<div class="card"><h3 style="margin-top:0">' + T('سياسة الفوترة', 'Invoicing policy') + '</h3><div class="frow">' + U.field('ip', T('فوترة أوامر البيع/الشراء', 'Invoice orders by'), '<select data-chg="invpol">' + opt('ord', T('الكميات المطلوبة', 'Ordered quantities'), A.S.co.invPol || 'ord') + opt('del', T('الكميات المسلَّمة/المستلمة', 'Delivered / received quantities'), A.S.co.invPol || 'ord') + '</select>') + '</div><p class="hint">' + T('ملاحظة: القيمة المحاسبية للمخزون (المتوسط المرجّح) ما زالت تتحرك عند ترحيل الفاتورة/فاتورة المورد؛ التحويلات تتحكم في الكميات حسب الموقع وتتيح التسليم الجزئي.', 'Note: accounting stock valuation (weighted average) still moves on invoice/bill posting; transfers drive quantities per location and partial deliveries.') + '</p></div>';
  };

  /* ===== reports ===== */
  function addRep(k, ar, en, fn) { if (!U.REPS.some(function (r) { return r[0] === k; })) U.REPS.push([k, ar, en]); U.extRep[k] = fn; }
  function tbl(h, rows, nums) { return U.table(h, rows, { n: nums || [] }); }
  function csvOf(h, rows) { return [h].concat(rows.map(function (r) { return r.map(function (c) { return String(c).replace(/<[^>]+>/g, '').replace(/,/g, ''); }); })); }
  function orders(ty) { return A.S.docs.filter(function (d) { return d.type === ty && d.conf && !d.cancel; }); }
  function rep(title, h, rows, nums) { return { title: title, html: tbl(h, rows, nums), csv: csvOf(h, rows) }; }
  addRep('sopipe', 'مسار المبيعات (أوامر البيع)', 'Sales order pipeline', function (rg) {
    var rows = A.S.docs.filter(function (d) { return d.type === 'so' && !d.cancel && d.d >= rg.from && d.d <= rg.to; }).map(function (d) { var o = A.orderProg(d); return [d.no, d.d, party(d.party), m(A.docTotals(d).total), d.conf ? pct(o.dp) : '—', d.conf ? pct(o.bp) : '—', U.stHook(d)[1]]; });
    return rep(T('مسار المبيعات', 'Sales pipeline'), [T('الأمر', 'Order'), T('التاريخ', 'Date'), T('العميل', 'Customer'), T('القيمة', 'Value'), T('التسليم', 'Delivered'), T('الفوترة', 'Invoiced'), T('الحالة', 'Status')], rows, [3]);
  });
  addRep('popipe', 'مسار المشتريات (أوامر الشراء)', 'Purchase order pipeline', function (rg) {
    var rows = A.S.docs.filter(function (d) { return d.type === 'po' && !d.cancel && d.d >= rg.from && d.d <= rg.to; }).map(function (d) { var o = A.orderProg(d); return [d.no, d.d, party(d.party), m(A.docTotals(d).total), d.conf ? pct(o.dp) : '—', d.conf ? pct(o.bp) : '—', U.stHook(d)[1]]; });
    return rep(T('مسار المشتريات', 'Purchase pipeline'), [T('الأمر', 'Order'), T('التاريخ', 'Date'), T('المورد', 'Supplier'), T('القيمة', 'Value'), T('الاستلام', 'Received'), T('الفوترة', 'Billed'), T('الحالة', 'Status')], rows, [3]);
  });
  function gap(ty, a, b, title, h) {
    var rows = []; orders(ty).forEach(function (d) { d.items.forEach(function (l, i) { if (!(l.item && +l.q > 0)) return; var df = a(d, i) - b(d, i); if (df > 1e-9) rows.push([d.no, party(d.party), esc(l.n || iname(l.item)), m(df, 2), m(df * (+l.p || 0))]); }); });
    return rep(title, [T('الأمر', 'Order'), h, T('الصنف', 'Item'), T('الكمية', 'Qty'), T('القيمة التقريبية', 'Approx. value')], rows, [3, 4]);
  }
  addRep('delnoinv', 'مُسلَّم غير مفوتر', 'Delivered, not invoiced', function () { return gap('so', A.doneQty, A.billedQty, T('مُسلَّم غير مفوتر', 'Delivered not invoiced'), T('العميل', 'Customer')); });
  addRep('invnodel', 'مفوتر غير مُسلَّم', 'Invoiced, not delivered', function () { return gap('so', A.billedQty, A.doneQty, T('مفوتر غير مُسلَّم', 'Invoiced not delivered'), T('العميل', 'Customer')); });
  addRep('recnobill', 'مُستلَم غير مفوتر (مشتريات)', 'Received, not billed', function () { return gap('po', A.doneQty, A.billedQty, T('مُستلَم غير مفوتر', 'Received not billed'), T('المورد', 'Supplier')); });
  addRep('backord', 'الأوامر المتأخرة (Backorders)', 'Backorders', function () {
    var rows = []; S().picks.filter(function (p) { return p.back && A.pickSt(p) === 'ready'; }).forEach(function (p) { p.lines.forEach(function (l) { rows.push([p.no, tyn(p.type), party(p.party), esc(l.n || iname(l.item)), m(l.q, 2), p.d]); }); });
    return rep(T('الأوامر المتأخرة', 'Backorders'), [T('الرقم', 'No.'), T('النوع', 'Type'), T('الشريك', 'Partner'), T('الصنف', 'Item'), T('المتبقي', 'Remaining'), T('الموعد', 'Date')], rows, [4]);
  });
  addRep('latepk', 'التسليمات/الاستلامات المتأخرة', 'Late transfers', function () {
    var rows = S().picks.filter(late).map(function (p) { return [p.no, tyn(p.type), party(p.party), p.d, A.daysBetween(p.d, today()) + ' ' + T('يوم', 'days')]; });
    return rep(T('التحويلات المتأخرة', 'Late transfers'), [T('الرقم', 'No.'), T('النوع', 'Type'), T('الشريك', 'Partner'), T('الموعد', 'Due'), T('التأخر', 'Late by')], rows);
  });
  addRep('stkloc', 'المخزون حسب الموقع', 'Stock by location', function () {
    var s = S(), R = A.locStock(), rows = []; A.S.items.forEach(function (i) { var t = 0, r = [esc(i.n)]; s.locs.forEach(function (l) { var q = (R[l.id] || {})[i.id] || 0; t += q; r.push(m(q, 2)); }); if (t) { r.push(m(t, 2)); rows.push(r); } });
    return rep(T('المخزون حسب الموقع', 'Stock by location'), [T('الصنف', 'Item')].concat(s.locs.map(function (l) { return A.locName(l.id); })).concat([T('الإجمالي', 'Total')]), rows, s.locs.map(function (x, k) { return k + 1; }).concat([s.locs.length + 1]));
  });
  addRep('mvhist', 'حركات المخزون', 'Stock moves', function (rg) {
    var rows = []; S().picks.forEach(function (p) { if (p.st !== 'done') return; var dd = p.dd || p.d; if (dd < rg.from || dd > rg.to) return; p.lines.forEach(function (l) { if (l.dq) rows.push([dd, p.no, esc(l.n || iname(l.item)), A.locName(p.from), A.locName(p.to), m(l.dq, 2)]); }); });
    return rep(T('حركات المخزون', 'Stock moves'), [T('التاريخ', 'Date'), T('المرجع', 'Ref'), T('الصنف', 'Item'), T('من', 'From'), T('إلى', 'To'), T('الكمية', 'Qty')], rows, [5]);
  });
  addRep('fcst', 'توقع المخزون', 'Stock forecast', function () {
    var rows = A.S.items.map(function (i) { return [esc(i.n), m(A.onHand(i.id), 2), m(A.forecast(i.id), 2), i.min ? m(i.min, 2) : '—']; });
    return rep(T('توقع المخزون', 'Stock forecast'), [T('الصنف', 'Item'), T('المتوفر', 'On hand'), T('المتوقع', 'Forecast'), T('الحد الأدنى', 'Min')], rows, [1, 2, 3]);
  });
  addRep('recon', 'مطابقة المحاسبة مع المواقع', 'Accounting vs locations', function () {
    var rows = A.stock().map(function (s) { var oh = A.onHand(s.it.id), df = s.q - oh; return [esc(s.it.n), m(s.q, 2), m(oh, 2), '<span class="' + (Math.abs(df) > 1e-6 ? 'pill warn' : 'pill ok') + '">' + m(df, 2) + '</span>']; });
    return rep(T('مطابقة المخزون', 'Stock reconciliation'), [T('الصنف', 'Item'), T('كمية المحاسبة', 'Accounting qty'), T('كمية المواقع', 'Location qty'), T('الفرق', 'Difference')], rows, [1, 2, 3]);
  });

  addRep('lots', 'الدفعات والأرقام التسلسلية', 'Lots & serial numbers', function () {
    var R = A.lotStock(), rows = []; Object.keys(R).forEach(function (it) { Object.keys(R[it]).forEach(function (lot) { Object.keys(R[it][lot]).forEach(function (loc) { var q = R[it][lot][loc]; if (Math.abs(q) > 1e-9) rows.push([esc(iname(it)), esc(lot), esc(A.locName(loc)), m(q, 2)]); }); }); });
    return rep(T('الدفعات والأرقام التسلسلية', 'Lots & serials'), [T('الصنف', 'Item'), T('الدفعة / الرقم', 'Lot / serial'), T('الموقع', 'Location'), T('الكمية', 'Qty')], rows, [3]);
  });

  /* ===== single Inventory section: fold 'items' into 'inventory' ===== */
  (function () {
    var N = U.NAV, i = N.findIndex(function (n) { return n[0] === 'items'; }); if (i >= 0) N.splice(i, 1);
    var iv = N.find(function (n) { return n[0] === 'inventory'; }); if (iv) { iv[2] = 'المخزون'; iv[3] = 'Inventory'; }
    var r0 = U.render; U.render = function () { if (U.cur === 'items') { U.sub.inventory = (U.sub.items === 'adj') ? 'adj' : 'prod'; U.cur = 'inventory'; } return r0.apply(this, arguments); };
    var g0 = U.go; U.go = function (v, sub) { if (v === 'items') { v = 'inventory'; sub = sub === 'adj' ? 'adj' : 'prod'; } return arguments.length > 1 || v === 'inventory' ? g0.call(U, v, sub) : g0.call(U, v); };
  })();

  /* ===== nav + icon ===== */
  (function () { var N = U.NAV, i = N.findIndex(function (n) { return n[0] === 'parties'; }); if (!N.some(function (n) { return n[0] === 'inventory'; })) N.splice(i + 1, 0, ['inventory', '🚚', 'المخزون', 'Inventory']); })();
  var oi = U.ic; U.ic = function (k) { return k === 'inventory' ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>' : oi(k); };
})(window);
