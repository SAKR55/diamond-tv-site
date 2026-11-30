/* DIAMOND Accounting System — UI part 1: shell, dashboard, documents, vouchers, parties */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI = { acts: {}, views: {}, after: {}, cur: 'dash', sub: {}, rng: null }, t = A.t;
  function T(a, e) { return A.L === 'en' ? e : a; }
  U.T = T;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  U.esc = esc;
  var $ = U.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = U.$$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var m = U.m = function (x, d) { return A.fmt(x, d); };
  U.num = function (v) { var s = String(v == null ? '' : v).replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/,/g, ''); return parseFloat(s) || 0; };
  U.toast = function (msg) { var e = $('#toast'); e.textContent = msg; e.classList.add('on'); clearTimeout(U.toast.t); U.toast.t = setTimeout(function () { e.classList.remove('on'); }, 2400); };
  U.err = function (e) { U.toast('⚠ ' + (e && e.message ? e.message : e)); };
  var MD = [];
  U.modal = function (title, html, o) {
    o = o || {}; var ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = '<div class="md ' + (o.sm ? 'sm' : '') + '" role="dialog" aria-label="' + esc(title) + '"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>' + title + '</h3><button class="btn alt sm" data-act="close">✕</button></div><div class="mb">' + html + '</div></div>';
    document.body.appendChild(ov); MD.push(ov); ov.addEventListener('mousedown', function (e) { if (e.target === ov && !o.sticky) U.close(); }); return ov;
  };
  U.close = function () { var o = MD.pop(); if (o) o.remove(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && MD.length) U.close(); });
  U.confirm = function (msg, yes) { var ov = U.modal(T('تأكيد', 'Confirm'), '<p>' + msg + '</p><div class="acts"><button class="btn bad" id="cf-y">' + T('نعم', 'Yes') + '</button><button class="btn alt" data-act="close">' + T('إلغاء', 'Cancel') + '</button></div>', { sm: 1 }); $('#cf-y', ov).onclick = function () { U.close(); yes(); }; };
  U.csv = function (name, rows) { var s = '﻿' + rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\r\n'); var b = new Blob([s], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.csv'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 500); };
  U.print = function (title, body) {
    var w = window.open('', '_blank'); if (!w) { U.toast(T('اسمح بالنوافذ المنبثقة للطباعة', 'Allow pop-ups to print')); return; }
    var rtl = A.L !== 'en';
    w.document.write('<!DOCTYPE html><html dir="' + (rtl ? 'rtl' : 'ltr') + '" lang="' + A.L + '"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font-family:Cairo,Tahoma,Arial,sans-serif;color:#111;margin:22px;line-height:1.55}table{width:100%;border-collapse:collapse;margin:10px 0}th{background:#eef1f7;padding:6px 8px;text-align:start;font-size:.85rem}td{padding:5px 8px;border-bottom:1px solid #ddd;font-size:.88rem}td.n,th.n{text-align:end;direction:ltr}.hd{display:flex;justify-content:space-between;gap:14px;border-bottom:3px solid #14213d;padding-bottom:10px;margin-bottom:12px}.hd img{max-height:70px}.big{font-size:1.5rem;font-weight:800}.tot td{font-weight:800;background:#f3f5fa}.box{border:1px solid #ccc;border-radius:8px;padding:8px 12px;margin:8px 0}.sig{display:flex;justify-content:space-between;margin-top:50px}.sig div{border-top:1px solid #333;width:30%;text-align:center;padding-top:4px;font-size:.85rem}@media print{button{display:none}}</style></head><body>' + body + '<p style="text-align:center"><button onclick="print()">🖨</button></p></body></html>'); w.document.close(); setTimeout(function () { try { w.focus(); } catch (e) { } }, 300);
  };
  /* ---------- number to words ---------- */
  var AU = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'], AT = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'], AH = ['', 'مائة', 'مئتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  function a3(n) { var o = []; if (n >= 100) { o.push(AH[Math.floor(n / 100)]); n %= 100; } if (n >= 20) { var u = n % 10; if (u) o.push(AU[u]); o.push(AT[Math.floor(n / 10)]); } else if (n) o.push(AU[n]); return o.join(' و'); }
  function awords(n) {
    if (!n) return 'صفر'; var sc = [['', '', '', ''], ['ألف', 'ألفان', 'آلاف', 'ألفًا'], ['مليون', 'مليونان', 'ملايين', 'مليونًا'], ['مليار', 'ملياران', 'مليارات', 'مليارًا']], gs = [], i = 0, out = [];
    while (n > 0) { gs.push(n % 1000); n = Math.floor(n / 1000); }
    for (var k = gs.length - 1; k >= 0; k--) { var v = gs[k]; if (!v) continue; var s = sc[k] || ['', '', '', '']; if (k === 0) out.push(a3(v)); else if (v === 1) out.push(s[0]); else if (v === 2) out.push(s[1]); else if (v <= 10) out.push(a3(v) + ' ' + s[2]); else out.push(a3(v) + ' ' + s[3]); }
    return out.join(' و');
  }
  var EU = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], ET = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function e3(n) { var o = []; if (n >= 100) { o.push(EU[Math.floor(n / 100)] + ' hundred'); n %= 100; } if (n >= 20) o.push(ET[Math.floor(n / 10)] + (n % 10 ? '-' + EU[n % 10] : '')); else if (n) o.push(EU[n]); return o.join(' '); }
  function ewords(n) { if (!n) return 'zero'; var sc = ['', 'thousand', 'million', 'billion'], out = [], i = 0; while (n > 0) { var v = n % 1000; if (v) out.unshift(e3(v) + (sc[i] ? ' ' + sc[i] : '')); n = Math.floor(n / 1000); i++; } return out.join(' '); }
  var CU = { SAR: ['ريال', 'هللة', 'riyal', 'halala'], AED: ['درهم', 'فلس', 'dirham', 'fils'], KWD: ['دينار', 'فلس', 'dinar', 'fils'], BHD: ['دينار', 'فلس', 'dinar', 'fils'], OMR: ['ريال', 'بيسة', 'rial', 'baisa'], QAR: ['ريال', 'درهم', 'riyal', 'dirham'], JOD: ['دينار', 'قرش', 'dinar', 'piastre'], EGP: ['جنيه', 'قرش', 'pound', 'piastre'], USD: ['دولار', 'سنت', 'dollar', 'cent'], EUR: ['يورو', 'سنت', 'euro', 'cent'], GBP: ['جنيه إسترليني', 'بنس', 'pound', 'penny'] };
  U.words = function (amt, cur) {
    var c = CU[cur] || [A.curName(cur), '', cur, ''], dec = A.CURS[cur] ? A.CURS[cur][3] : 2, mul = Math.pow(10, dec), tot = Math.round(Math.abs(amt) * mul), ip = Math.floor(tot / mul), fp = tot % mul;
    if (A.L === 'en') return ewords(ip) + ' ' + c[2] + (ip === 1 ? '' : 's') + (fp ? ' and ' + ewords(fp) + ' ' + c[3] + (fp === 1 ? '' : 's') : '') + ' only';
    return 'فقط ' + awords(ip) + ' ' + c[0] + (fp ? ' و' + awords(fp) + ' ' + c[1] : '') + ' لا غير';
  };

  /* ---------- shell ---------- */
  var NAV = [['dash', '🏠', 'لوحة التحكم', 'Dashboard'], ['_s1', '', 'العمليات', 'Operations'], ['sales', '🧾', 'المبيعات', 'Sales'], ['purchases', '🛒', 'المشتريات', 'Purchases'], ['vouchers', '💵', 'سندات القبض والصرف', 'Vouchers'], ['parties', '👥', 'العملاء والموردون', 'Customers & suppliers'], ['items', '📦', 'المخزون والأصناف', 'Inventory'], ['banking', '🏦', 'البنوك والمطابقة', 'Banking'], ['assets', '🏭', 'الأصول الثابتة', 'Fixed assets'], ['payroll', '👨‍💼', 'الرواتب', 'Payroll'],
    ['_s2', '', 'الدفاتر والتقارير', 'Books & reports'], ['journal', '📒', 'القيود اليومية', 'Journal'], ['coa', '🗂️', 'دليل الحسابات', 'Chart of accounts'], ['reports', '📊', 'التقارير المالية', 'Reports'], ['tax', '🏛️', 'الضريبة والإقفال', 'Tax & closing'],
    ['_s3', '', 'النظام', 'System'], ['tools', '🧩', 'الأدوات المتكاملة', 'Integrated tools'], ['settings', '⚙️', 'الإعدادات والنسخ', 'Settings & backup']];
  U.NAV = NAV;
  U.go = function (v, sub) { U.cur = v; if (arguments.length > 1) U.sub[v] = sub; var s = $('#side'); if (s) s.classList.remove('open'); U.render(); window.scrollTo(0, 0); try { history.replaceState(null, '', '#' + v + (sub ? '/' + sub : '')); } catch (e) { } };
  U.render = function () {
    if (!A.S) return;
    document.documentElement.dir = A.L === 'en' ? 'ltr' : 'rtl'; document.documentElement.lang = A.L; document.body.dataset.l = A.L;
    $('#side').innerHTML = '<h1>💎 ' + T('النظام المحاسبي', 'Accounting') + '</h1>' + NAV.map(function (n) { return n[0][0] === '_' ? '<div class="sep">' + T(n[2], n[3]) + '</div>' : '<a data-act="go" data-v="' + n[0] + '" class="' + (U.cur === n[0] ? 'on' : '') + '">' + n[1] + ' ' + T(n[2], n[3]) + '</a>'; }).join('');
    var cos = A.companies();
    $('#top').innerHTML = '<button class="btn alt menu" data-act="menu">☰</button><select id="co-sel" aria-label="company">' + cos.map(function (c) { return '<option value="' + c.id + '"' + (c.id === A.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '<option value="+">＋ ' + T('شركة جديدة', 'New company') + '</option></select>' +
      '<div class="grow"><div class="nl"><input id="nl" placeholder="' + esc(T('اكتب عملية بجملة عادية: دفعت 500 إيجار نقدًا — بعت لشركة النور 2000 — استلمت 1500 من أحمد', 'Type naturally: paid 500 rent cash — sold to Acme 2000 — received 1500 from John')) + '" aria-label="smart entry"><button class="btn" data-act="nl">✨ ' + T('إدخال ذكي', 'Smart entry') + '</button></div></div><button class="btn alt" data-act="lang">' + (A.L === 'en' ? 'عربي' : 'EN') + '</button>';
    var v = U.views[U.cur] || U.views.dash; $('#view').innerHTML = v(); if (U.after[U.cur]) U.after[U.cur]();
  };
  document.addEventListener('click', function (e) { var el = e.target.closest('[data-act]'); if (!el) return; var f = U.acts[el.dataset.act]; if (f) { e.preventDefault(); try { f(el, e); } catch (x) { U.err(x); } } });
  document.addEventListener('change', function (e) { var el = e.target; if (el.id === 'co-sel') { if (el.value === '+') { U.onboard(true); el.value = A.id; } else { A.load(el.value); U.render(); } } if (el.dataset && el.dataset.chg && U.acts[el.dataset.chg]) { try { U.acts[el.dataset.chg](el, e); } catch (x) { U.err(x); } } });
  document.addEventListener('keydown', function (e) { if (e.target.id === 'nl' && e.key === 'Enter') U.acts.nl(); });
  window.addEventListener('message', function (e) { if (e.data && e.data.acs === 'inbox') U.render(); });
  U.acts.close = function () { U.close(); };
  U.acts.go = function (el) { U.go(el.dataset.v, el.dataset.s); };
  U.acts.menu = function () { $('#side').classList.toggle('open'); };
  U.acts.lang = function () { A.L = A.L === 'en' ? 'ar' : 'en'; A.S.co.lang = A.L; A.save(); A.ver++; U.render(); };
  U.acts.sub = function (el) { U.sub[U.cur] = el.dataset.s; U.render(); };
  function tabs(list, cur) { return '<div class="tabs">' + list.map(function (x) { return '<a data-act="sub" data-s="' + x[0] + '" class="' + (cur === x[0] ? 'on' : '') + '">' + x[1] + '</a>'; }).join('') + '</div>'; }
  U.tabs = tabs;
  function opt(v, label, sel) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  U.opt = opt;
  U.accOpts = function (types, sel, extra) { var o = extra || ''; A.S.accts.forEach(function (a) { if (a.on === 0 && a.c !== sel) return; if (types && types.indexOf(a.t) < 0) return; o += opt(a.c, a.c + ' — ' + A.aname(a.c), sel); }); return o; };
  U.cashOpts = function (sel) { return A.cashAccts().map(function (c) { return opt(c, c + ' — ' + A.aname(c), sel); }).join(''); };
  U.partyOpts = function (kind, sel, blank) { return (blank === false ? '' : opt('', T('— اختر —', '— select —'), sel)) + A.S.parties.filter(function (p) { return !kind || p.k === kind; }).map(function (p) { return opt(p.id, p.n, sel); }).join(''); };
  U.curOpts = function (sel) { return Object.keys(A.CURS).map(function (c) { return opt(c, c + ' — ' + A.curName(c), sel); }).join(''); };
  U.table = function (heads, rows, o) { o = o || {}; var nc = o.n || []; return '<div class="sc"><table class="t"><thead><tr>' + heads.map(function (h, i) { return '<th class="' + (nc.indexOf(i) >= 0 ? 'n' : '') + '">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' + (rows.length ? rows.map(function (r) { var cls = ''; if (r && r._c) { cls = r._c; r = r.c; } return '<tr class="' + cls + '">' + r.map(function (c, i) { return '<td class="' + (nc.indexOf(i) >= 0 ? 'n' : '') + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + heads.length + '" class="hint">' + T('لا توجد بيانات', 'No data') + '</td></tr>') + '</tbody></table></div>'; };
  U.range = function () { if (!U.rng) { var y = A.fyOf(A.today()), fr = A.fyRange(y); U.rng = { from: fr[0], to: A.today() }; } return U.rng; };
  U.field = function (id, label, html, cls) { return '<label class="f ' + (cls || '') + '">' + label + html + '</label>'; };

  /* ---------- onboarding & demo ---------- */
  U.onboard = function (extra) {
    var ov = U.modal('💎 ' + T('إعداد شركتك', 'Set up your company'), '<p class="hint">' + T('اختر الدولة لتضبط العملة والضريبة تلقائيًا (يمكن تغييرها لاحقًا).', 'Pick a country to preset currency and tax (you can change later).') + '</p><div class="frow">' + U.field('ob-n', T('اسم الشركة', 'Company name'), '<input id="ob-n" value="">') + U.field('ob-c', T('الدولة', 'Country'), '<select id="ob-c">' + Object.keys(A.COUNTRIES).map(function (k) { return opt(k, A.COUNTRIES[k][A.L === 'en' ? 'en' : 'ar'], 'SA'); }).join('') + '</select>') + '<label class="f full"><span><input type="checkbox" id="ob-d"> ' + T('أضف بيانات تجريبية لأستكشف النظام', 'Add demo data to explore') + '</span></label></div><div class="acts"><button class="btn" id="ob-go">' + T('ابدأ', 'Start') + '</button>' + (extra ? '<button class="btn alt" data-act="close">' + T('إلغاء', 'Cancel') + '</button>' : '') + '</div>', { sticky: !extra });
    $('#ob-go', ov).onclick = function () { var n = $('#ob-n', ov).value.trim() || T('شركتي', 'My company'), c = $('#ob-c', ov).value, demo = $('#ob-d', ov).checked; A.create(n, c); A.load(A.companies().slice(-1)[0].id); if (demo) U.demo(); U.close(); U.cur = 'dash'; U.render(); };
  };
  U.demo = function () {
    var S = A.S, b = S.co.base, d0 = A.today(), y = d0.slice(0, 4), id = A.uid;
    function mm(ago) { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - ago); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); }
    function dd(mo, day) { return mm(4 - mo) + '-' + ('0' + day).slice(-2); }
    var c1 = id(), c2 = id(), s1 = id(), i1 = id(), i2 = id(), r0 = S.co.rates[0];
    S.parties.push({ id: c1, n: T('شركة النور للتجارة', 'Al-Noor Trading'), k: 'c', terms: 30 }, { id: c2, n: T('مؤسسة الأفق', 'Horizon Est.'), k: 'c', terms: 15 }, { id: s1, n: T('مورد الجملة المتحدة', 'United Wholesale'), k: 's', terms: 30 });
    S.items.push({ id: i1, n: T('جهاز لابتوب', 'Laptop'), code: 'LP-1', cost: 0, price: 3200, vr: r0, min: 5 }, { id: i2, n: T('ماوس لاسلكي', 'Wireless mouse'), code: 'MS-1', cost: 0, price: 60, vr: r0, min: 20 });
    A.addJE({ d: dd(1, 1), desc: T('رأس المال الافتتاحي', 'Opening capital'), src: 'open', lines: [{ a: '1111', dr: 150000, cr: 0 }, { a: '1110', dr: 10000, cr: 0 }, { a: '3100', dr: 0, cr: 160000 }] });
    S.docs.push({ id: id(), type: 'bill', no: A.nextNo('bill', 'BILL-'), d: dd(1, 6), due: dd(2, 5), party: s1, cur: b, fx: 1, items: [{ n: T('لابتوب', 'Laptop'), q: 30, p: 2400, vr: r0, item: i1 }, { n: T('ماوس', 'Mouse'), q: 200, p: 30, vr: r0, item: i2 }] });
    var inv1 = id(), inv2 = id();
    S.docs.push({ id: inv1, type: 'inv', no: A.nextNo('inv', 'INV-'), d: dd(2, 3), due: dd(3, 5), party: c1, cur: b, fx: 1, items: [{ n: T('لابتوب', 'Laptop'), q: 8, p: 3200, vr: r0, item: i1 }, { n: T('ماوس', 'Mouse'), q: 40, p: 60, vr: r0, item: i2 }] });
    S.docs.push({ id: inv2, type: 'inv', no: A.nextNo('inv', 'INV-'), d: dd(3, 12), due: dd(3, 27), party: c2, cur: b, fx: 1, items: [{ n: T('لابتوب', 'Laptop'), q: 5, p: 3150, vr: r0, item: i1 }] });
    S.pays.push({ id: id(), type: 'rec', no: A.nextNo('rec', 'RV-'), d: dd(3, 1), party: c1, cur: b, fx: 1, amt: 15000, acct: '1111', alloc: [{ doc: inv1, amt: 15000 }] });
    S.pays.push({ id: id(), type: 'pay', no: A.nextNo('pay', 'PV-'), d: dd(2, 10), party: s1, cur: b, fx: 1, amt: 40000, acct: '1111', alloc: [{ doc: S.docs[0].id, amt: 40000 }] });
    [[1, '5220', 4500, T('إيجار المكتب', 'Office rent')], [2, '5220', 4500, T('إيجار المكتب', 'Office rent')], [3, '5220', 4500, T('إيجار المكتب', 'Office rent')], [2, '5230', 780, T('فاتورة كهرباء واتصالات', 'Utilities')], [3, '5240', 2200, T('حملة إعلانية', 'Ad campaign')]].forEach(function (x) { A.addJE({ d: dd(x[0], 20), desc: x[3], src: 'expense', lines: [{ a: x[1], dr: x[2], cr: 0 }, { a: '1111', dr: 0, cr: x[2] }] }); });
    S.assets.push({ id: id(), no: A.nextNo('asset', 'FA-'), n: T('سيارة توصيل', 'Delivery van'), d: dd(1, 15), cost: 60000, life: 5, salv: 0, pay: '1111' }); S.depUpto = mm(1);
    A.mutate('demo');
  };

  /* ---------- dashboard ---------- */
  U.views.dash = function () {
    var S = A.S, today = A.today(), cash = 0, rt = A.ratios(today), mth = A.monthly(6, today), cur = mth[mth.length - 1], fr = A.fyRange(A.fyOf(today)), is = A.income(fr[0], today), stockV = 0;
    A.cashAccts().forEach(function (c) { cash += A.balance(c, today); }); A.stock().forEach(function (s) { stockV += s.v; });
    var mx = Math.max.apply(null, mth.map(function (x) { return Math.max(x.rev, x.exp, 1); }));
    var bars = mth.map(function (x) { return '<div title="' + x.k + '"><span><i style="height:' + Math.round(x.rev / mx * 110) + 'px;background:var(--ok)"></i><i style="height:' + Math.round(x.exp / mx * 110) + 'px;background:var(--bad)"></i></span>' + x.k.slice(5) + '</div>'; }).join('');
    var health = A.health().slice(0, 6), ins = A.insights();
    var empty = !S.docs.length && !S.je.length && !S.pays.length;
    return '<h2 class="vt">' + T('لوحة التحكم', 'Dashboard') + ' — ' + esc(S.co.name) + '</h2>' +
      (empty ? '<div class="card"><b>👋 ' + T('ابدأ من هنا', 'Start here') + '</b><p class="hint">' + T('أدخل الأرصدة الافتتاحية، ثم سجّل فواتيرك وسنداتك. أو اكتب العملية بجملة عادية في الشريط العلوي.', 'Enter opening balances, then record invoices and vouchers — or type a transaction in plain words above.') + '</p><div class="acts"><button class="btn" data-act="go" data-v="journal" data-s="open">' + T('الأرصدة الافتتاحية', 'Opening balances') + '</button><button class="btn alt" data-act="newdoc" data-t="inv">+ ' + T('فاتورة مبيعات', 'Sales invoice') + '</button><button class="btn alt" data-act="demo">' + T('تحميل بيانات تجريبية', 'Load demo data') + '</button></div></div>' : '') +
      '<div class="grid g4"><div class="kpi"><span>' + T('النقد والبنوك', 'Cash & bank') + '</span><b>' + m(cash) + '</b><small>' + S.co.base + '</small></div><div class="kpi"><span>' + T('مستحق من العملاء', 'Receivables') + '</span><b>' + m(rt.ar) + '</b></div><div class="kpi"><span>' + T('مستحق للموردين', 'Payables') + '</span><b>' + m(rt.ap) + '</b></div><div class="kpi"><span>' + T('إيرادات هذا الشهر', 'Revenue this month') + '</span><b>' + m(cur.rev) + '</b></div>' +
      '<div class="kpi ' + (is.net >= 0 ? 'ok' : 'bad') + '"><span>' + T('صافي ربح السنة المالية', 'Net profit (FY)') + '</span><b>' + m(is.net) + '</b></div><div class="kpi"><span>' + T('قيمة المخزون', 'Stock value') + '</span><b>' + m(stockV) + '</b></div><div class="kpi"><span>' + T('رأس المال العامل', 'Working capital') + '</span><b>' + m(rt.wc) + '</b></div><div class="kpi"><span>' + T('هامش الربح الإجمالي', 'Gross margin') + '</span><b>' + (rt.gm == null ? '—' : (rt.gm * 100).toFixed(1) + '%') + '</b></div></div>' +
      '<div class="acts">' + [['inv', T('+ فاتورة مبيعات', '+ Invoice')], ['bill', T('+ فاتورة مشتريات', '+ Bill')], ['qt', T('+ عرض سعر', '+ Quote')]].map(function (x) { return '<button class="btn alt" data-act="newdoc" data-t="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<button class="btn alt" data-act="newpay" data-t="rec">+ ' + T('سند قبض', 'Receipt') + '</button><button class="btn alt" data-act="newpay" data-t="pay">+ ' + T('سند صرف', 'Payment') + '</button><button class="btn alt" data-act="newexp">+ ' + T('مصروف سريع', 'Quick expense') + '</button></div>' +
      '<div class="grid g2"><div class="card"><h3>' + T('الإيرادات والمصروفات (6 أشهر)', 'Revenue vs expenses (6 months)') + '</h3><div class="bar">' + bars + '</div><p class="hint"><span style="color:var(--ok)">■</span> ' + T('إيرادات', 'Revenue') + ' &nbsp; <span style="color:var(--bad)">■</span> ' + T('مصروفات', 'Expenses') + '</p></div>' +
      '<div class="card"><h3>💡 ' + T('رؤى ذكية', 'Smart insights') + '</h3>' + ins.map(function (x) { return '<div class="alert ok">' + esc(x) + '</div>'; }).join('') + '</div></div>' +
      '<div class="card"><h3>🩺 ' + T('فحص سلامة الدفاتر', 'Books health check') + '</h3>' + health.map(function (h) { return '<div class="alert ' + (h.sev === 'hi' ? 'hi' : h.sev === 'md' ? 'md2' : 'ok') + '">' + esc(h.msg) + '</div>'; }).join('') + '<div class="acts"><button class="btn alt sm" data-act="health">' + T('كل الملاحظات', 'All findings') + '</button></div></div>';
  };
  U.acts.demo = function () { U.demo(); U.render(); U.toast(T('تم تحميل بيانات تجريبية', 'Demo data loaded')); };
  U.acts.health = function () { var h = A.health(); U.modal('🩺 ' + T('فحص الدفاتر', 'Books health'), h.map(function (x) { return '<div class="alert ' + (x.sev === 'hi' ? 'hi' : x.sev === 'md' ? 'md2' : 'ok') + '">' + esc(x.msg) + '</div>'; }).join('')); };

  /* ---------- parties ---------- */
  U.views.parties = function () {
    var S = A.S, k = U.sub.parties || 'c', list = S.parties.filter(function (p) { return p.k === k; });
    return '<h2 class="vt">' + T('العملاء والموردون', 'Customers & suppliers') + '</h2>' + tabs([['c', T('العملاء', 'Customers')], ['s', T('الموردون', 'Suppliers')]], k) + '<div class="acts"><button class="btn" data-act="newparty" data-k="' + k + '">+ ' + (k === 'c' ? T('عميل', 'Customer') : T('مورد', 'Supplier')) + '</button></div>' +
      U.table([T('الاسم', 'Name'), T('الرقم الضريبي', 'Tax ID'), T('الهاتف', 'Phone'), T('مهلة السداد', 'Terms'), T('الرصيد', 'Balance'), ''], list.map(function (p) { var b = A.partyBalance(p.id); return [esc(p.n), esc(p.tax || ''), esc(p.ph || ''), (p.terms || 0) + T(' يوم', ' d'), '<b style="color:' + (b > 0 ? 'var(--warn)' : 'inherit') + '">' + m(b) + '</b>', '<button class="btn alt sm" data-act="stmt" data-id="' + p.id + '">' + T('كشف حساب', 'Statement') + '</button> <button class="btn alt sm" data-act="editparty" data-id="' + p.id + '">✎</button>']; }), { n: [4] }) +
      '<p class="hint">' + T('الرصيد الموجب = مستحق لك من العميل / مستحق عليك للمورد.', 'Positive balance = owed to you by customer / owed by you to supplier.') + '</p>';
  };
  function partyForm(p) { return '<div class="frow">' + U.field('pf-n', T('الاسم', 'Name'), '<input id="pf-n" value="' + esc(p.n || '') + '">', 'full') + U.field('pf-t', T('الرقم الضريبي', 'Tax ID'), '<input id="pf-t" value="' + esc(p.tax || '') + '">') + U.field('pf-p', T('الهاتف', 'Phone'), '<input id="pf-p" value="' + esc(p.ph || '') + '">') + U.field('pf-e', T('البريد', 'Email'), '<input id="pf-e" value="' + esc(p.email || '') + '">') + U.field('pf-d', T('مهلة السداد (أيام)', 'Credit terms (days)'), '<input id="pf-d" type="number" value="' + (p.terms || 0) + '">') + U.field('pf-a', T('العنوان', 'Address'), '<input id="pf-a" value="' + esc(p.addr || '') + '">', 'full') + '</div>'; }
  U.partyModal = function (k, id, cb) {
    var S = A.S, p = id ? A.party(id) : { k: k }, ov = U.modal((id ? T('تعديل', 'Edit') : T('إضافة', 'Add')) + ' ' + (p.k === 'c' ? T('عميل', 'customer') : T('مورد', 'supplier')), partyForm(p) + '<div class="acts"><button class="btn" id="pf-ok">' + T('حفظ', 'Save') + '</button>' + (id ? '<button class="btn bad" id="pf-del">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', { sm: 1 });
    $('#pf-ok', ov).onclick = function () { var n = $('#pf-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required')); var o = id ? p : { id: A.uid(), k: k }; o.n = n; o.tax = $('#pf-t', ov).value.trim(); o.ph = $('#pf-p', ov).value.trim(); o.email = $('#pf-e', ov).value.trim(); o.terms = U.num($('#pf-d', ov).value); o.addr = $('#pf-a', ov).value.trim(); if (!id) S.parties.push(o); A.mutate('party ' + n); U.close(); if (cb) cb(o); else U.render(); };
    if (id) $('#pf-del', ov).onclick = function () { if (S.docs.some(function (d) { return d.party === id; }) || S.pays.some(function (d) { return d.party === id; })) return U.err(T('عليه حركات — لا يمكن حذفه', 'Has transactions — cannot delete')); S.parties = S.parties.filter(function (x) { return x.id !== id; }); A.mutate('del party'); U.close(); U.render(); };
  };
  U.acts.newparty = function (el) { U.partyModal(el.dataset.k); };
  U.acts.editparty = function (el) { U.partyModal(null, el.dataset.id); };
  U.acts.stmt = function (el) {
    var id = el.dataset.id, rg = U.range(), st = A.statement(id, '', ''), p = st.p, rows = st.rows.map(function (x) { return [x.j.d, esc(x.j.no || ''), esc(x.j.desc), m(x.v > 0 ? x.v : 0), m(x.v < 0 ? -x.v : 0), m(x.bal)]; });
    var html = '<div class="acts"><button class="btn alt sm" id="st-p">🖨 ' + T('طباعة', 'Print') + '</button><button class="btn alt sm" id="st-c">CSV</button></div>' + U.table([T('التاريخ', 'Date'), T('المستند', 'Doc'), T('البيان', 'Description'), T('مدين', 'Debit'), T('دائن', 'Credit'), T('الرصيد', 'Balance')], rows.concat([{ _c: 'tot', c: ['', '', T('الرصيد الختامي', 'Closing balance'), '', '', m(st.close)] }]), { n: [3, 4, 5] });
    var ov = U.modal(T('كشف حساب: ', 'Statement: ') + esc(p.n), html);
    $('#st-p', ov).onclick = function () { U.print(T('كشف حساب', 'Statement'), U.letterhead() + '<h3>' + T('كشف حساب: ', 'Statement: ') + esc(p.n) + ' (' + A.today() + ')</h3>' + $('.sc', ov).outerHTML); };
    $('#st-c', ov).onclick = function () { U.csv('statement-' + p.n, [[T('التاريخ', 'Date'), T('المستند', 'Doc'), T('البيان', 'Description'), T('مدين', 'Debit'), T('دائن', 'Credit'), T('الرصيد', 'Balance')]].concat(st.rows.map(function (x) { return [x.j.d, x.j.no, x.j.desc, x.v > 0 ? x.v : 0, x.v < 0 ? -x.v : 0, x.bal]; }))); };
  };
  U.letterhead = function () { var c = A.S.co; return '<div class="hd"><div>' + (c.logo ? '<img src="' + c.logo + '" alt="">' : '') + '<div class="big">' + esc(c.name) + '</div><div>' + esc(c.addr || '') + ' ' + esc(c.phone || '') + '</div>' + (c.taxNo ? '<div>' + esc(A.COUNTRIES[c.country].id[A.L === 'en' ? 1 : 0]) + ': <b>' + esc(c.taxNo) + '</b></div>' : '') + '</div></div>'; };

  /* ---------- documents ---------- */
  var PRE = { inv: 'INV-', bill: 'BILL-', cn: 'CN-', dn: 'DN-', qt: 'QT-', po: 'PO-', so: 'SO-' };
  function status(d) {
    if (d.cancel) return ['pill bad', T('ملغي', 'Cancelled')]; if (d.draft) return ['pill warn', T('مسودة', 'Draft')];
    var hk = U.stHook && U.stHook(d); if (hk) return hk;
    if (d.type === 'qt' || d.type === 'po' || d.type === 'so') return d.conv ? ['pill ok', T('حُوّل', 'Converted')] : ['pill', d.type === 'po' ? T('مفتوح', 'Open') : T('عرض', 'Open')];
    var s = A.docState(d.id), T0 = A.docTotals(d).total; if (s.remFc <= 1e-9) return ['pill ok', d.type === 'cn' || d.type === 'dn' ? T('مطبّق', 'Applied') : T('مسدد', 'Paid')]; if (s.remFc < T0 - 1e-9) return ['pill warn', T('جزئي', 'Partial')]; if ((d.due || d.d) < A.today() && (d.type === 'inv' || d.type === 'bill')) return ['pill bad', T('متأخر', 'Overdue')]; return ['pill', d.type === 'cn' || d.type === 'dn' ? T('رصيد دائن', 'Open credit') : T('غير مسدد', 'Unpaid')];
  }
  U.docList = function (types, title, newTypes) {
    var S = A.S, cur = U.sub[U.cur] || types[0], q = (U.q || '').toLowerCase();
    var list = S.docs.filter(function (d) { return d.type === cur && U.fltOK(d); }).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    var rows = list.map(function (d) { var T0 = A.docTotals(d), st = status(d), p = A.party(d.party) || {}, s = A.docState(d.id); return [esc(d.no), d.d, esc(p.n || ''), '<span title="' + d.cur + '">' + m(T0.total) + ' ' + (d.cur !== S.co.base ? d.cur : '') + '</span>', A.isDraft(d) ? '' : m(s.remFc), '<span class="' + st[0] + '">' + st[1] + '</span>',
      '<button class="btn alt sm" data-act="viewdoc" data-id="' + d.id + '">👁</button> <button class="btn alt sm" data-act="editdoc" data-id="' + d.id + '">✎</button> <button class="btn alt sm" data-act="prtdoc" data-id="' + d.id + '">🖨</button> <button class="btn alt sm" data-act="docmenu" data-id="' + d.id + '" aria-label="more">⋯</button>' + ((d.type === 'inv' || d.type === 'bill') && s.remFc > 0 ? ' <button class="btn sm" data-act="paydoc" data-id="' + d.id + '">' + (d.type === 'inv' ? T('تحصيل', 'Receive') : T('سداد', 'Pay')) + '</button>' : '') + (d.type === 'po' && !d.conv ? ' <button class="btn sm" data-act="convpo" data-id="' + d.id + '">→ ' + T('فاتورة مشتريات', 'Bill') + '</button>' : '') + ((d.type === 'qt' || d.type === 'so') && !d.conv ? ' <button class="btn sm" data-act="conv" data-id="' + d.id + '">→ ' + T('فاتورة', 'Invoice') + '</button>' : '')]; });
    var lab = { inv: T('فواتير المبيعات', 'Sales invoices'), qt: T('عروض الأسعار', 'Quotations'), cn: T('إشعارات دائنة', 'Credit notes'), bill: T('فواتير المشتريات', 'Purchase bills'), dn: T('إشعارات مدينة', 'Debit notes'), po: T('أوامر الشراء', 'Purchase orders'), so: T('أوامر البيع', 'Sales orders') };
    return '<h2 class="vt">' + title + '</h2>' + tabs(types.map(function (x) { return [x, lab[x]]; }), cur) + '<div class="acts"><button class="btn" data-act="newdoc" data-t="' + cur + '">+ ' + lab[cur] + '</button><button class="btn alt" data-act="impdoc" data-t="' + cur + '">📎 ' + T('إنشاء من مستند (ذكي)', 'Create from a document (smart)') + '</button></div>' +
      U.table([T('الرقم', 'No.'), T('التاريخ', 'Date'), cur === 'bill' || cur === 'dn' ? T('المورد', 'Supplier') : T('العميل', 'Customer'), T('الإجمالي', 'Total'), A.isDraft(cur) ? '' : T('المتبقي', 'Remaining'), T('الحالة', 'Status'), ''], rows, { n: [3, 4] });
  };
  U.views.sales = function () { return U.docList(['inv', 'qt', 'so', 'cn'], T('المبيعات', 'Sales')); };
  U.views.purchases = function () { return U.docList(['bill', 'po', 'dn'], T('المشتريات', 'Purchases')); };
  U.acts.newdoc = function (el) { U.docModal(el.dataset.t); };
  U.acts.editdoc = function (el) { U.docModal(null, el.dataset.id); };
  U.acts.viewdoc = function (el) { var d = A.doc(el.dataset.id), j = A.all().filter(function (x) { return x.did === d.id; })[0]; var ov = U.modal(A.docTitle(d.type) + ' ' + d.no, U.docHTML(d) + U.docLogHTML(d) + (j ? '<h3>' + T('القيد المحاسبي', 'Journal entry') + '</h3>' + U.jeTable([j]) : '')); };
  U.acts.prtdoc = function (el) { var d = A.doc(el.dataset.id); U.print(A.docTitle(d.type) + ' ' + d.no, U.docHTML(d, true)); };
  U.acts.conv = function (el) { var q = A.doc(el.dataset.id); var o = JSON.parse(JSON.stringify(q)); o.id = A.uid(); o.type = 'inv'; o.no = ''; o.conv = ''; o.d = A.today(); o.fromQ = q.id; U.docModal('inv', null, o); };
  U.acts.convpo = function (el) { var q = A.doc(el.dataset.id); var o = JSON.parse(JSON.stringify(q)); o.id = A.uid(); o.type = 'bill'; o.no = ''; o.conv = ''; o.d = A.today(); o.fromQ = q.id; U.docModal('bill', null, o); };
  U.acts.paydoc = function (el) { var d = A.doc(el.dataset.id); U.payModal(d.type === 'inv' ? 'rec' : 'pay', { party: d.party, doc: d.id }); };
  U.jeTable = function (js) {
    var rows = []; js.forEach(function (j) { j.lines.forEach(function (l, i) { rows.push([i ? '' : j.d, i ? '' : esc(j.no || ''), esc(l.a + ' — ' + A.aname(l.a)), m(l.dr || 0), m(l.cr || 0)]); }); });
    return U.table([T('التاريخ', 'Date'), T('الرقم', 'No.'), T('الحساب', 'Account'), T('مدين', 'Debit'), T('دائن', 'Credit')], rows, { n: [3, 4] });
  };
  U.docHTML = function (d, forPrint) {
    var S = A.S, c = S.co, T0 = A.docTotals(d), p = A.party(d.party) || {}, isS = d.type === 'inv' || d.type === 'qt' || d.type === 'so' || d.type === 'cn', ctry = A.COUNTRIES[c.country] || A.COUNTRIES.OT, rows = (d.items || []).map(function (it, i) { var l = T0.lines[i]; return [i + 1, esc(it.n || ''), m(it.q, 2), m(it.p), (+it.ds || 0) ? it.ds + '%' : '', (it.vr || 0) + '%', m(l ? l.n + l.t : 0)]; });
    var qr = '';
    if (forPrint && c.country === 'SA' && d.type === 'inv' && /^3\d{13}3$/.test(c.taxNo || '') && g.QR) { try { var ts = d.d + 'T12:00:00Z', fx = +d.fx || 1, b64 = A.qrTLV(c.name, c.taxNo, ts, A.r(T0.total * fx, 2).toFixed(2), A.r(T0.tax * fx, 2).toFixed(2)), M = QR.make(b64, 'M'), sz = M.length, cv = document.createElement('canvas'), sc = 4; cv.width = cv.height = (sz + 4) * sc; var x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = '#000'; for (var y0 = 0; y0 < sz; y0++) for (var k = 0; k < sz; k++) if (M[y0][k]) x.fillRect((k + 2) * sc, (y0 + 2) * sc, sc, sc); qr = '<img alt="QR" src="' + cv.toDataURL() + '" style="width:120px;height:120px">'; } catch (e) { } }
    var title = A.docTitle(d.type), taxLbl = ctry.tax[A.L === 'en' ? 1 : 0];
    return (forPrint ? U.letterhead() : '') + '<div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap"><div><div class="big" style="font-size:1.3rem;font-weight:800">' + title + '</div><div>' + T('الرقم', 'No.') + ': <b>' + esc(d.no) + '</b></div><div>' + T('التاريخ', 'Date') + ': ' + d.d + (d.due ? ' — ' + T('الاستحقاق', 'Due') + ': ' + d.due : '') + '</div></div><div class="box" style="min-width:200px"><b>' + (isS ? T('العميل', 'Customer') : T('المورد', 'Supplier')) + '</b><div>' + esc(p.n || '') + '</div><div>' + esc(p.tax || '') + '</div><div>' + esc(p.addr || '') + '</div></div></div>' +
      U.table(['#', T('البيان', 'Description'), T('الكمية', 'Qty'), T('السعر', 'Price'), T('خصم', 'Disc.'), taxLbl, T('الإجمالي', 'Total')], rows, { n: [2, 3, 5, 6] }).replace('<div class="sc">', '<div>') +
      '<table style="width:60%;margin-inline-start:auto"><tr><td>' + T('الإجمالي قبل الضريبة', 'Subtotal') + '</td><td class="n">' + m(T0.net) + '</td></tr><tr><td>' + taxLbl + '</td><td class="n">' + m(T0.tax) + '</td></tr><tr class="tot"><td>' + T('الإجمالي', 'Total') + ' (' + d.cur + ')</td><td class="n">' + m(T0.total) + '</td></tr></table>' +
      '<p><b>' + U.words(T0.total, d.cur) + '</b></p>' + (d.notes ? '<div class="box">' + esc(d.notes) + '</div>' : '') + (forPrint && c.iban && isS ? '<div class="box">' + T('بيانات الدفع: ', 'Payment details: ') + esc(c.bank || '') + ' ' + esc(c.iban) + '</div>' : '') + (qr ? '<div>' + qr + '</div>' : '') + (forPrint ? '<div class="sig"><div>' + T('المستلم', 'Received by') + '</div><div>' + T('المحاسب', 'Accountant') + '</div><div>' + T('الختم', 'Stamp') + '</div></div>' : '');
  };

  /* document editor */
  U.docModal = function (type, id, pre) {
    var S = A.S, r0 = S.co.rates[0], ex = id ? A.doc(id) : null, d = ex ? JSON.parse(JSON.stringify(ex)) : { id: A.uid(), type: type, no: '', d: A.today(), due: '', party: '', cur: S.co.base, fx: 1, items: [{ n: '', q: 1, p: 0, vr: r0 }], incl: S.co.inclTax, acct: '', notes: '', apply: '', ref: '' };
    if (pre) { for (var k in pre) d[k] = pre[k]; } type = d.type; var isNew = !ex, isS = type === 'inv' || type === 'qt' || type === 'so' || type === 'cn', kind = isS ? 'c' : 's';
    if (!d.no) d.no = A.peekNo(type, PRE[type]);
    function lineRows() { return d.items.map(function (it, i) { return '<tr data-i="' + i + '"><td style="min-width:200px"><input data-k="n" list="itl" value="' + esc(it.n || '') + '"></td><td><input data-k="q" type="number" step="any" value="' + it.q + '" style="width:76px"></td><td><input data-k="p" type="number" step="any" value="' + it.p + '" style="width:96px"></td><td><input data-k="ds" type="number" step="any" value="' + (it.ds || 0) + '" style="width:60px"></td><td><select data-k="vr">' + S.co.rates.map(function (r) { return opt(r, r + '%', it.vr); }).join('') + '</select></td><td><select data-k="item" style="max-width:140px">' + opt('', T('— بلا مخزون —', '— no stock —'), it.item) + S.items.map(function (x) { return opt(x.id, x.n, it.item); }).join('') + '</select></td><td class="n" data-lt>' + m(A.docTotals({ items: [it], incl: d.incl }).total) + '</td><td><button class="btn alt sm" data-del="' + i + '">✕</button></td></tr>'; }).join(''); }
    var canDraft = type === 'inv' || type === 'bill' || type === 'cn' || type === 'dn';
    var acctSel = type === 'bill' || type === 'dn' || type === 'po' ? U.accOpts(['X'], d.acct || S.roles.exp) : U.accOpts(['R'], d.acct || (type === 'cn' ? S.roles.returns : S.roles.sales));
    var html = '<div class="frow">' + U.field('dm-no', T('الرقم', 'Number'), '<input id="dm-no" value="' + esc(d.no) + '">') + U.field('dm-d', T('التاريخ', 'Date'), '<input id="dm-d" type="date" value="' + d.d + '">') + (type === 'qt' ? U.field('dm-due', T('صالح حتى', 'Valid until'), '<input id="dm-due" type="date" value="' + (d.due || '') + '">') : U.field('dm-due', T('تاريخ الاستحقاق', 'Due date'), '<input id="dm-due" type="date" value="' + (d.due || '') + '">') + U.field('dm-pt', T('شروط الدفع', 'Payment terms'), '<select id="dm-pt"><option value="">—</option><option value="0">' + T('فوري', 'Immediate') + '</option><option value="7">7 ' + T('أيام', 'days') + '</option><option value="15">15 ' + T('يومًا', 'days') + '</option><option value="30">30 ' + T('يومًا', 'days') + '</option><option value="45">45 ' + T('يومًا', 'days') + '</option><option value="60">60 ' + T('يومًا', 'days') + '</option><option value="90">90 ' + T('يومًا', 'days') + '</option><option value="eom">' + T('نهاية الشهر', 'End of month') + '</option></select>')) +
      U.field('dm-p', isS ? T('العميل', 'Customer') : T('المورد', 'Supplier'), '<div style="display:flex;gap:4px"><select id="dm-p" style="flex:1">' + U.partyOpts(kind, d.party) + '</select><button class="btn alt sm" id="dm-np">＋</button></div>') + U.field('dm-c', T('العملة', 'Currency'), '<select id="dm-c">' + U.curOpts(d.cur) + '</select>') + U.field('dm-fx', T('سعر الصرف إلى ', 'Rate to ') + S.co.base, '<input id="dm-fx" type="number" step="any" value="' + d.fx + '">') +
      (((S.ccs || []).length) ? U.field('dm-cc', T('مركز التكلفة / مشروع', 'Cost centre / project'), '<select id="dm-cc">' + opt('', '—', d.cc) + S.ccs.map(function (c) { return opt(c.id, c.n, d.cc); }).join('') + '</select>') : '') + (type === 'bill' ? U.field('dm-ref', T('رقم فاتورة المورد', 'Supplier invoice no.'), '<input id="dm-ref" value="' + esc(d.ref || '') + '">') : '') + U.field('dm-a', type === 'bill' || type === 'dn' || type === 'po' ? T('حساب المصروف الافتراضي', 'Default expense account') : T('حساب الإيراد الافتراضي', 'Default revenue account'), '<select id="dm-a">' + acctSel + '</select>') +
      ((type === 'cn' || type === 'dn') ? U.field('dm-ap', T('تطبيق على فاتورة', 'Apply to document'), '<select id="dm-ap">' + opt('', T('— رصيد مفتوح —', '— open credit —'), d.apply) + S.docs.filter(function (x) { return x.type === (type === 'cn' ? 'inv' : 'bill'); }).map(function (x) { return opt(x.id, x.no + ' — ' + ((A.party(x.party) || {}).n || ''), d.apply); }).join('') + '</select>') : '') +
      '<label class="f"><span><input type="checkbox" id="dm-i"' + (d.incl ? ' checked' : '') + '> ' + T('الأسعار شاملة الضريبة', 'Prices include tax') + '</span></label></div>' +
      '<datalist id="itl">' + S.items.map(function (x) { return '<option value="' + esc(x.n) + '">'; }).join('') + '</datalist><div class="sc"><table class="t"><thead><tr><th>' + T('البيان', 'Description') + '</th><th>' + T('الكمية', 'Qty') + '</th><th>' + T('السعر', 'Price') + '</th><th>%' + T('خصم', 'Disc') + '</th><th>' + T('الضريبة', 'Tax') + '</th><th>' + T('صنف مخزني', 'Stock item') + '</th><th class="n">' + T('الإجمالي', 'Total') + '</th><th></th></tr></thead><tbody id="dm-l">' + lineRows() + '</tbody></table></div><div class="acts"><button class="btn alt sm" id="dm-add">＋ ' + T('سطر', 'Line') + '</button><button class="btn alt sm" id="dm-imp">📎 ' + T('قراءة مستند (ذكي)', 'Read a document (smart)') + '</button><input type="file" id="dm-f" hidden></div>' +
      U.field('dm-n', T('ملاحظات', 'Notes'), '<textarea id="dm-n" rows="2">' + esc(d.notes || '') + '</textarea>') + '<div id="dm-t" class="kpis" style="margin:8px 0;font-weight:700"></div><div class="acts"><button class="btn" id="dm-s">' + (canDraft ? T('تأكيد وحفظ', 'Confirm & save') : T('حفظ', 'Save')) + '</button>' + (canDraft ? '<button class="btn alt" id="dm-sd">' + T('حفظ كمسودة', 'Save as draft') + '</button>' : '') + '<button class="btn alt" id="dm-sp">' + T('حفظ وطباعة', 'Save & print') + '</button>' + (!isNew ? '<button class="btn bad" id="dm-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>';
    var ov = U.modal(A.docTitle(type) + (isNew ? '' : ' ' + d.no) + (d.draft ? ' <span class="pill warn">' + T('مسودة', 'Draft') + '</span>' : ''), html, { sticky: 1 });
    function tot() { var T0 = A.docTotals(d), fx = +d.fx || 1; $('#dm-t', ov).innerHTML = T('قبل الضريبة', 'Net') + ': ' + m(T0.net) + ' &nbsp;|&nbsp; ' + T('الضريبة', 'Tax') + ': ' + m(T0.tax) + ' &nbsp;|&nbsp; <span style="font-size:1.1rem">' + T('الإجمالي', 'Total') + ': ' + m(T0.total) + ' ' + d.cur + '</span>' + (d.cur !== S.co.base ? ' &nbsp;≈ ' + m(T0.total * fx) + ' ' + S.co.base : ''); }
    function redraw() { $('#dm-l', ov).innerHTML = lineRows(); tot(); }
    $('#dm-l', ov).addEventListener('input', function (e) { var tr = e.target.closest('tr'), i = +tr.dataset.i, k = e.target.dataset.k; if (!k) return; var v = e.target.value; d.items[i][k] = (k === 'n' || k === 'item') ? v : U.num(v); if (k === 'n') { var it = S.items.find(function (x) { return x.n === v; }); if (it) { d.items[i].item = it.id; d.items[i].p = isS ? (U.priceHook ? U.priceHook($('#dm-p', ov).value, it) : it.price || 0) : it.cost || d.items[i].p; if (it.vr != null) d.items[i].vr = it.vr; redraw(); return; } } $('[data-lt]', tr).textContent = m(A.docTotals({ items: [d.items[i]], incl: d.incl }).total); tot(); });
    $('#dm-l', ov).addEventListener('change', function (e) { var k = e.target.dataset.k; if (k === 'item' || k === 'vr') { var tr = e.target.closest('tr'), i = +tr.dataset.i; d.items[i][k] = k === 'vr' ? U.num(e.target.value) : e.target.value; if (k === 'item') { var it = S.items.find(function (x) { return x.id === e.target.value; }); if (it) { if (!d.items[i].n) d.items[i].n = it.n; d.items[i].p = isS ? (U.priceHook ? U.priceHook($('#dm-p', ov).value, it) : it.price || 0) : it.cost || d.items[i].p; if (it.vr != null) d.items[i].vr = it.vr; } } redraw(); } });
    $('#dm-l', ov).addEventListener('click', function (e) { var b = e.target.closest('[data-del]'); if (!b) return; d.items.splice(+b.dataset.del, 1); if (!d.items.length) d.items.push({ n: '', q: 1, p: 0, vr: r0 }); redraw(); });
    $('#dm-add', ov).onclick = function () { d.items.push({ n: '', q: 1, p: 0, vr: r0 }); redraw(); };
    $('#dm-i', ov).onchange = function () { d.incl = this.checked; redraw(); };
    function fxAuto() { d.cur = $('#dm-c', ov).value; d.fx = d.cur === S.co.base ? 1 : A.rate(d.cur, S.co.base); $('#dm-fx', ov).value = d.fx; tot(); }
    $('#dm-c', ov).onchange = fxAuto; $('#dm-fx', ov).oninput = function () { d.fx = U.num(this.value) || 1; tot(); };
    $('#dm-p', ov).onchange = function () { var p = A.party(this.value); if (p && p.terms && isNew && type !== 'qt' && !$('#dm-due', ov).value) { $('#dm-due', ov).value = A.addDays($('#dm-d', ov).value, p.terms); } };
    $('#dm-d', ov).onchange = function () { var p = A.party($('#dm-p', ov).value); if (p && p.terms && type !== 'qt') $('#dm-due', ov).value = A.addDays(this.value, p.terms); };
    if ($('#dm-pt', ov)) $('#dm-pt', ov).onchange = function () { var v = this.value, dd = $('#dm-d', ov).value || A.today(); if (v === '') return; $('#dm-due', ov).value = v === 'eom' ? A.monthEnd(dd.slice(0, 7)) : A.addDays(dd, +v); };
    $('#dm-np', ov).onclick = function () { U.partyModal(kind, null, function (p) { $('#dm-p', ov).innerHTML = U.partyOpts(kind, p.id); U.toast('✓'); }); };
    $('#dm-imp', ov).onclick = function () { $('#dm-f', ov).click(); };
    $('#dm-f', ov).onchange = function () { var f = this.files[0]; if (!f) return; U.readDocItems(f, 'iv', function (items, msg) { if (!items.length) return U.toast(msg || T('لم أجد أصنافًا', 'No items found')); if (d.items.length === 1 && !d.items[0].n && !d.items[0].p) d.items = []; items.forEach(function (x) { var it = S.items.find(function (y) { return (x.c && y.code && y.code.toLowerCase() === x.c.toLowerCase()) || y.n === x.n; }); d.items.push({ n: x.n, q: x.q, p: x.p == null ? (x.t && x.q ? x.t / x.q : 0) : x.p, vr: r0, item: it ? it.id : '' }); }); redraw(); U.toast('✓ ' + items.length + ' ' + T('صنف', 'items') + (msg ? ' — ' + msg : '')); }); };
    function save(print) {
      try {
        d.no = $('#dm-no', ov).value.trim() || d.no; d.d = $('#dm-d', ov).value; d.due = $('#dm-due', ov).value; d.party = $('#dm-p', ov).value; d.cur = $('#dm-c', ov).value; d.fx = U.num($('#dm-fx', ov).value) || 1; d.acct = $('#dm-a', ov).value; d.notes = $('#dm-n', ov).value; if ($('#dm-ref', ov)) d.ref = $('#dm-ref', ov).value; if ($('#dm-cc', ov)) d.cc = $('#dm-cc', ov).value; if ($('#dm-ap', ov)) d.apply = $('#dm-ap', ov).value;
        if (!d.d) throw new Error(T('أدخل التاريخ', 'Enter a date')); if (!d.party && type !== 'qt') throw new Error(T('اختر ' + (isS ? 'العميل' : 'المورد'), 'Select a ' + (isS ? 'customer' : 'supplier')));
        d.items = d.items.filter(function (x) { return (x.n || x.item) || (+x.p) || false; }); if (!d.items.length) throw new Error(T('أضف سطرًا واحدًا على الأقل', 'Add at least one line'));
        if (!A.isDraft(d) && (A.locked(d.d) || (ex && A.locked(ex.d)))) throw new Error(T('الفترة مقفلة حتى ', 'Period locked until ') + S.lock);
        if (isNew) { if (d.no === A.peekNo(type, PRE[type])) A.nextNo(type, PRE[type]); S.docs.push(d); if (d.fromQ) { var q = A.doc(d.fromQ); if (q) { q.conv = d.id; if (U.afterConv) U.afterConv(q, d); } } } else { var i = S.docs.findIndex(function (x) { return x.id === d.id; }); S.docs[i] = d; }
        d.items.forEach(function (x) { if (x.item && !x.n) x.n = (S.items.find(function (y) { return y.id === x.item; }) || {}).n; });
        A.mutate('doc ' + d.no); U.close(); U.render(); U.toast('✓ ' + T('تم الحفظ', 'Saved')); if (print) U.print(A.docTitle(type) + ' ' + d.no, U.docHTML(d, true));
      } catch (e) { U.err(e); }
    }
    $('#dm-s', ov).onclick = function () { d.draft = false; save(); }; $('#dm-sp', ov).onclick = function () { d.draft = false; save(true); }; if ($('#dm-sd', ov)) $('#dm-sd', ov).onclick = function () { if (ex && !d.draft) { var used = S.pays.some(function (p) { return (p.alloc || []).some(function (a) { return a.doc === d.id; }); }); if (used) return U.err(T('عليه دفعات — فكّ التسوية أولًا', 'Has payments — unapply them first')); } d.draft = true; save(); };
    if (!isNew) $('#dm-x', ov).onclick = function () { U.confirm(T('حذف هذا المستند وكل ما يرتبط به من قيود؟', 'Delete this document and its entries?'), function () { if (A.locked(ex.d)) return U.err(T('الفترة مقفلة', 'Period locked')); S.docs = S.docs.filter(function (x) { return x.id !== d.id; }); S.pays.forEach(function (p) { p.alloc = (p.alloc || []).filter(function (a) { return a.doc !== d.id; }); }); S.docs.forEach(function (x) { if (x.apply === d.id) x.apply = ''; }); A.mutate('del doc ' + d.no); U.close(); U.render(); }); };
    tot(); return ov;
  };
  /* smart reading of external documents -> items */
  U.readDocItems = function (f, kind, cb) {
    var ext = (f.name.match(/\.([a-z0-9]+)$/i) || [])[1] || '';
    function done(S, name) { cb(S.items, S.items.length ? (S.diag && S.diag.header ? '' : T('اكتُشفت الأعمدة تلقائيًا', 'Columns auto-detected')) : T('لم أجد أصنافًا في «' + name + '»', 'No items found in "' + name + '"')); }
    if (!g.DocSmart) return cb([], T('القارئ الذكي غير محمّل', 'Smart reader not loaded'));
    g.DocSmart.readSheets(f).then(function (sh) {
      if (sh) { var B = g.DocSmart.bestSheet(sh, kind); if (B) return done(B.res, f.name); return cb([], T('الملف فارغ', 'Empty file')); }
      if (g.CVImport) return g.CVImport.read(f).then(function (r) { var rows = (r.text || '').split('\n').filter(function (x) { return x.trim(); }).map(function (x) { return x.indexOf('|') >= 0 ? x.split('|').map(function (y) { return y.trim(); }) : x.split(/\t|\s{2,}/).map(function (y) { return y.trim(); }); }); done(g.DocSmart.extract(rows, kind), f.name); });
      cb([], T('نوع الملف غير مدعوم', 'Unsupported file type'));
    }).catch(function (e) { cb([], e && e.message || String(e)); });
  };
  U.acts.impdoc = function (el) { var t0 = el.dataset.t, inp = document.createElement('input'); inp.type = 'file'; inp.onchange = function () { var f = inp.files[0]; if (!f) return; var ov = U.docModal(t0); setTimeout(function () { var fi = $('#dm-f', ov); var dt = new DataTransfer(); dt.items.add(f); fi.files = dt.files; fi.dispatchEvent(new Event('change')); }, 30); }; inp.click(); };

  /* ---------- vouchers ---------- */
  U.views.vouchers = function () {
    var S = A.S, k = U.sub.vouchers || 'rec', list = S.pays.filter(function (p) { return p.type === k; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    return '<h2 class="vt">' + T('سندات القبض والصرف', 'Receipt & payment vouchers') + '</h2>' + tabs([['rec', T('سندات القبض', 'Receipts')], ['pay', T('سندات الصرف', 'Payments')]], k) + '<div class="acts"><button class="btn" data-act="newpay" data-t="' + k + '">+ ' + (k === 'rec' ? T('سند قبض', 'Receipt') : T('سند صرف', 'Payment')) + '</button><button class="btn alt" data-act="go" data-v="tools" data-s="receipt-payment-voucher">🖨 ' + T('قوالب السندات المصممة', 'Designed voucher templates') + '</button></div>' +
      U.table([T('الرقم', 'No.'), T('التاريخ', 'Date'), T('الجهة / البيان', 'Party / description'), T('المبلغ', 'Amount'), T('الحساب', 'Account'), ''], list.map(function (p) { var pa = A.party(p.party); return [esc(p.no), p.d, esc(pa ? pa.n : (p.desc || A.aname(p.acct2))), m(p.amt) + ' ' + p.cur, esc(A.aname(p.acct)), '<button class="btn alt sm" data-act="prtpay" data-id="' + p.id + '">🖨</button> <button class="btn alt sm" data-act="editpay" data-id="' + p.id + '">✎</button>']; }), { n: [3] });
  };
  U.acts.newpay = function (el) { U.payModal(el.dataset.t); };
  U.acts.editpay = function (el) { U.payModal(null, null, el.dataset.id); };
  U.acts.prtpay = function (el) {
    var p = A.S.pays.find(function (x) { return x.id === el.dataset.id; }), pa = A.party(p.party), rec = p.type === 'rec';
    U.print(rec ? T('سند قبض', 'Receipt voucher') : T('سند صرف', 'Payment voucher'), U.letterhead() + '<div class="big" style="text-align:center;font-weight:800;font-size:1.4rem">' + (rec ? T('سند قبض', 'RECEIPT VOUCHER') : T('سند صرف', 'PAYMENT VOUCHER')) + '</div><table><tr><td>' + T('الرقم', 'No.') + ': <b>' + esc(p.no) + '</b></td><td>' + T('التاريخ', 'Date') + ': ' + p.d + '</td><td>' + T('المبلغ', 'Amount') + ': <b>' + m(p.amt) + ' ' + p.cur + '</b></td></tr></table><div class="box">' + (rec ? T('استلمنا من: ', 'Received from: ') : T('صرفنا إلى: ', 'Paid to: ')) + '<b>' + esc(pa ? pa.n : '') + '</b><br>' + T('مبلغ وقدره: ', 'The sum of: ') + '<b>' + U.words(p.amt, p.cur) + '</b><br>' + T('وذلك عن: ', 'For: ') + esc(p.desc || ((p.alloc || []).map(function (a) { return A.doc(a.doc).no; }).join(', '))) + '<br>' + T('طريقة الدفع: ', 'Method: ') + esc(p.method || A.aname(p.acct)) + (p.ref ? ' — ' + esc(p.ref) : '') + '</div><div class="sig"><div>' + T('المستلم', 'Receiver') + '</div><div>' + T('المحاسب', 'Accountant') + '</div><div>' + T('المدير', 'Manager') + '</div></div>');
  };
  U.payModal = function (type, pre, id) {
    var S = A.S, ex = id ? S.pays.find(function (x) { return x.id === id; }) : null, rec;
    var p = ex ? JSON.parse(JSON.stringify(ex)) : { id: A.uid(), type: type, no: '', d: A.today(), party: '', cur: S.co.base, fx: 1, amt: 0, acct: S.roles.bank, alloc: [], method: '', ref: '', desc: '', acct2: '' };
    if (pre) { for (var k in pre) p[k] = pre[k]; } rec = p.type === 'rec'; var isNew = !ex; if (!p.no) p.no = A.peekNo(rec ? 'rec' : 'pay', rec ? 'RV-' : 'PV-');
    if (pre && pre.doc) { var dd = A.doc(pre.doc), st = A.docState(dd.id); p.cur = dd.cur; p.fx = dd.fx; p.amt = st.remFc; p.alloc = [{ doc: dd.id, amt: st.remFc }]; p.desc = dd.no; }
    var ov = U.modal(rec ? T('سند قبض', 'Receipt voucher') : T('سند صرف', 'Payment voucher'), '<div class="frow">' + U.field('pm-no', T('الرقم', 'No.'), '<input id="pm-no" value="' + esc(p.no) + '">') + U.field('pm-d', T('التاريخ', 'Date'), '<input id="pm-d" type="date" value="' + p.d + '">') + U.field('pm-p', rec ? T('العميل (اختياري)', 'Customer (optional)') : T('المورد (اختياري)', 'Supplier (optional)'), '<select id="pm-p">' + U.partyOpts(rec ? 'c' : 's', p.party) + '</select>') + U.field('pm-a2', T('الحساب المقابل (عند عدم اختيار جهة)', 'Counter account (when no party)'), '<select id="pm-a2">' + U.accOpts(null, p.acct2 || (rec ? S.roles.other : S.roles.exp)) + '</select>') + U.field('pm-c', T('العملة', 'Currency'), '<select id="pm-c">' + U.curOpts(p.cur) + '</select>') + U.field('pm-fx', T('سعر الصرف', 'Rate'), '<input id="pm-fx" type="number" step="any" value="' + p.fx + '">') + U.field('pm-amt', T('المبلغ', 'Amount'), '<input id="pm-amt" type="number" step="any" value="' + p.amt + '">') + U.field('pm-ac', rec ? T('إيداع في', 'Deposit to') : T('الدفع من', 'Pay from'), '<select id="pm-ac">' + U.cashOpts(p.acct) + '</select>') + U.field('pm-m', T('طريقة الدفع / المرجع', 'Method / reference'), '<input id="pm-m" value="' + esc(p.method || '') + '">') + U.field('pm-de', T('البيان', 'Description'), '<input id="pm-de" value="' + esc(p.desc || '') + '">', 'full') + '</div><div id="pm-al"></div><div class="acts"><button class="btn" id="pm-s">' + T('حفظ', 'Save') + '</button><button class="btn alt" id="pm-sp">' + T('حفظ وطباعة', 'Save & print') + '</button>' + (!isNew ? '<button class="btn bad" id="pm-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', { sticky: 1 });
    function allocUI() {
      var party = $('#pm-p', ov).value, cur = $('#pm-c', ov).value; if (!party) { $('#pm-al', ov).innerHTML = ''; return; }
      var docs = A.openDocs(rec ? 'ar' : 'ap', party).filter(function (o) { return o.d.cur === cur && (o.d.type === 'inv' || o.d.type === 'bill') || (ex && (p.alloc || []).some(function (a) { return a.doc === o.d.id; })); });
      (p.alloc || []).forEach(function (a) { var d0 = A.doc(a.doc); if (d0.id && !docs.some(function (o) { return o.d.id === d0.id; })) docs.push({ d: d0, s: A.docState(d0.id) }); });
      $('#pm-al', ov).innerHTML = '<h3>' + T('توزيع على الفواتير', 'Allocate to documents') + '</h3><div class="acts"><button class="btn alt sm" id="pm-fifo">' + T('توزيع تلقائي (الأقدم أولًا)', 'Auto-allocate (oldest first)') + '</button></div>' + U.table([T('المستند', 'Document'), T('التاريخ', 'Date'), T('المتبقي', 'Remaining'), T('المخصّص', 'Allocated')], docs.map(function (o) { var cur0 = (p.alloc || []).filter(function (a) { return a.doc === o.d.id; })[0], rem = o.s.remFc + (ex && cur0 ? cur0.amt : 0); return [esc(o.d.no), o.d.d, m(rem), '<input type="number" step="any" data-doc="' + o.d.id + '" data-rem="' + rem + '" value="' + (cur0 ? cur0.amt : 0) + '" style="width:110px">']; }), { n: [2, 3] }) + '<p class="hint" id="pm-un"></p>';
      sum();
    }
    function sum() { var amt = U.num($('#pm-amt', ov).value), al = 0; $$('[data-doc]', ov).forEach(function (i) { al += U.num(i.value); }); var u = $('#pm-un', ov); if (u) u.textContent = T('غير موزّع (دفعة مقدمة على الحساب): ', 'Unallocated (advance on account): ') + m(Math.max(0, amt - al)) + (al > amt + 1e-9 ? ' ⚠ ' + T('التوزيع أكبر من المبلغ', 'allocation exceeds amount') : ''); }
    $('#pm-p', ov).onchange = function () { p.alloc = []; allocUI(); }; $('#pm-c', ov).onchange = function () { var c = this.value; $('#pm-fx', ov).value = c === S.co.base ? 1 : A.rate(c, S.co.base); p.alloc = []; allocUI(); };
    $('#pm-amt', ov).oninput = sum; ov.addEventListener('input', function (e) { if (e.target.dataset && e.target.dataset.doc) sum(); });
    ov.addEventListener('click', function (e) { if (e.target.id !== 'pm-fifo') return; var left = U.num($('#pm-amt', ov).value); $$('[data-doc]', ov).forEach(function (i) { var rem = +i.dataset.rem, a = Math.min(rem, left); i.value = a > 0 ? a : 0; left -= a > 0 ? a : 0; }); sum(); });
    function save(print) {
      try {
        p.no = $('#pm-no', ov).value.trim() || p.no; p.d = $('#pm-d', ov).value; p.party = $('#pm-p', ov).value; p.acct2 = $('#pm-a2', ov).value; p.cur = $('#pm-c', ov).value; p.fx = U.num($('#pm-fx', ov).value) || 1; p.amt = A.r(U.num($('#pm-amt', ov).value), 4); p.acct = $('#pm-ac', ov).value; p.method = $('#pm-m', ov).value; p.desc = $('#pm-de', ov).value;
        if (!(p.amt > 0)) throw new Error(T('أدخل المبلغ', 'Enter an amount')); if (A.locked(p.d) || (ex && A.locked(ex.d))) throw new Error(T('الفترة مقفلة', 'Period locked'));
        p.alloc = $$('[data-doc]', ov).map(function (i) { return { doc: i.dataset.doc, amt: Math.min(U.num(i.value), +i.dataset.rem) }; }).filter(function (a) { return a.amt > 0; }); var al = 0; p.alloc.forEach(function (a) { al += a.amt; }); if (al > p.amt + 1e-9) throw new Error(T('التوزيع أكبر من المبلغ', 'Allocation exceeds amount'));
        if (!p.party) p.alloc = [];
        if (isNew) { if (p.no === A.peekNo(rec ? 'rec' : 'pay', rec ? 'RV-' : 'PV-')) A.nextNo(rec ? 'rec' : 'pay', rec ? 'RV-' : 'PV-'); S.pays.push(p); } else { S.pays[S.pays.findIndex(function (x) { return x.id === p.id; })] = p; }
        A.mutate('voucher ' + p.no); U.close(); U.render(); U.toast('✓'); if (print) U.acts.prtpay({ dataset: { id: p.id } });
      } catch (e) { U.err(e); }
    }
    $('#pm-s', ov).onclick = function () { save(); }; $('#pm-sp', ov).onclick = function () { save(true); };
    if (!isNew) $('#pm-x', ov).onclick = function () { U.confirm(T('حذف السند؟', 'Delete voucher?'), function () { if (A.locked(ex.d)) return U.err(T('الفترة مقفلة', 'Period locked')); S.pays = S.pays.filter(function (x) { return x.id !== p.id; }); A.mutate('del voucher'); U.close(); U.render(); }); };
    allocUI(); return ov;
  };

  /* ---------- smart entry (natural language) ---------- */
  U.acts.nl = function () {
    var txt = $('#nl').value.trim(); if (!txt) return U.toast(T('اكتب العملية أولًا', 'Type a transaction first'));
    var r = A.parseNL(txt), S = A.S, kinds = [['expense', T('مصروف', 'Expense')], ['bill', T('فاتورة مشتريات', 'Purchase bill')], ['invoice', T('فاتورة مبيعات', 'Sales invoice')], ['receipt', T('سند قبض', 'Receipt')], ['payment', T('سند صرف', 'Payment')]];
    var ov = U.modal('✨ ' + T('تأكيد الإدخال الذكي', 'Confirm smart entry'), '<p class="hint">' + esc(txt) + '</p><div class="frow">' + U.field('nl-k', T('نوع العملية', 'Type'), '<select id="nl-k">' + kinds.map(function (k) { return opt(k[0], k[1], r.kind); }).join('') + '</select>') + U.field('nl-d', T('التاريخ', 'Date'), '<input id="nl-d" type="date" value="' + r.date + '">') + U.field('nl-a', T('المبلغ', 'Amount'), '<input id="nl-a" type="number" step="any" value="' + r.amount + '">') + U.field('nl-c', T('العملة', 'Currency'), '<select id="nl-c">' + U.curOpts(r.cur) + '</select>') + U.field('nl-p', T('الجهة (عميل/مورد)', 'Party'), '<input id="nl-p" list="nl-pl" value="' + esc(r.party) + '"><datalist id="nl-pl">' + S.parties.map(function (p) { return '<option value="' + esc(p.n) + '">'; }).join('') + '</datalist>') + U.field('nl-x', T('الحساب (للمصروف/المشتريات)', 'Account (expense/purchase)'), '<select id="nl-x">' + U.accOpts(['X'], r.acct || S.roles.exp) + '</select>') + U.field('nl-b', T('الدفع من/إلى', 'Cash/bank'), '<select id="nl-b">' + U.cashOpts(r.pay === 'bank' ? S.roles.bank : S.roles.cash) + '</select>') + '<label class="f"><span><input type="checkbox" id="nl-t"' + (r.taxed ? ' checked' : '') + '> ' + T('المبلغ شامل الضريبة', 'Amount includes tax') + '</span></label><label class="f"><span><input type="checkbox" id="nl-s"' + (r.kind === 'expense' ? ' checked' : '') + '> ' + T('مدفوع/مقبوض فورًا', 'Settled immediately') + '</span></label></div><div class="acts"><button class="btn" id="nl-ok">' + T('تسجيل', 'Post') + '</button></div><p class="hint">' + T('سيتعلّم النظام تصنيفك لهذا البيان في المرات القادمة.', 'The system will learn your categorisation for next time.') + '</p>', { sticky: 1 });
    $('#nl-ok', ov).onclick = function () {
      try {
        var kd = $('#nl-k', ov).value, d = $('#nl-d', ov).value, amt = U.num($('#nl-a', ov).value), cur = $('#nl-c', ov).value, pn = $('#nl-p', ov).value.trim(), acct = $('#nl-x', ov).value, bank = $('#nl-b', ov).value, incl = $('#nl-t', ov).checked, settle = $('#nl-s', ov).checked, fx = cur === S.co.base ? 1 : A.rate(cur, S.co.base), r0 = S.co.rates[0];
        if (!(amt > 0)) throw new Error(T('أدخل المبلغ', 'Enter amount'));
        var party = null; if (pn) { party = S.parties.find(function (p) { return p.n === pn; }); if (!party) { party = { id: A.uid(), n: pn, k: (kd === 'bill' || kd === 'payment' ? 's' : 'c') }; S.parties.push(party); } }
        if (kd === 'expense') {
          var vr = incl ? r0 : 0, net = incl ? amt / (1 + vr / 100) : amt, tx = amt - net, lines = [{ a: acct, dr: A.r(net * fx), cr: 0 }]; if (tx > 0) lines.push({ a: S.roles.taxIn, dr: A.r(tx * fx), cr: 0 }); var tot = lines.reduce(function (p, l) { return p + l.dr; }, 0); lines.push({ a: bank, dr: 0, cr: A.r(tot) }); A.addJE({ d: d, desc: txt, src: 'expense', lines: lines });
        } else if (kd === 'bill' || kd === 'invoice') {
          if (!party) throw new Error(T('اكتب اسم الجهة', 'Enter the party name'));
          var dc = { id: A.uid(), type: kd === 'bill' ? 'bill' : 'inv', no: A.nextNo(kd === 'bill' ? 'bill' : 'inv', kd === 'bill' ? 'BILL-' : 'INV-'), d: d, due: A.addDays(d, party.terms || 0), party: party.id, cur: cur, fx: fx, incl: incl, acct: kd === 'bill' ? acct : S.roles.sales, items: [{ n: txt.slice(0, 80), q: 1, p: amt, vr: r0 }] }; if (A.locked(d)) throw new Error(T('الفترة مقفلة', 'Period locked')); S.docs.push(dc);
          if (settle) { var st = A.docTotals(dc).total; S.pays.push({ id: A.uid(), type: kd === 'bill' ? 'pay' : 'rec', no: A.nextNo(kd === 'bill' ? 'pay' : 'rec', kd === 'bill' ? 'PV-' : 'RV-'), d: d, party: party.id, cur: cur, fx: fx, amt: st, acct: bank, alloc: [{ doc: dc.id, amt: st }] }); } A.mutate('nl doc');
        } else {
          if (!party) throw new Error(T('اكتب اسم الجهة', 'Enter the party name')); var rc = kd === 'receipt', left = amt, al = [];
          A.openDocs(rc ? 'ar' : 'ap', party.id).forEach(function (o) { if (left <= 0 || o.d.cur !== cur || (o.d.type !== 'inv' && o.d.type !== 'bill')) return; var a = Math.min(left, o.s.remFc); al.push({ doc: o.d.id, amt: a }); left -= a; });
          if (A.locked(d)) throw new Error(T('الفترة مقفلة', 'Period locked')); S.pays.push({ id: A.uid(), type: rc ? 'rec' : 'pay', no: A.nextNo(rc ? 'rec' : 'pay', rc ? 'RV-' : 'PV-'), d: d, party: party.id, cur: cur, fx: fx, amt: amt, acct: bank, alloc: al, desc: txt }); A.mutate('nl pay');
        }
        if (kd === 'expense' || kd === 'bill') A.learn(txt, acct);
        U.close(); $('#nl').value = ''; U.render(); U.toast('✓ ' + T('تم التسجيل', 'Posted'));
      } catch (e) { U.err(e); }
    };
  };
  U.acts.newexp = function () { $('#nl').focus(); U.toast(T('اكتب المصروف في الشريط العلوي ثم اضغط إدخال ذكي', 'Type the expense in the top bar and press Smart entry')); };

  /* ---------- boot ---------- */
  U.boot = function () {
    var cos = A.companies(), cur = A.ls('acs:cur');
    if (!cos.length) { U.onboard(false); return; }
    if (!A.load(cur) && !A.load(cos[0].id)) { U.onboard(false); return; }
    var h = (location.hash || '').replace('#', '').split('/'); if (h[0] && (U.views[h[0]] || h[0] === 'tools')) { U.cur = h[0]; if (h[1]) U.sub[h[0]] = h[1]; }
    U.render();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(U.boot, 0); }); else setTimeout(U.boot, 0);
})(window);
