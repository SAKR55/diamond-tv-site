/* اكتشاف ذكي لبنود (صنف / كود / كمية / سعر) من أي مستند: Excel بعناوين في أي صف، PDF، Word، صورة (نص OCR)، أو نص ملصوق.
   لا يفترض أن الصف الأول عناوين: يبحث عن صف العناوين، وإلا يستنتج الأعمدة من علاقة الكمية × السعر = الإجمالي. */
(function (g) {
  'use strict';
  var AD = '٠١٢٣٤٥٦٧٨٩', PD = '۰۱۲۳۴۵۶۷۸۹';
  function dg(s) { return String(s == null ? '' : s).replace(/[٠-٩]/g, function (c) { return AD.indexOf(c); }).replace(/[۰-۹]/g, function (c) { return PD.indexOf(c); }).replace(/٫/g, '.').replace(/٬/g, ','); }
  function clean(s) { return dg(s).replace(/[ً-ٰٟـ]/g, '').replace(/[‎‏‪-‮ ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function key(s) { return clean(s).toLowerCase().replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }
  var UNITS = /\s*(قطعه|قطعة|قطع|حبه|حبة|حبات|وحده|وحدة|وحدات|كرتون|كراتين|علبه|علبة|علب|متر|م|كجم|كغ|كيلو|لتر|طن|رول|دزينه|دزينة|عبوه|عبوة|عبوات|شده|شدة|حزمه|حزمة|pcs?|pc|ea|each|units?|ctn|carton|box|kg|g|m|l|set|nos?)\.?$/i;
  var CUR = /\s*(ر\.?\s?س\.?|ريال|ريالات|sar|sr|﷼|\$|usd|aed|د\.?\s?إ)\.?\s*/ig;
  function parseNum(s) {
    var t = clean(s); if (!t) return null; if (/%$/.test(t)) return null;
    t = t.replace(CUR, ' ').trim().replace(UNITS, '').trim();
    var neg = /^\(.*\)$/.test(t) || /^-/.test(t) || /-$/.test(t); t = t.replace(/[()\-]/g, '').trim();
    if (!/^\d[\d,.\s]*$/.test(t)) return null;
    t = t.replace(/\s/g, '');
    var c = t.lastIndexOf(','), d = t.lastIndexOf('.');
    if (c > -1 && d > -1) { if (c > d) t = t.replace(/\./g, '').replace(',', '.'); else t = t.replace(/,/g, ''); }
    else if (c > -1) { if (/^\d{1,3}(,\d{3})+$/.test(t)) t = t.replace(/,/g, ''); else t = t.replace(',', '.'); }
    else if (d > -1 && (t.match(/\./g) || []).length > 1) t = t.replace(/\./g, '');
    var v = parseFloat(t); if (isNaN(v)) return null; return neg ? -v : v;
  }
  /* ---------- كلمات العناوين ---------- */
  var HK = [
    ['skip', /ضريبه|vat|tax|خصم|discount|disc\b/],
    ['uom', /^(الوحده|وحده|unit|uom|وحده القياس|الوحده القياسيه|u\/m)$/],
    ['serial', /^(م|#|no\.?|n|مسلسل|تسلسل|serial|sl|sn|ر\.?م|ردیف|s\.?no|sr\.?)$/],
    ['code', /كود|رقم الصنف|رقم المنتج|رقم المادهه?|رقم الماده|باركود|sku|\bcode\b|item ?(no|#|code|number)|part ?(no|number|#)|barcode|\bref\b|مرجع|الرقم/],
    ['qty', /كميه|الكميه|(^|\s)(ال)?عدد(\s|$)|\bqty\b|quantity|\bpcs\b|الوحدات|received qty|ordered qty|\bq\b/],
    ['price', /سعر|price|\brate\b|unit cost|التكلفه|تكلفه/],
    ['total', /اجمالي|اجماله|مجموع|المجموع|المبلغ|قيمه|\btotal\b|amount|\bnet\b|الصافي|line total|extended/],
    ['desc', /صنف|الاصناف|بيان|البيان|وصف|الوصف|(^|\s)اسم(\s|$)|المنتج|منتج|المادهه?|الماده|تفاصيل|description|\bitem\b|product|particulars|material|goods|\bname\b|الخدمه|service/]
  ];
  function hKind(cell) { var k = key(cell); if (!k || k.length > 40) return ''; for (var i = 0; i < HK.length; i++) if (HK[i][1].test(k)) return HK[i][0]; return ''; }
  var FOOT = /^(الاجمالي|اجمالي|المجموع|مجموع|الضريبه|ضريبه|vat|sub ?total|total|grand|خصم|discount|شحن|shipping|net|المبلغ المستحق|المبلغ الاجمالي|ملاحظات|ملاحظه|notes?|توقيع|signature|المستلم|received by|prepared|اعتماد|page|صفحه|iban|رقم الفاتوره|فاتوره|invoice|التاريخ|date|الرقم الضريبي|tax ?id|هاتف|phone|جوال|mobile|المورد|supplier|العميل|customer|بيانات|عنوان|address|امر شراء|purchase order|\bpo\b|اشعار|سند|delivery note|شروط|terms|مبلغ|المبلغ|فقط|only|كتابه|written|bank|البنك|حساب|رقم المرجع|مرجع|الشروط|الدفع|payment|رقم الحساب)/;
  var ENT = /(^|\s)(الاجمالي|اجمالي|المجموع|مجموع|ضريبه القيمه|sub ?total|grand total|total)(\s|$)/;
  function isFooter(cells) { var k = key(cells.filter(function (c) { return c && !/^[\d.,\s%\-]+$/.test(c); })[0] || ''); if (!k) return false; return FOOT.test(k) || ENT.test(k) && cells.filter(function (c) { return parseNum(c) == null && /[A-Za-z؀-ۿ]{2}/.test(c); }).length <= 1; }
  function hasLetters(s) { return /[A-Za-z؀-ۿ]{2,}/.test(s); }
  function codeLike(s) { s = clean(s); if (!s || /\s/.test(s) && s.length > 24) return false; return /^[A-Za-z0-9][A-Za-z0-9\-_\/.]{1,24}$/.test(s) && (/\d/.test(s)) && (/[A-Za-z]/.test(s) || s.replace(/\D/g, '').length >= 5) && parseNum(s) == null || /^\d{6,14}$/.test(s); }

  /* ---------- تجهيز الصفوف ---------- */
  function norm(rows) {
    var out = [];
    (rows || []).forEach(function (r) {
      if (!r) return; if (typeof r === 'string') r = [r];
      var cells = r.map(clean); while (cells.length && !cells[cells.length - 1]) cells.pop();
      if (!cells.some(Boolean)) return;
      var ne = cells.filter(Boolean);
      if (ne.length === 1 && cells.length === 1) { out.push(tokenize(ne[0])); }
      else out.push(cells);
    });
    return out;
  }
  /* نص حر: ندمج كلمات الوصف المتجاورة ونفصل الأرقام */
  function tokenize(line) {
    var sp = line.split(/ \| |\t|\s{2,}/); if (sp.length > 1) return sp.map(clean);
    var toks = line.split(' '), cells = [], cur = [];
    toks.forEach(function (t) { var n = parseNum(t); if (n != null && !(cur.length === 0 && false)) { if (cur.length) { cells.push(cur.join(' ')); cur = []; } cells.push(t); } else cur.push(t); });
    if (cur.length) cells.push(cur.join(' '));
    return cells;
  }
  /* ---------- صف العناوين ---------- */
  function findHeader(R) {
    var best = null;
    for (var i = 0; i < Math.min(R.length, 60); i++) {
      var ks = R[i].map(hKind), set = {}; ks.forEach(function (k) { if (k) set[k] = 1; });
      var n = Object.keys(set).length, score = n + (set.qty ? 2 : 0) + (set.desc || set.code ? 1 : 0) + (set.price || set.total ? 1 : 0);
      if (n >= 2 && (set.qty || set.price || set.total) && (set.desc || set.code || set.qty) && (!best || score > best.score)) { best = { i: i, ks: ks, score: score }; if (score >= 6) break; }
    }
    return best;
  }
  /* ---------- حل أرقام الصف بعلاقة الكمية × السعر = الإجمالي ---------- */
  function solve(nums) {
    var k = nums.length, best = null;
    if (k >= 3) {
      for (var a = 0; a < k; a++) for (var b = 0; b < k; b++) { if (a === b) continue; for (var c = 0; c < k; c++) { if (c === a || c === b) continue; var qv = nums[a], pv = nums[b], tv = nums[c]; if (!(qv > 0) || !(pv > 0)) continue; var e = Math.abs(qv * pv - tv); if (e <= Math.max(0.51, tv * 0.012)) { var integ = Math.abs(qv - Math.round(qv)) < 1e-9 ? 0 : 1, sc = integ * 10 + (qv > pv ? 5 : 0) + a * 0.01 + (c < a ? 0.5 : 0); if (!best || sc < best.sc) best = { q: a, p: b, t: c, sc: sc }; } } }
    }
    return best;
  }
  /* ---------- الاستخراج ---------- */
  function extract(rows, kind) {
    var R = norm(rows), diag = { method: '', header: null, rows: R.length, skipped: 0 }, items = [];
    if (!R.length) return { items: [], diag: diag };
    var H = findHeader(R), start = 0, map = null;
    if (H) {
      start = H.i + 1; map = {}; var order = [];
      H.ks.forEach(function (k, ix) { if (k && k !== 'skip' && k !== 'uom' && k !== 'serial') { if (map[k] == null) map[k] = ix; order.push(k); } });
      if (map.desc == null && map.code != null) { map.desc = map.code; }
      diag.header = R[H.i].filter(Boolean).join(' · '); diag.method = 'header';
      map._order = order.filter(function (k) { return k === 'qty' || k === 'price' || k === 'total'; }); map._len = R[H.i].length;
    } else diag.method = 'infer';
    var cand = [];
    for (var i = start; i < R.length; i++) {
      var cells = R[i];
      if (H && cells.map(hKind).filter(Boolean).length >= 2 && cells.filter(function (c) { return parseNum(c) != null; }).length === 0) { diag.skipped++; continue; }
      if (isFooter(cells)) { diag.skipped++; continue; }
      cand.push(cells);
    }
    /* عمود مسلسل (1،2،3…) في أول الصف؟ */
    var ser = 0, tot = 0; cand.forEach(function (c, ix) { if (c.length > 2) { tot++; var n = parseNum(c[0]); if (n != null && c[0].length <= 3 && Math.abs(n - (ix + 1)) <= 2 && Math.round(n) === n) ser++; } });
    var hasSerial = tot >= 2 && ser / tot >= 0.6;
    var layout = []; /* نتائج حل الثلاثيات لاستنتاج ترتيب الأعمدة */
    var parsed = cand.map(function (cells0) {
      var cells = cells0.slice(); if (!H && hasSerial && cells.length > 2 && parseNum(cells[0]) != null && cells[0].length <= 3) cells.shift();
      var obj = { cells: cells, text: [], nums: [], numIdx: [] };
      cells.forEach(function (c, ix) { var n = parseNum(c); if (n != null && !(c.length > 14 && /^\d+$/.test(c))) { obj.nums.push(n); obj.numIdx.push(ix); } else if (c) obj.text.push({ v: c, ix: ix }); });
      return obj;
    });
    /* مرحلة 1: ترتيب الأرقام من الصفوف الأكمل */
    var posVotes = {};
    parsed.forEach(function (o) { var s = solve(o.nums); if (s) { var kk = o.nums.length, sig = [kk - 1 - s.q, kk - 1 - s.p, kk - 1 - s.t].join(','); posVotes[sig] = (posVotes[sig] || 0) + 1; o.sol = s; } });
    var topSig = null, tv = 0; Object.keys(posVotes).forEach(function (k) { if (posVotes[k] > tv) { tv = posVotes[k]; topSig = k; } });
    var lay = topSig ? topSig.split(',').map(Number) : null; /* مواضع q,p,t بين الأرقام */
    parsed.forEach(function (o) {
      var nm = '', cd = '', q = null, p = null, t = null;
      /* الاسم والكود */
      var txt = o.text.filter(function (x) { return hasLetters(x.v) || codeLike(x.v); });
      if (H && map && map.desc != null && o.cells.length >= Math.max(2, (map._len || 0) - 1)) {
        /* فهرسة مباشرة حسب العناوين عندما يتطابق عدد الأعمدة */
        var off = o.cells.length - (map._len || o.cells.length), at = function (k) { return map[k] == null ? null : o.cells[map[k] + (off > 0 ? 0 : 0)]; };
        var qq = at('qty') != null ? parseNum(at('qty')) : null, pp = at('price') != null ? parseNum(at('price')) : null, tt = at('total') != null ? parseNum(at('total')) : null;
        var dn = at('desc'), dc = map.code != null ? at('code') : '';
        if (dn && (hasLetters(dn) || codeLike(dn)) && (qq != null || pp != null || tt != null)) { nm = dn; cd = (map.code != null && map.code !== map.desc && dc && !hasLetters(dc.replace(/[A-Za-z0-9\-_\/.]/g, ''))) ? dc : (map.code != null && map.code !== map.desc ? dc || '' : ''); q = qq; p = pp; t = tt; }
      }
      if (q == null && !(p != null && t != null)) {
        if (!o.nums.length) return; nm = ''; cd = ''; p = null; t = null;
        var s0 = o.sol, n = o.nums, k = n.length, qi = -1, pi = -1, ti = -1;
        if (s0) { qi = s0.q; pi = s0.p; ti = s0.t; }
        else if (kind === 'gr' && !(map && map._order && map._order.length > 1)) { qi = k - 1; }
        else if (k >= 3 && lay && k - 1 - Math.max(lay[0], lay[1], lay[2]) >= 0) { qi = k - 1 - lay[0]; pi = k - 1 - lay[1]; ti = k - 1 - lay[2]; }
        else if (k >= 3) { qi = k - 2; pi = k - 1; }
        else if (k === 2) {
          var a = n[0], b = n[1];
          if (map && map._order && map._order.length === 2) { var ord = map._order; if (ord[0] === 'qty') { qi = 0; if (ord[1] === 'price') pi = 1; else ti = 1; } else { qi = 1; if (ord[0] === 'price') pi = 0; else ti = 0; } }
          else { var intA = Math.abs(a - Math.round(a)) < 1e-9, intB = Math.abs(b - Math.round(b)) < 1e-9; if (intA && !(intB && b < a)) { qi = 0; pi = 1; } else if (intB && !intA) { qi = 1; pi = 0; } else if (a <= b) { qi = 0; pi = 1; } else { qi = 1; pi = 0; } }
        } else if (k === 1) qi = 0;
        var used = [qi, pi, ti].filter(function (x) { return x >= 0; }).map(function (x) { return o.numIdx[x]; }), first = Math.min.apply(null, used);
        q = qi >= 0 ? n[qi] : null; p = pi >= 0 ? n[pi] : null; t = ti >= 0 ? n[ti] : null;
        /* الاسم = كل ما قبل أول رقم مستخدم؛ والكود = خلية/كلمة تشبه الكود */
        var pieces = o.cells.slice(0, first).filter(Boolean), after = o.cells.slice(first + 1).filter(function (c) { return c && parseNum(c) == null && hasLetters(c); });
        if (!pieces.some(hasLetters)) pieces = pieces.concat(after);
        var words = []; pieces.forEach(function (c) { if (parseNum(c) == null || true) words.push(c); });
        var joined = words.join(' ').split(' '), cdw = '';
        if (joined.length > 1 && codeLike(joined[0]) && joined[0].length <= 16 && /[A-Za-z]/.test(joined[0])) { cdw = joined.shift(); }
        else if (joined.length > 1 && codeLike(joined[joined.length - 1]) && /^[A-Z]{1,5}[-_]?\d+$/i.test(joined[joined.length - 1]) && false) { cdw = ''; }
        if (!cdw) { var cc = o.cells.slice(0, first).filter(function (c) { return codeLike(c) && !/\s/.test(c); }); if (cc.length && o.cells.slice(0, first).filter(hasLetters).length > cc.filter(hasLetters).length) { cdw = cc[0]; joined = o.cells.slice(0, first).filter(function (c) { return c !== cdw; }).join(' ').split(' '); } }
        nm = joined.join(' '); cd = cdw;
        if (!hasLetters(nm) && !cd) return;
        if (!hasLetters(nm)) nm = cd;
      }
      if (q == null && p != null && t != null && p > 0) q = t / p;
      if (p == null && t != null && q > 0) p = t / q;
      if (q == null || !(q > 0) || q > 1e7) return;
      if (kind !== 'gr' && p == null) p = 0;
      nm = clean(nm).replace(/^[\-•*·.:|]+\s*/, ''); if (!nm || nm.length < 2) return;
      items.push({ n: nm, c: clean(cd), q: Math.round(q * 1e4) / 1e4, p: p == null ? null : Math.round(p * 1e4) / 1e4, t: t });
    });
    /* حارس: إن بقيت أسطر قليلة جدًا مقارنة بالمرشحة فالأرجح أن الاستنتاج ضعيف */
    diag.found = items.length; diag.candidates = cand.length;
    diag.conf = cand.length ? Math.round(items.length / cand.length * 100) : 0;
    return { items: items, diag: diag };
  }
  /* تحويل لأسطر الحقل: اسم | كود | كمية [| سعر] */
  function toLines(items, kind) { return items.map(function (x) { return [x.n.replace(/\|/g, '/'), (x.c || '').replace(/\|/g, '/'), x.q].concat(kind === 'gr' ? [] : [x.p == null ? '' : x.p]).join(' | '); }).join('\n'); }
  g.DocSmart = { extract: extract, toLines: toLines, parseNum: parseNum, norm: norm };
})(window);
