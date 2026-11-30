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
    ['skip', /مبلغ الضريبه|قيمه الضريبه|نسبه الضريبه|نسبه ال?ضريبه|^ال?ضريبه|^ضريبه|^vat|^tax|vat ?(amount|%|rate)|خصم|discount|disc\b/],
    ['uom', /^(الوحده|وحده|unit|uom|وحده القياس|الوحده القياسيه|u\/m)$/],
    ['serial', /^(م|#|no\.?|n|مسلسل|تسلسل|serial|sl|sn|ر\.?م|ردیف|s\.?no|sr\.?)$/],
    ['code', /كود|رقم الصنف|رقم المنتج|رقم المادهه?|رقم الماده|باركود|sku|\bcode\b|item ?(no|#|code|number)|part ?(no|number|#)|barcode|\bref\b|مرجع|الرقم/],
    ['qty', /كميه|الكميه|(^|\s)(ال)?عدد(\s|$)|\bqty\b|quantity|\bpcs\b|الوحدات|received qty|ordered qty|\bq\b/],
    ['price', /سعر|price|\brate\b|unit cost|التكلفه|تكلفه/],
    ['total', /قبل الضريبه|شامل الضريبه|اجمالي|اجماله|مجموع|المجموع|المبلغ|قيمه|\btotal\b|amount|\bnet\b|الصافي|line total|extended/],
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
      for (var a = 0; a < k; a++) for (var b = 0; b < k; b++) { if (a === b) continue; for (var c = 0; c < k; c++) { if (c === a || c === b) continue; var qv = nums[a], pv = nums[b], tv = nums[c]; if (!(qv > 0) || !(pv > 0)) continue; var e = Math.abs(qv * pv - tv); if (e <= Math.max(0.51, tv * 0.012)) { var integ = Math.abs(qv - Math.round(qv)) < 1e-9 ? 0 : 1, sc = integ * 10 + (a > b ? 5 : 0) + a * 0.01 + (c < a ? 0.5 : 0); if (!best || sc < best.sc) best = { q: a, p: b, t: c, sc: sc }; } } }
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

  /* ====================== قراءة الملفات ====================== */
  function loadScript(u) { return new Promise(function (ok, no) { if (document.querySelector('script[data-ds="' + u + '"]')) return ok(); var e = document.createElement('script'); e.src = u; e.dataset.ds = u; e.onload = ok; e.onerror = function () { no(new Error('تعذّر تحميل مكتبة القراءة')); }; document.head.appendChild(e); }); }
  function decodeText(buf) {
    var u = new Uint8Array(buf), enc = 'utf-8', off = 0;
    if (u[0] === 0xEF && u[1] === 0xBB && u[2] === 0xBF) { off = 3; }
    else if (u[0] === 0xFF && u[1] === 0xFE) { enc = 'utf-16le'; off = 2; }
    else if (u[0] === 0xFE && u[1] === 0xFF) { enc = 'utf-16be'; off = 2; }
    else { try { new TextDecoder('utf-8', { fatal: true }).decode(u); } catch (e) { enc = 'windows-1256'; } }
    return new TextDecoder(enc).decode(u.subarray(off));
  }
  function csvRows(t) {
    var first = t.split('\n')[0] || '', d = ',', cs = { ',': 0, ';': 0, '\t': 0, '|': 0 };
    for (var i = 0; i < Math.min(t.length, 4000); i++) if (cs[t[i]] !== undefined) cs[t[i]]++;
    Object.keys(cs).forEach(function (k) { if (cs[k] > cs[d]) d = k; });
    var rows = [], r = [], c = '', q = false;
    for (i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === d) { r.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some(function (x) { return x.trim(); })) rows.push(r); r = []; } else c += ch; }
    if (c !== '' || r.length) { r.push(c); if (r.some(function (x) { return x.trim(); })) rows.push(r); }
    return rows;
  }
  function htmlRows(t) {
    var d = new DOMParser().parseFromString(t, 'text/html'), best = [], sheets = [];
    [].forEach.call(d.querySelectorAll('table'), function (tb, ti) { if (tb.querySelector('table')) return; var rows = []; [].forEach.call(tb.querySelectorAll('tr'), function (tr) { var cells = []; [].forEach.call(tr.children, function (td) { if (!/^t[dh]$/i.test(td.tagName)) return; cells.push((td.textContent || '').replace(/\s+/g, ' ').trim()); var cs = parseInt(td.getAttribute('colspan') || '1', 10); for (var k = 1; k < cs && k < 30; k++) cells.push(''); }); if (cells.some(Boolean)) rows.push(cells); }); if (rows.length) sheets.push({ name: 'جدول ' + (ti + 1), rows: rows }); });
    if (!sheets.length) { var lines = (d.body ? d.body.innerText || d.body.textContent : '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean); if (lines.length) sheets.push({ name: 'نص', rows: lines.map(function (x) { return [x]; }) }); }
    return sheets;
  }
  function xml2003(t) {
    var d = new DOMParser().parseFromString(t, 'application/xml'), sheets = [];
    [].forEach.call(d.getElementsByTagName('Worksheet'), function (ws, i) { var rows = []; [].forEach.call(ws.getElementsByTagName('Row'), function (r) { var row = [], ix = 0; [].forEach.call(r.getElementsByTagName('Cell'), function (c) { var a = c.getAttribute('ss:Index') || c.getAttribute('Index'); if (a) ix = parseInt(a, 10) - 1; var dt = c.getElementsByTagName('Data')[0]; row[ix] = dt ? dt.textContent : ''; ix++; }); for (var j = 0; j < row.length; j++) if (row[j] === undefined) row[j] = ''; if (row.some(Boolean)) rows.push(row); }); if (rows.length) sheets.push({ name: ws.getAttribute('ss:Name') || ws.getAttribute('Name') || 'ورقة ' + (i + 1), rows: rows }); });
    return sheets;
  }
  function colIdx(ref) { var s = ref.replace(/\d/g, ''), n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n - 1; }
  function xlsxSheets(buf) {
    return loadScript('/assets/vendor/jszip/jszip.min.js').then(function () { return window.JSZip.loadAsync(buf); }).then(function (z) {
      var P = function (x) { return new DOMParser().parseFromString(x, 'application/xml'); }, wb = z.file('xl/workbook.xml'); if (!wb) throw new Error('ملف Excel غير صالح');
      var rel = z.file('xl/_rels/workbook.xml.rels'), sst = z.file('xl/sharedStrings.xml');
      return Promise.all([wb.async('string'), rel ? rel.async('string') : '', sst ? sst.async('string') : '']).then(function (a) {
        var w = P(a[0]), rm = {}, ss = [];
        if (a[1]) [].forEach.call(P(a[1]).getElementsByTagName('Relationship'), function (r) { rm[r.getAttribute('Id')] = r.getAttribute('Target'); });
        if (a[2]) [].forEach.call(P(a[2]).getElementsByTagName('si'), function (si) { var t = ''; for (var c = si.firstChild; c; c = c.nextSibling) { if (c.nodeType !== 1) continue; if (c.localName === 't') t += c.textContent; else if (c.localName === 'r') { for (var k = c.firstChild; k; k = k.nextSibling) if (k.nodeType === 1 && k.localName === 't') t += k.textContent; } } ss.push(t); });
        var list = [].map.call(w.getElementsByTagName('sheet'), function (s, i) { var rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), t = (rm[rid] || ('worksheets/sheet' + (i + 1) + '.xml')).replace(/^\//, ''); return { name: s.getAttribute('name') || 'ورقة ' + (i + 1), p: /^xl\//.test(t) ? t : 'xl/' + t, hidden: s.getAttribute('state') === 'hidden' }; });
        return Promise.all(list.map(function (sh) { var f = z.file(sh.p); if (!f) return { name: sh.name, rows: [] }; return f.async('string').then(function (x) { var d = P(x), rows = []; [].forEach.call(d.getElementsByTagName('row'), function (r) { var row = []; [].forEach.call(r.getElementsByTagName('c'), function (c) { var i = colIdx(c.getAttribute('r') || 'A1'), t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = ''; if (t === 's') val = ss[+(v ? v.textContent : 0)] || ''; else if (t === 'inlineStr') val = c.textContent; else val = v ? v.textContent : ''; row[i] = val; }); for (var j = 0; j < row.length; j++) if (row[j] === undefined) row[j] = ''; if (row.some(function (q) { return String(q).trim(); })) rows.push(row); }); return { name: sh.name, rows: rows, hidden: sh.hidden }; }); }));
      });
    });
  }
  /* ---------- قارئ xls القديم (BIFF8 داخل حاوية OLE2) ---------- */
  function biffSheets(buf) {
    var u = new Uint8Array(buf), dv = new DataView(buf);
    if (!(u[0] === 0xD0 && u[1] === 0xCF && u[2] === 0x11 && u[3] === 0xE0)) throw new Error('not-cfb');
    var ss = 1 << dv.getUint16(30, true), ms = 1 << dv.getUint16(32, true), nfat = dv.getUint32(44, true), dir0 = dv.getUint32(48, true), cut = dv.getUint32(56, true), mf0 = dv.getUint32(60, true), nmf = dv.getUint32(64, true), dif0 = dv.getUint32(68, true), ndif = dv.getUint32(72, true);
    var sec = function (n) { return 512 + n * ss; }, difat = [], i;
    for (i = 0; i < 109; i++) { var x = dv.getUint32(76 + i * 4, true); if (x < 0xFFFFFFFA) difat.push(x); }
    var ds = dif0; for (i = 0; i < ndif && ds < 0xFFFFFFFA; i++) { var base = sec(ds), cnt = ss / 4 - 1; for (var k = 0; k < cnt; k++) { var y = dv.getUint32(base + k * 4, true); if (y < 0xFFFFFFFA) difat.push(y); } ds = dv.getUint32(base + cnt * 4, true); }
    var fat = []; difat.slice(0, nfat).forEach(function (sn) { var b = sec(sn); for (var k = 0; k < ss / 4; k++) fat.push(dv.getUint32(b + k * 4, true)); });
    function chain(start) { var out = [], n = start, g = 0; while (n < 0xFFFFFFFA && g++ < 1e6) { out.push(n); n = fat[n]; } return out; }
    function readChain(start, size) { var ch = chain(start), o = new Uint8Array(ch.length * ss); ch.forEach(function (sn, ix) { o.set(u.subarray(sec(sn), sec(sn) + ss), ix * ss); }); return size != null ? o.subarray(0, size) : o; }
    var dirb = readChain(dir0), ddv = new DataView(dirb.buffer, dirb.byteOffset, dirb.byteLength), ents = [];
    for (i = 0; i + 128 <= dirb.length; i += 128) { var nl = ddv.getUint16(i + 64, true), nm = ''; for (var q = 0; q < Math.max(0, nl / 2 - 1); q++) nm += String.fromCharCode(ddv.getUint16(i + q * 2, true)); ents.push({ n: nm, t: dirb[i + 66], st: ddv.getUint32(i + 116, true), sz: ddv.getUint32(i + 120, true) }); }
    var root = ents[0], wbE = ents.filter(function (e) { return e.t === 2 && /^(Workbook|Book)$/i.test(e.n); })[0]; if (!wbE) throw new Error('no-workbook');
    var data;
    if (wbE.sz < cut) { var mini = readChain(root.st, root.sz), mfat = [], mfb = readChain(mf0), mdv = new DataView(mfb.buffer, mfb.byteOffset, mfb.byteLength); for (i = 0; i + 4 <= mfb.length; i += 4) mfat.push(mdv.getUint32(i, true)); data = new Uint8Array(wbE.sz); var n = wbE.st, pos = 0; while (n < 0xFFFFFFFA && pos < wbE.sz) { var part = mini.subarray(n * ms, n * ms + ms); data.set(part.subarray(0, Math.min(ms, wbE.sz - pos)), pos); pos += ms; n = mfat[n]; } }
    else data = readChain(wbE.st, wbE.sz);
    var d = new DataView(data.buffer, data.byteOffset, data.byteLength), recs = [], p = 0;
    while (p + 4 <= data.length) { var id = d.getUint16(p, true), len = d.getUint16(p + 2, true); recs.push({ id: id, o: p + 4, l: len }); p += 4 + len; }
    var sst = [], names = [], sheets = [], cur = null;
    function rdStr(r16, cch, flg, chunks, state) { /* قراءة سلسلة SST عبر حدود CONTINUE */
      var s = '', hi = flg & 1, left = cch;
      while (left > 0) { if (state.off >= chunks[state.c].l) { state.c++; state.off = 0; if (state.c >= chunks.length) break; hi = data[chunks[state.c].o] & 1; state.off = 1; } var cd = chunks[state.c], avail = (cd.l - state.off) / (hi ? 2 : 1), take = Math.min(left, Math.floor(avail)); if (take <= 0) { state.off = cd.l; continue; } for (var k = 0; k < take; k++) { if (hi) s += String.fromCharCode(d.getUint16(cd.o + state.off + k * 2, true)); else s += String.fromCharCode(data[cd.o + state.off + k]); } state.off += take * (hi ? 2 : 1); left -= take; }
      return s;
    }
    var xf = function (v) { return v; };
    for (i = 0; i < recs.length; i++) {
      var r = recs[i];
      if (r.id === 0x85) { var cch = data[r.o + 6], fl = data[r.o + 7], nm2 = ''; for (var m = 0; m < cch; m++) nm2 += (fl & 1) ? String.fromCharCode(d.getUint16(r.o + 8 + m * 2, true)) : String.fromCharCode(data[r.o + 8 + m]); names.push(nm2); }
      else if (r.id === 0xFC) { var chunks = [r]; var j = i + 1; while (j < recs.length && recs[j].id === 0x3C) { chunks.push(recs[j]); j++; } var uniq = d.getUint32(r.o + 4, true), st = { c: 0, off: 8 }; for (var u2 = 0; u2 < uniq; u2++) { var cc = chunks[st.c]; if (st.off + 3 > cc.l) { if (st.c + 1 < chunks.length) { st.c++; st.off = 0; cc = chunks[st.c]; } else break; } var ch = d.getUint16(cc.o + st.off, true), fg = data[cc.o + st.off + 2]; st.off += 3; var runs = 0, ph = 0; if (fg & 8) { runs = d.getUint16(cc.o + st.off, true); st.off += 2; } if (fg & 4) { ph = d.getUint32(cc.o + st.off, true); st.off += 4; } sst.push(rdStr(0, ch, fg, chunks, st)); var skip = runs * 4 + ph; while (skip > 0 && st.c < chunks.length) { var rem = chunks[st.c].l - st.off; if (skip <= rem) { st.off += skip; skip = 0; } else { skip -= rem; st.c++; st.off = 0; } } } i = j - 1; }
      else if (r.id === 0x809) { var bt = d.getUint16(r.o + 2, true); if (bt === 0x10) { cur = { name: names[sheets.length] || ('ورقة ' + (sheets.length + 1)), cells: {}, maxc: 0 }; sheets.push(cur); } else cur = null; }
      else if (cur) {
        var rw, cl;
        if (r.id === 0xFD) { rw = d.getUint16(r.o, true); cl = d.getUint16(r.o + 2, true); (cur.cells[rw] = cur.cells[rw] || {})[cl] = sst[d.getUint32(r.o + 6, true)] || ''; }
        else if (r.id === 0x204) { rw = d.getUint16(r.o, true); cl = d.getUint16(r.o + 2, true); var ln = d.getUint16(r.o + 6, true), fl2 = data[r.o + 8], tx = ''; for (var z = 0; z < ln; z++) tx += (fl2 & 1) ? String.fromCharCode(d.getUint16(r.o + 9 + z * 2, true)) : String.fromCharCode(data[r.o + 9 + z]); (cur.cells[rw] = cur.cells[rw] || {})[cl] = tx; }
        else if (r.id === 0x203) { rw = d.getUint16(r.o, true); cl = d.getUint16(r.o + 2, true); (cur.cells[rw] = cur.cells[rw] || {})[cl] = String(d.getFloat64(r.o + 6, true)); }
        else if (r.id === 0x27E) { rw = d.getUint16(r.o, true); cl = d.getUint16(r.o + 2, true); (cur.cells[rw] = cur.cells[rw] || {})[cl] = String(rk(d.getUint32(r.o + 6, true))); }
        else if (r.id === 0xBD) { rw = d.getUint16(r.o, true); var c0 = d.getUint16(r.o + 2, true), n2 = (r.l - 6) / 6; for (var kk = 0; kk < n2; kk++) (cur.cells[rw] = cur.cells[rw] || {})[c0 + kk] = String(rk(d.getUint32(r.o + 4 + kk * 6 + 2, true))); }
        else if (r.id === 0x06) { rw = d.getUint16(r.o, true); cl = d.getUint16(r.o + 2, true); if (!(data[r.o + 12] === 0xFF && data[r.o + 13] === 0xFF)) (cur.cells[rw] = cur.cells[rw] || {})[cl] = String(d.getFloat64(r.o + 6, true)); else if (recs[i + 1] && recs[i + 1].id === 0x207) { var rs = recs[i + 1], l3 = d.getUint16(rs.o, true), f3 = data[rs.o + 2], t3 = ''; for (var z2 = 0; z2 < l3; z2++) t3 += (f3 & 1) ? String.fromCharCode(d.getUint16(rs.o + 3 + z2 * 2, true)) : String.fromCharCode(data[rs.o + 3 + z2]); (cur.cells[rw] = cur.cells[rw] || {})[cl] = t3; } }
      }
    }
    function rk(v) { var n; if (v & 2) n = v >> 2; else { var b = new DataView(new ArrayBuffer(8)); b.setUint32(4, v & 0xFFFFFFFC, true); n = b.getFloat64(0, true); } return (v & 1) ? n / 100 : n; }
    return sheets.map(function (sh) { var rows = [], keys = Object.keys(sh.cells).map(Number).sort(function (a, b) { return a - b; }); keys.forEach(function (rw) { var o = sh.cells[rw], mx = Math.max.apply(null, Object.keys(o).map(Number)), row = []; for (var c = 0; c <= mx; c++) row.push(o[c] === undefined ? '' : o[c]); if (row.some(function (x) { return String(x).trim(); })) rows.push(row); }); return { name: sh.name, rows: rows }; });
  }
  /* نقطة الدخول: ملف → أوراق [{name, rows}] أو null إن كانت الصيغة تُقرأ بمسار آخر (PDF/Word/صورة) */
  function readSheets(f) {
    var n = f.name.toLowerCase(), ext = (n.match(/\.([a-z0-9]+)$/) || [])[1] || '';
    if (/^(pdf|docx?|dotx|odt|rtf|png|jpe?g|webp|bmp|gif|tiff?|pptx)$/.test(ext)) return Promise.resolve(null);
    return f.arrayBuffer().then(function (buf) {
      var u = new Uint8Array(buf), head = '';
      if (u[0] === 0x50 && u[1] === 0x4B) return xlsxSheets(buf);
      if (u[0] === 0xD0 && u[1] === 0xCF) { return Promise.resolve().then(function () { return biffSheets(buf); }).catch(function (e) { throw new Error('تعذّرت قراءة ملف xls القديم (' + (e.message || '') + '). افتحه في Excel واحفظه بصيغة xlsx أو CSV.'); }); }
      var t = decodeText(buf); head = t.slice(0, 600).toLowerCase();
      if (/<table|<html|<!doctype html/.test(head) || /<table/i.test(t.slice(0, 5000))) return htmlRows(t);
      if (/urn:schemas-microsoft-com:office:spreadsheet|<workbook/.test(head)) return xml2003(t);
      return [{ name: 'ملف نصي', rows: csvRows(t) }];
    });
  }
  /* اختيار أفضل ورقة: الأكثر أصنافًا مكتشفة */
  function bestSheet(sheets, kind) {
    var best = null;
    sheets.forEach(function (sh) { if (!sh.rows.length || sh.hidden) return; var r = extract(sh.rows, kind), sc = r.items.length * 10 + (r.diag.header ? 3 : 0); if (!best || sc > best.sc) best = { sc: sc, res: r, sheet: sh }; });
    return best;
  }
  g.DocSmart = { readSheets: readSheets, bestSheet: bestSheet, decodeText: decodeText, extract: extract, toLines: toLines, parseNum: parseNum, norm: norm };
})(window);
