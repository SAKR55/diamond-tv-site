/* DIAMOND Accounting System — core (data, posting engine, reports, smart helpers). window.ACS */
(function (g) {
  'use strict';
  var ACS = g.ACS = { ver: 0, L: 'ar' };
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  ACS.uid = uid;
  ACS.t = function (a, e) { return ACS.L === 'en' ? e : a; };
  var _m = {};
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { if (v === undefined) return _m[k] || null; _m[k] = v; } }
  ACS.ls = ls;

  /* ---------- reference data ---------- */
  ACS.COUNTRIES = {
    SA: { ar: 'السعودية', en: 'Saudi Arabia', cur: 'SAR', tax: ['ضريبة القيمة المضافة', 'VAT'], rates: [15, 0], id: ['الرقم الضريبي', 'VAT No.'], fy: 1, qr: 1 },
    AE: { ar: 'الإمارات', en: 'UAE', cur: 'AED', tax: ['ضريبة القيمة المضافة', 'VAT'], rates: [5, 0], id: ['الرقم الضريبي (TRN)', 'TRN'], fy: 1 },
    EG: { ar: 'مصر', en: 'Egypt', cur: 'EGP', tax: ['ضريبة القيمة المضافة', 'VAT'], rates: [14, 5, 0], id: ['الرقم الضريبي', 'Tax ID'], fy: 7 },
    KW: { ar: 'الكويت', en: 'Kuwait', cur: 'KWD', tax: ['ضريبة', 'Tax'], rates: [0], id: ['رقم السجل', 'Reg. No.'], fy: 1 },
    BH: { ar: 'البحرين', en: 'Bahrain', cur: 'BHD', tax: ['ضريبة القيمة المضافة', 'VAT'], rates: [10, 0], id: ['الرقم الضريبي', 'VAT No.'], fy: 1 },
    OM: { ar: 'عُمان', en: 'Oman', cur: 'OMR', tax: ['ضريبة القيمة المضافة', 'VAT'], rates: [5, 0], id: ['الرقم الضريبي', 'VAT No.'], fy: 1 },
    QA: { ar: 'قطر', en: 'Qatar', cur: 'QAR', tax: ['ضريبة', 'Tax'], rates: [0], id: ['رقم السجل', 'Reg. No.'], fy: 1 },
    JO: { ar: 'الأردن', en: 'Jordan', cur: 'JOD', tax: ['ضريبة المبيعات', 'Sales tax'], rates: [16, 8, 4, 0], id: ['الرقم الضريبي', 'Tax No.'], fy: 1 },
    GB: { ar: 'المملكة المتحدة', en: 'United Kingdom', cur: 'GBP', tax: ['ضريبة القيمة المضافة', 'VAT'], rates: [20, 5, 0], id: ['VAT No.', 'VAT No.'], fy: 4 },
    DE: { ar: 'ألمانيا', en: 'Germany', cur: 'EUR', tax: ['ضريبة القيمة المضافة', 'VAT (MwSt)'], rates: [19, 7, 0], id: ['VAT ID', 'VAT ID'], fy: 1 },
    FR: { ar: 'فرنسا', en: 'France', cur: 'EUR', tax: ['ضريبة القيمة المضافة', 'VAT (TVA)'], rates: [20, 10, 5.5, 0], id: ['VAT ID', 'VAT ID'], fy: 1 },
    TR: { ar: 'تركيا', en: 'Türkiye', cur: 'TRY', tax: ['ضريبة القيمة المضافة', 'VAT (KDV)'], rates: [20, 10, 1, 0], id: ['VKN', 'Tax ID'], fy: 1 },
    IN: { ar: 'الهند', en: 'India', cur: 'INR', tax: ['ضريبة السلع والخدمات', 'GST'], rates: [18, 12, 5, 28, 0], id: ['GSTIN', 'GSTIN'], fy: 4 },
    US: { ar: 'الولايات المتحدة', en: 'United States', cur: 'USD', tax: ['ضريبة المبيعات', 'Sales tax'], rates: [0, 5, 7, 8.25, 10], id: ['EIN', 'EIN'], fy: 1 },
    OT: { ar: 'دولة أخرى', en: 'Other', cur: 'USD', tax: ['الضريبة', 'Tax'], rates: [0, 5, 10, 15, 20], id: ['الرقم الضريبي', 'Tax ID'], fy: 1 }
  };
  /* rate = units per 1 USD (approximate, editable; live refresh button in UI) */
  ACS.CURS = {
    USD: ['دولار أمريكي', 'US Dollar', '$', 2, 1], SAR: ['ريال سعودي', 'Saudi Riyal', 'ر.س', 2, 3.75], AED: ['درهم إماراتي', 'UAE Dirham', 'د.إ', 2, 3.6725],
    KWD: ['دينار كويتي', 'Kuwaiti Dinar', 'د.ك', 3, 0.307], BHD: ['دينار بحريني', 'Bahraini Dinar', 'د.ب', 3, 0.376], OMR: ['ريال عُماني', 'Omani Rial', 'ر.ع', 3, 0.385],
    QAR: ['ريال قطري', 'Qatari Riyal', 'ر.ق', 2, 3.64], JOD: ['دينار أردني', 'Jordanian Dinar', 'د.أ', 3, 0.709], EGP: ['جنيه مصري', 'Egyptian Pound', 'ج.م', 2, 48],
    EUR: ['يورو', 'Euro', '€', 2, 0.92], GBP: ['جنيه إسترليني', 'Pound Sterling', '£', 2, 0.79], TRY: ['ليرة تركية', 'Turkish Lira', '₺', 2, 40],
    INR: ['روبية هندية', 'Indian Rupee', '₹', 2, 84], CNY: ['يوان صيني', 'Chinese Yuan', '¥', 2, 7.2], JPY: ['ين ياباني', 'Japanese Yen', '¥', 0, 150],
    CAD: ['دولار كندي', 'Canadian Dollar', 'C$', 2, 1.38], CHF: ['فرنك سويسري', 'Swiss Franc', 'CHF', 2, 0.88], MAD: ['درهم مغربي', 'Moroccan Dirham', 'د.م', 2, 10]
  };
  /* chart of accounts: code, ar, en, type (A asset, L liability, Q equity, R revenue, X expense), flags */
  var COA = [
    ['1110', 'الصندوق', 'Cash on hand', 'A', 'cash'], ['1111', 'البنك — الحساب الجاري', 'Bank — current account', 'A', 'bank'],
    ['1120', 'العملاء (ذمم مدينة)', 'Accounts receivable', 'A'], ['1130', 'المخزون', 'Inventory', 'A'], ['1140', 'ضريبة المدخلات', 'Input tax (recoverable)', 'A'],
    ['1150', 'مصروفات مدفوعة مقدمًا', 'Prepaid expenses', 'A'], ['1160', 'سلف الموظفين', 'Employee advances', 'A'],
    ['1210', 'الأصول الثابتة (التكلفة)', 'Fixed assets (cost)', 'A'], ['1290', 'مجمع الإهلاك', 'Accumulated depreciation', 'A'],
    ['2110', 'الموردون (ذمم دائنة)', 'Accounts payable', 'L'], ['2120', 'مصروفات مستحقة', 'Accrued expenses', 'L'], ['2130', 'ضريبة المخرجات', 'Output tax', 'L'],
    ['2140', 'ضريبة مستحقة السداد / تسوية', 'Tax payable / settlement', 'L'], ['2150', 'رواتب مستحقة', 'Salaries payable', 'L'], ['2160', 'تأمينات اجتماعية مستحقة', 'Social insurance payable', 'L'],
    ['2170', 'إيرادات مقبوضة مقدمًا', 'Deferred revenue', 'L'], ['2210', 'قروض طويلة الأجل', 'Long-term loans', 'L'], ['2220', 'مخصص نهاية الخدمة', 'End-of-service provision', 'L'],
    ['3100', 'رأس المال', 'Share capital', 'Q'], ['3200', 'الأرباح المبقاة', 'Retained earnings', 'Q'], ['3300', 'مسحوبات المالك', "Owner's drawings", 'Q'],
    ['4100', 'إيرادات المبيعات', 'Sales revenue', 'R'], ['4200', 'مردودات ومسموحات المبيعات', 'Sales returns & allowances', 'R'], ['4300', 'إيرادات أخرى', 'Other income', 'R'], ['4400', 'أرباح (خسائر) فروق العملة', 'Foreign exchange gain (loss)', 'R'],
    ['5100', 'تكلفة البضاعة المباعة', 'Cost of goods sold', 'X'], ['5210', 'رواتب وأجور', 'Salaries & wages', 'X'], ['5220', 'إيجارات', 'Rent', 'X'], ['5230', 'كهرباء وماء واتصالات', 'Utilities & telecom', 'X'],
    ['5240', 'تسويق وإعلان', 'Marketing & advertising', 'X'], ['5250', 'مصروف الإهلاك', 'Depreciation expense', 'X'], ['5260', 'رسوم بنكية', 'Bank charges', 'X'], ['5270', 'سفر ومواصلات ووقود', 'Travel & fuel', 'X'],
    ['5280', 'تأمينات اجتماعية (حصة المنشأة)', 'Employer social insurance', 'X'], ['5290', 'مصروفات عمومية أخرى', 'Other general expenses', 'X'], ['5300', 'فروقات جرد المخزون', 'Inventory adjustments', 'X'],
    ['5310', 'أتعاب مهنية واستشارات', 'Professional fees', 'X'], ['5320', 'صيانة وإصلاح', 'Repairs & maintenance', 'X'], ['5330', 'زكاة وضريبة دخل', 'Zakat & income tax', 'X'],
    ['5340', 'قرطاسية ومستلزمات مكتبية', 'Office supplies', 'X'], ['5350', 'فوائد وأعباء تمويل', 'Interest & finance cost', 'X']
  ];
  var ROLES = { cash: '1110', bank: '1111', ar: '1120', inv: '1130', taxIn: '1140', fa: '1210', accdep: '1290', ap: '2110', taxOut: '2130', taxPay: '2140', salpay: '2150', gosipay: '2160', capital: '3100', re: '3200', draw: '3300', sales: '4100', returns: '4200', other: '4300', fx: '4400', cogs: '5100', salaries: '5210', dep: '5250', gosi: '5280', exp: '5290', stkadj: '5300' };
  var KW = [ /* default smart categorization keywords -> account */
    ['إيجار|ايجار|rent|lease', '5220'], ['كهرباء|ماء|مياه|اتصالات|انترنت|إنترنت|جوال|هاتف|electric|water|internet|phone|utilit', '5230'], ['راتب|رواتب|أجور|اجور|salary|salaries|wage|payroll', '5210'],
    ['إعلان|اعلان|تسويق|حملة|سناب|فيسبوك|جوجل|ads|advert|marketing|campaign', '5240'], ['وقود|بنزين|ديزل|سفر|تذكرة|فندق|مواصلات|اوبر|أوبر|fuel|gas|petrol|travel|flight|hotel|uber|taxi', '5270'],
    ['بنك|رسوم بنكية|عمولة بنك|bank fee|bank charge', '5260'], ['صيانة|اصلاح|إصلاح|repair|maintenance', '5320'], ['محامي|استشار|محاسب|مراجع|أتعاب|legal|consult|audit|accountant|lawyer', '5310'],
    ['قرطاسية|ورق|حبر|مكتب|stationery|office|paper|toner', '5340'], ['زكاة|ضريبة دخل|zakat|income tax', '5330'], ['فائدة|فوائد|قرض|interest|loan', '5350'], ['تأمينات|gosi|social insurance', '5280']
  ];
  ACS.KW = KW;

  /* ---------- state ---------- */
  function blank(name, country) {
    var C = ACS.COUNTRIES[country] || ACS.COUNTRIES.SA, fxr = {};
    Object.keys(ACS.CURS).forEach(function (k) { fxr[k] = ACS.CURS[k][4]; });
    return {
      v: 1, co: { name: name || 'شركتي', country: country, base: C.cur, taxNo: '', addr: '', phone: '', email: '', logo: '', fy: C.fy, rates: C.rates.slice(), dec: ACS.CURS[C.cur][3], inclTax: false, lang: 'ar', bank: '', iban: '' },
      accts: COA.map(function (a) { return { c: a[0], n: a[1], e: a[2], t: a[3], f: a[4] || '', on: 1 }; }), roles: JSON.parse(JSON.stringify(ROLES)),
      je: [], docs: [], pays: [], parties: [], items: [], stk: [], assets: [], depUpto: '', lock: '', fxr: fxr, rules: [], cleared: {}, seq: {}, log: [], budget: {}, rec: [], ccs: [], whs: [{ id: 'wh1', n: 'المستودع الرئيسي', c: 'WH' }], locs: [{ id: 'l1', wh: 'wh1', n: 'المخزون' }], picks: []
    };
  }
  ACS.blank = blank;
  function idx() { var i = JSON.parse(ls('acs:cos') || '[]'); return i; }
  ACS.companies = idx;
  ACS.create = function (name, country) { var id = uid(), I = idx(); I.push({ id: id, name: name }); ls('acs:cos', JSON.stringify(I)); var S = blank(name, country); ls('acs:d:' + id, JSON.stringify(S)); ls('acs:cur', id); return id; };
  ACS.load = function (id) {
    var raw = ls('acs:d:' + id), S;
    try { S = JSON.parse(raw); } catch (e) { S = null; }
    if (!S) return false;
    var B = blank(S.co && S.co.name, S.co && S.co.country); Object.keys(B).forEach(function (k) { if (S[k] === undefined) S[k] = B[k]; });
    ACS.S = S; ACS.id = id; ls('acs:cur', id); ACS.L = S.co.lang || 'ar'; ACS.ver++; return true;
  };
  ACS.save = function () { try { ls('acs:d:' + ACS.id, JSON.stringify(ACS.S)); } catch (e) { return false; } return true; };
  ACS.mutate = function (what) { ACS.ver++; if (what) { ACS.S.log.unshift({ t: new Date().toISOString(), w: what }); ACS.S.log.length = Math.min(ACS.S.log.length, 300); } ACS.save(); };
  ACS.remove = function (id) { var I = idx().filter(function (c) { return c.id !== id; }); ls('acs:cos', JSON.stringify(I)); try { localStorage.removeItem('acs:d:' + id); } catch (e) { } };
  ACS.exportJSON = function () { return JSON.stringify({ acs: 1, id: ACS.id, data: ACS.S }); };
  ACS.importJSON = function (txt) { var o = JSON.parse(txt); if (!o || !o.data || !o.data.accts) throw new Error('bad'); var id = uid(), I = idx(); I.push({ id: id, name: o.data.co.name + ' (' + ACS.t('مستورد', 'imported') + ')' }); ls('acs:cos', JSON.stringify(I)); ls('acs:d:' + id, JSON.stringify(o.data)); return id; };

  /* ---------- helpers ---------- */
  ACS.dec = function () { return ACS.S ? ACS.S.co.dec : 2; };
  function r(x, d) { d = d == null ? ACS.dec() : d; var m = Math.pow(10, d), v = +x || 0; return Math.round((v + (v >= 0 ? 1e-9 : -1e-9)) * m) / m; }
  ACS.r = r;
  ACS.fmt = function (x, d) { d = d == null ? ACS.dec() : d; x = +x || 0; if (Math.abs(x) < Math.pow(10, -d) / 2) x = 0; return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  ACS.today = function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  function dt(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2] || 1); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  ACS.iso = iso; ACS.dt = dt;
  ACS.addDays = function (s, n) { var d = dt(s); d.setDate(d.getDate() + n); return iso(d); };
  ACS.monthEnd = function (ym) { var p = ym.split('-'); return iso(new Date(+p[0], +p[1], 0)); };
  ACS.daysBetween = function (a, b) { return Math.round((dt(b) - dt(a)) / 864e5); };
  ACS.fyRange = function (y) { var m = ACS.S.co.fy || 1; if (m === 1) return [y + '-01-01', y + '-12-31']; return [y + '-' + ('0' + m).slice(-2) + '-01', ACS.monthEnd((y + 1) + '-' + ('0' + (m - 1)).slice(-2))]; };
  ACS.fyOf = function (d) { var m = ACS.S.co.fy || 1, p = d.split('-'); return m === 1 ? +p[0] : (+p[1] >= m ? +p[0] : +p[0] - 1); };
  ACS.acct = function (c) { var a = ACS.S.accts.find(function (x) { return x.c === c; }); return a; };
  ACS.aname = function (c) { var a = ACS.acct(c); return a ? (ACS.L === 'en' ? a.e || a.n : a.n) : c; };
  ACS.R = function (k) { return ACS.S.roles[k]; };
  ACS.rate = function (cur, to, d) { var f = ACS.S.fxr; to = to || ACS.S.co.base; if (cur === to) return 1; return r((f[to] || 1) / (f[cur] || 1), 6); };
  ACS.curName = function (c) { var x = ACS.CURS[c]; return x ? x[ACS.L === 'en' ? 1 : 0] : c; };
  ACS.party = function (id) { return ACS.S.parties.find(function (p) { return p.id === id; }); };
  ACS.nextNo = function (kind, pre) { var s = ACS.S.seq; s[kind] = (s[kind] || 0) + 1; return pre + String(s[kind]).padStart(4, '0'); };
  ACS.peekNo = function (kind, pre) { return pre + String((ACS.S.seq[kind] || 0) + 1).padStart(4, '0'); };
  ACS.locked = function (d) { return !!(ACS.S.lock && d <= ACS.S.lock); };

  /* ---------- document math ---------- */
  function docTotals(d) {
    var incl = !!d.incl, net = 0, tax = 0, lines = [];
    (d.items || []).forEach(function (it) {
      var q = +it.q || 0, p = +it.p || 0, ds = +it.ds || 0, vr = it.vr == null ? 0 : +it.vr, gross = q * p * (1 - ds / 100), n, t;
      if (incl) { n = gross / (1 + vr / 100); t = gross - n; } else { n = gross; t = gross * vr / 100; }
      n = r(n, 4); t = r(t, 4); net += n; tax += t;
      lines.push({ n: n, t: t, vr: vr, q: q, item: it.item || '', acct: it.acct || '', d: it.d || it.n || '' });
    });
    net = r(net); tax = r(tax);
    return { net: net, tax: tax, total: r(net + tax), lines: lines };
  }
  ACS.docTotals = docTotals;

  /* ---------- derived journal ---------- */
  var cache = { ver: -1, all: null, idx: null, ds: null, sk: null };
  function L(a, dr, cr, x) { var o = { a: a, dr: dr > 0 ? dr : 0, cr: cr > 0 ? cr : 0 }; if (x) for (var k in x) o[k] = x[k]; return o; }
  function pushJ(out, j) { j.lines = j.lines.filter(function (l) { return l.dr > 0 || l.cr > 0; }); if (j.lines.length) out.push(j); }
  function build() {
    var S = ACS.S, R = S.roles, out = [], dec = S.co.dec, DS = {}, SK = {}, ev = [];
    S.je.forEach(function (j, i) { out.push({ id: j.id, no: j.no, d: j.d, desc: j.desc, ref: j.ref, src: j.src || 'manual', lines: j.cc ? j.lines.map(function (l) { return l.cc ? l : Object.assign({ cc: j.cc }, l); }) : j.lines, o: 0 }); });
    S.docs.forEach(function (d, i) { if (!ACS.isDraft(d)) ev.push({ k: 'doc', d: d.d, o: 1, i: i, x: d }); });
    S.pays.forEach(function (p, i) { ev.push({ k: 'pay', d: p.d, o: 2, i: i, x: p }); });
    S.stk.forEach(function (s, i) { ev.push({ k: 'stk', d: s.d, o: 1, i: i, x: s }); });
    S.assets.forEach(function (a, i) { ev.push({ k: 'asset', d: a.d, o: 1, i: i, x: a }); if (a.disp && a.disp.d) ev.push({ k: 'disp', d: a.disp.d, o: 3, i: i, x: a }); });
    ev.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.o - b.o || a.i - b.i; });
    function sk(id) { return SK[id] || (SK[id] = { q: 0, v: 0 }); }
    function avg(id) { var s = sk(id); if (s.q > 1e-9) return s.v / s.q; var it = S.items.find(function (x) { return x.id === id; }); return it ? (+it.cost || 0) : 0; }
    var depAcc = {}; /* asset id -> posted accumulated */
    ev.forEach(function (e) {
      var x = e.x;
      if (e.k === 'doc') {
        var T = docTotals(x), fx = +x.fx || 1, nb = r(T.net * fx), tb = r(T.tax * fx), tot = r(nb + tb), lb = [], acc = 0;
        T.lines.forEach(function (l, i) { var v = i === T.lines.length - 1 ? r(nb - acc) : r(l.n * fx); acc += v; lb.push(v); });
        DS[x.id] = { remFc: T.total, remB: tot, totB: tot, totFc: T.total };
        var j = { id: 'D' + x.id, no: x.no, d: x.d, desc: ACS.docTitle(x.type) + ' ' + x.no + ' — ' + ((ACS.party(x.party) || {}).n || ''), ref: x.no, src: x.type, did: x.id, lines: [], o: e.o }, P = { pid: x.party, did: x.id };
        var rev = {}, ex = {}, cost = 0;
        if (x.type === 'inv') {
          j.lines.push(L(R.ar, tot, 0, P));
          T.lines.forEach(function (l, i) { var a = l.acct || x.acct || R.sales; rev[a] = (rev[a] || 0) + lb[i]; if (l.item && l.q) { var c = r(l.q * avg(l.item)); var s = sk(l.item); s.v -= l.q * avg(l.item); s.q -= l.q; cost += c; } });
          Object.keys(rev).forEach(function (a) { j.lines.push(L(a, 0, rev[a])); }); j.lines.push(L(R.taxOut, 0, tb)); if (cost) { j.lines.push(L(R.cogs, cost, 0)); j.lines.push(L(R.inv, 0, cost)); }
        } else if (x.type === 'bill') {
          T.lines.forEach(function (l, i) { var a = l.item ? R.inv : (l.acct || x.acct || R.exp); ex[a] = (ex[a] || 0) + lb[i]; if (l.item) { var s = sk(l.item); s.q += l.q; s.v += lb[i]; } });
          Object.keys(ex).forEach(function (a) { j.lines.push(L(a, ex[a], 0)); }); j.lines.push(L(R.taxIn, tb, 0)); j.lines.push(L(R.ap, 0, tot, P));
        } else if (x.type === 'cn') {
          T.lines.forEach(function (l, i) { var a = l.acct || x.acct || R.returns; rev[a] = (rev[a] || 0) + lb[i]; if (l.item && l.q) { var av = avg(l.item), c = r(l.q * av), s = sk(l.item); s.q += l.q; s.v += l.q * av; cost += c; } });
          Object.keys(rev).forEach(function (a) { j.lines.push(L(a, rev[a], 0)); }); j.lines.push(L(R.taxOut, tb, 0)); j.lines.push(L(R.ar, 0, tot, P)); if (cost) { j.lines.push(L(R.inv, cost, 0)); j.lines.push(L(R.cogs, 0, cost)); }
        } else if (x.type === 'dn') {
          j.lines.push(L(R.ap, tot, 0, P));
          T.lines.forEach(function (l, i) { var a = l.item ? R.inv : (l.acct || x.acct || R.exp); ex[a] = (ex[a] || 0) + lb[i]; if (l.item) { var s = sk(l.item); s.q -= l.q; s.v -= lb[i]; } });
          Object.keys(ex).forEach(function (a) { j.lines.push(L(a, 0, ex[a])); }); j.lines.push(L(R.taxIn, 0, tb));
        }
        if (x.cc) j.lines.forEach(function (l) { l.cc = x.cc; });
        pushJ(out, j);
        if (x.type === 'cn' || x.type === 'dn') { /* apply to a document */
          var tgt = x.apply && DS[x.apply]; if (tgt) { var a = Math.min(tgt.remFc, DS[x.id].remFc), bs = r(a * fx); tgt.remFc = r(tgt.remFc - a, 6); tgt.remB = r(tgt.remB - bs); DS[x.id].remFc = r(DS[x.id].remFc - a, 6); DS[x.id].remB = r(DS[x.id].remB - bs); }
        }
      } else if (e.k === 'pay') {
        var fxp = +x.fx || 1, amtB = r(x.amt * fxp), clr = 0, al = 0, rec = x.type === 'rec', ctl = rec ? R.ar : R.ap, pp = { pid: x.party }, jj = { id: 'P' + x.id, no: x.no, d: x.d, desc: (rec ? ACS.t('سند قبض', 'Receipt') : ACS.t('سند صرف', 'Payment')) + ' ' + x.no + ' — ' + (x.party ? ((ACS.party(x.party) || {}).n || '') : (x.desc || '')), ref: x.no, src: x.type, pid: x.id, lines: [], o: e.o };
        if (x.party) {
          (x.alloc || []).forEach(function (a) { var ds = DS[a.doc]; if (!ds || !(a.amt > 0)) return; var amt = Math.min(a.amt, ds.remFc), cb = (amt >= ds.remFc - 1e-9) ? ds.remB : r(amt * (ACS.doc(a.doc).fx || 1)); ds.remFc = r(ds.remFc - amt, 6); ds.remB = r(ds.remB - cb); clr += cb; al += amt; jj.lines.push(L(ctl, rec ? 0 : cb, rec ? cb : 0, { pid: x.party, did: a.doc })); });
          var un = r(x.amt - al, 6), unb = un > 1e-9 ? r(un * fxp) : 0; if (unb > 0) jj.lines.push(L(ctl, rec ? 0 : unb, rec ? unb : 0, pp)); clr += unb;
        } else { jj.lines.push(L(x.acct2 || R.other, rec ? 0 : amtB, rec ? amtB : 0)); clr = amtB; }
        jj.lines.push(L(x.acct || R.cash, rec ? amtB : 0, rec ? 0 : amtB));
        var df = r(rec ? amtB - clr : clr - amtB); if (Math.abs(df) > 0) jj.lines.push(L(R.fx, df < 0 ? -df : 0, df > 0 ? df : 0));
        pushJ(out, jj);
      } else if (e.k === 'stk') {
        var av2 = x.cost != null && x.cost !== '' && x.q > 0 ? +x.cost : avg(x.item), val = r(Math.abs(x.q) * av2), s2 = sk(x.item);
        s2.q += +x.q; s2.v += x.q > 0 ? val : -val;
        pushJ(out, { id: 'K' + x.id, no: x.no, d: x.d, desc: ACS.t('تسوية مخزون', 'Stock adjustment') + ' — ' + (x.note || ''), src: 'stk', lines: x.q > 0 ? [L(R.inv, val, 0), L(R.stkadj, 0, val)] : [L(R.stkadj, val, 0), L(R.inv, 0, val)], o: e.o });
      } else if (e.k === 'asset') {
        var pay = x.pay === 'ap' ? R.ap : x.pay === 'equity' ? R.capital : (x.pay || R.bank);
        pushJ(out, { id: 'A' + x.id, no: x.no, d: x.d, desc: ACS.t('شراء أصل', 'Asset purchase') + ' — ' + x.n, src: 'asset', lines: [L(x.fa || R.fa, x.cost, 0), L(pay, 0, x.cost)], o: e.o });
      } else if (e.k === 'disp') {
        var ad = depAcc[x.id] || 0, pr = +x.disp.proceeds || 0, gl = r(pr + ad - x.cost), jl = [L(x.disp.acct || R.bank, pr, 0), L(R.accdep, ad, 0), L(x.fa || R.fa, 0, x.cost)];
        if (gl > 0) jl.push(L(R.other, 0, gl)); else if (gl < 0) jl.push(L(R.exp, -gl, 0));
        pushJ(out, { id: 'X' + x.id, no: x.no, d: x.disp.d, desc: ACS.t('استبعاد أصل', 'Asset disposal') + ' — ' + x.n, src: 'disp', lines: jl, o: e.o }); depAcc[x.id] = 0; x._disposed = 1;
      }
    });
    /* depreciation — straight line monthly, posted up to S.depUpto */
    if (S.depUpto) {
      var cur = {}, months = {};
      S.assets.forEach(function (a) {
        var life = Math.max(1, Math.round((+a.life || 5) * 12)), base = Math.max(0, a.cost - (+a.salv || 0)), m = base / life, p = a.d.slice(0, 7), done = 0, last = S.depUpto, dbNbv = a.cost, dbRate = 2 / Math.max(1, +a.life || 5) / 12;
        if (a.disp && a.disp.d && a.disp.d.slice(0, 7) < last) last = a.disp.d.slice(0, 7);
        var y = +p.slice(0, 4), mo = +p.slice(5, 7);
        while ((y + '-' + ('0' + mo).slice(-2)) <= last && done < life) {
          var k = y + '-' + ('0' + mo).slice(-2), v; if (a.method === 'db') { v = r(Math.min(dbNbv * dbRate, Math.max(0, dbNbv - (+a.salv || 0)))); dbNbv -= v; } else v = done === life - 1 ? r(base - r(m * done)) : r(m); if (v > 0) { (months[k] = months[k] || []).push({ a: a, v: v }); depAcc[a.id] = (depAcc[a.id] || 0) + v; }
          done++; mo++; if (mo > 12) { mo = 1; y++; }
        }
      });
      Object.keys(months).sort().forEach(function (k) { var lines = [], tot = 0, byExp = {}; months[k].forEach(function (o) { var ea = o.a.depexp || R.dep; byExp[ea] = (byExp[ea] || 0) + o.v; tot += o.v; }); Object.keys(byExp).forEach(function (a) { lines.push(L(a, r(byExp[a]), 0)); }); lines.push(L(R.accdep, 0, r(tot))); out.push({ id: 'DEP' + k, no: 'DEP-' + k, d: ACS.monthEnd(k), desc: ACS.t('إهلاك شهر ', 'Depreciation ') + k, src: 'dep', lines: lines, o: 4 }); });
    }
    out.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : (a.o || 0) - (b.o || 0); });
    cache.ds = DS; cache.sk = SK;
    return out;
  }
  ACS.isDraft = function (x) { var t = typeof x === 'string' ? x : (x && x.type); return t === 'qt' || t === 'po' || t === 'so' || !!(x && typeof x === 'object' && (x.draft || x.cancel)); };
  ACS.docTitle = function (t) { return { inv: ACS.t('فاتورة مبيعات', 'Sales invoice'), bill: ACS.t('فاتورة مشتريات', 'Purchase bill'), cn: ACS.t('إشعار دائن (مردودات مبيعات)', 'Credit note'), dn: ACS.t('إشعار مدين (مردودات مشتريات)', 'Debit note'), qt: ACS.t('عرض سعر', 'Quotation'), po: ACS.t('أمر شراء', 'Purchase order'), so: ACS.t('أمر بيع', 'Sales order') }[t] || t; };
  ACS.doc = function (id) { return ACS.S.docs.find(function (d) { return d.id === id; }) || {}; };
  ACS.all = function () {
    if (cache.ver !== ACS.ver || cache.id !== ACS.id) { cache.all = build(); cache.ver = ACS.ver; cache.id = ACS.id; cache.idx = null; }
    return cache.all;
  };
  ACS.docState = function (id) { ACS.all(); return cache.ds[id] || { remFc: 0, remB: 0 }; };
  ACS.stock = function () {
    ACS.all(); var out = []; ACS.S.items.forEach(function (it) { var s = cache.sk[it.id] || { q: 0, v: 0 }; out.push({ it: it, q: s.q, v: r(s.v), avg: s.q > 1e-9 ? s.v / s.q : (+it.cost || 0) }); }); return out;
  };
  function index() {
    ACS.all(); if (cache.idx) return cache.idx; var ix = {};
    cache.all.forEach(function (j) { j.lines.forEach(function (l) { (ix[l.a] = ix[l.a] || []).push({ j: j, l: l }); }); });
    return (cache.idx = ix);
  }
  ACS.lines = function (c) { return index()[c] || []; };

  /* ---------- manual journal ---------- */
  ACS.checkJE = function (lines) {
    var dr = 0, cr = 0, n = 0; lines.forEach(function (l) { dr += +l.dr || 0; cr += +l.cr || 0; if ((+l.dr || 0) > 0 || (+l.cr || 0) > 0) n++; });
    dr = r(dr); cr = r(cr); return { dr: dr, cr: cr, ok: n >= 2 && Math.abs(dr - cr) < Math.pow(10, -ACS.dec()) / 2 && dr > 0, n: n };
  };
  ACS.addJE = function (j) {
    var S = ACS.S; if (ACS.locked(j.d)) throw new Error(ACS.t('الفترة مقفلة حتى ', 'Period locked until ') + S.lock);
    j.lines = j.lines.filter(function (l) { return (+l.dr || 0) > 0 || (+l.cr || 0) > 0; }).map(function (l) { var o = { a: l.a, dr: r(+l.dr || 0), cr: r(+l.cr || 0) }; if (l.pid) o.pid = l.pid; if (l.memo) o.memo = l.memo; return o; });
    var c = ACS.checkJE(j.lines); if (!c.ok) throw new Error(ACS.t('القيد غير متوازن أو ناقص', 'Entry is unbalanced or incomplete'));
    if (!j.id) j.id = uid(); if (!j.no) j.no = ACS.nextNo('je', 'JV-'); j.src = j.src || 'manual'; S.je.push(j); ACS.mutate('JE ' + j.no); return j;
  };
  ACS.delJE = function (id) { var S = ACS.S, j = S.je.find(function (x) { return x.id === id; }); if (!j) return; if (ACS.locked(j.d)) throw new Error(ACS.t('الفترة مقفلة', 'Period locked')); S.je = S.je.filter(function (x) { return x.id !== id; }); ACS.mutate('del JE ' + j.no); };

  /* ---------- reports ---------- */
  function sums(c, from, to, skipClose) {
    var dr = 0, cr = 0; (index()[c] || []).forEach(function (o) { if ((from && o.j.d < from) || (to && o.j.d > to)) return; if (skipClose && o.j.src === 'close') return; dr += o.l.dr; cr += o.l.cr; });
    return { dr: dr, cr: cr };
  }
  ACS.sums = sums;
  ACS.balance = function (c, to) { var s = sums(c, '', to); return r(s.dr - s.cr); };
  ACS.trialBalance = function (from, to) {
    var rows = [], T = { od: 0, oc: 0, dr: 0, cr: 0, cd: 0, cc: 0 };
    ACS.S.accts.forEach(function (a) {
      var op = from ? sums(a.c, '', ACS.addDays(from, -1)) : { dr: 0, cr: 0 }, mv = sums(a.c, from, to), ob = r(op.dr - op.cr), cb = r(ob + mv.dr - mv.cr);
      if (!ob && !mv.dr && !mv.cr && !cb) return;
      var row = { a: a, od: ob > 0 ? ob : 0, oc: ob < 0 ? -ob : 0, dr: r(mv.dr), cr: r(mv.cr), cd: cb > 0 ? cb : 0, cc: cb < 0 ? -cb : 0 };
      Object.keys(T).forEach(function (k) { T[k] += row[k]; }); rows.push(row);
    });
    Object.keys(T).forEach(function (k) { T[k] = r(T[k]); }); return { rows: rows, tot: T };
  };
  ACS.ledger = function (c, from, to) {
    var a = ACS.acct(c), op = from ? sums(c, '', ACS.addDays(from, -1)) : { dr: 0, cr: 0 }, bal = r(op.dr - op.cr), rows = [];
    (index()[c] || []).forEach(function (o) { if ((from && o.j.d < from) || (to && o.j.d > to)) return; bal = r(bal + o.l.dr - o.l.cr); rows.push({ j: o.j, l: o.l, bal: bal }); });
    return { a: a, open: r(op.dr - op.cr), rows: rows, close: bal };
  };
  function secBy(t, from, to, filter) { var rows = [], tot = 0; ACS.S.accts.forEach(function (a) { if (a.t !== t || (filter && !filter(a))) return; var s = sums(a.c, from, to, true), v = r(t === 'R' ? s.cr - s.dr : s.dr - s.cr); if (v) { rows.push({ a: a, v: v }); tot += v; } }); return { rows: rows, tot: r(tot) }; }
  ACS.income = function (from, to) {
    var R = ACS.S.roles, rev = secBy('R', from, to), cogs = secBy('X', from, to, function (a) { return a.c === R.cogs; }), opx = secBy('X', from, to, function (a) { return a.c !== R.cogs; });
    return { rev: rev, cogs: cogs, gp: r(rev.tot - cogs.tot), opx: opx, net: r(rev.tot - cogs.tot - opx.tot) };
  };
  ACS.balanceSheet = function (asOf) {
    var S = ACS.S, bal = function (a) { var s = sums(a.c, '', asOf); return r(s.dr - s.cr); }, A = { cur: [], non: [] }, Lb = { cur: [], non: [] }, Q = [], ta = 0, tl = 0, tq = 0, res = 0;
    S.accts.forEach(function (a) {
      var b = bal(a); if (!b) return; if (a.t === 'A') { (a.c < '1200' ? A.cur : A.non).push({ a: a, v: b }); ta += b; }
      else if (a.t === 'L') { (a.c < '2200' ? Lb.cur : Lb.non).push({ a: a, v: -b }); tl -= b; } else if (a.t === 'Q') { Q.push({ a: a, v: -b }); tq -= b; } else res -= b;
    });
    res = r(res); tq = r(tq + res); return { A: A, L: Lb, Q: Q, res: res, ta: r(ta), tl: r(tl), tq: tq, diff: r(ta - tl - tq) };
  };
  ACS.cashAccts = function () { return ACS.S.accts.filter(function (a) { return a.f === 'cash' || a.f === 'bank'; }).map(function (a) { return a.c; }); };
  ACS.cashFlow = function (from, to) {
    var cs = ACS.cashAccts(), cat = { op: 0, inv: 0, fin: 0 }, det = { op: {}, inv: {}, fin: {} }, S = ACS.S;
    function kind(c) { var a = ACS.acct(c); if (!a) return 'op'; if (c >= '1200' && c < '1300') return 'inv'; if (a.t === 'Q' || c >= '2200' && c < '2300') return 'fin'; return 'op'; }
    ACS.all().forEach(function (j) {
      if (j.d < from || j.d > to) return; var cash = 0, oth = []; j.lines.forEach(function (l) { if (cs.indexOf(l.a) >= 0) cash += l.dr - l.cr; else oth.push(l); }); if (!cash) return;
      var tot = 0; oth.forEach(function (l) { tot += Math.abs(l.dr - l.cr); }); if (!tot) return;
      oth.forEach(function (l) { var share = r(cash * Math.abs(l.dr - l.cr) / tot, 4) * ((l.cr - l.dr) !== 0 ? 1 : 0), k = kind(l.a); cat[k] += share; det[k][l.a] = (det[k][l.a] || 0) + share; });
    });
    var open = 0, close = 0; cs.forEach(function (c) { open += ACS.balance(c, ACS.addDays(from, -1)); close += ACS.balance(c, to); });
    return { cat: { op: r(cat.op), inv: r(cat.inv), fin: r(cat.fin) }, det: det, open: r(open), close: r(close), net: r(close - open) };
  };
  ACS.vat = function (from, to) {
    var S = ACS.S, R = S.roles, by = { out: {}, inn: {} }, o = 0, i = 0;
    S.docs.forEach(function (d) { if (ACS.isDraft(d) || d.d < from || d.d > to) return; var T = docTotals(d), fx = +d.fx || 1, sale = d.type === 'inv' || d.type === 'cn', sg = (d.type === 'cn' || d.type === 'dn') ? -1 : 1, bag = sale ? by.out : by.inn; T.lines.forEach(function (l) { var k = String(l.vr); bag[k] = bag[k] || { base: 0, tax: 0 }; bag[k].base += sg * r(l.n * fx); bag[k].tax += sg * r(l.t * fx); }); });
    var so = sums(R.taxOut, from, to), si = sums(R.taxIn, from, to); o = r(so.cr - so.dr); i = r(si.dr - si.cr);
    return { by: by, out: o, inn: i, net: r(o - i) };
  };
  ACS.openDocs = function (kind, party) {
    var out = []; ACS.S.docs.forEach(function (d) { if (ACS.isDraft(d)) return; if (kind === 'ar' && d.type !== 'inv' && d.type !== 'cn') return; if (kind === 'ap' && d.type !== 'bill' && d.type !== 'dn') return; if (party && d.party !== party) return; var s = ACS.docState(d.id); if (s.remFc > 1e-9) out.push({ d: d, s: s }); });
    return out.sort(function (a, b) { return a.d.d < b.d.d ? -1 : 1; });
  };
  ACS.aging = function (kind, asOf) {
    var B = ['cur', 'b30', 'b60', 'b90', 'b90p'], by = {}, tot = { cur: 0, b30: 0, b60: 0, b90: 0, b90p: 0, all: 0 };
    ACS.openDocs(kind).forEach(function (o) {
      var d = o.d, neg = d.type === 'cn' || d.type === 'dn', due = d.due || d.d, days = ACS.daysBetween(due, asOf), b = days <= 0 ? 'cur' : days <= 30 ? 'b30' : days <= 60 ? 'b60' : days <= 90 ? 'b90' : 'b90p', v = (neg ? -1 : 1) * o.s.remB, pid = d.party || '-';
      var row = by[pid] || (by[pid] = { p: ACS.party(pid), cur: 0, b30: 0, b60: 0, b90: 0, b90p: 0, all: 0, docs: [] }); row[b] += v; row.all += v; tot[b] += v; tot.all += v; row.docs.push({ d: d, v: v, days: days });
    });
    /* unapplied payments reduce the party balance */
    ACS.S.pays.forEach(function (p) { if (!p.party || (kind === 'ar') !== (p.type === 'rec')) return; var al = 0; (p.alloc || []).forEach(function (a) { al += +a.amt || 0; }); var un = r(p.amt - al, 6); if (un > 1e-9) { var v = -r(un * (+p.fx || 1)), row = by[p.party] || (by[p.party] = { p: ACS.party(p.party), cur: 0, b30: 0, b60: 0, b90: 0, b90p: 0, all: 0, docs: [] }); row.cur += v; row.all += v; tot.cur += v; tot.all += v; row.docs.push({ d: { no: p.no, d: p.d, type: 'adv' }, v: v, days: 0 }); } });
    Object.keys(tot).forEach(function (k) { tot[k] = r(tot[k]); }); Object.keys(by).forEach(function (k) { B.concat('all').forEach(function (b) { by[k][b] = r(by[k][b]); }); });
    return { rows: Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.all - a.all; }), tot: tot };
  };
  ACS.statement = function (pid, from, to) {
    var p = ACS.party(pid), c = p && p.k === 's' ? ACS.R('ap') : ACS.R('ar'), sg = p && p.k === 's' ? -1 : 1, bal = 0, rows = [], open = 0;
    (index()[c] || []).forEach(function (o) { if (o.l.pid !== pid) return; var v = sg * (o.l.dr - o.l.cr); if (from && o.j.d < from) { open += v; return; } if (to && o.j.d > to) return; rows.push({ j: o.j, v: v }); });
    bal = open; rows.forEach(function (x) { bal = r(bal + x.v); x.bal = bal; }); return { p: p, open: r(open), rows: rows, close: r(bal) };
  };
  ACS.partyBalance = function (pid) { return ACS.statement(pid).close; };
  ACS.ratios = function (asOf) {
    var S = ACS.S, y = ACS.fyOf(asOf), fr = ACS.fyRange(y), bs = ACS.balanceSheet(asOf), is = ACS.income(fr[0], asOf), days = Math.max(1, ACS.daysBetween(fr[0], asOf) + 1), R = S.roles;
    var cur = 0, cl = 0, cash = 0, ar = ACS.balance(R.ar, asOf), ap = -ACS.balance(R.ap, asOf), inv = ACS.balance(R.inv, asOf); bs.A.cur.forEach(function (x) { cur += x.v; }); bs.L.cur.forEach(function (x) { cl += x.v; }); ACS.cashAccts().forEach(function (c) { cash += ACS.balance(c, asOf); });
    var d = function (a, b) { return b ? a / b : null; };
    return {
      current: d(cur, cl), quick: d(cur - inv, cl), cashR: d(cash, cl), gm: d(is.gp, is.rev.tot), nm: d(is.net, is.rev.tot), roa: d(is.net, bs.ta), roe: d(is.net, bs.tq), de: d(bs.tl, bs.tq), dso: d(ar * days, is.rev.tot), dpo: d(ap * days, is.cogs.tot + is.opx.tot), dio: d(inv * days, is.cogs.tot), wc: r(cur - cl),
      rev: is.rev.tot, net: is.net, cash: r(cash), ar: ar, ap: ap
    };
  };
  ACS.monthly = function (n, asOf) {
    var out = [], p = asOf.slice(0, 7).split('-'), y = +p[0], m = +p[1], R = ACS.S.roles;
    var arr = []; for (var i = 0; i < n; i++) { arr.unshift(y + '-' + ('0' + m).slice(-2)); m--; if (m < 1) { m = 12; y--; } }
    arr.forEach(function (k) { var f = k + '-01', t = ACS.monthEnd(k), is = ACS.income(f, t), cs = 0; ACS.cashAccts().forEach(function (c) { cs += ACS.balance(c, t); }); out.push({ k: k, rev: is.rev.tot, exp: r(is.cogs.tot + is.opx.tot), net: is.net, cash: r(cs) }); });
    return out;
  };


  /* ---------- global features ---------- */
  ACS.byCC = function (from, to) {
    var out = {}, S = ACS.S; ACS.all().forEach(function (j) { if (j.d < from || j.d > to || j.src === 'close') return; j.lines.forEach(function (l) { var a = ACS.acct(l.a); if (!a || (a.t !== 'R' && a.t !== 'X')) return; var k = l.cc || ''; var o = out[k] || (out[k] = { rev: 0, exp: 0 }); if (a.t === 'R') o.rev += l.cr - l.dr; else o.exp += l.dr - l.cr; }); });
    return Object.keys(out).map(function (k) { return { cc: k, rev: r(out[k].rev), exp: r(out[k].exp), net: r(out[k].rev - out[k].exp) }; });
  };
  ACS.budgetActual = function (from, to) {
    var S = ACS.S, rows = [], fm = from.slice(0, 7), tm = to.slice(0, 7);
    S.accts.forEach(function (a) {
      if (a.t !== 'R' && a.t !== 'X') return; var b = S.budget[a.c] || {}, bud = 0; Object.keys(b).forEach(function (k) { if (k >= fm && k <= tm) bud += +b[k] || 0; });
      var s0 = sums(a.c, from, to, true), act = r(a.t === 'R' ? s0.cr - s0.dr : s0.dr - s0.cr); if (!bud && !act) return;
      var vr = r(a.t === 'R' ? act - bud : bud - act); rows.push({ a: a, bud: r(bud), act: act, var: vr, pct: bud ? vr / bud : null });
    }); return rows;
  };
  ACS.addMonths = function (s, n) { var d = dt(s), day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return iso(d); };
  ACS.stepDate = function (s, every) { return every === 'week' ? ACS.addDays(s, 7) : every === 'quarter' ? ACS.addMonths(s, 3) : every === 'year' ? ACS.addMonths(s, 12) : ACS.addMonths(s, 1); };
  ACS.runRecurring = function (upto) {
    var S = ACS.S, n = 0, skipped = 0; upto = upto || ACS.today();
    (S.rec || []).forEach(function (rc) {
      if (rc.off) return; var guard = 0;
      while (rc.next && rc.next <= upto && (!rc.end || rc.next <= rc.end) && guard++ < 60) {
        if (ACS.locked(rc.next)) { skipped++; rc.next = ACS.stepDate(rc.next, rc.every); continue; }
        if (rc.kind === 'je') { var tp = JSON.parse(JSON.stringify(rc.tpl)); S.je.push({ id: uid(), no: ACS.nextNo('je', 'JV-'), d: rc.next, desc: tp.desc + ' (' + ACS.t('متكرر', 'recurring') + ')', src: 'manual', cc: tp.cc, lines: tp.lines }); }
        else { var d = JSON.parse(JSON.stringify(rc.tpl)); d.id = uid(); d.d = rc.next; d.no = ACS.nextNo(d.type, { inv: 'INV-', bill: 'BILL-', cn: 'CN-', dn: 'DN-' }[d.type] || 'DOC-'); var p = ACS.party(d.party); d.due = ACS.addDays(rc.next, (p && p.terms) || 0); d.rec = rc.id; S.docs.push(d); }
        rc.last = rc.next; rc.count = (rc.count || 0) + 1; n++; rc.next = ACS.stepDate(rc.next, rc.every);
      }
    });
    if (n) ACS.mutate('recurring x' + n); return { n: n, skipped: skipped };
  };
  ACS.fxReval = function (asOf) {
    var S = ACS.S, rows = [], tot = 0, R = S.roles;
    ACS.openDocs('ar').concat(ACS.openDocs('ap')).forEach(function (o) {
      var d = o.d; if (d.cur === S.co.base || (d.type !== 'inv' && d.type !== 'bill')) return; var cur = r(o.s.remFc * ACS.rate(d.cur, S.co.base), 2), diff = r(cur - o.s.remB), sg = d.type === 'inv' ? 1 : -1;
      if (Math.abs(diff) < 0.005) return; rows.push({ d: d, remFc: o.s.remFc, book: o.s.remB, now: cur, gain: r(sg * diff) }); tot += sg * diff;
    });
    return { rows: rows, net: r(tot) };
  };
  ACS.postFxReval = function (asOf) {
    var S = ACS.S, R = S.roles, rv = ACS.fxReval(asOf), lines = []; if (!rv.rows.length) throw new Error(ACS.t('لا فروق تقييم', 'No revaluation differences'));
    var ar = 0, ap = 0; rv.rows.forEach(function (x) { var diff = x.now - x.book; if (x.d.type === 'inv') ar += diff; else ap += diff; });
    ar = r(ar); ap = r(ap); if (ar > 0) lines.push({ a: R.ar, dr: ar, cr: 0 }); else if (ar < 0) lines.push({ a: R.ar, dr: 0, cr: -ar });
    if (ap > 0) lines.push({ a: R.ap, dr: ap, cr: 0 }); else if (ap < 0) lines.push({ a: R.ap, dr: 0, cr: -ap });
    var net = r(lines.reduce(function (p, l) { return p + l.dr - l.cr; }, 0)); lines.push({ a: R.fx, dr: net < 0 ? -net : 0, cr: net > 0 ? net : 0 });
    if (S.je.some(function (x) { return x.src === 'fxreval' && x.d === asOf && !x.rev; })) throw new Error(ACS.t('قيد التقييم مُرحَّل لهذا التاريخ', 'Revaluation already posted for this date'));
    var j = ACS.addJE({ d: asOf, desc: ACS.t('تقييم أرصدة العملات الأجنبية (IAS 21)', 'Foreign currency revaluation (IAS 21)'), src: 'fxreval', lines: lines });
    S.je.push({ id: uid(), no: ACS.nextNo('je', 'JV-'), d: ACS.addDays(asOf, 1), desc: ACS.t('عكس قيد التقييم', 'Reversal of revaluation') + ' ' + j.no, src: 'fxreval', rev: 1, lines: j.lines.map(function (l) { return { a: l.a, dr: l.cr, cr: l.dr }; }) });
    ACS.mutate('fx reversal'); return j;
  };
  ACS.equityStatement = function (from, to) {
    var R = ACS.S.roles, pre = ACS.addDays(from, -1), cap0 = -ACS.balance(R.capital, pre), re0 = -ACS.balance(R.re, pre), dr0 = ACS.balance(R.draw, pre), res0 = 0;
    ACS.S.accts.forEach(function (a) { if (a.t === 'R' || a.t === 'X') res0 -= ACS.balance(a.c, pre); });
    var is = ACS.income(from, to), cap1 = -ACS.balance(R.capital, to), dr1 = ACS.balance(R.draw, to), open = r(cap0 + re0 - dr0 + res0), capMv = r(cap1 - cap0), drMv = r(dr1 - dr0), close = r(open + capMv + is.net - drMv);
    return { open: open, capMv: capMv, net: is.net, drMv: drMv, close: close, check: ACS.balanceSheet(to).tq };
  };
  /* ---------- period closing / settlements (manual entries) ---------- */
  ACS.closeYear = function (y) {
    var fr = ACS.fyRange(y), S = ACS.S, R = S.roles, lines = [], net = 0;
    if (S.je.some(function (j) { return j.src === 'close' && j.d === fr[1]; })) throw new Error(ACS.t('تم إقفال هذه السنة مسبقًا', 'This year is already closed'));
    S.accts.forEach(function (a) { if (a.t !== 'R' && a.t !== 'X') return; var s = sums(a.c, fr[0], fr[1], true), b = r(s.dr - s.cr); if (!b) return; lines.push({ a: a.c, dr: b < 0 ? -b : 0, cr: b > 0 ? b : 0 }); net += b; });
    net = r(net); lines.push({ a: R.re, dr: net > 0 ? net : 0, cr: net < 0 ? -net : 0 });
    if (lines.length < 2) throw new Error(ACS.t('لا توجد أرصدة للإقفال', 'Nothing to close'));
    var j = { id: uid(), no: ACS.nextNo('je', 'JV-'), d: fr[1], desc: ACS.t('قيد إقفال السنة المالية ', 'Year-end closing ') + y, src: 'close', lines: lines.map(function (l) { return { a: l.a, dr: r(l.dr), cr: r(l.cr) }; }) };
    S.je.push(j); S.lock = fr[1]; ACS.mutate('close ' + y); return j;
  };
  ACS.settleVat = function (from, to) {
    var R = ACS.S.roles, v = ACS.vat(from, to), lines = [];
    var so = sums(R.taxOut, from, to), si = sums(R.taxIn, from, to), o = r(so.cr - so.dr), i = r(si.dr - si.cr);
    if (!o && !i) throw new Error(ACS.t('لا توجد ضريبة للتسوية', 'No tax to settle'));
    if (o > 0) lines.push({ a: R.taxOut, dr: o, cr: 0 }); else if (o < 0) lines.push({ a: R.taxOut, dr: 0, cr: -o });
    if (i > 0) lines.push({ a: R.taxIn, dr: 0, cr: i }); else if (i < 0) lines.push({ a: R.taxIn, dr: -i, cr: 0 });
    var net = r(o - i); lines.push({ a: R.taxPay, dr: net < 0 ? -net : 0, cr: net > 0 ? net : 0 });
    return ACS.addJE({ d: to, desc: ACS.t('تسوية الضريبة للفترة ', 'Tax settlement ') + from + ' → ' + to, src: 'taxset', lines: lines });
  };

  /* ---------- smart helpers ---------- */
  ACS.suggestAcct = function (text) {
    var s = ' ' + String(text || '').toLowerCase() + ' ', S = ACS.S, best = null;
    S.rules.forEach(function (ru) { if (s.indexOf(ru.kw.toLowerCase()) >= 0 && (!best || ru.kw.length > best.kw.length)) best = ru; });
    if (best) return best.acct;
    for (var i = 0; i < KW.length; i++) { if (new RegExp(KW[i][0], 'i').test(s)) return KW[i][1]; }
    return ACS.S.roles.exp;
  };
  ACS.learn = function (text, acct) { var w = String(text || '').trim().split(/\s+/).filter(function (x) { return x.length > 2 && !/^\d+([.,]\d+)?$/.test(x); })[0]; if (!w) return; var S = ACS.S; S.rules = S.rules.filter(function (r0) { return r0.kw !== w; }); S.rules.push({ kw: w, acct: acct }); ACS.save(); };
  var AR_DIG = { '٠': 0, '١': 1, '٢': 2, '٣': 3, '٤': 4, '٥': 5, '٦': 6, '٧': 7, '٨': 8, '٩': 9 };
  function latin(s) { return String(s).replace(/[٠-٩]/g, function (c) { return AR_DIG[c]; }).replace(/٫/g, '.').replace(/٬/g, ','); }
  ACS.parseNL = function (txt) {
    var s = latin(txt).trim(), low = s.toLowerCase(), res = { kind: 'expense', amount: 0, desc: s, party: '', pay: /بنك|تحويل|شبكة|مدى|بطاقة|bank|transfer|card|visa|wire/i.test(s) ? 'bank' : 'cash', date: ACS.today(), cur: ACS.S.co.base, taxed: /بدون ضريبة|no (vat|tax)|exempt/i.test(s) ? 0 : (/(شامل|مع) الضريبة|incl(uding)? (vat|tax)|\+ ?(vat|tax)/i.test(s) ? 1 : 0) };
    var m = s.match(/(\d[\d,]*\.?\d*)\s*(sar|aed|usd|eur|gbp|kwd|bhd|omr|qar|jod|egp|try|inr|ريال|درهم|دولار|يورو|جنيه|دينار)?/i);
    if (m) { res.amount = parseFloat(m[1].replace(/,/g, '')) || 0; var cm = (m[2] || '').toLowerCase(); var map = { ريال: 'SAR', درهم: 'AED', دولار: 'USD', يورو: 'EUR', جنيه: 'EGP', دينار: 'KWD' }; if (cm) res.cur = (map[cm] || cm.toUpperCase()); if (!ACS.CURS[res.cur]) res.cur = ACS.S.co.base; }
    if (/اشتريت|شراء|فاتورة مورد|bought|purchase|bill from/i.test(low)) res.kind = 'bill';
    else if (/بعت|بيع|فاتورة (ل|إلى)|sold|sale to|invoice (to|for)/i.test(low)) res.kind = 'invoice';
    else if (/استلمت|قبضت|حصلت|وصلني|received|got paid|collected/i.test(low)) res.kind = 'receipt';
    else if (/سددت|دفعت ل(مورد|شركة)|سداد|paid (supplier|vendor|invoice)|settle/i.test(low)) res.kind = 'payment';
    else if (/حولت|تحويل من|transfer from/i.test(low)) res.kind = 'transfer';
    var pm = s.match(/(?:^|\s)(?:من|لـ?|إلى|الى|للسيد|from|to|for)\s*([^\d,.]{2,40}?)(?=\s+(?:مبلغ|بمبلغ|بقيمة|عن|بـ|نقد|نقدا|نقداً|بنك|\d)|$)/i); if (pm && res.kind !== 'expense') res.party = pm[1].replace(/^(شركة|السيد|مؤسسة)\s+/, '$1 ').trim();
    var d = s.match(/(\d{4}-\d{2}-\d{2})/); if (d) res.date = d[1]; else if (/أمس|yesterday/i.test(low)) res.date = ACS.addDays(ACS.today(), -1);
    res.acct = (res.kind === 'expense' || res.kind === 'bill') ? ACS.suggestAcct(s) : (res.kind === 'invoice' ? ACS.S.roles.sales : ''); return res;
  };
  function mapHeader(h) {
    h = String(h || '').toLowerCase(); if (/تاريخ|date/.test(h)) return 'date'; if (/مدين|debit|withdraw|سحب|paid out/.test(h)) return 'dr'; if (/دائن|credit|deposit|إيداع|ايداع|paid in/.test(h)) return 'cr';
    if (/مبلغ|amount|قيمة|value/.test(h)) return 'amt'; if (/بيان|وصف|تفاصيل|description|details|memo|narrat|reference|مرجع/.test(h)) return 'desc'; if (/رصيد|balance/.test(h)) return 'bal'; return '';
  }
  ACS.bankRows = function (rows) {
    var hi = -1, map = {}; for (var i = 0; i < Math.min(rows.length, 15) && hi < 0; i++) { var m = {}, n = 0; rows[i].forEach(function (c, ci) { var k = mapHeader(c); if (k && m[k] === undefined) { m[k] = ci; n++; } }); if (m.date !== undefined && (m.desc !== undefined) && (m.amt !== undefined || m.dr !== undefined || m.cr !== undefined)) { hi = i; map = m; } }
    if (hi < 0) throw new Error(ACS.t('لم أجد أعمدة التاريخ والبيان والمبلغ', 'Could not find date, description and amount columns'));
    var out = []; function num(v) { var s = latin(String(v == null ? '' : v)).replace(/[^\d.\-()]/g, ''); if (!s) return 0; var neg = /\(/.test(s) || /^-/.test(s); var x = parseFloat(s.replace(/[()\-]/g, '')) || 0; return neg ? -x : x; }
    function dd(v) { if (typeof v === 'number' && v > 20000) { var d0 = new Date(Math.round((v - 25569) * 864e5)); return iso(new Date(d0.getUTCFullYear(), d0.getUTCMonth(), d0.getUTCDate())); } var s = latin(String(v)).trim(), m1 = s.match(/(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/), m2 = s.match(/(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})/); if (m1) return m1[1] + '-' + ('0' + m1[2]).slice(-2) + '-' + ('0' + m1[3]).slice(-2); if (m2) return m2[3] + '-' + ('0' + m2[2]).slice(-2) + '-' + ('0' + m2[1]).slice(-2); return ''; }
    for (var k = hi + 1; k < rows.length; k++) {
      var r0 = rows[k], date = dd(r0[map.date]); if (!date) continue; var amt = 0;
      if (map.amt !== undefined) amt = num(r0[map.amt]); if (map.dr !== undefined || map.cr !== undefined) { var dr = map.dr !== undefined ? num(r0[map.dr]) : 0, cr = map.cr !== undefined ? num(r0[map.cr]) : 0; if (dr || cr) amt = Math.abs(cr) - Math.abs(dr); }
      if (!amt) continue; var desc = String(r0[map.desc] == null ? '' : r0[map.desc]).trim(); out.push({ d: date, desc: desc, amt: amt, acct: ACS.suggestAcct(desc), key: date + '|' + amt + '|' + desc });
    }
    return out;
  };
  ACS.health = function () {
    var S = ACS.S, out = [], R = S.roles, today = ACS.today(), t = ACS.t;
    function add(sev, msg, go) { out.push({ sev: sev, msg: msg, go: go || '' }); }
    var tb = ACS.trialBalance('', today); if (Math.abs(tb.tot.cd - tb.tot.cc) > 0.01) add('hi', t('ميزان المراجعة غير متوازن: الفرق ', 'Trial balance out of balance by ') + ACS.fmt(tb.tot.cd - tb.tot.cc), 'tb');
    var seen = {}; S.docs.forEach(function (d) { if (ACS.isDraft(d)) return; var T = docTotals(d), k = [d.type, d.party, T.total, d.d].join('|'); if (seen[k]) add('md', t('احتمال تكرار: ', 'Possible duplicate: ') + d.no + ' / ' + seen[k], 'docs'); else seen[k] = d.no; });
    var bn = {}; S.docs.forEach(function (d) { if (d.type !== 'bill' || !d.ref) return; var k = d.party + '|' + d.ref.toLowerCase(); if (bn[k]) add('md', t('رقم فاتورة مورد مكرر: ', 'Duplicate supplier invoice no.: ') + d.ref, 'docs'); else bn[k] = 1; });
    var ar = ACS.aging('ar', today); if (ar.tot.b90p > 0) add('hi', t('ذمم عملاء متأخرة أكثر من 90 يومًا: ', 'Receivables over 90 days: ') + ACS.fmt(ar.tot.b90p), 'aging'); else if (ar.tot.b60 + ar.tot.b90 > 0) add('md', t('ذمم متأخرة 31–90 يومًا: ', 'Receivables 31–90 days late: ') + ACS.fmt(ar.tot.b60 + ar.tot.b90 + ar.tot.b30), 'aging');
    var ap = ACS.aging('ap', today); if (ap.tot.b30 + ap.tot.b60 + ap.tot.b90 + ap.tot.b90p > 0) add('md', t('فواتير موردين متأخرة السداد: ', 'Overdue supplier bills: ') + ACS.fmt(ap.tot.b30 + ap.tot.b60 + ap.tot.b90 + ap.tot.b90p), 'aging');
    ACS.cashAccts().forEach(function (c) { var b = ACS.balance(c, today); if (b < -0.005) add('hi', t('رصيد سالب في ', 'Negative balance in ') + c + ' ' + ACS.aname(c) + ': ' + ACS.fmt(b), 'tb'); });
    if (ACS.balance(R.ar, today) < -0.005) add('md', t('رصيد العملاء دائن (دفعات مقدمة أو خطأ تسجيل)', 'Receivables show a credit balance (advances or mis-posting)'), 'aging');
    if (ACS.balance(R.ap, today) > 0.005) add('md', t('رصيد الموردين مدين (دفعات مقدمة أو خطأ تسجيل)', 'Payables show a debit balance (advances or mis-posting)'), 'aging');
    ACS.stock().forEach(function (s) { if (s.q < -1e-9) add('hi', t('مخزون سالب: ', 'Negative stock: ') + s.it.n + ' (' + ACS.fmt(s.q, 2) + ')', 'stock'); else if (s.it.min && s.q <= s.it.min) add('md', t('وصل الحد الأدنى: ', 'At reorder level: ') + s.it.n, 'stock'); });
        /* statistical outliers per expense account */
    S.accts.forEach(function (a) { if (a.t !== 'X') return; var xs = (index()[a.c] || []).filter(function (o) { return o.l.dr > 0 && o.j.src !== 'close' && o.j.src !== 'dep'; }); if (xs.length < 6) return; var vs = xs.map(function (o) { return o.l.dr; }), mean = vs.reduce(function (p, c) { return p + c; }, 0) / vs.length, sd = Math.sqrt(vs.reduce(function (p, c) { return p + (c - mean) * (c - mean); }, 0) / vs.length); if (!sd) return; xs.forEach(function (o) { if (o.l.dr > mean + 3 * sd) add('md', t('مبلغ غير معتاد في ', 'Unusual amount in ') + a.n + ': ' + ACS.fmt(o.l.dr) + ' (' + o.j.no + ')', 'ledger:' + a.c); }); });
    S.parties.forEach(function (p) { if (p.k === 's' && !p.tax && S.docs.some(function (d) { return d.type === 'bill' && d.party === p.id && docTotals(d).tax > 0; })) add('lo', t('مورد بلا رقم ضريبي وعليه ضريبة مدخلات: ', 'Supplier without tax ID but input tax claimed: ') + p.n, 'parties'); });
    var unb = ACS.balanceSheet(today).diff; if (Math.abs(unb) > 0.01) add('hi', t('الميزانية غير متوازنة: ', 'Balance sheet does not balance: ') + ACS.fmt(unb), 'bs');
    if (!out.length) add('ok', t('لا توجد ملاحظات — دفاترك سليمة.', 'No issues found — your books look healthy.'));
    return out;
  };
  ACS.insights = function () {
    var t = ACS.t, out = [], today = ACS.today(), m = ACS.monthly(6, today), cur = m[m.length - 1], prev = m[m.length - 2], rt = ACS.ratios(today), ag = ACS.aging('ar', today), apg = ACS.aging('ap', today);
    if (prev && prev.rev > 0 && cur) { var ch = (cur.rev - prev.rev) / prev.rev * 100; out.push((ch >= 0 ? '📈 ' : '📉 ') + t('الإيرادات هذا الشهر ', 'Revenue this month ') + (ch >= 0 ? t('أعلى', 'up') : t('أقل', 'down')) + ' ' + Math.abs(ch).toFixed(0) + '% ' + t('عن الشهر السابق', 'vs last month')); }
    var burn = m.slice(-3).reduce(function (p, c) { return p + c.exp; }, 0) / 3; if (burn > 0 && rt.cash > 0) out.push('⏳ ' + t('السيولة تكفي ≈ ', 'Cash covers ≈ ') + (rt.cash / burn).toFixed(1) + t(' شهر من المصروفات بمتوسط آخر 3 أشهر', ' months of expenses (3-month average)'));
    if (rt.dso) out.push('🧾 ' + t('متوسط التحصيل ', 'Average collection period ') + Math.round(rt.dso) + t(' يومًا', ' days'));
    if (ag.tot.all > 0 && ag.rows[0]) out.push('👤 ' + t('أكبر مدين: ', 'Largest debtor: ') + ((ag.rows[0].p || {}).n || '-') + ' (' + ACS.fmt(ag.rows[0].all) + ')');
    var due7 = 0; ACS.openDocs('ap').forEach(function (o) { var dd = o.d.due || o.d.d; if (dd <= ACS.addDays(today, 7)) due7 += o.s.remB; }); if (due7 > 0) out.push('📅 ' + t('مستحق للموردين خلال 7 أيام: ', 'Due to suppliers within 7 days: ') + ACS.fmt(due7));
    var in30 = 0; ACS.openDocs('ar').forEach(function (o) { var dd = o.d.due || o.d.d; if (dd <= ACS.addDays(today, 30)) in30 += o.s.remB; }); if (in30 > 0) out.push('💰 ' + t('متوقع تحصيله خلال 30 يومًا: ', 'Expected collections within 30 days: ') + ACS.fmt(in30));
    if (rt.gm != null) out.push('📊 ' + t('هامش الربح الإجمالي ', 'Gross margin ') + (rt.gm * 100).toFixed(1) + '% — ' + t('صافي ', 'net ') + (rt.nm != null ? (rt.nm * 100).toFixed(1) + '%' : '-'));
    if (!out.length) out.push(t('سجّل بعض الفواتير والسندات لتظهر لك تحليلات ذكية هنا.', 'Record invoices and vouchers to see smart insights here.'));
    return out;
  };
  ACS.qrTLV = function (seller, vat, ts, total, tax) {
    function tlv(tag, s) { var b = unescape(encodeURIComponent(s)); return String.fromCharCode(tag, b.length) + b; }
    return btoa(tlv(1, seller) + tlv(2, vat) + tlv(3, ts) + tlv(4, String(total)) + tlv(5, String(tax)));
  };
})(window);
