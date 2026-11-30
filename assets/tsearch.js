/* محرك بحث عربي عن الأدوات (تطبيع + جذور + مرادفات + تقييم). يستعمله /tools/request/ ولوحة الرئيسية. */
(function () {
  var IDX = [], loading = null;
  function nz(s) {
    return String(s || '').toLowerCase().replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/[^a-z0-9ء-ي\s]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var STOP = {};
  'في من الي علي عن مع هل ما ان انا اريد احتاج اقوم اعمل اي كل لدي بعد قبل حتي ثم او هذا هذه ذلك التي الذي لكن اكثر اقل جدا فقط يدويا مره مرات يوم ممكن اداه برنامج طريقه كيف بدل بدون عند لو اذا يكون تكون اريده اعملها اقوم بها الخ كذا وكل ثم'.split(' ').forEach(function (w) { STOP[w] = 1; });
  function stem(w) {
    var o = w, P = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال'], i;
    for (i = 0; i < P.length; i++) if (w.indexOf(P[i]) === 0 && w.length - P[i].length >= 3) { w = w.slice(P[i].length); break; }
    if (w === o && w.length > 4 && /^[وبل]/.test(w) && !STOP[w]) w = w.slice(1);
    if (w.length > 5) w = w.replace(/(ات|ين|ون)$/, '');
    if (w.length > 4) w = w.replace(/[هي]$/, '');
    return w;
  }
  function toks(s) { return nz(s).split(' ').filter(function (w) { return w.length > 1 && !STOP[w]; }).map(stem); }
  var SYN = [
    ['اكسل', 'excel', 'xlsx', 'جدول', 'جداول', 'شيت', 'sheet', 'csv', 'اوراق'], ['ورد', 'word', 'docx', 'مستند', 'وثيقه', 'مستندات'],
    ['pdf', 'بي دي اف', 'بيدياف'], ['ضريبه', 'vat', 'القيمه المضافه', 'مضافه', 'زاتكا', 'zatca'], ['فاتوره', 'فواتير', 'invoice', 'فاتور'],
    ['صوره', 'صور', 'image', 'photo', 'تصميم', 'بنر', 'بوستر'], ['واتساب', 'واتس', 'whatsapp', 'رسايل', 'رسائل'], ['سيره', 'cv', 'resume', 'توظيف', 'وظيفه', 'وظايف'],
    ['راتب', 'رواتب', 'payroll', 'موظف', 'موظفين', 'مرتب', 'تامينات'], ['قرض', 'اقساط', 'قسط', 'تمويل', 'loan'], ['اجتماع', 'اجتماعات', 'موعد', 'مواعيد', 'تذكير', 'meeting'],
    ['باركود', 'qr', 'كيو', 'barcode'], ['ربح', 'ارباح', 'هامش', 'margin', 'profit', 'تكلفه'], ['شحن', 'شحنه', 'توصيل', 'تتبع', 'shipping'], ['متجر', 'متاجر', 'store', 'تجاره', 'منتج', 'منتجات'],
    ['ختم', 'توقيع', 'اختام', 'stamp', 'signature'], ['عمر', 'تاريخ', 'هجري', 'ميلادي', 'hijri'], ['كلمه سر', 'password', 'باسورد'], ['زكاه', 'zakat'], ['استيراد', 'صين', 'مورد', 'موردين', 'import'],
    ['اعلان', 'اعلانات', 'ads', 'حمله', 'roas'], ['فيديو', 'video', 'مونتاج', 'ترجمه', 'subtitle', 'سبتايتل'], ['برومبت', 'prompt', 'برومت', 'ذكاء', 'chatgpt', 'claude'], ['حاسبه', 'احسب', 'حساب', 'calculator'], ['تحويل', 'حول', 'حوّل', 'convert', 'محول', 'تحويله']
  ];
  var SM = {};
  SYN.forEach(function (g, i) { g.forEach(function (w) { nz(w).split(' ').forEach(function (p) { if (p.length > 1) { SM[p] = SM[p] || []; SM[p].push(i); SM[stem(p)] = SM[stem(p)] || []; SM[stem(p)].push(i); } }); }); });
  function expand(t) { var o = [t]; (SM[t] || []).forEach(function (g) { SYN[g].forEach(function (w) { nz(w).split(' ').forEach(function (p) { if (p.length > 1) o.push(stem(p)); }); }); }); return o; }
  function prep(list) { IDX = list.map(function (x) { return { u: x.u, t: x.t, d: x.d, tt: toks(x.t), dt: toks(x.d), tf: nz(x.t), df: nz(x.d) }; }); }
  function dfOf(set) { var c = 0; IDX.forEach(function (x) { for (var i = 0; i < set.length; i++) if (x.tt.indexOf(set[i]) >= 0 || x.dt.indexOf(set[i]) >= 0) { c++; break; } }); return c; }
  function match(q) {
    var qt = toks(q).filter(function (w, i, a) { return a.indexOf(w) === i; }).sort(function (a, b) { return b.length - a.length; }).slice(0, 6);
    if (!qt.length || !IDX.length) return [];
    var ex = qt.map(expand), N = IDX.length, W = ex.map(function (set) { var d = dfOf(set); return (0.6 + 1.4 * Math.log((N + 1) / (d + 1)) / Math.log(N + 1)) * (/^[a-z0-9]+$/.test(qt[ex.indexOf(set)]) ? 1.6 : 1); }), sw = W.reduce(function (a, b) { return a + b; }, 0);
    return IDX.map(function (x) {
      var sum = 0;
      ex.forEach(function (set, k) {
        var h = 0;
        set.forEach(function (w) {
          var v = 0;
          if (x.tt.indexOf(w) >= 0) v = 3; else if (w.length >= 3 && x.tf.indexOf(w) >= 0) v = 2.2; else if (x.dt.indexOf(w) >= 0) v = 1.5; else if (w.length >= 3 && x.df.indexOf(w) >= 0) v = 1;
          if (v > h) h = v;
        });
        sum += h * W[k];
      });
      return { x: x, s: sum / (sw * 3) };
    }).filter(function (r) { return r.s >= 0.15; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 6);
  }
  function load() { if (!loading) loading = fetch('/assets/tools-index.json').then(function (r) { return r.json(); }).then(function (j) { prep(j); return IDX.length; }); return loading; }
  window.DHSearch = { nz: nz, match: match, load: load, ready: function () { return IDX.length; } };
})();
