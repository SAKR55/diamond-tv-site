/* شريط الأوامر في إكسل ذكي: اكتب ما تريد بالعربي فيُنفَّذ. (Ctrl+K) */
(function () {
  var X, bar, inp, msg, chips;
  var EX = ['رتّب العمود C تنازليًا', 'اجمع العمود B', 'متوسط العمود C', 'أكبر قيمة في العمود D', 'احذف الصفوف المكررة', 'ابرز المكرر', 'قصّ المسافات الزائدة', 'حوّل النص إلى أرقام', 'املأ الفراغات',
    'اجعل العناوين عريضة بخلفية بنفسجية', 'لوّن العمود C خلفية صفراء', 'نسبة مئوية للعمود D', 'عملة ريال للعمود B', 'اضرب العمود C في 1.15', 'زد العمود B 10%', 'اخصم 5% من العمود C',
    'أضف صفًا', 'أضف عمودًا', 'جمّد الصف الأول', 'رسم بياني', 'حلّل بياناتي', 'افحص الأخطاء', 'تفقيط المبلغ', 'أضف ضريبة القيمة المضافة', 'رقّم الصفوف', 'أضف صف إجماليات', 'تدرّج ألوان',
    'السالب بالأحمر', 'جدول جاهز بتنسيق جميل', 'ورقة جديدة', 'أنشئ فاتورة', 'أنشئ جدول سداد قرض', 'أنشئ ميزانية شهرية', 'أنشئ كشف رواتب', 'أرسل إلى وورد', 'ابحث', 'تراجع'];

  function nz(s) {
    return String(s || '').toLowerCase().replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[٫]/g, '.')
      .replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[؟?!،,؛]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var COLW = { 'الاول': 1, 'الاولي': 1, 'الثاني': 2, 'الثالث': 3, 'الرابع': 4, 'الخامس': 5, 'السادس': 6 };
  var BG = { احمر: '#fecaca', حمراء: '#fecaca', اخضر: '#bbf7d0', خضراء: '#bbf7d0', اصفر: '#fef08a', صفراء: '#fef08a', ازرق: '#bfdbfe', زرقاء: '#bfdbfe', برتقالي: '#fed7aa', بنفسجي: '#ddd6fe', بنفسجيه: '#ddd6fe', وردي: '#fbcfe8', ورديه: '#fbcfe8', رمادي: '#e5e7eb', رماديه: '#e5e7eb', ابيض: '#ffffff', بيضاء: '#ffffff' };
  var FG = { احمر: '#dc2626', حمراء: '#dc2626', اخضر: '#16a34a', خضراء: '#16a34a', اصفر: '#ca8a04', صفراء: '#ca8a04', ازرق: '#2563eb', زرقاء: '#2563eb', برتقالي: '#ea580c', بنفسجي: '#7c3aed', بنفسجيه: '#7c3aed', وردي: '#db2777', رمادي: '#6b7280', اسود: '#000000', سوداء: '#000000', ابيض: '#ffffff', بيضاء: '#ffffff' };
  var NFS = [[/تاريخ طويل/, 'dl'], [/تاريخ/, 'd'], [/نسبه مئويه|مئويه|بالمئه|%/, 'p0'], [/دولار/, 'usd'], [/يورو/, 'eur'], [/درهم/, 'aed'], [/ريال|عمله|مبلغ مالي/, 'c'], [/رقمين عشريين|عشريتين|خانتين/, 'n2'], [/فواصل|الاف|فاصله/, 'n0'], [/وقت|ساعه/, 'time']];

  function lastAny(c) { var u = X.usedRange(); for (var r = u.r2; r >= 1; r--) if (X.ev(X.key(r, c)) !== '') return r; return 1; }
  function lastData(c) { var r = lastAny(c); while (r > 1 && /^=(SUM|AVERAGE|MEDIAN|MAX|MIN|COUNT)\(/i.test(String(X.raw(X.key(r, c))))) r--; return r; }
  var AGG = /^=(SUM|AVERAGE|MEDIAN|MAX|MIN|COUNT|SUBTOTAL)\(/i;
  function tableEnd() { var u = X.usedRange(), r = 1, c; for (c = 1; c <= u.c2; c++) r = Math.max(r, lastAny(c));
    while (r > 1) { var tot = false; for (c = 1; c <= u.c2; c++) { var rw = String(X.raw(X.key(r, c))); if (AGG.test(rw) || (c === 1 && /^(الاجمالي|الإجمالي|المجموع|مجموع|total)/i.test(rw.trim()))) tot = true; } if (!tot) break; r--; }
    return r; }
  function hasHdr() { var u = X.usedRange(); if (u.r2 < 2) return false; var anyN = false, allS = true; for (var c = 1; c <= u.c2; c++) { var a = X.ev(X.key(1, c)), b = X.ev(X.key(2, c)); if (a !== '' && typeof a !== 'string') allS = false; if (typeof b === 'number') anyN = true; } return allS && anyN; }
  function select(r1, c1, r2, c2) { var s = X.sel; s.r = r1; s.c = c1; s.r2 = r2; s.c2 = c2; X.paintSel(); }
  function ctx(raw) {
    var t = nz(raw), toks = t.split(' '), cols = [], i, j, u = X.usedRange();
    for (i = 0; i < toks.length; i++) if (/^(?:ال|لل|ب|ل|و|وال|بال|في)?(?:عمود|اعمده|عمودين)$/.test(toks[i])) {
      for (j = i + 1; j < toks.length && j < i + 5; j++) { var tk = toks[j].replace(/^و(?=[a-z]$)/, ''); if (/^[a-z]$/.test(tk)) cols.push(X.colNum(tk.toUpperCase())); else if (tk === 'و' || tk === 'مع') continue; else break; }
    }
    if (!cols.length) { var m = t.match(/(?:^| )(?:ال)?(?:عمود)\s+(ال\S+)/); if (m && COLW[m[1]]) cols.push(COLW[m[1]]); }
    if (!cols.length) { var best = 0; for (var c = 1; c <= u.c2; c++) { var h = nz(X.ev(X.key(1, c))); if (h.length >= 2 && typeof X.ev(X.key(1, c)) === 'string' && t.indexOf(h) >= 0 && h.length > best) { best = h.length; cols = [c]; } } }
    cols = cols.filter(function (c, k, a) { return c >= 1 && c <= X.COLS && a.indexOf(c) === k; });
    var rg = t.match(/([a-z])(\d+):([a-z])(\d+)/), R = null;
    if (rg) R = { r1: +rg[2], c1: X.colNum(rg[1].toUpperCase()), r2: +rg[4], c2: X.colNum(rg[3].toUpperCase()) };
    var nm = t.match(/(-?\d+(?:\.\d+)?)/);
    return { t: t, toks: toks, cols: cols, R: R, n: nm ? parseFloat(nm[1]) : null, hdrRow: /(^| )(العناوين|الصف الاول|الراس|الرووس|راس الجدول)( |$)/.test(t), explicit: cols.length > 0 || !!rg };
  }
  function target(c) { // يحدد النطاق المقصود ويعلّم عليه
    var u = X.usedRange();
    if (c.R) { select(c.R.r1, c.R.c1, c.R.r2, c.R.c2); return X.rect(); }
    if (c.hdrRow) { select(1, 1, 1, Math.max(u.c2, 1)); return X.rect(); }
    if (c.cols.length) { var a = Math.min.apply(null, c.cols), b = Math.max.apply(null, c.cols); select(1, a, Math.max(u.r2, 1), b); return X.rect(); }
    return X.rect();
  }
  function colsOrCur(c) { return c.cols.length ? c.cols : [X.sel.c]; }
  function has(t, re) { return re.test(t); }

  /* ---------- التنفيذ ---------- */
  function styleAttrs(c) {
    var t = c.t, did = [], toks = c.toks, any = false;
    function tk(w) { return toks.indexOf(w) >= 0; }
    var wantStyle = /(عريض|غامق|مائل|تسطير|خط تحت|وسط|توسيط|منتصف|يمين|يسار|حدود|اطار|التفاف|خلفيه|تظليل|ظلل|لون|لوّن|نسبه مئويه|مئويه|ريال|دولار|يورو|درهم|عمله|تاريخ|فواصل|الاف|عشريين|عشريتين|وقت)/;
    if (!wantStyle.test(t)) return null;
    if (/(احذف|ازل|شيل)/.test(t) && /(مكرر|فارغ)/.test(t)) return null;
    if (/(اضرب|اقسم|زد|اخصم|ارفع)/.test(t) && !/(لون|خلفيه)/.test(t)) return null;
    if (/(ابرز|اظهر|ظلل|لون).*(مكرر)/.test(t)) return null;
    var R = target(c); X.pushUndo();
    var each = function (fn) { for (var r = R.r1; r <= R.r2; r++) for (var cc = R.c1; cc <= R.c2; cc++) fn(X.key(r, cc)); };
    if (/(عريض|غامق)/.test(t)) { each(function (k) { X.setStyle(k, 'b', true); }); did.push('عريض'); }
    if (/مائل/.test(t)) { each(function (k) { X.setStyle(k, 'i', true); }); did.push('مائل'); }
    if (/(تسطير|خط تحت)/.test(t)) { each(function (k) { X.setStyle(k, 'u', true); }); did.push('تسطير'); }
    var al = /(^| )و?(وسط|توسيط|منتصف)( |$)/.test(t) ? 'center' : /(^| )و?(يمين|لليمين)( |$)/.test(t) ? 'right' : /(^| )و?(يسار|لليسار)( |$)/.test(t) ? 'left' : '';
    if (al) { each(function (k) { X.setStyle(k, 'al', al); }); did.push('محاذاة'); }
    if (/(حدود|اطار)/.test(t)) { each(function (k) { X.setStyle(k, 'bd', true); }); did.push('حدود'); }
    if (/التفاف/.test(t)) { each(function (k) { X.setStyle(k, 'w', true); }); did.push('التفاف'); }
    var cw = null, ci = -1; toks.forEach(function (w, i) { var x = BG[w] !== undefined ? w : w.replace(/^(وال|بال|ال|و|ب)/, ''); if (BG[x] !== undefined && cw === null) { cw = x; ci = i; } });
    if (cw) {
      var isFont = toks.slice(0, ci).indexOf('خط') >= 0 || /لون الخط|لون النص|نص ملون/.test(t);
      if (isFont && !/خلفيه|تظليل/.test(t)) { each(function (k) { X.setStyle(k, 'col', FG[cw]); }); did.push('لون الخط'); }
      else { each(function (k) { X.setStyle(k, 'bg', BG[cw]); }); did.push('لون الخلفية'); }
    }
    for (var i = 0; i < NFS.length; i++) if (NFS[i][0].test(t)) { var nf = NFS[i][1]; if (nf === 'p0' && /عشريين|عشريتين/.test(t)) nf = 'p2'; each(function (k) { X.setStyle(k, 'nf', nf); }); did.push('تنسيق الأرقام'); break; }
    if (/(عمله|ريال).*?(عام)|الغ.*تنسيق/.test(t)) { /* لا شيء */ }
    if (!did.length) return null;
    X.refresh(); return 'طُبّق: ' + did.join('، ') + ' على ' + X.colLet(R.c1) + R.r1 + ':' + X.colLet(R.c2) + R.r2;
  }
  function aggregate(c, fn, label) {
    var cs = colsOrCur(c), hdr = hasHdr(), out = [], u = X.usedRange();
    if (!u.r2 || (u.r2 === 1 && X.ev('A1') === '')) return 'لا توجد بيانات';
    X.pushUndo();
    cs.forEach(function (col) { var r2 = lastData(col); if (X.raw(X.key(r2, col)) === '' ) return; var r1 = hdr ? 2 : 1; if (r2 < r1) return; var k = X.key(lastAny(col) + 1, col); X.setRaw(k, '=' + fn + '(' + X.key(r1, col) + ':' + X.key(r2, col) + ')'); X.setStyle(k, 'b', true); out.push(label + ' ' + X.colLet(col) + ' = ' + X.disp(k) + ' (في ' + k + ')'); });
    X.refresh(); return out.length ? out.join(' · ') : 'لا أرقام في هذا العمود';
  }
  function mathOp(c, op) {
    var cs = colsOrCur(c); if (c.n === null) return 'اذكر الرقم، مثل: اضرب العمود C في 1.15';
    var hdr = hasHdr(), cnt = 0; X.pushUndo();
    cs.forEach(function (col) { var r2 = lastData(col); for (var r = hdr ? 2 : 1; r <= r2; r++) { var k = X.key(r, col), raw = X.raw(k); if (typeof raw === 'string' && raw[0] === '=') continue; var v = X.ev(k); if (typeof v !== 'number') continue; var nv = op(v, c.n); X.setRaw(k, String(Math.round(nv * 1e8) / 1e8)); cnt++; } });
    X.refresh(); return 'عُدّلت ' + cnt + ' خلية (للتراجع: Ctrl+Z)';
  }
  function insertSome(kind, c) {
    var n = Math.max(1, Math.min(50, c.n || 1)); X.pushUndo && 0;
    if (kind === 'r') X.insRow(X.sel.r, n); else X.insCol(c.cols.length ? c.cols[0] : X.sel.c, n);
    X.refresh(); return 'أُضيف ' + n + (kind === 'r' ? ' صف' : ' عمود');
  }
  function openPanel(tab, btn) { if (btn === 'ango' || btn === 'augo') X.go(1, 1); var sm = document.getElementById('smart'); if (sm) sm.classList.add('open'); var b = document.querySelector('.smtab[data-p=' + tab + ']'); if (b) b.click(); if (btn) { var g = document.getElementById(btn); if (g) g.click(); } }
  function clickEl(sel) { var e = document.querySelector(sel); if (e) { e.click(); return true; } return false; }
  var TPL = [[/فاتوره/, 'invoice'], [/(قرض|اقساط|سداد)/, 'loan'], [/ميزانيه/, 'budget'], [/(حضور|غياب)/, 'attend'], [/(درجات)/, 'grades'], [/(رواتب|راتب)/, 'salary'], [/زكاه/, 'zakat'], [/(تعادل)/, 'bep'], [/(ادخار|توفير)/, 'save'], [/(تتبع المبيعات|مبيعات)/, 'sales']];

  function run(raw) {
    var c = ctx(raw), t = c.t; if (!t) return '';
    var m;
    if (!X) return '';
    /* قوالب */
    if (/(انشئ|انشي|اعمل|جهز|اريد|ابني|ابدا|قالب|ولد|اصنع)/.test(t)) for (var i = 0; i < TPL.length; i++) if (TPL[i][0].test(t)) { if (clickEl('[data-tp=' + TPL[i][1] + ']')) return 'أُنشئ القالب في ورقة جديدة'; }
    /* ترتيب */
    if (/(^| )(رتب|فرز|صنف)( |$)/.test(t)) { var col = colsOrCur(c)[0], asc = !/(تنازلي|الاكبر الي الاصغر|من الاكبر|الاحدث|الاعلي)/.test(t); var u0 = X.usedRange(), rs = hasHdr() ? 2 : 1, re = tableEnd(); if (re > rs) { X.sel.r = rs; X.sel.r2 = re; X.sel.c = col; X.sel.c2 = col === 1 ? Math.max(u0.c2, 2) : 1; X.paintSel(); } else X.go(1, col); X.sortRange(asc); return 'رُتّب بالعمود ' + X.colLet(col) + (asc ? ' تصاعديًا' : ' تنازليًا'); }
    /* تنسيق (تراكمي) */
    var s = styleAttrs(c); if (s) return s;
    /* تنظيف */
    var cl = null;
    if (/(احذف|ازل|شيل|امسح).*(مكرر|تكرار)|(مكرر|تكرار).*(احذف|ازل)/.test(t)) cl = 'dups';
    else if (/(احذف|ازل|امسح).*(فارغ)/.test(t)) cl = 'blankrows';
    else if (/مسافات/.test(t)) cl = 'trim';
    else if (/(املا|عبي).*فراغ|فراغات/.test(t)) cl = 'fill';
    else if (/(هنديه|عربيه).*ارقام|ارقام.*(هنديه|عربيه)/.test(t)) cl = 'digits';
    else if (/(نص|نصوص).*(ارقام|رقم)|حول.*ارقام/.test(t)) cl = 'num';
    else if (/تشكيل/.test(t)) cl = 'tashkeel';
    else if (/(اول حرف كبير|proper)/.test(t)) cl = 'proper';
    if (cl) { if (c.explicit) target(c); X.cleanOp(cl); return 'تم التنظيف'; }
    /* تلوين شرطي */
    if (/(ابرز|اظهر|لون|ظلل).*(مكرر)/.test(t)) { if (c.explicit) target(c); X.addCF('dup'); return 'أُبرز المكرر'; }
    if (/تدرج/.test(t)) { if (c.explicit) target(c); X.addCF('scale'); return 'أُضيف تدرّج الألوان'; }
    if (/اشرطه/.test(t)) { if (c.explicit) target(c); X.addCF('bar'); return 'أُضيفت أشرطة البيانات'; }
    if (/سالب/.test(t)) { if (c.explicit) target(c); X.addCF('neg'); return 'السالب بالأحمر'; }
    if (/(اعلي 10|اعلي عشره|الاعلي)/.test(t)) { if (c.explicit) target(c); X.addCF('top'); return 'أُبرز الأعلى 10%'; }
    if (/(ازل|الغ).*(التلوين|التظليل)/.test(t)) { clickEl('#cfclr'); return 'أُزيل التلوين'; }
    /* عمليات حسابية على العمود */
    if (/(اضرب|ضرب)/.test(t)) return mathOp(c, function (v, n) { return v * n; });
    if (/اقسم/.test(t)) return mathOp(c, function (v, n) { return n ? v / n : v; });
    if (/(زد|زياده|ارفع|اضف).*%|%.*(زياده|زد)/.test(t) && c.n !== null && !/ضريبه/.test(t)) return mathOp(c, function (v, n) { return v * (1 + n / 100); });
    if (/(اخصم|خصم|انقص).*%|%.*(خصم)/.test(t) && c.n !== null) return mathOp(c, function (v, n) { return v * (1 - n / 100); });
    if (/(اخصم|اطرح|انقص)/.test(t) && c.n !== null) return mathOp(c, function (v, n) { return v - n; });
    if (/(اضف|زد)\s+\d/.test(t) && /(الي|علي|ل)/.test(t) && !/(صف|عمود)/.test(t)) return mathOp(c, function (v, n) { return v + n; });
    /* تجميعات */
    if (/(مجموع|اجمع|جمع)/.test(t) && c.cols.length > 1 && /(جديد|لكل صف|معا|في عمود)/.test(t)) {
      var hdr = hasHdr(), r2 = Math.max.apply(null, c.cols.map(lastData)), nc = Math.max(X.usedRange().c2, Math.max.apply(null, c.cols)) + 1; X.pushUndo();
      if (hdr) { X.setRaw(X.key(1, nc), 'المجموع'); X.setStyle(X.key(1, nc), 'b', true); }
      for (var r = hdr ? 2 : 1; r <= r2; r++) X.setRaw(X.key(r, nc), '=' + c.cols.map(function (cc) { return X.key(r, cc); }).join('+'));
      X.refresh(); return 'أُضيف عمود المجموع في ' + X.colLet(nc);
    }
    if (/(مجموع|اجمع|جمع)/.test(t)) return aggregate(c, 'SUM', 'المجموع');
    if (/(متوسط|معدل)/.test(t)) return aggregate(c, 'AVERAGE', 'المتوسط');
    if (/(وسيط)/.test(t)) return aggregate(c, 'MEDIAN', 'الوسيط');
    if (/(اكبر|اعلي|اقصي)/.test(t)) return aggregate(c, 'MAX', 'الأكبر');
    if (/(اصغر|اقل|ادني)/.test(t)) return aggregate(c, 'MIN', 'الأصغر');
    if (/(عدد|احصي|كم)/.test(t) && !/(عدد الصفوف الحاليه)/.test(t)) return aggregate(c, 'COUNT', 'العدد');
    /* هيكل */
    if (/(اضف|ادرج|ادخل).*(صف|صفا|صفوف|سطر)/.test(t)) return insertSome('r', c);
    if (/(اضف|ادرج|ادخل).*(عمود|اعمده)/.test(t)) return insertSome('c', c);
    if (/(احذف|ازل).*(الصف|صف)/.test(t)) { X.act('delR'); return 'حُذف الصف'; }
    if (/(احذف|ازل).*(العمود|عمود)/.test(t)) { if (c.cols.length) X.go(1, c.cols[0]); X.act('delC'); return 'حُذف العمود'; }
    if (/جمد.*(صف|عناوين|راس)/.test(t)) { X.act('fz1'); return 'تم تبديل تجميد الصف الأول'; }
    if (/جمد.*عمود/.test(t)) { X.act('fzc'); return 'تم تبديل تجميد العمود الأول'; }
    if (/ادمج/.test(t)) { X.act('merge'); return 'دُمجت الخلايا المحددة'; }
    if (/(ورقه جديده|اضف ورقه|ورقه اضافيه)/.test(t)) { clickEl('#addsh'); return 'أُضيفت ورقة جديدة'; }
    /* أدوات ذكية */
    if (/(رسم|مخطط|chart|بياني)/.test(t)) { if (c.explicit) target(c); X.act('chart'); return 'فُتح الرسم البياني بنوع مقترح'; }
    if (/(حلل|تحليل|افهم بياناتي)/.test(t)) { openPanel('m2', 'ango'); return 'تحليل ذكي في اللوحة الجانبية'; }
    if (/(افحص|فحص|اخطاء)/.test(t)) { openPanel('m6', 'augo'); return 'فحص الورقة في اللوحة الجانبية'; }
    if (/(محوري|pivot|لخص حسب|ملخص حسب)/.test(t)) { openPanel('m4'); return 'اختر العمودين ثم «أنشئ الملخص»'; }
    if (/(تفقيط|فقط المبلغ|بالحروف)/.test(t)) { if (c.explicit) target(c); X.txOp('tafq'); return 'فُقّط المبلغ'; }
    if (/(ضريبه|vat|قيمه مضافه)/.test(t)) { if (c.explicit) target(c); X.txOp('vat'); return 'أُضيفت أعمدة الضريبة'; }
    if (/هجري/.test(t)) { if (c.explicit) target(c); X.txOp('hijri'); return 'حُوّل للتاريخ الهجري'; }
    if (/(ترقيم|رقم الصفوف|رقم الاسطر)/.test(t)) { X.txOp('serial'); return 'أُضيف الترقيم'; }
    if (/(صف اجماليات|اجماليات|اجمالي)/.test(t)) { X.txOp('total'); return 'أُضيف صف الإجماليات'; }
    if (/تراكمي/.test(t)) { if (c.explicit) target(c); X.txOp('run'); return 'أُضيف المجموع التراكمي'; }
    if (/نسبه/.test(t)) { if (c.explicit) target(c); X.txOp('pct'); return 'أُضيف عمود النسبة %'; }
    if (/(جدول جاهز|تنسيق جدول|جمل الجدول|نسق الجدول|زيبرا)/.test(t)) { X.txOp('zebra'); return 'طُبّق تنسيق جدول جاهز'; }
    if (/(احصاء|احصائيات)/.test(t)) { X.txOp('stats'); return 'أُنشئت ورقة الإحصاء'; }
    if (/(فريده|الفريده)/.test(t)) { X.txOp('unique'); return 'أُنشئت القيم الفريدة'; }
    if (/(بدل الصفوف|عكس الجدول|transpose|تبديل الصفوف)/.test(t)) { X.txOp('transpose'); return 'بُدّلت الصفوف والأعمدة'; }
    if (/(امسح|ازل).*تنسيق/.test(t)) { X.act('clearfmt'); return 'مُسح التنسيق'; }
    if (/(وورد|word)/.test(t)) { clickEl('#tow'); return 'أُرسل النطاق إلى وورد ذكي'; }
    if (/(ابحث|بحث|استبدل)/.test(t)) { X.act('find'); return 'فُتح البحث'; }
    if (/(احفظ|تصدير|نزل)/.test(t)) { X.act('savex'); return 'جارٍ حفظ ملف xlsx'; }
    if (/تراجع/.test(t)) { X.act('undo'); return 'تراجعت'; }
    /* لم نفهم: حوّل لسؤال المعادلات */
    var q = document.getElementById('askq'); if (q) { q.value = raw; openPanel('m1', 'askgo'); return 'لم أجد أمرًا مطابقًا، فسألت مساعد المعادلات (اللوحة الجانبية)'; }
    return 'لم أفهم الأمر. جرّب أحد الأمثلة أدناه.';
  }

  function say(t, bad) { msg.textContent = t; msg.className = 'cb-msg' + (bad ? ' bad' : ''); }
  function exec(text) {
    text = String(text || inp.value).trim(); if (!text) return;
    var out; try { out = run(text); } catch (e) { out = 'تعذّر تنفيذ الأمر: ' + (e && e.message || e); say(out, true); return; }
    say(out || '', /^لم أفهم|تعذّر/.test(out)); X.toast && out && !/^لم أفهم/.test(out) && X.toast(out.slice(0, 80));
    try { var h = JSON.parse(localStorage.getItem('sx-cmd-hist') || '[]').filter(function (x) { return x !== text; }); h.unshift(text); localStorage.setItem('sx-cmd-hist', JSON.stringify(h.slice(0, 8))); } catch (e) {}
    inp.select(); renderChips();
  }
  function ctxList() {
    try {
      var R = X.rect(), L = X.colLet(R.c1), u = X.usedRange(); if (u.r2 < 2) return null;
      if (R.r1 !== R.r2 || R.c1 !== R.c2) return R.c1 === R.c2 ? ctxCol(R.c1) : ['رسم بياني', 'تدرّج ألوان', 'جدول جاهز بتنسيق جميل', 'أرسل إلى وورد', 'حلّل بياناتي', 'احذف الصفوف المكررة'];
      return ctxCol(R.c1);
    } catch (e) { return null; }
  }
  function ctxCol(c) {
    var L = X.colLet(c), n = 0, t = 0, r2 = lastData(c); for (var r = hasHdr() ? 2 : 1; r <= Math.min(r2, 40); r++) { var v = X.ev(X.key(r, c)); if (typeof v === 'number') n++; else if (v !== '') t++; }
    if (!n && !t) return null;
    return n >= t ? ['اجمع العمود ' + L, 'متوسط العمود ' + L, 'رتّب العمود ' + L + ' تنازليًا', 'نسبة مئوية للعمود ' + L, 'عملة ريال للعمود ' + L, 'تدرّج ألوان للعمود ' + L, 'رسم بياني']
      : ['رتّب العمود ' + L, 'احذف الصفوف المكررة', 'قصّ المسافات الزائدة', 'ابرز المكرر', 'لوّن العمود ' + L + ' خلفية صفراء', 'اجعل العناوين عريضة بخلفية بنفسجية'];
  }
  var lastSig = '';
  function renderChips() {
    var q = nz(inp.value), list = EX.filter(function (e) { return !q || nz(e).indexOf(q) >= 0 || q.split(' ').every(function (w) { return nz(e).indexOf(w) >= 0; }); }).slice(0, q ? 8 : 10);
    var hist = []; try { hist = JSON.parse(localStorage.getItem('sx-cmd-hist') || '[]'); } catch (e) {}
    var cx = !q ? ctxList() : null; if (cx) { list = cx.concat(hist.slice(0, 2)); }
    else if (!q && hist.length) list = hist.slice(0, 4).concat(list.slice(0, 6));
    chips.innerHTML = (cx ? '<span class="cb-h">مقترح لتحديدك:</span>' : '') + list.map(function (e) { return '<button type="button">' + e.replace(/</g, '&lt;') + '</button>'; }).join('');
  }
  function build() {
    var app = document.querySelector('.sxapp'); if (!app || document.getElementById('cmdbar')) return;
    var st = document.createElement('style'); st.textContent = '#cmdbar{background:linear-gradient(135deg,#f5f3ff,#fdf2f8);border-bottom:1px solid #e9e3fb;padding:8px 10px}#cmdbar .cb-row{display:flex;gap:6px;align-items:center}#cmdbar input{flex:1;min-width:0;border:2px solid #ddd6fe;border-radius:12px;padding:9px 12px;font:600 14px Cairo,sans-serif;background:#fff}#cmdbar input:focus{outline:none;border-color:#7c3aed;box-shadow:0 0 0 4px #7c3aed1f}#cmdbar .go,#cmdbar .mic{border:0;border-radius:10px;padding:9px 14px;background:#7c3aed;color:#fff;font:800 13px Cairo,sans-serif;cursor:pointer}#cmdbar .mic{background:#ede9fe;color:#4c1d95;padding:9px 11px}#cmdbar .mic.on{background:#dc2626;color:#fff}#cmdbar .cb-msg{font-size:12.5px;color:#047857;margin:5px 2px 0;min-height:16px}#cmdbar .cb-msg.bad{color:#b91c1c}#cmdbar .cb-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;max-height:62px;overflow:hidden}#cmdbar .cb-chips button{border:1px dashed #c4b5fd;background:#fff;color:#4c1d95;border-radius:999px;padding:3px 10px;font:600 12px Cairo,sans-serif;cursor:pointer}#cmdbar .cb-chips button:hover{background:#f1edff}#cmdbar .cb-h{font-size:12px;color:#6b6490;align-self:center}#cmdbar kbd{background:#fff;border:1px solid #ddd6fe;border-radius:5px;padding:0 5px;font-size:11px}';
    document.head.appendChild(st);
    bar = document.createElement('div'); bar.id = 'cmdbar';
    bar.innerHTML = '<div class="cb-row"><span aria-hidden="true">✨</span><input id="cmdin" type="text" autocomplete="off" aria-label="اكتب ما تريد بالعربي" placeholder="اكتب ما تريد بالعربي… مثال: رتّب العمود C تنازليًا  (Ctrl+K)"><button type="button" class="mic" id="cmdmic" title="إملاء صوتي" aria-label="إملاء صوتي">🎙</button><button type="button" class="go" id="cmdgo">نفّذ ↵</button></div><div class="cb-msg" id="cmdmsg" role="status" aria-live="polite"></div><div class="cb-chips" id="cmdchips"></div>';
    app.insertBefore(bar, app.firstChild);
    inp = document.getElementById('cmdin'); msg = document.getElementById('cmdmsg'); chips = document.getElementById('cmdchips');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); exec(); } });
    inp.addEventListener('input', renderChips); inp.addEventListener('focus', renderChips);
    document.getElementById('cmdgo').onclick = function () { exec(); };
    chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; inp.value = b.textContent; exec(); });
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = document.getElementById('cmdmic');
    if (!SR) mic.style.display = 'none'; else mic.onclick = function () { var r = new SR(); r.lang = 'ar-SA'; mic.classList.add('on'); r.onresult = function (e) { inp.value = e.results[0][0].transcript; exec(); }; r.onend = r.onerror = function () { mic.classList.remove('on'); }; try { r.start(); } catch (x) { mic.classList.remove('on'); } };
    document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inp.focus(); inp.select(); } });
    renderChips(); setInterval(function () { if (inp.value) return; var sg = JSON.stringify(X.sel) + X.usedRange().r2; if (sg !== lastSig) { lastSig = sg; renderChips(); } }, 500);
    window.__sxcmd = { run: run, exec: function (t) { inp.value = t; exec(t); } };
  }
  function boot() { X = window.__sx; if (!X) { setTimeout(boot, 200); return; } build(); }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
