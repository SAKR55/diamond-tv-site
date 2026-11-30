/* DIAMOND Accounting System — UI part 8: rich products (details) + import from external sheet */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, opt = U.opt;
  function today() { return A.today(); }
  var FIELDS = [
    ['n', 'اسم الصنف', 'Name', /اسم|بيان|صنف|منتج|وصف الصنف|item|product|name|description/i, 1],
    ['code', 'الكود / SKU', 'Code / SKU', /كود|رمز|sku|code|ref|مرجع/i],
    ['barcode', 'الباركود', 'Barcode', /باركود|barcode|ean|upc/i],
    ['cat', 'الفئة', 'Category', /فئة|تصنيف|قسم|categ|group|class/i],
    ['unit', 'الوحدة', 'Unit', /وحدة|unit|uom/i],
    ['price', 'سعر البيع', 'Sale price', /سعر البيع|بيع|سعر|price|sale|sell|retail/i],
    ['cost', 'التكلفة', 'Cost', /تكلفة|شراء|cost|purchase|buy/i],
    ['vr', 'الضريبة %', 'Tax %', /ضريب|vat|tax/i],
    ['min', 'الحد الأدنى', 'Min', /حد أدنى|الحد الادنى|أدنى|min|reorder/i],
    ['max', 'الحد الأعلى', 'Max', /حد أعلى|أعلى|max/i],
    ['vendn', 'المورد', 'Supplier', /مورد|supplier|vendor/i],
    ['desc', 'الوصف / التفاصيل', 'Description', /تفاصيل|ملاحظ|detail|note|desc/i],
    ['qty', 'الرصيد الافتتاحي', 'Opening qty', /رصيد|كمية|مخزون|qty|quantity|stock|on hand|balance/i]
  ];
  function nm(v) { var s = String(v == null ? '' : v).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[٫]/g, '.').replace(/[,٬\s%]/g, ''); var x = parseFloat(s); return isFinite(x) ? x : 0; }
  function cats() { var o = {}; A.S.items.forEach(function (i) { if (i.cat) o[i.cat] = 1; }); return Object.keys(o).sort(); }
  function setStockOpening(it, q, cost, d) {
    if (!(q > 0)) return;
    A.S.stk.push({ id: A.uid(), no: A.nextNo('stk', 'STK-'), d: d || today(), item: it.id, q: q, cost: cost || it.cost || 0, note: T('رصيد افتتاحي', 'Opening balance') });
    if (A.mkPick) { var p = A.mkPick({ type: 'adj', st: 'done', from: 'loss', to: A.defLoc(), lines: [{ item: it.id, n: it.n, q: q, dq: q }], note: T('رصيد افتتاحي', 'Opening balance') }); p.dd = d || today(); }
  }

  /* ---------- product modal ---------- */
  function itemModal(id) {
    var S = A.S, it = id ? S.items.find(function (x) { return x.id === id; }) : { vr: S.co.rates[0] };
    var sup = '<select id="it-vn">' + U.partyOpts('s', it.vend || '') + '</select>';
    var ov = U.modal(id ? T('تعديل صنف', 'Edit item') : T('صنف جديد', 'New item'),
      '<div class="frow">' + U.field('it-n', T('الاسم', 'Name'), '<input id="it-n" value="' + esc(it.n || '') + '">') + U.field('it-c', T('الكود / SKU', 'Code / SKU'), '<input id="it-c" value="' + esc(it.code || '') + '">') + U.field('it-b', T('الباركود', 'Barcode'), '<input id="it-b" value="' + esc(it.barcode || '') + '">') + '</div>' +
      '<div class="frow">' + U.field('it-g', T('الفئة', 'Category'), '<input id="it-g" list="it-gl" value="' + esc(it.cat || '') + '"><datalist id="it-gl">' + cats().map(function (c) { return '<option value="' + esc(c) + '">'; }).join('') + '</datalist>') + U.field('it-u', T('الوحدة', 'Unit'), '<input id="it-u" list="it-ul" value="' + esc(it.unit || '') + '"><datalist id="it-ul"><option value="قطعة"><option value="كرتون"><option value="كجم"><option value="لتر"><option value="متر"><option value="ساعة"></datalist>') + U.field('it-vn', T('المورد الافتراضي', 'Default supplier'), sup) + '</div>' +
      '<div class="frow">' + U.field('it-p', T('سعر البيع', 'Sale price'), '<input id="it-p" type="number" step="any" value="' + (it.price || '') + '">') + U.field('it-k', T('تكلفة افتراضية', 'Default cost'), '<input id="it-k" type="number" step="any" value="' + (it.cost || '') + '">') + U.field('it-v', T('الضريبة', 'Tax'), '<select id="it-v">' + S.co.rates.map(function (r) { return opt(r, r + '%', it.vr); }).join('') + '</select>') + '</div>' +
      '<div class="frow">' + U.field('it-tk', T('التتبع', 'Tracking'), '<select id="it-tk">' + opt('', T('بدون', 'None'), it.track || '') + opt('lot', T('بالدفعات (Lot)', 'By lot'), it.track || '') + opt('sn', T('بالرقم التسلسلي', 'By serial number'), it.track || '') + '</select>') + U.field('it-m', T('الحد الأدنى', 'Min'), '<input id="it-m" type="number" step="any" value="' + (it.min || '') + '">') + U.field('it-x2', T('الحد الأعلى', 'Max'), '<input id="it-x2" type="number" step="any" value="' + (it.max || '') + '">') + (id ? '' : U.field('it-q', T('رصيد افتتاحي', 'Opening qty'), '<input id="it-q" type="number" step="any">')) + '</div>' +
      U.field('it-d', T('الوصف / التفاصيل', 'Description / details'), '<textarea id="it-d" rows="3">' + esc(it.desc || '') + '</textarea>') +
      '<div class="acts"><button class="btn" id="it-s">' + T('حفظ', 'Save') + '</button>' + (id ? '<button class="btn bad" id="it-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', {});
    $('#it-s', ov).onclick = function () {
      var n = $('#it-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required'));
      var c = $('#it-c', ov).value.trim(); if (c && S.items.some(function (x) { return x.code === c && x.id !== id; })) return U.err(T('الكود مستخدم لصنف آخر', 'Code used by another item'));
      var o = id ? it : { id: A.uid() }; o.n = n; o.code = c; o.barcode = $('#it-b', ov).value.trim(); o.cat = $('#it-g', ov).value.trim(); o.unit = $('#it-u', ov).value.trim(); o.vend = $('#it-vn', ov).value; o.price = U.num($('#it-p', ov).value); o.cost = U.num($('#it-k', ov).value); o.vr = U.num($('#it-v', ov).value); o.min = U.num($('#it-m', ov).value); o.max = U.num($('#it-x2', ov).value); o.desc = $('#it-d', ov).value.trim(); o.track = $('#it-tk', ov).value;
      if (!id) { S.items.push(o); if ($('#it-q', ov)) setStockOpening(o, U.num($('#it-q', ov).value), o.cost); }
      A.mutate('item'); U.close(); U.render();
    };
    if (id) $('#it-x', ov).onclick = function () { if (S.docs.some(function (d) { return d.items.some(function (x) { return x.item === id; }); })) return U.err(T('الصنف مستخدم في مستندات', 'Item used in documents')); S.items = S.items.filter(function (x) { return x.id !== id; }); A.mutate('del item'); U.close(); U.render(); };
  }
  U.acts.newitem = function () { itemModal(); }; U.acts.edititem = function (el) { itemModal(el.dataset.id); };

  /* ---------- products list ---------- */
  var vi = U.views.items; U.itq = U.itq || ''; U.itc = U.itc || '';
  U.views.items = function () {
    var sub = U.sub.items || 'list'; if (sub === 'adj') return vi();
    var S = A.S, st = A.stock(), tv = 0, q = (U.itq || '').toLowerCase(); st.forEach(function (s) { tv += s.v; });
    var rows = st.filter(function (s) { var i = s.it; return (!U.itc || i.cat === U.itc) && (!q || [i.n, i.code, i.barcode, i.cat, i.desc].join(' ').toLowerCase().indexOf(q) >= 0); });
    var head = '<h2 class="vt">' + T('المخزون والأصناف', 'Inventory & items') + '</h2>' + U.tabs([['list', T('الأصناف والأرصدة', 'Items & stock')], ['adj', T('تسويات الجرد', 'Stock adjustments')]], sub);
    return head + '<div class="kpi" style="max-width:260px;margin-bottom:10px"><span>' + T('قيمة المخزون (متوسط مرجّح)', 'Stock value (weighted avg)') + '</span><b>' + m(tv) + '</b></div>' +
      '<div class="acts"><button class="btn" data-act="newitem">+ ' + T('صنف', 'Item') + '</button><button class="btn alt" data-act="impitems2">📎 ' + T('استيراد من شيت خارجي', 'Import from external sheet') + '</button><button class="btn alt" data-act="itmpl">⬇ ' + T('قالب جاهز', 'Template') + '</button><button class="btn alt" data-act="itexp">⬇ ' + T('تصدير الأصناف', 'Export items') + '</button>' +
      '<input id="it-q2" data-chg="itq" placeholder="' + T('بحث: اسم / كود / باركود', 'Search: name / code / barcode') + '" value="' + esc(U.itq) + '" style="max-width:240px"><select data-chg="itc">' + opt('', T('كل الفئات', 'All categories'), U.itc) + cats().map(function (c) { return opt(c, c, U.itc); }).join('') + '</select></div>' +
      U.table([T('الكود', 'Code'), T('الصنف', 'Item'), T('الفئة', 'Category'), T('الوحدة', 'Unit'), T('الكمية', 'Qty'), T('متوسط التكلفة', 'Avg cost'), T('القيمة', 'Value'), T('سعر البيع', 'Price'), T('الهامش', 'Margin'), T('تنبيه', 'Alert'), ''], rows.map(function (s) {
        var i = s.it, low = i.min && s.q <= i.min, mg = i.price && (s.avg || i.cost) ? Math.round((i.price - (s.avg || i.cost)) / i.price * 100) + '%' : '';
        return [esc(i.code || ''), '<b>' + esc(i.n) + '</b>' + (i.desc ? '<div class="hint">' + esc(i.desc.slice(0, 70)) + '</div>' : ''), esc(i.cat || ''), esc(i.unit || ''), m(s.q, 2), m(s.avg), m(s.v), m(i.price || 0), mg, s.q < 0 ? '<span class="pill bad">' + T('سالب', 'Negative') + '</span>' : low ? '<span class="pill warn">' + T('إعادة طلب', 'Reorder') + '</span>' : '', '<button class="btn alt sm" data-act="edititem" data-id="' + i.id + '">✎</button>'];
      }), { n: [4, 5, 6, 7, 8] });
  };
  U.acts.itq = function (el) { U.itq = el.value; U.render(); var e = $('#it-q2'); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } };
  U.acts.itc = function (el) { U.itc = el.value; U.render(); };
  U.acts.itmpl = function () {
    U.csv('items-template', [FIELDS.map(function (f) { return f[1]; }), ['قلم جاف أزرق', 'PEN-01', '6281000000011', 'قرطاسية', 'قطعة', 2.5, 1.2, 15, 20, 100, '', 'قلم جاف 0.7 ملم', 150], ['ورق A4 (علبة)', 'PAP-A4', '', 'قرطاسية', 'علبة', 85, 62, 15, 5, 40, '', 'علبة 5 رزم', 30]]);
  };
  U.acts.itexp = function () {
    var S = A.S, st = A.stock(); U.csv('items', [FIELDS.map(function (f) { return f[1]; })].concat(st.map(function (s) { var i = s.it; return [i.n, i.code || '', i.barcode || '', i.cat || '', i.unit || '', i.price || 0, i.cost || 0, i.vr, i.min || '', i.max || '', ((A.party(i.vend) || {}).n) || '', i.desc || '', s.q]; })));
  };

  /* ---------- import from external sheet (with column mapping) ---------- */
  U.acts.impitems2 = function () {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xls,.xlsx,.csv,.tsv,.txt,.html,.htm';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f || !g.DocSmart) return;
      DocSmart.readSheets(f).then(function (sh) {
        var sheets = (sh || []).filter(function (x) { return !x.hidden && x.rows.length; }); if (!sheets.length) throw new Error(T('لا بيانات في الملف', 'No data in file'));
        mapModal(sheets, f.name);
      }).catch(U.err);
    }; inp.click();
  };
  function mapModal(sheets, fname) {
    var cur = 0, ov;
    function prep(k) {
      var rows = sheets[k].rows, hi = 0; for (var i = 0; i < Math.min(rows.length, 10); i++) { if (rows[i].filter(function (c) { return String(c).trim(); }).length >= 2) { hi = i; break; } }
      var H = rows[hi].map(function (h) { return String(h == null ? '' : h).trim(); }), used = {}, map = {};
      FIELDS.forEach(function (fd) { var best = -1; for (var c = 0; c < H.length; c++) { if (used[c]) continue; if (fd[3].test(H[c].toLowerCase())) { best = c; break; } } if (best >= 0) { map[fd[0]] = best; used[best] = 1; } });
      if (map.n == null) { map.n = 0; }
      return { hi: hi, H: H, map: map, data: rows.slice(hi + 1) };
    }
    var P = prep(0);
    function draw() {
      var colOpts = function (sel) { return opt('', T('— تجاهل —', '— ignore —'), sel == null ? '' : sel) + P.H.map(function (h, i) { return opt(String(i), (h || ('#' + (i + 1))), sel == null ? '' : String(sel)); }).join(''); };
      var rows5 = P.data.slice(0, 5);
      $('#im-b', ov).innerHTML = (sheets.length > 1 ? '<div class="frow">' + U.field('im-s', T('الورقة', 'Sheet'), '<select id="im-s">' + sheets.map(function (s, i) { return opt(String(i), s.name + ' (' + s.rows.length + ')', String(cur)); }).join('') + '</select>') + '</div>' : '') +
        '<p class="hint">' + T('تم التعرف على الأعمدة تلقائيًا — عدّل الربط إن لزم. ', 'Columns detected automatically — adjust if needed. ') + P.data.length + ' ' + T('صف', 'rows') + '</p><div class="frow">' + FIELDS.map(function (fd) { return U.field('im-f-' + fd[0], T(fd[1], fd[2]) + (fd[4] ? ' *' : ''), '<select id="im-f-' + fd[0] + '" data-f="' + fd[0] + '">' + colOpts(P.map[fd[0]]) + '</select>'); }).join('') + '</div>' +
        '<div class="frow">' + U.field('im-u', T('عند وجود الصنف (نفس الكود أو الاسم)', 'If item exists (same code or name)'), '<select id="im-u">' + opt('upd', T('تحديث بياناته', 'Update it'), 'upd') + opt('skip', T('تجاهل', 'Skip'), 'upd') + '</select>') + '</div>' +
        '<h4>' + T('معاينة', 'Preview') + '</h4>' + U.table(P.H.map(function (h, i) { return esc(h || '#' + (i + 1)); }), rows5.map(function (r) { return P.H.map(function (h, i) { return esc(String(r[i] == null ? '' : r[i])); }); }));
      var s = $('#im-s', ov); if (s) s.onchange = function () { cur = +s.value; P = prep(cur); draw(); };
      ov.querySelectorAll('select[data-f]').forEach(function (e) { e.onchange = function () { P.map[e.dataset.f] = e.value === '' ? null : +e.value; }; });
    }
    ov = U.modal(T('استيراد الأصناف — ', 'Import items — ') + fname, '<div id="im-b"></div><div class="acts"><button class="btn" id="im-go">' + T('استيراد', 'Import') + '</button><button class="btn alt" data-act="close">' + T('إلغاء', 'Cancel') + '</button></div>', {});
    draw();
    $('#im-go', ov).onclick = function () {
      var S = A.S, M = P.map, add = 0, upd = 0, skip = 0, mode = $('#im-u', ov).value, vs = {};
      if (M.n == null) return U.err(T('اربط عمود الاسم', 'Map the name column'));
      function get(r, k) { return M[k] == null ? '' : String(r[M[k]] == null ? '' : r[M[k]]).trim(); }
      S.parties.forEach(function (p) { if (p.k === 's') vs[p.n.toLowerCase()] = p.id; });
      P.data.forEach(function (r) {
        var n = get(r, 'n'); if (!n) return; var code = get(r, 'code'), ex = S.items.find(function (x) { return (code && x.code === code) || x.n === n; }), isNew = !ex;
        if (ex && mode === 'skip') { skip++; return; }
        var o = ex || { id: A.uid(), vr: S.co.rates[0] };
        o.n = n; if (code) o.code = code; ['barcode', 'cat', 'unit', 'desc'].forEach(function (k) { var v = get(r, k); if (v) o[k] = v; });
        ['price', 'cost', 'min', 'max'].forEach(function (k) { if (get(r, k) !== '') o[k] = nm(get(r, k)); });
        if (get(r, 'vr') !== '') { var t = nm(get(r, 'vr')); o.vr = t > 0 && t <= 1 ? t * 100 : t; }
        var vn = get(r, 'vendn').toLowerCase(); if (vn) { if (!vs[vn]) { var np = { id: A.uid(), k: 's', n: get(r, 'vendn'), ph: '', email: '', tax: '', addr: '', terms: 0 }; S.parties.push(np); vs[vn] = np.id; } o.vend = vs[vn]; }
        if (isNew) { S.items.push(o); add++; setStockOpening(o, nm(get(r, 'qty')), o.cost); } else upd++;
      });
      A.mutate('import items ' + add + '/' + upd); U.close(); U.render(); U.toast('✓ ' + T('جديد ', 'New ') + add + ' · ' + T('محدّث ', 'Updated ') + upd + (skip ? ' · ' + T('متجاهَل ', 'Skipped ') + skip : ''));
    };
  }
})(window);
