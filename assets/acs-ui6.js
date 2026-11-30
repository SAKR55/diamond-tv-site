/* DIAMOND Accounting System — UI part 6: Odoo-style workflow, full report set, smart analytics */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, $$ = U.$$, opt = U.opt;
  function today() { return A.today(); }
  function base(d, v) { return (v || 0) * (+d.fx || 1); }
  function party(id) { return (A.party(id) || {}).n || '—'; }
  function act(d) { return !A.isDraft(d); }

  /* ================= Odoo-style document workflow ================= */
  U.flt = U.flt || 'all'; U.fq = U.fq || '';
  U.fltOK = function (d) {
    var f = U.flt, q = (U.fq || '').toLowerCase();
    if (q && (d.no + ' ' + party(d.party) + ' ' + (d.ref || '')).toLowerCase().indexOf(q) < 0) return false;
    if (f === 'all') return true; if (f === 'cancel') return !!d.cancel; if (d.cancel) return false; if (f === 'draft') return !!d.draft;
    if (d.draft || A.isDraft(d.type)) return false;
    var s = A.docState(d.id), open = s.remFc > 1e-9;
    if (f === 'paid') return !open; if (f === 'unpaid') return open; if (f === 'late') return open && (d.due || d.d) < today();
    return true;
  };
  var CH = [['all', 'الكل', 'All'], ['draft', 'مسودة', 'Draft'], ['unpaid', 'غير مسدد', 'Not paid'], ['late', 'متأخر', 'Late'], ['paid', 'مسدد', 'Paid'], ['cancel', 'ملغي', 'Cancelled']];
  var dl0 = U.docList; U.docList = function () {
    var h = dl0.apply(this, arguments), chips = '<div class="tabs noprint">' + CH.map(function (c) { return '<a data-act="setflt" data-f="' + c[0] + '" class="' + (U.flt === c[0] ? 'on' : '') + '">' + T(c[1], c[2]) + '</a>'; }).join('') + '<input id="fq" value="' + esc(U.fq) + '" placeholder="' + esc(T('بحث بالرقم أو الاسم…', 'Search no. or name…')) + '" data-chg="setfq" style="min-width:170px"></div>';
    return h.replace('<div class="acts">', chips + '<div class="acts">');
  };
  U.acts.setflt = function (el) { U.flt = el.dataset.f; U.render(); };
  U.acts.setfq = function (el) { U.fq = el.value; U.render(); setTimeout(function () { var i = $('#fq'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 0); };
  U.acts.flt = function (el) { U.flt = el.dataset.f; U.go(el.dataset.v, el.dataset.s); };

  A.docLog = function (d, w) { (d.log = d.log || []).unshift({ t: new Date().toISOString().slice(0, 16).replace('T', ' '), w: w }); if (d.log.length > 30) d.log.length = 30; };
  U.docLogHTML = function (d) { return (d.log && d.log.length) ? '<h3>' + T('السجل', 'History') + '</h3><div class="hint">' + d.log.map(function (x) { return '<div>' + esc(x.t) + ' — ' + esc(x.w) + '</div>'; }).join('') + '</div>' : ''; };
  function hasPays(d) { return A.S.pays.some(function (p) { return (p.alloc || []).some(function (a) { return a.doc === d.id; }); }) || A.S.docs.some(function (x) { return x.apply === d.id && !A.isDraft(x); }); }
  function canDraftType(t) { return t === 'inv' || t === 'bill' || t === 'cn' || t === 'dn'; }
  function msgFor(d) { var c = A.S.co, tt = A.docTotals(d); return T('السلام عليكم، ' + A.docTitle(d.type) + ' رقم ' + d.no + ' من ' + c.name + ' بمبلغ ' + m(tt.total) + ' ' + d.cur + (d.due ? '، الاستحقاق ' + d.due : '') + '. شكرًا لتعاملكم.', 'Hello, ' + A.docTitle(d.type) + ' ' + d.no + ' from ' + c.name + ' for ' + m(tt.total) + ' ' + d.cur + (d.due ? ', due ' + d.due : '') + '. Thank you.'); }
  U.acts.docmenu = function (el) {
    var d = A.doc(el.dataset.id), t = d.type, p = A.party(d.party) || {}, B = [], s = !A.isDraft(t) ? A.docState(d.id) : null;
    function b(ic, lab, f, cls) { B.push('<button class="btn ' + (cls || 'alt') + '" data-act="mn" data-do="' + f + '" data-id="' + d.id + '" style="justify-content:flex-start">' + ic + ' ' + lab + '</button>'); }
    if (canDraftType(t) && d.draft && !d.cancel) b('✔', T('تأكيد (ترحيل)', 'Confirm (post)'), 'docconf', '');
    if (canDraftType(t) && !d.draft && !d.cancel) b('↩', T('إعادة إلى مسودة', 'Reset to draft'), 'docdraft');
    if (!d.cancel && canDraftType(t) && !d.draft && s && s.remFc > 1e-9 && (t === 'inv' || t === 'bill')) b('💵', t === 'inv' ? T('تسجيل دفعة', 'Register payment') : T('سداد', 'Pay'), 'paydoc', '');
    if (t === 'qt' && !d.conv) { b('📦', T('تحويل إلى أمر بيع', 'Convert to sales order'), 'convso'); b('🧾', T('تحويل إلى فاتورة', 'Convert to invoice'), 'conv'); }
    if (t === 'so' && !d.conv) b('🧾', T('إنشاء فاتورة', 'Create invoice'), 'conv');
    if (t === 'po' && !d.conv) b('🧾', T('إنشاء فاتورة مشتريات', 'Create bill'), 'convpo');
    if ((t === 'inv' || t === 'bill') && !d.draft && !d.cancel) b('↺', t === 'inv' ? T('إشعار دائن (عكس)', 'Credit note (reverse)') : T('إشعار مدين (عكس)', 'Debit note (reverse)'), 'docrev');
    if (U.menuHook) U.menuHook(d, b);
    b('⧉', T('تكرار', 'Duplicate'), 'docdup');
    var ph = U.waNum ? U.waNum(p.ph) : ''; if (ph) B.push('<a class="btn alt" target="_blank" rel="noopener" href="https://wa.me/' + ph + '?text=' + encodeURIComponent(msgFor(d)) + '" style="justify-content:flex-start">💬 ' + T('إرسال واتساب', 'Send via WhatsApp') + '</a>');
    if (p.email) B.push('<a class="btn alt" href="mailto:' + esc(p.email) + '?subject=' + encodeURIComponent(A.docTitle(t) + ' ' + d.no) + '&body=' + encodeURIComponent(msgFor(d)) + '" style="justify-content:flex-start">✉ ' + T('إرسال بالبريد', 'Send by email') + '</a>');
    b('🖨', T('طباعة / PDF', 'Print / PDF'), 'prtdoc'); b('✎', T('تعديل', 'Edit'), 'editdoc');
    if (!d.cancel) b('⛔', T('إلغاء المستند', 'Cancel document'), 'doccancel', 'bad'); else b('↩', T('إعادة فتح (مسودة)', 'Re-open (draft)'), 'docdraft');
    U.modal(A.docTitle(t) + ' ' + d.no, '<div style="display:grid;gap:7px">' + B.join('') + '</div>' + U.docLogHTML(d), { sm: 1 });
  };
  U.acts.mn = function (el) { U.close(); var f = U.acts[el.dataset.do]; if (f) f(el); };
  function chk(d, what) { if (A.locked(d.d)) { U.err(T('الفترة مقفلة حتى ', 'Period locked until ') + A.S.lock); return false; } return true; }
  U.acts.docconf = function (el) { var d = A.doc(el.dataset.id); if (!chk(d)) return; d.draft = false; A.docLog(d, T('تم التأكيد', 'Confirmed')); A.mutate('confirm ' + d.no); U.render(); U.toast('✓ ' + T('تم الترحيل', 'Posted')); };
  U.acts.docdraft = function (el) { var d = A.doc(el.dataset.id); if (d.cancel) { d.cancel = false; d.draft = true; A.docLog(d, T('أُعيد فتحه كمسودة', 'Re-opened as draft')); A.mutate('reopen ' + d.no); U.render(); return; } if (!chk(d)) return; if (hasPays(d)) return U.err(T('عليه دفعات/تطبيقات — فكّها أولًا', 'Has payments/applications — remove them first')); d.draft = true; A.docLog(d, T('أُعيد إلى مسودة', 'Reset to draft')); A.mutate('draft ' + d.no); U.render(); };
  U.acts.doccancel = function (el) { var d = A.doc(el.dataset.id); U.confirm(T('إلغاء المستند؟ لن يظهر في الدفاتر.', 'Cancel the document? It will leave the books.'), function () { if (!A.isDraft(d) && !chk(d)) return; if (hasPays(d)) return U.err(T('عليه دفعات/تطبيقات — فكّها أولًا', 'Has payments/applications — remove them first')); d.cancel = true; A.docLog(d, T('أُلغي', 'Cancelled')); A.mutate('cancel ' + d.no); U.render(); }); };
  U.acts.docdup = function (el) { var d = A.doc(el.dataset.id), o = JSON.parse(JSON.stringify(d)); o.id = A.uid(); o.no = ''; o.d = today(); o.due = ''; o.conv = ''; o.cancel = false; o.fromQ = ''; o.log = []; o.apply = ''; if (canDraftType(o.type)) o.draft = true; U.docModal(o.type, null, o); };
  U.acts.docrev = function (el) { var d = A.doc(el.dataset.id), o = JSON.parse(JSON.stringify(d)); o.id = A.uid(); o.type = d.type === 'inv' ? 'cn' : 'dn'; o.no = ''; o.d = today(); o.due = ''; o.conv = ''; o.cancel = false; o.draft = false; o.log = []; o.apply = d.id; o.notes = T('عكس الفاتورة ', 'Reversal of ') + d.no; U.docModal(o.type, null, o); };
  U.acts.convso = function (el) { var q = A.doc(el.dataset.id), o = JSON.parse(JSON.stringify(q)); o.id = A.uid(); o.type = 'so'; o.no = ''; o.conv = ''; o.d = today(); o.fromQ = q.id; o.log = []; U.docModal('so', null, o); };
  /* new doc: stamp a log line on first save is skipped; confirm/draft log only */

  /* ---------- dashboard: journals cards + smart analytics ---------- */
  function docSummary(types) {
    var o = { dr: 0, un: 0, unv: 0, lt: 0, ltv: 0 };
    A.S.docs.forEach(function (d) { if (types.indexOf(d.type) < 0 || d.cancel) return; if (d.draft) { o.dr++; return; } var s = A.docState(d.id); if (s.remFc > 1e-9) { o.un++; o.unv += s.remB; if ((d.due || d.d) < today()) { o.lt++; o.ltv += s.remB; } } });
    return o;
  }
  function jcard(ic, title, o, v, sub, ty) {
    return '<div class="card"><h3 style="margin-top:0">' + ic + ' ' + title + '</h3><div style="display:grid;gap:5px">' +
      '<a data-act="flt" data-v="' + v + '" data-s="' + sub + '" data-f="draft" style="cursor:pointer"><b>' + o.dr + '</b> ' + T('مسودة للتأكيد', 'to confirm') + '</a>' +
      '<a data-act="flt" data-v="' + v + '" data-s="' + sub + '" data-f="unpaid" style="cursor:pointer"><b>' + o.un + '</b> ' + T('بانتظار السداد', 'awaiting payment') + ' — <span dir="ltr">' + m(o.unv) + '</span></a>' +
      '<a data-act="flt" data-v="' + v + '" data-s="' + sub + '" data-f="late" style="cursor:pointer;color:var(--' + (o.lt ? 'bad' : 'mut') + ')"><b>' + o.lt + '</b> ' + T('متأخرة', 'late') + ' — <span dir="ltr">' + m(o.ltv) + '</span></a></div></div>';
  }
  U.cashForecast = function (weeks) {
    var S = A.S, t0 = today(), cash = 0; A.cashAccts().forEach(function (c) { cash += A.balance(c.c, t0); });
    var wk = []; for (var i = 0; i < weeks; i++) wk.push({ i: i, from: A.addDays(t0, i * 7), inn: 0, out: 0 });
    function put(date, v, k) { var d = date < t0 ? t0 : date, i = Math.floor(A.daysBetween(t0, d) / 7); if (i >= 0 && i < weeks) wk[i][k] += v; }
    A.openDocs('ar').forEach(function (o) { if (o.d.type !== 'inv') return; var sc = U.custScore(o.d.party), lag = sc && sc.avg > 0 ? Math.round(sc.avg) : 0; put(A.addDays(o.d.due || o.d.d, lag), o.s.remB, 'inn'); });
    A.openDocs('ap').forEach(function (o) { if (o.d.type !== 'bill') return; put(o.d.due || o.d.d, o.s.remB, 'out'); });
    (S.rec || []).forEach(function (rc) { if (rc.off) return; var n = rc.next, g0 = 0; while (n && n <= A.addDays(t0, weeks * 7) && g0++ < 40) { if (!rc.end || n <= rc.end) { if (rc.kind === 'je') { var v = 0; rc.tpl.lines.forEach(function (l) { if (l.a !== S.roles.bank && l.a !== S.roles.cash) v += l.dr || 0; }); put(n, v, 'out'); } else { var tt = A.docTotals(rc.tpl), v2 = tt.total * (+rc.tpl.fx || 1); put(n, v2, rc.tpl.type === 'inv' ? 'inn' : 'out'); } } n = A.stepDate(n, rc.every); } });
    var bal = cash; wk.forEach(function (w) { bal = A.r(bal + w.inn - w.out); w.bal = bal; w.inn = A.r(w.inn); w.out = A.r(w.out); });
    return { cash: A.r(cash), weeks: wk };
  };
  U.custScore = function (pid) {
    var ds = [], S = A.S; S.pays.forEach(function (p) { if (p.party !== pid || p.type !== 'rec') return; (p.alloc || []).forEach(function (a) { var d = A.doc(a.doc); if (d && d.type === 'inv') ds.push(A.daysBetween(d.due || d.d, p.d)); }); });
    S.docs.forEach(function (d) { if (d.party === pid && d.type === 'inv' && !A.isDraft(d)) { var s = A.docState(d.id); if (s.remFc > 1e-9 && (d.due || d.d) < today()) ds.push(A.daysBetween(d.due || d.d, today())); } });
    if (!ds.length) return null; var avg = ds.reduce(function (a, b) { return a + b; }, 0) / ds.length, lab = avg <= 3 ? ['ممتاز', 'Excellent', 'ok'] : avg <= 15 ? ['جيد', 'Good', 'ok'] : avg <= 45 ? ['متوسط', 'Fair', 'warn'] : ['مخاطرة', 'Risky', 'bad'];
    return { n: ds.length, avg: avg, lab: lab };
  };
  function anomalies() {
    var out = [], t = today(), ym = t.slice(0, 7), cur = A.trialBalance(ym + '-01', t), prev = [1, 2, 3].map(function (i) { var d = A.addMonths(ym + '-01', -i); return A.trialBalance(d.slice(0, 7) + '-01', A.monthEnd(d.slice(0, 7))); });
    cur.rows.forEach(function (x) { if (x.a.t !== 'X') return; var c = x.dr - x.cr, av = 0; prev.forEach(function (tb) { var r = tb.rows.find(function (y) { return y.a.c === x.a.c; }); if (r) av += (r.dr - r.cr); }); av /= 3; if (av > 0 && c > av * 1.5 && c - av > 200) out.push(['hi', T('ارتفاع غير معتاد في «' + A.aname(x.a.c) + '»: ' + m(c) + ' هذا الشهر مقابل متوسط ' + m(av), 'Unusual rise in “' + A.aname(x.a.c) + '”: ' + m(c) + ' vs avg ' + m(av))]); });
    var cut = A.addDays(t, -90), sold = {}; A.S.docs.forEach(function (d) { if (d.type === 'inv' && !A.isDraft(d) && d.d >= cut) (d.items || []).forEach(function (i) { if (i.item) sold[i.item] = 1; }); });
    var slow = A.stock().filter(function (s) { return s.q > 0 && !sold[s.it.id] && s.v > 0; }); if (slow.length) out.push(['md2', T(slow.length + ' صنف راكد (لا مبيعات منذ 90 يومًا) بقيمة ' + m(slow.reduce(function (a, s) { return a + s.v; }, 0)), slow.length + ' slow-moving items (no sales in 90 days) worth ' + m(slow.reduce(function (a, s) { return a + s.v; }, 0)))]);
    var risky = []; A.aging('ar', t).rows.forEach(function (r) { var sc = r.p && U.custScore(r.p.id); if (sc && sc.lab[2] === 'bad' && r.all > 0) risky.push(r.p.n + ' (' + m(r.all) + ')'); }); if (risky.length) out.push(['hi', T('عملاء عالو المخاطرة في السداد: ', 'High-risk payers: ') + risky.slice(0, 3).join('، ')]);
    var cf = U.cashForecast(13), neg = cf.weeks.find(function (w) { return w.bal < 0; }); if (neg) out.push(['hi', T('توقع نقدي: السيولة تنخفض عن الصفر في أسبوع ' + neg.from + ' (الرصيد ' + m(neg.bal) + ')', 'Cash forecast: balance drops below zero around ' + neg.from + ' (' + m(neg.bal) + ')')]);
    var dr = A.S.docs.filter(function (d) { return d.draft && !d.cancel; }).length; if (dr) out.push(['md2', T(dr + ' مستند مسودة لم يُؤكَّد بعد', dr + ' draft documents not confirmed yet')]);
    return out;
  }
  var vd = U.views.dash; U.views.dash = function () {
    var h = vd(), S = A.S, banks = A.cashAccts().map(function (c) { return '<div style="display:flex;justify-content:space-between"><span>' + esc(A.aname(c.c)) + '</span><b dir="ltr">' + m(A.balance(c.c, today())) + '</b></div>'; }).join('');
    var j = '<h3>' + T('دفاتر اليومية', 'Journals') + '</h3><div class="grid g4">' + jcard('🧾', T('فواتير العملاء', 'Customer invoices'), docSummary(['inv']), 'sales', 'inv') + jcard('🛒', T('فواتير الموردين', 'Vendor bills'), docSummary(['bill']), 'purchases', 'bill') + '<div class="card"><h3 style="margin-top:0">🏦 ' + T('البنوك والنقد', 'Bank & cash') + '</h3><div style="display:grid;gap:4px">' + banks + '</div><div class="acts"><button class="btn alt sm" data-act="go" data-v="banking">' + T('مطابقة', 'Reconcile') + '</button></div></div></div>';
    var an = anomalies(), cf = U.cashForecast(13), mx = Math.max.apply(null, cf.weeks.map(function (w) { return Math.abs(w.bal); }).concat([1]));
    var chart = '<div style="display:flex;align-items:flex-end;gap:4px;height:90px">' + cf.weeks.map(function (w) { return '<div title="' + w.from + ': ' + m(w.bal) + '" style="flex:1;background:var(--' + (w.bal < 0 ? 'bad' : 'acc') + ');height:' + Math.max(3, Math.abs(w.bal) / mx * 100) + '%;border-radius:3px 3px 0 0;opacity:.85"></div>'; }).join('') + '</div>';
    var sm = '<div class="grid g2"><div class="card"><h3 style="margin-top:0">🧠 ' + T('تحليلات ذكية', 'Smart analytics') + '</h3>' + (an.length ? an.map(function (a) { return '<div class="alert ' + a[0] + '">' + esc(a[1]) + '</div>'; }).join('') : '<p class="hint">✓ ' + T('لا شذوذ ملحوظ في بياناتك.', 'No anomalies detected.') + '</p>') + '</div><div class="card"><h3 style="margin-top:0">📈 ' + T('توقع الرصيد النقدي — 13 أسبوعًا', 'Cash balance forecast — 13 weeks') + '</h3>' + chart + '<p class="hint">' + T('من المستحقات (مع تأخر العميل المعتاد) والمدفوعات والمتكررات.', 'Based on receivables (with each customer’s usual delay), payables and recurring items.') + ' <a data-act="go" data-v="reports" data-s="cfc" style="cursor:pointer;color:var(--acc)">' + T('التفاصيل', 'Details') + '</a></p></div></div>';
    return h + j + sm;
  };

  /* collections: payer rating column */
  var vc = U.views.collect; if (vc) U.views.collect = function () {
    var h = vc(); return h.replace(/<tr><td>([^<]*)<\/td>/g, function (mm, nm) { var p = A.S.parties.find(function (x) { return esc(x.n) === nm && x.k === 'c'; }), sc = p && U.custScore(p.id); return '<tr><td>' + nm + (sc ? ' <span class="pill ' + sc.lab[2] + '" title="' + T('متوسط تأخر السداد ', 'avg delay ') + Math.round(sc.avg) + '">' + T(sc.lab[0], sc.lab[1]) + '</span>' : '') + '</td>'; });
  };

  /* ================= reports ================= */
  function addRep(k, ar, en, fn) { if (!U.REPS.some(function (r) { return r[0] === k; })) U.REPS.push([k, ar, en]); U.extRep[k] = fn; }
  function tbl(h, rows, nums) { return U.table(h, rows, { n: nums || [] }); }
  function docsIn(rg, types) { return A.S.docs.filter(function (d) { return types.indexOf(d.type) >= 0 && act(d) && d.d >= rg.from && d.d <= rg.to; }); }
  function sign(d) { return d.type === 'cn' || d.type === 'dn' ? -1 : 1; }
  function csvOf(head, rows) { return [head].concat(rows.map(function (r) { return r.map(function (c) { return String(c).replace(/<[^>]+>/g, '').replace(/,/g, ''); }); })); }

  addRep('exec', 'الملخص التنفيذي', 'Executive summary', function (rg) {
    var is = A.income(rg.from, rg.to), t = rg.to, cash = 0, R = A.S.roles; A.cashAccts().forEach(function (c) { cash += A.balance(c.c, t); });
    var ar = A.balance(R.ar, t), ap = -A.balance(R.ap, t), bs = A.balanceSheet(t), days = Math.max(1, A.daysBetween(rg.from, rg.to) + 1), rev = is.rev.tot;
    var rows = [[T('الإيرادات', 'Revenue'), m(rev)], [T('مجمل الربح', 'Gross profit'), m(is.gp)], [T('هامش مجمل الربح', 'Gross margin'), rev ? Math.round(is.gp / rev * 1000) / 10 + '%' : '—'], [T('المصروفات التشغيلية', 'Operating expenses'), m(is.opx.tot)], [T('صافي الربح', 'Net profit'), m(is.net)], [T('هامش صافي الربح', 'Net margin'), rev ? Math.round(is.net / rev * 1000) / 10 + '%' : '—'],
      [T('النقد والبنوك', 'Cash & bank'), m(cash)], [T('الذمم المدينة', 'Receivables'), m(ar)], [T('الذمم الدائنة', 'Payables'), m(ap)], [T('متوسط فترة التحصيل (DSO)', 'Days sales outstanding'), rev ? Math.round(ar / rev * days) + ' ' + T('يوم', 'days') : '—'], [T('حقوق الملكية', 'Equity'), m(bs.tq)]];
    var top = {}; docsIn(rg, ['inv', 'cn']).forEach(function (d) { top[d.party] = (top[d.party] || 0) + sign(d) * base(d, A.docTotals(d).net); });
    var tr = Object.keys(top).map(function (k) { return [k, top[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5).map(function (x) { return [esc(party(x[0])), m(x[1])]; });
    return { title: T('الملخص التنفيذي', 'Executive summary'), html: tbl([T('المؤشر', 'Indicator'), T('القيمة', 'Value')], rows, [1]) + '<h3>' + T('أفضل 5 عملاء', 'Top 5 customers') + '</h3>' + tbl([T('العميل', 'Customer'), T('المبيعات', 'Sales')], tr, [1]), csv: csvOf(['Indicator', 'Value'], rows) };
  });
  addRep('pnlm', 'الأرباح والخسائر شهريًا', 'Monthly P&L', function (rg) {
    var mo = A.monthly(12, rg.to), h = [T('البند', 'Item')].concat(mo.map(function (x) { return x.k.slice(2); })).concat([T('الإجمالي', 'Total')]);
    function row(l, k) { var tot = 0; return [l].concat(mo.map(function (x) { tot += x[k]; return m(x[k]); })).concat(['<b>' + m(tot) + '</b>']); }
    var rows = [row(T('الإيرادات', 'Revenue'), 'rev'), row(T('المصروفات', 'Expenses'), 'exp'), { _c: 'tot', c: row(T('صافي الربح', 'Net profit'), 'net') }];
    return { title: T('الأرباح والخسائر — 12 شهرًا', 'Profit & loss — 12 months'), html: tbl(h, rows, mo.map(function (x, i) { return i + 1; }).concat([mo.length + 1])), csv: [h].concat([['Revenue'].concat(mo.map(function (x) { return x.rev; })), ['Expenses'].concat(mo.map(function (x) { return x.exp; })), ['Net'].concat(mo.map(function (x) { return x.net; }))]) };
  });
  addRep('cmp', 'مقارنة الفترة بالسابقة', 'Period comparison', function (rg) {
    var n = A.daysBetween(rg.from, rg.to) + 1, pf = A.addDays(rg.from, -n), pt = A.addDays(rg.from, -1), a = A.income(rg.from, rg.to), b = A.income(pf, pt), rows = [], csv = [['Item', 'Current', 'Previous', 'Change']];
    function pct(x, y) { return y ? Math.round((x - y) / Math.abs(y) * 1000) / 10 + '%' : '—'; }
    function sec(lab, k) { var codes = {}; a[k].rows.concat(b[k].rows).forEach(function (r) { codes[r.a.c] = r.a; }); rows.push({ _c: 'sub', c: [lab, '', '', '', ''] }); Object.keys(codes).sort().forEach(function (c) { var x = (a[k].rows.find(function (r) { return r.a.c === c; }) || { v: 0 }).v, y = (b[k].rows.find(function (r) { return r.a.c === c; }) || { v: 0 }).v; rows.push([esc('   ' + c + ' ' + A.aname(c)), m(x), m(y), m(x - y), pct(x, y)]); csv.push([c, x, y, x - y]); }); rows.push({ _c: 'tot', c: [T('الإجمالي', 'Total'), m(a[k].tot), m(b[k].tot), m(a[k].tot - b[k].tot), pct(a[k].tot, b[k].tot)] }); }
    sec(T('الإيرادات', 'Revenue'), 'rev'); sec(T('تكلفة المبيعات', 'Cost of sales'), 'cogs'); sec(T('المصروفات', 'Expenses'), 'opx'); rows.push({ _c: 'tot', c: [T('صافي الربح', 'Net profit'), m(a.net), m(b.net), m(a.net - b.net), pct(a.net, b.net)] });
    return { title: T('مقارنة الفترة بالفترة السابقة', 'Period comparison'), html: '<p class="hint">' + T('السابقة: ', 'Previous: ') + pf + ' → ' + pt + '</p>' + tbl([T('البند', 'Item'), T('الحالية', 'Current'), T('السابقة', 'Previous'), T('الفرق', 'Change'), '%'], rows, [1, 2, 3, 4]), csv: csv };
  });
  addRep('exp', 'تحليل المصروفات', 'Expense breakdown', function (rg) {
    var is = A.income(rg.from, rg.to), all = is.cogs.rows.concat(is.opx.rows).slice().sort(function (x, y) { return y.v - x.v; }), tot = is.cogs.tot + is.opx.tot;
    var rows = all.map(function (x) { var p = tot ? x.v / tot * 100 : 0; return [esc(x.a.c + ' ' + A.aname(x.a.c)), m(x.v), Math.round(p * 10) / 10 + '%', '<div style="background:var(--acc);height:8px;border-radius:4px;width:' + Math.round(p) + '%;min-width:2px"></div>']; });
    rows.push({ _c: 'tot', c: [T('الإجمالي', 'Total'), m(tot), '100%', ''] });
    return { title: T('تحليل المصروفات', 'Expense breakdown'), html: tbl([T('الحساب', 'Account'), T('المبلغ', 'Amount'), '%', ''], rows, [1, 2]), csv: csvOf(['Account', 'Amount', '%'], all.map(function (x) { return [x.a.c + ' ' + x.a.n, x.v, tot ? Math.round(x.v / tot * 1000) / 10 : 0]; })) };
  });
  function groupSales(types, key) {
    return function (rg) {
      var g0 = {}; docsIn(rg, types).forEach(function (d) { var T0 = A.docTotals(d); if (key === 'party') { var k = d.party; (g0[k] = g0[k] || { n: party(k), q: 0, net: 0, tax: 0, c: 0 }); g0[k].net += sign(d) * base(d, T0.net); g0[k].tax += sign(d) * base(d, T0.tax); g0[k].c++; } else (d.items || []).forEach(function (it, i) { var l = T0.lines[i], k = it.n || '—'; (g0[k] = g0[k] || { n: k, q: 0, net: 0, tax: 0, c: 0 }); g0[k].q += sign(d) * (+it.q || 0); g0[k].net += sign(d) * base(d, l ? l.n : 0); g0[k].tax += sign(d) * base(d, l ? l.t : 0); g0[k].c++; }); });
      var arr = Object.keys(g0).map(function (k) { return g0[k]; }).sort(function (a, b) { return b.net - a.net; }), tot = arr.reduce(function (s, x) { return s + x.net; }, 0);
      var rows = arr.map(function (x) { return [esc(x.n), key === 'party' ? x.c : m(x.q, 2), m(x.net), m(x.tax), tot ? Math.round(x.net / tot * 1000) / 10 + '%' : '']; }); rows.push({ _c: 'tot', c: [T('الإجمالي', 'Total'), '', m(tot), m(arr.reduce(function (s, x) { return s + x.tax; }, 0)), '100%'] });
      return { rows: rows, arr: arr, head: [key === 'party' ? T('الجهة', 'Party') : T('الصنف', 'Item'), key === 'party' ? T('المستندات', 'Docs') : T('الكمية', 'Qty'), T('الصافي', 'Net'), T('الضريبة', 'Tax'), '%'] };
    };
  }
  function mk(k, ar, en, types, key) { var f = groupSales(types, key); addRep(k, ar, en, function (rg) { var o = f(rg); return { title: T(ar, en), html: tbl(o.head, o.rows, [1, 2, 3, 4]), csv: csvOf(['Name', 'Qty/Docs', 'Net', 'Tax'], o.arr.map(function (x) { return [x.n, key === 'party' ? x.c : x.q, x.net, x.tax]; })) }; }); }
  mk('slc', 'المبيعات حسب العميل', 'Sales by customer', ['inv', 'cn'], 'party'); mk('sli', 'المبيعات حسب الصنف', 'Sales by item', ['inv', 'cn'], 'item'); mk('pbs', 'المشتريات حسب المورد', 'Purchases by supplier', ['bill', 'dn'], 'party'); mk('pbi', 'المشتريات حسب الصنف', 'Purchases by item', ['bill', 'dn'], 'item');
  addRep('tx', 'الضريبة حسب النسبة', 'Tax by rate', function (rg) {
    var g0 = {}; docsIn(rg, ['inv', 'cn', 'bill', 'dn']).forEach(function (d) { var T0 = A.docTotals(d), out = d.type === 'inv' || d.type === 'cn'; (d.items || []).forEach(function (it, i) { var l = T0.lines[i], k = (it.vr || 0) + '|' + (out ? 'o' : 'i'); g0[k] = g0[k] || { r: it.vr || 0, o: out, net: 0, tax: 0 }; var sg = sign(d); g0[k].net += sg * base(d, l ? l.n : 0); g0[k].tax += sg * base(d, l ? l.t : 0); }); });
    var arr = Object.keys(g0).map(function (k) { return g0[k]; }).sort(function (a, b) { return (b.o - a.o) || (b.r - a.r); }), no = 0, ni = 0, rows = arr.map(function (x) { if (x.o) no += x.tax; else ni += x.tax; return [x.o ? T('مخرجات (مبيعات)', 'Output (sales)') : T('مدخلات (مشتريات)', 'Input (purchases)'), x.r + '%', m(x.net), m(x.tax)]; });
    rows.push({ _c: 'tot', c: [T('الضريبة المستحقة للسداد', 'Net tax payable'), '', '', m(no - ni)] });
    return { title: T('الضريبة حسب النسبة', 'Tax by rate'), html: tbl([T('النوع', 'Kind'), T('النسبة', 'Rate'), T('الوعاء', 'Base'), T('الضريبة', 'Tax')], rows, [2, 3]), csv: csvOf(['Kind', 'Rate', 'Base', 'Tax'], arr.map(function (x) { return [x.o ? 'Output' : 'Input', x.r, x.net, x.tax]; })) };
  });
  addRep('open', 'الفواتير المفتوحة', 'Open invoices', function (rg) {
    var t = rg.to, rows = [], csv = [['Type', 'No', 'Party', 'Date', 'Due', 'Days overdue', 'Remaining', 'Currency']];
    ['ar', 'ap'].forEach(function (k) { A.openDocs(k).forEach(function (o) { var d = o.d, dd = A.daysBetween(d.due || d.d, t), neg = d.type === 'cn' || d.type === 'dn'; rows.push([A.docTitle(d.type), esc(d.no), esc(party(d.party)), d.d, d.due || '', dd > 0 ? '<span style="color:var(--bad)">' + dd + '</span>' : '', (neg ? '-' : '') + m(o.s.remFc) + ' ' + d.cur, m((neg ? -1 : 1) * o.s.remB)]); csv.push([d.type, d.no, party(d.party), d.d, d.due || '', dd, o.s.remFc, d.cur]); }); });
    return { title: T('الفواتير المفتوحة (عملاء وموردون)', 'Open invoices (customers & suppliers)'), html: tbl([T('النوع', 'Type'), T('الرقم', 'No.'), T('الجهة', 'Party'), T('التاريخ', 'Date'), T('الاستحقاق', 'Due'), T('أيام التأخر', 'Days late'), T('المتبقي', 'Remaining'), T('بالأساسية', 'Base')], rows, [5, 6, 7]), csv: csv, asof: 1 };
  });
  addRep('plg', 'كشف الشركاء (عملاء وموردون)', 'Partner ledger', function (rg) {
    var rows = [], csv = [['Party', 'Type', 'Opening', 'Invoiced', 'Paid', 'Closing']], T1 = [0, 0, 0, 0];
    A.S.parties.forEach(function (p) { var st = A.statement(p.id, rg.from, rg.to), inv = 0, pd = 0; st.rows.forEach(function (x) { if (x.v > 0) inv += x.v; else pd -= x.v; }); if (!st.rows.length && Math.abs(st.open) < 0.005) return; rows.push([esc(p.n), p.k === 's' ? T('مورد', 'Supplier') : T('عميل', 'Customer'), m(st.open), m(inv), m(pd), '<b>' + m(st.close) + '</b>']); csv.push([p.n, p.k, st.open, inv, pd, st.close]); T1[0] += st.open; T1[1] += inv; T1[2] += pd; T1[3] += st.close; });
    rows.push({ _c: 'tot', c: [T('الإجمالي', 'Total'), '', m(T1[0]), m(T1[1]), m(T1[2]), m(T1[3])] });
    return { title: T('كشف الشركاء', 'Partner ledger'), html: tbl([T('الجهة', 'Party'), T('النوع', 'Type'), T('افتتاحي', 'Opening'), T('فواتير', 'Invoiced'), T('مدفوع', 'Paid'), T('ختامي', 'Closing')], rows, [2, 3, 4, 5]), csv: csv };
  });
  addRep('gla', 'دفتر الأستاذ العام (كل الحسابات)', 'General ledger (all accounts)', function (rg) {
    var html = '', csv = [['Account', 'Date', 'No', 'Description', 'Debit', 'Credit', 'Balance']], n = 0;
    A.S.accts.forEach(function (a) { if (n > 1800) return; var L = A.ledger(a.c, rg.from, rg.to); if (!L.rows.length && Math.abs(L.open) < 0.005) return; var rows = [{ _c: 'sub', c: ['', '', T('رصيد أول المدة', 'Opening'), '', '', m(L.open)] }].concat(L.rows.map(function (x) { n++; csv.push([a.c + ' ' + a.n, x.j.d, x.j.no, x.j.desc, x.l.dr, x.l.cr, x.bal]); return [x.j.d, esc(x.j.no || ''), esc(x.j.desc || ''), m(x.l.dr), m(x.l.cr), m(x.bal)]; })); html += '<h3>' + esc(a.c + ' — ' + A.aname(a.c)) + '</h3>' + tbl([T('التاريخ', 'Date'), T('الرقم', 'No.'), T('البيان', 'Description'), T('مدين', 'Debit'), T('دائن', 'Credit'), T('الرصيد', 'Balance')], rows, [3, 4, 5]); });
    return { title: T('دفتر الأستاذ العام', 'General ledger'), html: html || '<p class="hint">—</p>', csv: csv };
  });
  addRep('stk', 'تقييم المخزون', 'Inventory valuation', function (rg) {
    var tot = 0, rows = A.stock().map(function (s) { tot += s.v; return [esc(s.it.code || ''), esc(s.it.n), m(s.q, 2), m(s.avg), m(s.v)]; }); rows.push({ _c: 'tot', c: ['', T('الإجمالي', 'Total'), '', '', m(tot)] });
    return { title: T('تقييم المخزون (متوسط مرجح)', 'Inventory valuation (weighted average)'), html: tbl([T('الكود', 'Code'), T('الصنف', 'Item'), T('الكمية', 'Qty'), T('متوسط التكلفة', 'Avg cost'), T('القيمة', 'Value')], rows, [2, 3, 4]), csv: csvOf(['Code', 'Item', 'Qty', 'Avg', 'Value'], A.stock().map(function (s) { return [s.it.code || '', s.it.n, s.q, s.avg, s.v]; })), asof: 1 };
  });
  addRep('cfc', 'توقع التدفق النقدي', 'Cash forecast', function () {
    var cf = U.cashForecast(13), rows = cf.weeks.map(function (w) { return [w.from, m(w.inn), m(w.out), '<b style="color:var(--' + (w.bal < 0 ? 'bad' : 'ok') + ')">' + m(w.bal) + '</b>']; });
    return { title: T('توقع التدفق النقدي — 13 أسبوعًا', 'Cash forecast — 13 weeks'), html: '<p class="hint">' + T('الرصيد الحالي: ', 'Current balance: ') + m(cf.cash) + ' — ' + T('المقبوضات تُقدَّر بتاريخ الاستحقاق + متوسط تأخر العميل، والمتأخر يُفترض تحصيله خلال أسبوع.', 'Receipts = due date + customer’s usual delay; overdue assumed collected within a week.') + '</p>' + tbl([T('بداية الأسبوع', 'Week of'), T('مقبوضات متوقعة', 'Expected in'), T('مدفوعات متوقعة', 'Expected out'), T('الرصيد المتوقع', 'Projected balance')], rows, [1, 2, 3]), csv: csvOf(['Week', 'In', 'Out', 'Balance'], cf.weeks.map(function (w) { return [w.from, w.inn, w.out, w.bal]; })), asof: 1 };
  });

  /* ================= multi-company consolidation ================= */
  U.views.consol = function () {
    var orig = A.id, cos = A.companies(), rows = [], rg;
    var target = U.consolCur || A.S.co.base;
    try {
      cos.forEach(function (c) { A.load(c.id); var S = A.S, R = S.roles, fr = A.fyRange(A.fyOf(today())), is = A.income(fr[0], fr[1]), cash = 0; A.cashAccts().forEach(function (x) { cash += A.balance(x.c, today()); }); rows.push({ n: S.co.name, base: S.co.base, rev: is.rev.tot, net: is.net, cash: A.r(cash), ar: A.balance(R.ar, today()), ap: -A.balance(R.ap, today()), eq: A.balanceSheet(today()).tq }); });
    } finally { A.load(orig); }
    var tot = { rev: 0, net: 0, cash: 0, ar: 0, ap: 0, eq: 0 }, tr = rows.map(function (r) { var f = r.base === target ? 1 : A.rate(r.base, target); Object.keys(tot).forEach(function (k) { tot[k] += r[k] * f; }); return [esc(r.n), r.base, m(r.rev * f), m(r.net * f), m(r.cash * f), m(r.ar * f), m(r.ap * f), m(r.eq * f)]; });
    tr.push({ _c: 'tot', c: [T('الإجمالي الموحَّد', 'Consolidated total'), target, m(tot.rev), m(tot.net), m(tot.cash), m(tot.ar), m(tot.ap), m(tot.eq)] });
    return '<h2 class="vt">' + T('التجميع متعدد الشركات', 'Multi-company consolidation') + '</h2><div class="card"><div class="frow">' + U.field('cs-c', T('عملة العرض', 'Display currency'), '<select id="cs-c" data-chg="cscur">' + U.curOpts(target) + '</select>') + '</div><p class="hint">' + T('يجمع الأرقام الرئيسية لكل شركاتك للسنة المالية الحالية بأسعار الصرف المخزنة. الشركات تُضاف من القائمة العلوية.', 'Key figures for all your companies for the current fiscal year, converted at stored rates. Add companies from the top menu.') + '</p></div>' + U.table([T('الشركة', 'Company'), T('العملة', 'Cur.'), T('الإيرادات', 'Revenue'), T('صافي الربح', 'Net profit'), T('النقد', 'Cash'), T('مدينون', 'AR'), T('دائنون', 'AP'), T('حقوق الملكية', 'Equity')], tr, { n: [2, 3, 4, 5, 6, 7] });
  };
  U.acts.cscur = function (el) { U.consolCur = el.value; U.render(); };

  /* ================= how it works (Odoo-style flow) ================= */
  U.views.help = function () {
    var st = [['📝', 'عرض سعر', 'Quotation', 'sales', 'qt'], ['📦', 'أمر بيع', 'Sales order', 'sales', 'so'], ['🧾', 'فاتورة (مسودة ← تأكيد)', 'Invoice (draft → confirm)', 'sales', 'inv'], ['💵', 'تسجيل دفعة', 'Register payment', 'vouchers'], ['🏦', 'مطابقة البنك', 'Bank reconciliation', 'banking'], ['📊', 'التقارير والضريبة', 'Reports & tax', 'reports'], ['🔒', 'قفل الفترة والإقفال', 'Lock & close', 'tax']];
    var pu = [['📝', 'أمر شراء', 'Purchase order', 'purchases', 'po'], ['🧾', 'فاتورة مورد', 'Vendor bill', 'purchases', 'bill'], ['💸', 'سداد المورد', 'Pay the supplier', 'vouchers']];
    function flow(arr) { return '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">' + arr.map(function (s, i) { return (i ? '<span style="opacity:.5">➜</span>' : '') + '<a class="btn alt" data-act="go" data-v="' + s[3] + '"' + (s[4] ? ' data-s="' + s[4] + '"' : '') + '>' + s[0] + ' ' + T(s[1], s[2]) + '</a>'; }).join('') + '</div>'; }
    return '<h2 class="vt">' + T('دليل العمل (على طريقة أودو)', 'How it works (Odoo-style)') + '</h2><div class="card"><h3>' + T('دورة المبيعات', 'Sales cycle') + '</h3>' + flow(st) + '<h3>' + T('دورة المشتريات', 'Purchase cycle') + '</h3>' + flow(pu) + '</div>' +
      '<div class="card"><h3>' + T('المبادئ', 'Principles') + '</h3><ul style="line-height:1.9"><li>' + T('<b>المسودة</b>: لا تؤثر في الدفاتر. اضغط «تأكيد» لترحيلها فتُنشأ القيود تلقائيًا.', '<b>Draft</b> documents do not touch the books. Confirm to post and generate entries automatically.') + '</li><li>' + T('<b>كل شيء قيد مزدوج</b>: الفواتير والسندات والمخزون والأصول والرواتب تولّد قيودها تلقائيًا؛ القيود اليدوية للتسويات فقط.', '<b>Everything is double-entry</b>: invoices, vouchers, stock, assets and payroll generate their entries; manual entries are for adjustments.') + '</li><li>' + T('<b>قائمة ⋯</b> على كل مستند: تأكيد، مسودة، إلغاء، تكرار، إشعار دائن، تحويل، إرسال واتساب/بريد، طباعة.', 'The <b>⋯ menu</b> on each document: confirm, draft, cancel, duplicate, credit note, convert, send, print.') + '</li><li>' + T('<b>التحصيل</b> يتعلم من سلوك عملائك ويقدّر موعد السداد المتوقع.', '<b>Collections</b> learns your customers’ payment behaviour to estimate when cash will arrive.') + '</li><li>' + T('<b>الموازنات والمراكز والمتكررات</b> كما في أودو التحليلي.', '<b>Budgets, cost centres and recurring</b> work like Odoo analytics.') + '</li><li>' + T('بياناتك محفوظة في متصفحك — خذ نسخة احتياطية دورية.', 'Your data lives in your browser — back up regularly.') + '</li></ul></div>';
  };

  /* ================= Odoo-style list views everywhere: quick filter + click-to-sort ================= */
  var FILT = { parties: 1, items: 1, vouchers: 1, coa: 1, assets: 1, journal: 0, payroll: 1, banking: 1, collect: 1, recur: 1, ccs: 1 };
  function numOf(t) { var x = t.replace(/[^\d.\-]/g, ''); return x !== '' && /\d/.test(x) && /^[\s\d.,\-−%+()A-Za-z؀-ۿ]*$/.test(t) && t.replace(/[^\d]/g, '').length >= Math.max(1, t.replace(/\s/g, '').length / 2) ? parseFloat(x) : NaN; }
  function enhance() {
    var v = $('#view'); if (!v) return;
    if (FILT[U.cur]) { var sc = $('.sc', v); if (sc && !$('.rowf', v) && sc.querySelectorAll('tbody tr').length > 6 && !sc.querySelector('input,select')) { var i = document.createElement('input'); i.className = 'rowf noprint'; i.placeholder = T('🔎 فلترة سريعة…', '🔎 Quick filter…'); i.style.margin = '6px 0'; i.oninput = function () { var q = i.value.toLowerCase(); $$('tbody tr', sc).forEach(function (r) { r.style.display = !q || r.textContent.toLowerCase().indexOf(q) >= 0 ? '' : 'none'; }); }; sc.parentNode.insertBefore(i, sc); } }
    $$('table.t', v).forEach(function (t) {
      if (t.dataset.srt || t.querySelector('tbody input,tbody select') || t.id) return; t.dataset.srt = 1;
      $$('thead th', t).forEach(function (th, ci) { if (!th.textContent.trim()) return; th.style.cursor = 'pointer'; th.title = T('اضغط للترتيب', 'Click to sort'); th.addEventListener('click', function () { var tb = t.tBodies[0], rows = [].slice.call(tb.rows).filter(function (r) { return !r.classList.contains('tot') && !r.classList.contains('sub'); }), tots = [].slice.call(tb.rows).filter(function (r) { return r.classList.contains('tot'); }), dir = th.dataset.d === 'a' ? -1 : 1; th.dataset.d = dir === 1 ? 'a' : 'd'; $$('thead th', t).forEach(function (o) { if (o !== th) o.dataset.d = ''; }); rows.sort(function (a, b) { var x = (a.cells[ci] || {}).textContent || '', y = (b.cells[ci] || {}).textContent || '', nx = numOf(x.trim()), ny = numOf(y.trim()); if (!isNaN(nx) && !isNaN(ny)) return (nx - ny) * dir; return x.localeCompare(y, A.L === 'en' ? 'en' : 'ar') * dir; }); rows.forEach(function (r) { tb.appendChild(r); }); tots.forEach(function (r) { tb.appendChild(r); }); }); });
    });
  }
  (function () { var r = U.render; U.render = function () { r(); try { enhance(); } catch (e) { } }; })();
  (function () { var N = U.NAV, i = N.findIndex(function (n) { return n[0] === 'settings'; }); N.splice(i, 0, ['consol', '🧮', 'التجميع متعدد الشركات', 'Consolidation'], ['help', '❓', 'دليل العمل', 'How it works']); })();
})(window);
