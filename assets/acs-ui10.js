/* DIAMOND Accounting System — UI part 10: price lists, customer discounts, salespeople & commissions */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, opt = U.opt;
  function S() { return A.logiEnsure(); }
  /* ---- pricing engine ---- */
  U.priceHook = function (partyId, it) {
    var base = +it.price || 0, p = A.party(partyId); if (!p) return base;
    var pl = p.pl && S().plists.find(function (x) { return x.id === p.pl; }), v = base;
    if (pl) { if (pl.items && pl.items[it.id] != null && pl.items[it.id] !== '') v = +pl.items[it.id]; else if (+pl.disc > 0) v = base * (1 - pl.disc / 100); }
    if (+p.disc > 0) v = v * (1 - p.disc / 100);
    return Math.round(v * 100) / 100;
  };
  /* ---- customer fields: price list + discount ---- */
  var pm = U.partyModal;
  U.partyModal = function (k, id, cb) {
    pm(k, id, cb);
    var cl = $('#pf-cl'); if (!cl) return; var host = cl.closest('label') || cl.parentNode, p = id ? A.party(id) : null;
    host.insertAdjacentHTML('afterend', U.field('pf-pl', T('قائمة الأسعار', 'Price list'), '<select id="pf-pl">' + opt('', '—', p && p.pl) + S().plists.map(function (x) { return opt(x.id, x.n, p && p.pl); }).join('') + '</select>') + U.field('pf-ds', T('خصم خاص %', 'Special discount %'), '<input id="pf-ds" type="number" step="any" value="' + ((p && p.disc) || '') + '">'));
    var ok = $('#pf-ok'); if (ok) ok.addEventListener('click', function () { var n = $('#pf-n') ? $('#pf-n').value.trim() : '', pl = $('#pf-pl').value, ds = U.num($('#pf-ds').value); setTimeout(function () { var q = id ? A.party(id) : A.S.parties.find(function (x) { return x.n === n && x.k === 'c'; }); if (q) { q.pl = pl; q.disc = ds; A.save(); } }, 0); }, true);
  };
  /* ---- salesperson on invoices / orders ---- */
  var dmod = U.docModal;
  U.docModal = function (type, id, pre) {
    dmod(type, id, pre);
    if (type !== 'inv' && type !== 'so' && type !== 'qt' && type !== 'cn') { var t0 = id ? (A.doc(id) || {}).type : type; if (t0 !== 'inv' && t0 !== 'so' && t0 !== 'qt' && t0 !== 'cn') return; }
    var n = $('#dm-n'); if (!n || !S().reps.length) return; var d = id ? A.doc(id) : (pre || {}), host = n.closest('label') || n.parentNode;
    host.insertAdjacentHTML('beforebegin', U.field('dm-rep', T('المندوب', 'Salesperson'), '<select id="dm-rep">' + opt('', '—', d.rep) + S().reps.map(function (r) { return opt(r.id, r.n, d.rep); }).join('') + '</select>'));
    var tp = (id ? (A.doc(id) || {}).type : type) || type;
    var go = function () { var no = ($('#dm-no') || { value: '' }).value.trim(), rp = ($('#dm-rep') || { value: '' }).value; setTimeout(function () { var x = id ? A.doc(id) : A.S.docs.find(function (y) { return y.no === no && y.type === tp; }); if (x && x.id) { x.rep = rp; A.save(); } }, 0); };
    ['#dm-s', '#dm-sd', '#dm-p2', '#dm-pr'].forEach(function (s) { var bt = $(s); if (bt) bt.addEventListener('click', go, true); });
  };
  /* ---- view ---- */
  U.views.pricing = function () {
    var s = S(), sub = U.sub.pricing || 'pl', head = '<h2 class="vt">' + T('قوائم الأسعار والمندوبون', 'Price lists & salespeople') + '</h2>' + U.tabs([['pl', T('قوائم الأسعار', 'Price lists')], ['rep', T('المندوبون والعمولات', 'Salespeople & commissions')]], sub);
    if (sub === 'rep') {
      var rg = U.range(), R = {}; s.reps.forEach(function (r) { R[r.id] = { r: r, inv: 0, net: 0, col: 0 }; });
      A.S.docs.forEach(function (d) { if (!d.rep || !R[d.rep] || A.isDraft(d) || (d.type !== 'inv' && d.type !== 'cn') || d.d < rg.from || d.d > rg.to) return; var sg = d.type === 'cn' ? -1 : 1, T0 = A.docTotals(d), net = sg * T0.net * (+d.fx || 1), st = A.docState(d.id), paid = T0.total ? 1 - Math.max(0, st.remFc) / T0.total : 0; R[d.rep].inv++; R[d.rep].net += net; R[d.rep].col += d.type === 'inv' ? net * paid : net; });
      return head + '<div class="acts"><button class="btn" data-act="newrep">+ ' + T('مندوب', 'Salesperson') + '</button></div><p class="hint">' + T('الفترة من تقارير النظام: ', 'Period from Reports: ') + rg.from + ' → ' + rg.to + '. ' + T('العمولة المستحقة تُحسب على الجزء المحصَّل فعلاً من الفاتورة.', 'Earned commission is based on the collected share of each invoice.') + '</p>' +
        U.table([T('المندوب', 'Name'), T('النسبة %', 'Rate %'), T('الفواتير', 'Invoices'), T('صافي المبيعات', 'Net sales'), T('عمولة على المبيعات', 'On sales'), T('عمولة مستحقة (محصّل)', 'Earned (collected)'), ''], Object.keys(R).map(function (k) { var x = R[k]; return [esc(x.r.n), x.r.rate, x.inv, m(x.net), m(x.net * x.r.rate / 100), '<b>' + m(x.col * x.r.rate / 100) + '</b>', '<button class="btn alt sm" data-act="editrep" data-id="' + k + '">✎</button>']; }), { n: [1, 2, 3, 4, 5] });
    }
    return head + '<div class="acts"><button class="btn" data-act="newpl">+ ' + T('قائمة أسعار', 'Price list') + '</button></div><p class="hint">' + T('تُطبَّق تلقائيًا عند اختيار الصنف في مستندات العميل المرتبط بالقائمة. سعر الصنف الصريح يتقدم على الخصم العام للقائمة.', 'Applied automatically when picking an item on documents of customers linked to the list. An explicit item price beats the list-wide discount.') + '</p>' +
      U.table([T('القائمة', 'List'), T('خصم عام %', 'Default disc. %'), T('أسعار مخصصة', 'Custom prices'), T('العملاء', 'Customers'), ''], s.plists.map(function (x) { return [esc(x.n), x.disc || 0, Object.keys(x.items || {}).filter(function (k) { return x.items[k] !== ''; }).length, A.S.parties.filter(function (p) { return p.pl === x.id; }).length, '<button class="btn alt sm" data-act="editpl" data-id="' + x.id + '">✎</button>']; }), { n: [1, 2, 3] });
  };
  U.acts.newpl = function () { plModal(); }; U.acts.editpl = function (el) { plModal(el.dataset.id); };
  function plModal(id) {
    var s = S(), x = id ? s.plists.find(function (y) { return y.id === id; }) : { n: '', disc: 0, items: {} };
    var ov = U.modal(T('قائمة أسعار', 'Price list'), '<div class="frow">' + U.field('pl-n', T('الاسم', 'Name'), '<input id="pl-n" value="' + esc(x.n) + '">') + U.field('pl-d', T('خصم عام %', 'Default discount %'), '<input id="pl-d" type="number" step="any" value="' + (x.disc || '') + '">') + '</div><div class="sc"><table class="t"><thead><tr><th>' + T('الصنف', 'Item') + '</th><th class="n">' + T('السعر الأساسي', 'Base') + '</th><th class="n">' + T('سعر القائمة', 'List price') + '</th></tr></thead><tbody>' + A.S.items.map(function (i) { return '<tr><td>' + esc(i.n) + '</td><td class="n">' + m(i.price || 0) + '</td><td class="n"><input class="pl-p" data-i="' + i.id + '" type="number" step="any" value="' + (x.items && x.items[i.id] != null ? x.items[i.id] : '') + '" style="width:100px"></td></tr>'; }).join('') + '</tbody></table></div><div class="acts"><button class="btn" id="pl-s">' + T('حفظ', 'Save') + '</button>' + (id ? '<button class="btn bad" id="pl-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', {});
    $('#pl-s', ov).onclick = function () { var n = $('#pl-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required')); var o = id ? x : { id: A.uid() }; o.n = n; o.disc = U.num($('#pl-d', ov).value); o.items = {}; ov.querySelectorAll('.pl-p').forEach(function (i) { if (i.value !== '') o.items[i.dataset.i] = U.num(i.value); }); if (!id) s.plists.push(o); A.mutate('pricelist'); U.close(); U.render(); };
    if (id) $('#pl-x', ov).onclick = function () { s.plists = s.plists.filter(function (y) { return y.id !== id; }); A.S.parties.forEach(function (p) { if (p.pl === id) p.pl = ''; }); A.mutate('del pl'); U.close(); U.render(); };
  }
  U.acts.newrep = function () { repModal(); }; U.acts.editrep = function (el) { repModal(el.dataset.id); };
  function repModal(id) {
    var s = S(), x = id ? s.reps.find(function (y) { return y.id === id; }) : { n: '', rate: 2 };
    var ov = U.modal(T('مندوب مبيعات', 'Salesperson'), '<div class="frow">' + U.field('rp-n', T('الاسم', 'Name'), '<input id="rp-n" value="' + esc(x.n) + '">') + U.field('rp-r', T('نسبة العمولة %', 'Commission %'), '<input id="rp-r" type="number" step="any" value="' + x.rate + '">') + '</div><div class="acts"><button class="btn" id="rp-s">' + T('حفظ', 'Save') + '</button></div>', { sm: 1 });
    $('#rp-s', ov).onclick = function () { var n = $('#rp-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required')); var o = id ? x : { id: A.uid() }; o.n = n; o.rate = U.num($('#rp-r', ov).value); if (!id) s.reps.push(o); A.mutate('rep'); U.close(); U.render(); };
  }
  (function () { var N = U.NAV, i = N.findIndex(function (n) { return n[0] === 'inventory'; }); if (!N.some(function (n) { return n[0] === 'pricing'; })) N.splice(i + 1, 0, ['pricing', '🏷', 'قوائم الأسعار والمندوبون', 'Price lists & reps']); })();
  var oi = U.ic; U.ic = function (k) { return k === 'pricing' ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12l9-9h8v8l-9 9z"/><circle cx="16" cy="8" r="1.4"/></svg>' : oi(k); };
})(window);
