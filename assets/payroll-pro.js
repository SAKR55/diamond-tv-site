/* كشف الرواتب والتأمينات — استيراد Excel/CSV/PDF/لصق، مطابقة أعمدة ذكية، فحص جودة، تقارير (ملخص، أقسام، تأمينات، ملف بنك، قسائم، مقارنة شهرين) وتصدير Excel. يعمل كله داخل المتصفح. */
(function () {
  'use strict';
  if (typeof E === 'undefined' || typeof draw !== 'function' || typeof calc !== 'function') return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var AR = /[؀-ۿﭐ-﷿ﹰ-﻿]/;
  function X(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function tt(m) { if (typeof toast === 'function') toast(m); }
  function nz(s) { s = String(s == null ? '' : s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }).replace(/[۰-۹]/g, function (c) { return c.charCodeAt(0) - 1776; }); if (/[ﭐ-﷿ﹰ-﻿]/.test(s)) s = s.normalize('NFKC'); return s.replace(/[ً-ٰٟـ]/g, '').replace(/\s+/g, ' ').trim(); }
  function key(s) { return nz(s).replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').toLowerCase(); }
  function num(v) { if (typeof v === 'number') return v; var s = nz(v).replace(/[,٬\s]/g, '').replace(/٫/g, '.'), neg = /^\(.*\)$/.test(s) || /^-/.test(s), m = s.match(/\d+(?:\.\d+)?/); return m ? (neg ? -1 : 1) * parseFloat(m[0]) : NaN; }
  function f2(v) { return (Math.round((+v || 0) * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function nn(v) { return parseFloat(v) || 0; }
  function dl(b, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 600); }
  if (typeof window.dl !== 'function') window.dl = dl;

  /* ===== قراءة الملفات ===== */
  function loadScript(s) { return new Promise(function (ok, no) { if (document.querySelector('script[data-l="' + s + '"]')) return ok(); var e = document.createElement('script'); e.src = s; e.dataset.l = s; e.onload = ok; e.onerror = function () { no(new Error('load')); }; document.head.appendChild(e); }); }
  function getZip() { return window.JSZip ? Promise.resolve(window.JSZip) : loadScript('/assets/vendor/jszip/jszip.min.js').then(function () { return window.JSZip; }); }
  var _pj = null; function getPdfjs() { if (_pj) return _pj; _pj = import('/assets/vendor/pdfjs/pdf.min.mjs').then(function (m) { m.GlobalWorkerOptions.workerSrc = '/assets/vendor/pdfjs/pdf.worker.min.mjs'; return m; }); return _pj; }
  function rd(f, t) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; t ? r.readAsText(f) : r.readAsArrayBuffer(f); }); }
  function parseText(t) { t = String(t).replace(/^﻿/, ''); var d = /\t/.test(t) ? '\t' : (t.split(';').length > t.split(',').length ? ';' : ','), rows = [], r = [], c = '', q = false; for (var i = 0; i < t.length; i++) { var ch = t[i]; if (q) { if (ch === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += ch; } else if (ch === '"') q = true; else if (ch === d) { r.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); c = ''; if (r.some(function (x) { return x.trim(); })) rows.push(r); r = []; } else c += ch; } if (c !== '' || r.length) { r.push(c); if (r.some(function (x) { return x.trim(); })) rows.push(r); } return rows.map(function (r) { return r.map(function (x) { return nz(x); }); }); }
  function colIdx(ref) { var s = ref.replace(/\d/g, ''), n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n - 1; }
  function xml(s) { return new DOMParser().parseFromString(s, 'application/xml'); }
  function readXlsx(buf) {
    return getZip().then(function (Z) { return Z.loadAsync(buf); }).then(function (z) {
      var wb = z.file('xl/workbook.xml'), rel = z.file('xl/_rels/workbook.xml.rels'), sst = z.file('xl/sharedStrings.xml');
      if (!wb) throw new Error('bad');
      return Promise.all([wb.async('string'), rel ? rel.async('string') : '', sst ? sst.async('string') : '']).then(function (a) {
        var w = xml(a[0]), rl = a[1] ? xml(a[1]) : null, rm = {}, ss = [];
        if (rl) [].forEach.call(rl.getElementsByTagName('Relationship'), function (r) { rm[r.getAttribute('Id')] = r.getAttribute('Target'); });
        var sh = [].map.call(w.getElementsByTagName('sheet'), function (s, i) { var rid = s.getAttribute('r:id') || s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id'), t = rm[rid] || ('worksheets/sheet' + (i + 1) + '.xml'); t = t.replace(/^\//, ''); return { name: s.getAttribute('name') || ('ورقة ' + (i + 1)), p: /^xl\//.test(t) ? t : 'xl/' + t }; });
        if (a[2]) [].forEach.call(xml(a[2]).getElementsByTagName('si'), function (si) { var t = ''; [].forEach.call(si.getElementsByTagName('t'), function (x) { t += x.textContent; }); ss.push(t); });
        return { sheets: sh, load: function (k) { var f = z.file(sh[k].p); if (!f) return Promise.resolve([]); return f.async('string').then(function (x) { var d = xml(x), rows = []; [].forEach.call(d.getElementsByTagName('row'), function (r) { var row = []; [].forEach.call(r.getElementsByTagName('c'), function (c) { var i = colIdx(c.getAttribute('r') || 'A1'), t = c.getAttribute('t'), v = c.getElementsByTagName('v')[0], val = ''; if (t === 's') val = ss[+(v ? v.textContent : 0)] || ''; else if (t === 'inlineStr') val = c.textContent; else val = v ? v.textContent : ''; row[i] = nz(val); }); for (var j = 0; j < row.length; j++) if (row[j] === undefined) row[j] = ''; if (row.some(function (q) { return q; })) rows.push(row); }); return rows; }); } };
      });
    });
  }
  function rev(w) { return w.split('').reverse().join(''); }
  function fixVis(c) { if (!c.v) return c.t; var t = c.p.map(function (q) { var x = q.s; if (!q.pf && x.length > 1 && /[؀-ۿ]/.test(x)) x = rev(x); return (q.sp ? ' ' : '') + x; }).join(''); return t.split(' ').reverse().map(function (w) { return /[؀-ۿ]/.test(w) ? rev(w).replace(/[0-9.,]+/g, rev) : w; }).join(' '); }
  function lam(x) { return x.replace(/[ﻵﻶ]/g, 'آل').replace(/[ﻷﻸ]/g, 'أل').replace(/[ﻹﻺ]/g, 'إل').replace(/[ﻻﻼ]/g, 'ال'); }
  function readPdfLines(buf) {
    return getPdfjs().then(function (m) { return m.getDocument({ data: new Uint8Array(buf), disableFontFace: true, useSystemFonts: false, standardFontDataUrl: '/assets/vendor/pdfjs/standard_fonts/', cMapUrl: '/assets/vendor/pdfjs/cmaps/', cMapPacked: true, wasmUrl: '/assets/vendor/pdfjs/wasm/', iccUrl: '/assets/vendor/pdfjs/iccs/' }).promise; }).then(function (pdf) {
      var out = [], i = 1;
      return new Promise(function (ok, no) {
        (function step() { if (i > pdf.numPages) return ok(out); pdf.getPage(i).then(function (pg) { return pg.getTextContent(); }).then(function (tc) {
          var its = []; tc.items.forEach(function (it) { if (it.str && it.str.trim()) its.push({ v: /[ﭐ-﷿ﹰ-﻿]/.test(it.str), s: nz(lam(it.str)), x: it.transform[4], y: it.transform[5], w: it.width, h: it.height || 10 }); });
          its.sort(function (a, b) { return b.y - a.y || a.x - b.x; }); var rows = [];
          its.forEach(function (it) { var r = rows[rows.length - 1]; if (r && Math.abs(r.y - it.y) <= Math.max(2, Math.min(r.h, it.h) * .5)) r.it.push(it); else rows.push({ y: it.y, h: it.h, it: [it] }); });
          rows.forEach(function (r) { r.it.sort(function (a, b) { return a.x - b.x; }); var cells = [], c = null; r.it.forEach(function (it) { if (c && it.x - c.x1 < Math.max(r.h * .6, 4)) { var sp = it.x - c.x1 > r.h * .15; c.t += (sp ? ' ' : '') + it.s; c.p.push({ s: it.s, sp: sp, pf: it.v }); c.x1 = Math.max(c.x1, it.x + it.w); c.v = c.v || it.v; } else { c = { t: it.s, x1: it.x + it.w, v: it.v, p: [{ s: it.s, sp: false, pf: it.v }] }; cells.push(c); } });
            var txt = cells.map(function (q) { return fixVis(q); }), ar = AR.test(txt.join('')); if (ar) txt.reverse(); if (txt.length) out.push(txt); });
          i++; step(); }).catch(no); })();
      });
    });
  }
  /* يعيد {rows, sheets?, load?} من ملف أو نص */
  function readFile(f) {
    var n = f.name.toLowerCase();
    if (window.DocSmart && /\.(xls|csv|tsv|txt|html?|xml)$/.test(n)) return DocSmart.readSheets(f).then(function (sh) { var b = null; (sh || []).forEach(function (x) { if (!x.hidden && x.rows.length && (!b || x.rows.length > b.rows.length)) b = x; }); if (!b) throw new Error('xls'); return { rows: b.rows }; });
    if (/\.xlsx$/.test(n)) return rd(f).then(readXlsx).then(function (w) { return w.load(0).then(function (rows) { return { rows: rows, wb: w }; }); });
    if (/\.pdf$/.test(n)) return rd(f).then(readPdfLines).then(function (rows) { return { rows: rows, pdf: true }; });
    return rd(f, true).then(function (t) { return { rows: parseText(t) }; });
  }

  /* ===== مطابقة الأعمدة ===== */
  var FIELDS = [['', '— تجاهل —'], ['nm', 'الاسم'], ['id', 'الهوية / الإقامة / الرقم الوظيفي'], ['dp', 'القسم / الإدارة'], ['jb', 'المسمى الوظيفي'], ['nt', 'الجنسية / سعودي؟'], ['b', 'الراتب الأساسي'], ['h', 'بدل السكن'], ['tr', 'بدل النقل'], ['o', 'بدلات أخرى'], ['d', 'خصومات أخرى'], ['g', 'إجمالي الراتب'], ['net', 'الصافي في ملفك (للتحقق)'], ['ib', 'IBAN'], ['bk', 'البنك']];
  var SYN = [
    ['h', ['سكن', 'housing', 'hra', 'اسكان']],
    ['tr', ['نقل', 'مواصلات', 'transport', 'تنقل', 'انتقال']],
    ['net', ['صافي', 'الصافي', 'net', 'المستلم', 'المستحق للصرف', 'المبلغ المحول']],
    ['g', ['اجمالي', 'إجمالي', 'gross', 'مجموع الراتب', 'اجمالى', 'total salary', 'الاجمالي']],
    ['d', ['خصم', 'خصوم', 'استقطاع', 'deduct', 'سلف', 'غياب', 'جزاء', 'جزاءات', 'تاخير', 'قرض']],
    ['o', ['بدل', 'بدلات', 'allow', 'اخرى', 'اضافي', 'اضافه', 'عمولة', 'مكافا', 'اضافات', 'علاوة', 'علاوه', 'حوافز', 'حافز']],
    ['ib', ['ايبان', 'iban', 'رقم الحساب', 'الحساب البنكي', 'حساب']],
    ['bk', ['البنك', 'bank', 'مصرف']],
    ['id', ['هويه', 'هوية', 'اقامه', 'اقامة', 'iqama', 'residence', 'رقم وظيفي', 'الرقم الوظيفي', 'emp no', 'employee id', 'id no', 'رقم الموظف', 'السجل المدني', 'الرقم']],
    ['dp', ['قسم', 'ادار', 'department', 'dept', 'فرع', 'مشروع', 'وحده', 'division', 'الموقع']],
    ['jb', ['مسمي', 'مسمى', 'وظيف', 'مهن', 'job', 'title', 'position', 'designation']],
    ['nt', ['جنسي', 'nationality', 'سعودي', 'saudi']],
    ['b', ['اساس', 'أساس', 'basic', 'base salary', 'الراتب الاساسي']],
    ['nm', ['اسم', 'name', 'موظف', 'employee']],
    ['b', ['راتب', 'salary', 'اجر', 'الاجر', 'wage']]
  ];
  function classify(h) {
    var k = key(h); if (!k) return '';
    for (var i = 0; i < SYN.length; i++) for (var j = 0; j < SYN[i][1].length; j++) if (k.indexOf(key(SYN[i][1][j])) > -1) return SYN[i][0];
    return '';
  }
  function detect(rows) {
    var best = { hi: 0, map: [], score: -1 };
    for (var r = 0; r < Math.min(rows.length, 12); r++) {
      var map = [], sc = 0, seen = {};
      (rows[r] || []).forEach(function (h, c) { var f = classify(h); if (f && (!seen[f] || f === 'o' || f === 'd')) { seen[f] = 1; map[c] = f; sc += (f === 'nm' || f === 'b' || f === 'g') ? 2 : 1; } else map[c] = ''; });
      if (sc > best.score) best = { hi: r, map: map, score: sc };
    }
    return best;
  }
  function isTotalRow(t) { return /^(الاجمالي|الإجمالي|اجمالي|المجموع|مجموع|total|grand|sum)/i.test(key(t)); }
  function toEmployees(rows, hi, map) {
    var out = [], warn = [], hasNt = map.indexOf('nt') > -1, ci = function (f) { return map.indexOf(f); };
    for (var r = hi + 1; r < rows.length; r++) {
      var row = rows[r] || [], e = { n: '', b: 0, h: 0, o: 0, s: 1, d: 0, i: '', dp: '', jb: '', ib: '', bk: '', tr: 0, fnet: null }, gross = null, any = false;
      map.forEach(function (f, c) {
        if (!f) return; var v = row[c]; if (v == null || v === '') return; any = true;
        if (f === 'nm') e.n = String(v); else if (f === 'id') e.i = String(v).replace(/\.0+$/, ''); else if (f === 'dp') e.dp = String(v); else if (f === 'jb') e.jb = String(v);
        else if (f === 'ib') e.ib = String(v).replace(/\s+/g, '').toUpperCase(); else if (f === 'bk') e.bk = String(v);
        else if (f === 'nt') { var k = key(v); e.s = /سعود|saudi|^sa$|ksa|^نعم|^yes|^1$|^true/.test(k) ? 1 : 0; }
        else { var x = num(v); if (isNaN(x)) return; if (f === 'b') e.b = x; else if (f === 'h') e.h = x; else if (f === 'tr') e.tr = x; else if (f === 'o') e.o += x; else if (f === 'd') e.d += x; else if (f === 'g') gross = x; else if (f === 'net') e.fnet = x; }
      });
      if (!any) continue; if (isTotalRow(e.n) || (!e.n && isTotalRow(row[0] || ''))) continue;
      if (!e.n && !e.i) continue;
      if (!e.b && gross != null) { e.b = Math.max(0, gross - e.h - e.tr - e.o); }
      e.fg = gross; e.o = e.o + e.tr; if (!e.n) e.n = 'موظف ' + (e.i || (out.length + 1));
      out.push(e);
    }
    if (!hasNt) warn.push('لم أجد عمود الجنسية: اعتُبر الجميع سعوديين. أضف عمودًا أو عدّل خانة «سعودي؟» يدويًا (يؤثر على نسبة التأمينات).');
    return { list: out, warn: warn };
  }

  /* ===== الواجهة: بطاقة الاستيراد ===== */
  var CSS = '.pp-card{margin-bottom:14px}.pp-dz{border:2px dashed #c4b5fd;border-radius:12px;padding:16px;text-align:center;background:#faf5ff;cursor:pointer}.pp-dz.on{background:#ede9fe;border-color:#7c3aed}.pp-map{overflow:auto;max-height:300px;margin-top:8px}.pp-map table{border-collapse:collapse;font-size:.8rem;min-width:100%}.pp-map th,.pp-map td{border:1px solid #e2e8f0;padding:3px 6px;white-space:nowrap;max-width:170px;overflow:hidden;text-overflow:ellipsis}.pp-map th{background:#f1f5f9}.pp-map select{max-width:150px;font:inherit;font-size:.78rem}.pp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.pp-tab{border:1px solid #ddd6fe;background:#faf5ff;color:#4c1d95;border-radius:99px;padding:6px 12px;cursor:pointer;font:inherit;font-size:.82rem}.pp-tab.on{background:#6d28d9;color:#fff;border-color:#6d28d9}.pp-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:8px 0}.pp-k div{border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;background:#fff}.pp-k small{display:block;color:#64748b;font-size:.74rem}.pp-k b{font-size:1.05rem}.pp-bar{height:10px;border-radius:6px;background:linear-gradient(90deg,#7c3aed,#a78bfa);min-width:2px}.pp-ok{color:#047857}.pp-wn{color:#b45309}.pp-bd{color:#b91c1c}.pp-tb{width:100%;border-collapse:collapse;font-size:.84rem;margin-top:6px}.pp-tb th,.pp-tb td{border:1px solid #e2e8f0;padding:4px 7px;text-align:right}.pp-tb th{background:#f1f5f9}.pp-tb .n{text-align:left;direction:ltr;font-variant-numeric:tabular-nums}#pslip{display:none}@media print{body.ps>*:not(#pslip){display:none!important}body.ps #pslip{display:block!important;direction:rtl;font-family:inherit}#pslip .sl{border:1.5px solid #334155;border-radius:8px;padding:10px 12px;margin:0 0 6mm;page-break-inside:avoid;break-inside:avoid;font-size:11px}#pslip table{width:100%;border-collapse:collapse}#pslip td,#pslip th{border:1px solid #cbd5e1;padding:3px 6px;text-align:right}#pslip .n{text-align:left;direction:ltr}#pslip h3{margin:0 0 4px;font-size:13px}}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  var mainCard = $('.wrap > .card'); if (!mainCard) return;
  var imp = document.createElement('div'); imp.className = 'card pp-card';
  imp.innerHTML = '<h2>📥 استيراد كشف من ملف خارجي</h2><p class="hint" style="margin-top:0">ارفع ملف الرواتب من Excel (.xlsx) أو CSV أو PDF، أو الصق الجدول. أتعرّف تلقائيًا على الأعمدة (الاسم، الهوية، القسم، الأساسي، السكن، النقل، البدلات، الخصومات، الجنسية، IBAN…) وتراجعها قبل الاستيراد. لا يُرفع الملف لأي خادم.</p>' +
    '<div class="pp-dz" id="ppdz" tabindex="0" role="button">📂 اسحب الملف هنا أو اضغط للاختيار<br><small>xlsx · csv · pdf</small><input type="file" id="ppf" accept=".xlsx,.csv,.txt,.pdf" hidden></div>' +
    '<div class="acts"><button class="btn alt" id="pppaste" type="button">📋 لصق من Excel</button><button class="btn alt" id="ppdemo" type="button">🧪 جرّب ملفًا تجريبيًا</button><button class="btn alt" id="pptpl" type="button">⬇ نموذج Excel جاهز للتعبئة</button></div>' +
    '<textarea id="ppta" hidden placeholder="انسخ الجدول من Excel (الصف الأول عناوين) والصقه هنا" style="margin-top:8px;min-height:90px;width:100%"></textarea><div class="acts" id="pppa" hidden><button class="btn" id="pppar" type="button">قراءة المحتوى</button></div>' +
    '<div id="ppst" class="hint"></div><div id="ppmap"></div>';
  mainCard.parentNode.insertBefore(imp, mainCard);

  var rep = document.createElement('div'); rep.className = 'card pp-card'; rep.id = 'pprep';
  mainCard.parentNode.insertBefore(rep, mainCard.nextSibling);
  var slip = document.createElement('div'); slip.id = 'pslip'; document.body.appendChild(slip);

  var CUR = null; /* {rows,hi,map,wb} */
  function status(m, cls) { $('#ppst').innerHTML = m ? '<span class="' + (cls || '') + '">' + m + '</span>' : ''; }
  function handleFile(f, forPrev) {
    status('جارٍ قراءة «' + X(f.name) + '»…');
    readFile(f).then(function (r) {
      if (!r.rows.length) return status('الملف فارغ أو لم أستطع قراءة جدول منه.', 'pp-bd');
      if (forPrev) return setPrev(r.rows, f.name);
      CUR = r; CUR.name = f.name; var d = detect(r.rows); CUR.hi = d.hi; CUR.map = d.map; showMap();
    }).catch(function (e) {
      status(e && e.message === 'xls' ? 'صيغة .xls القديمة غير مدعومة. افتحها في Excel واحفظها بصيغة .xlsx أو CSV ثم ارفعها.' : 'تعذّرت القراءة. جرّب حفظ الملف بصيغة .xlsx أو CSV، أو الصق الجدول مباشرة.', 'pp-bd');
    });
  }
  var dz = $('#ppdz'), fi = $('#ppf');
  dz.onclick = function () { fi.click(); }; dz.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } };
  fi.onchange = function () { if (fi.files[0]) handleFile(fi.files[0]); fi.value = ''; };
  ['dragenter', 'dragover'].forEach(function (t) { dz.addEventListener(t, function (e) { e.preventDefault(); dz.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (t) { dz.addEventListener(t, function (e) { e.preventDefault(); dz.classList.remove('on'); }); });
  dz.addEventListener('drop', function (e) { var f = e.dataTransfer && e.dataTransfer.files[0]; if (f) handleFile(f); });
  $('#pppaste').onclick = function () { $('#ppta').hidden = !$('#ppta').hidden; $('#pppa').hidden = $('#ppta').hidden; };
  $('#pppar').onclick = function () { var rows = parseText($('#ppta').value); if (!rows.length) return status('لا يوجد محتوى.', 'pp-bd'); CUR = { rows: rows, name: 'لصق' }; var d = detect(rows); CUR.hi = d.hi; CUR.map = d.map; showMap(); };
  var DEMO = 'الاسم,رقم الهوية,القسم,المسمى,الجنسية,الراتب الأساسي,بدل السكن,بدل النقل,بدلات أخرى,خصومات,IBAN,البنك\nأحمد الغامدي,1012345678,المبيعات,مندوب مبيعات,سعودي,6000,1500,400,300,0,SA0380000000608010167519,الراجحي\nسارة العتيبي,1023456789,المحاسبة,محاسبة,سعودي,8000,2000,500,0,150,SA4420000001234567891234,الأهلي\nراج كومار,2145678901,المستودع,أمين مستودع,هندي,3000,750,300,0,0,SA0380000000608010167519,الراجحي\nمحمد حسن,2156789012,المبيعات,مندوب مبيعات,مصري,4500,1100,400,200,100,,بنك الرياض\nنورة القحطاني,1034567890,الموارد البشرية,أخصائية موارد,سعودي,9000,2250,600,500,0,SA6980000204608016211111,الراجحي';
  $('#ppdemo').onclick = function () { CUR = { rows: parseText(DEMO), name: 'ملف تجريبي' }; var d = detect(CUR.rows); CUR.hi = d.hi; CUR.map = d.map; showMap(); };
  $('#pptpl').onclick = function () { dl(new Blob(['﻿' + DEMO.split('\n').slice(0, 1).concat(['أحمد محمد,1000000000,المبيعات,مندوب,سعودي,5000,1250,300,0,0,SA0000000000000000000000,الراجحي']).join('\r\n')], { type: 'text/csv;charset=utf-8' }), 'payroll-template.csv'); };

  function showMap() {
    var R = CUR.rows, host = $('#ppmap'), maxc = 0; R.slice(0, 30).forEach(function (r) { maxc = Math.max(maxc, r.length); });
    var sheets = CUR.wb && CUR.wb.sheets.length > 1 ? '<label style="margin-inline-end:10px">الورقة: <select id="ppsh">' + CUR.wb.sheets.map(function (s, i) { return '<option value="' + i + '">' + X(s.name) + '</option>'; }).join('') + '</select></label>' : '';
    var head = '<tr><th>#</th>' + Array.apply(null, Array(maxc)).map(function (_, c) { return '<th><select data-c="' + c + '">' + FIELDS.map(function (f) { return '<option value="' + f[0] + '"' + (CUR.map[c] === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '</select></th>'; }).join('') + '</tr>';
    var body = R.slice(0, 8).map(function (r, i) { return '<tr' + (i === CUR.hi ? ' style="background:#ede9fe;font-weight:700"' : '') + '><td>' + (i + 1) + '</td>' + Array.apply(null, Array(maxc)).map(function (_, c) { return '<td>' + X(r[c] || '') + '</td>'; }).join('') + '</tr>'; }).join('');
    host.innerHTML = '<h3 style="margin:12px 0 4px;font-size:1rem">مطابقة الأعمدة — «' + X(CUR.name) + '» (' + R.length + ' صف)</h3><div class="row" style="align-items:end">' + sheets + '<label>صف العناوين رقم<input type="number" id="pphi" min="1" max="' + Math.min(R.length, 30) + '" value="' + (CUR.hi + 1) + '" style="width:80px"></label></div><div class="pp-map"><table>' + head + body + '</table></div><p class="hint">اختر لكل عمود معناه. يمكن ربط عدة أعمدة بـ «بدلات أخرى» أو «خصومات» فتُجمع.</p><div class="acts"><button class="btn" id="ppgo" type="button">استبدال الكشف الحالي</button><button class="btn alt" id="ppadd" type="button">إضافة إلى الكشف الحالي</button><button class="btn alt" id="ppprev" type="button">استخدمه كـ «الشهر السابق» للمقارنة</button></div>';
    $$('select[data-c]', host).forEach(function (s) { s.onchange = function () { CUR.map[+s.dataset.c] = s.value; }; });
    $('#pphi').onchange = function () { var v = Math.max(1, Math.min(R.length, +this.value || 1)) - 1; var d = detect(R.slice(v)); CUR.hi = v; CUR.map = detect([R[v]]).map; showMap(); };
    var sh = $('#ppsh'); if (sh) sh.onchange = function () { CUR.wb.load(+sh.value).then(function (rows) { CUR.rows = rows; var d = detect(rows); CUR.hi = d.hi; CUR.map = d.map; showMap(); }); };
    function build() { if (CUR.map.indexOf('nm') < 0 && CUR.map.indexOf('id') < 0) { status('حدّد عمود «الاسم» على الأقل.', 'pp-bd'); return null; } if (CUR.map.indexOf('b') < 0 && CUR.map.indexOf('g') < 0) { status('حدّد عمود «الراتب الأساسي» أو «الإجمالي».', 'pp-bd'); return null; } return toEmployees(CUR.rows, CUR.hi, CUR.map); }
    $('#ppgo').onclick = function () { var r = build(); if (!r) return; if (!r.list.length) return status('لم أجد صفوف موظفين تحت صف العناوين.', 'pp-bd'); E.length = 0; r.list.forEach(function (e) { E.push(e); }); draw(); status('✔ تم استيراد ' + r.list.length + ' موظف.' + (r.warn.length ? '<br><span class="pp-wn">⚠ ' + r.warn.join('<br>⚠ ') + '</span>' : ''), 'pp-ok'); TAB = 'sum'; rep_(); $('#pprep').scrollIntoView({ behavior: 'smooth' }); };
    $('#ppadd').onclick = function () { var r = build(); if (!r) return; r.list.forEach(function (e) { E.push(e); }); draw(); status('✔ أُضيف ' + r.list.length + ' موظف.', 'pp-ok'); };
    $('#ppprev').onclick = function () { var r = build(); if (!r) return; PREV = r.list; PREVN = CUR.name; TAB = 'cmp'; rep_(); status('✔ حُفظ «' + X(CUR.name) + '» (' + r.list.length + ' موظف) للمقارنة.', 'pp-ok'); $('#pprep').scrollIntoView({ behavior: 'smooth' }); };
    status('تحققتُ من الأعمدة تلقائيًا. راجعها ثم اضغط استيراد.');
  }

  /* ===== حسابات مشتركة ===== */
  function rates() { return { gs: nn($('#gs').value) / 100, ge: nn($('#ge').value) / 100, cap: nn($('#gc').value) }; }
  function calcFull(e) { var R = rates(), c = calc(e), base = Math.min(nn(e.b) + nn(e.h), R.cap), er = e.s ? base * R.ge : base * .02; return { tot: c.tot, ded: c.ded, net: c.net, cost: c.er, base: base, erGosi: er, other: nn(e.d) }; }
  function ibanOk(s) { s = String(s || '').replace(/\s+/g, '').toUpperCase(); if (!/^SA\d{22}$/.test(s)) return false; var t = s.slice(4) + s.slice(0, 4), r = 0; for (var i = 0; i < t.length; i++) { var ch = t[i], v = /[A-Z]/.test(ch) ? String(ch.charCodeAt(0) - 55) : ch; for (var j = 0; j < v.length; j++) r = (r * 10 + (+v[j])) % 97; } return r === 1; }
  var PREV = null, PREVN = '', TAB = 'sum';
  function meta() { return { co: localStorage.getItem('pp_co') || '', pe: localStorage.getItem('pp_pe') || '' }; }

  /* ===== التقارير ===== */
  var TABS = [['sum', '📊 ملخص'], ['dep', '🏢 حسب القسم'], ['gos', '🛡 التأمينات'], ['chk', '✅ فحص الجودة'], ['bnk', '🏦 ملف البنك'], ['sl', '🧾 قسائم الراتب'], ['cmp', '🔁 مقارنة بشهر سابق'], ['exp', '⬇ تصدير']];
  function kp(l, v, sub) { return '<div><small>' + l + '</small><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; }
  function totals(L) { var T = { n: L.length, sa: 0, tot: 0, ded: 0, oth: 0, net: 0, cost: 0, ee: 0, er: 0, base: 0 }; L.forEach(function (e) { var c = calcFull(e); T.sa += e.s ? 1 : 0; T.tot += c.tot; T.ded += c.ded; T.oth += c.other; T.net += c.net; T.cost += c.cost; T.ee += c.ded; T.er += c.erGosi; T.base += c.base; }); return T; }
  function byDept() { var M = {}; E.forEach(function (e) { var k = (e.dp || 'بدون قسم'), c = calcFull(e), d = M[k] || (M[k] = { k: k, n: 0, tot: 0, net: 0, cost: 0 }); d.n++; d.tot += c.tot; d.net += c.net; d.cost += c.cost; }); return Object.keys(M).map(function (k) { return M[k]; }).sort(function (a, b) { return b.cost - a.cost; }); }
  function checks() {
    var out = [], R = rates(), ids = {}, nms = {}, hasIb = E.some(function (e) { return e.ib; });
    E.forEach(function (e, i) {
      var c = calcFull(e), who = '<b>' + X(e.n) + '</b>';
      if (!nn(e.b)) out.push(['bd', who + ': الراتب الأساسي صفر']);
      if (c.net < 0) out.push(['bd', who + ': الصافي سالب (' + f2(c.net) + ') — الخصومات أكبر من الراتب']);
      if (e.i) { if (ids[e.i] != null) out.push(['bd', who + ': رقم الهوية/الوظيفي ' + X(e.i) + ' مكرر مع «' + X(E[ids[e.i]].n) + '»']); else ids[e.i] = i; }
      var kn = key(e.n); if (nms[kn] != null && !e.i) out.push(['wn', who + ': اسم مكرر']); else nms[kn] = i;
      if (nn(e.b) + nn(e.h) > R.cap && e.s) out.push(['wn', who + ': أجر الاشتراك ' + f2(nn(e.b) + nn(e.h)) + ' تجاوز السقف ' + f2(R.cap) + ' فاحتُسب على السقف']);
      if (hasIb && e.s !== undefined) { if (!e.ib) out.push(['wn', who + ': لا يوجد IBAN']); else if (!ibanOk(e.ib)) out.push(['bd', who + ': IBAN غير صالح (' + X(e.ib) + ')']); }
      if (e.fnet != null && Math.abs(e.fnet - c.net) > 1) out.push(['wn', who + ': الصافي في ملفك ' + f2(e.fnet) + ' يختلف عن المحسوب ' + f2(c.net) + ' (فرق ' + f2(e.fnet - c.net) + ') — قد تكون نسبة التأمينات أو الجنسية مختلفة']);
    });
    if (!E.length) out.push(['wn', 'لا يوجد موظفون في الكشف.']);
    return out;
  }
  function rows2csv(rows) { return '﻿' + rows.map(function (r) { return r.map(function (v) { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n'); }
  function bankRows() { var m = meta(), r = [['م', 'الاسم', 'رقم الهوية', 'IBAN', 'البنك', 'المبلغ', 'البيان']], k = 0, sum = 0; E.forEach(function (e) { var c = calcFull(e); if (c.net <= 0) return; k++; sum += c.net; r.push([k, e.n, e.i || '', e.ib || '', e.bk || '', c.net.toFixed(2), 'راتب ' + (m.pe || 'الشهر')]); }); return { rows: r, n: k, sum: sum }; }

  function tabHtml() {
    var T = totals(E), m = meta();
    if (TAB === 'sum') {
      if (!E.length) return '<p class="hint">أضف موظفين أو استورد ملفًا لتظهر التقارير.</p>';
      var avg = T.tot / E.length, sorted = E.map(function (e) { return [e, calcFull(e)]; }).sort(function (a, b) { return b[1].tot - a[1].tot; });
      return '<div class="pp-k">' + kp('عدد الموظفين', T.n, 'سعوديون ' + T.sa + ' · غير سعوديين ' + (T.n - T.sa)) + kp('نسبة التوطين', Math.round(T.sa / T.n * 100) + '%') + kp('إجمالي المستحقات', f2(T.tot)) + kp('استقطاع التأمينات (موظف)', f2(T.ded)) + kp('خصومات أخرى', f2(T.oth)) + kp('صافي الرواتب', f2(T.net)) + kp('حصة المنشأة من التأمينات', f2(T.er)) + kp('التكلفة الكلية على المنشأة', f2(T.cost)) + kp('متوسط الراتب الإجمالي', f2(avg), 'الأعلى ' + f2(sorted[0][1].tot) + ' · الأدنى ' + f2(sorted[sorted.length - 1][1].tot)) + kp('إجمالي مبلغ التأمينات المورَّد', f2(T.ee + T.er), 'حصة الموظف + المنشأة') + '</div><p class="hint">التكلفة الكلية = الإجمالي + حصة المنشأة من التأمينات. صافي الرواتب = الإجمالي − استقطاع التأمينات − الخصومات.</p>';
    }
    if (TAB === 'dep') {
      var D = byDept(), mx = Math.max.apply(null, D.map(function (d) { return d.cost; }).concat([1]));
      return '<table class="pp-tb"><thead><tr><th>القسم</th><th class="n">الموظفون</th><th class="n">الإجمالي</th><th class="n">الصافي</th><th class="n">التكلفة</th><th>% من التكلفة</th></tr></thead><tbody>' + D.map(function (d) { return '<tr><td>' + X(d.k) + '</td><td class="n">' + d.n + '</td><td class="n">' + f2(d.tot) + '</td><td class="n">' + f2(d.net) + '</td><td class="n">' + f2(d.cost) + '</td><td><div style="display:flex;gap:6px;align-items:center"><div class="pp-bar" style="width:' + Math.round(d.cost / mx * 100) + '%"></div>' + (T.cost ? Math.round(d.cost / T.cost * 100) : 0) + '%</div></td></tr>'; }).join('') + '</tbody></table>' + (D.length === 1 && D[0].k === 'بدون قسم' ? '<p class="hint">لا يوجد عمود «القسم» في بياناتك — أضفه عند الاستيراد لتظهر مقارنة الأقسام.</p>' : '');
    }
    if (TAB === 'gos') {
      var R = rates();
      return '<p class="hint">أجر الاشتراك = الأساسي + السكن (بحد أقصى ' + f2(R.cap) + '). السعودي: حصة موظف ' + (R.gs * 100) + '% وحصة منشأة ' + (R.ge * 100) + '%. غير السعودي: المخاطر المهنية 2% على المنشأة فقط.</p><table class="pp-tb"><thead><tr><th>الموظف</th><th>الجنسية</th><th class="n">أجر الاشتراك</th><th class="n">حصة الموظف</th><th class="n">حصة المنشأة</th><th class="n">الإجمالي</th></tr></thead><tbody>' + E.map(function (e) { var c = calcFull(e); return '<tr><td>' + X(e.n) + '</td><td>' + (e.s ? 'سعودي' : 'غير سعودي') + '</td><td class="n">' + f2(c.base) + '</td><td class="n">' + f2(c.ded) + '</td><td class="n">' + f2(c.erGosi) + '</td><td class="n">' + f2(c.ded + c.erGosi) + '</td></tr>'; }).join('') + '</tbody><tfoot><tr><th colspan="2">الإجمالي</th><th class="n">' + f2(T.base) + '</th><th class="n">' + f2(T.ee) + '</th><th class="n">' + f2(T.er) + '</th><th class="n">' + f2(T.ee + T.er) + '</th></tr></tfoot></table>';
    }
    if (TAB === 'chk') {
      var C = checks(); if (!C.length) return '<p class="pp-ok">✔ لا توجد مشاكل: الأسماء والهويات والصافي وIBAN سليمة.</p>';
      var bd = C.filter(function (x) { return x[0] === 'bd'; }).length;
      return '<p>' + C.length + ' ملاحظة' + (bd ? ' — <span class="pp-bd">' + bd + ' تحتاج تصحيحًا</span>' : '') + '</p>' + C.map(function (x) { return '<div style="padding:5px 0;border-bottom:1px solid #e2e8f0" class="pp-' + x[0] + '">' + (x[0] === 'bd' ? '✖ ' : '⚠ ') + x[1] + '</div>'; }).join('');
    }
    if (TAB === 'bnk') {
      var B = bankRows(), bad = E.filter(function (e) { return calcFull(e).net > 0 && !ibanOk(e.ib); }).length;
      return '<p class="hint">ملف تحويل عام: الاسم، الهوية، IBAN، المبلغ. بعض البنوك تطلب قالبًا خاصًا (مثل ملف حماية الأجور أو بوابة البنك) — انسخ الأعمدة إلى قالب بنكك.</p><div class="pp-k">' + kp('عدد الحوالات', B.n) + kp('إجمالي المبلغ', f2(B.sum)) + kp('IBAN ناقص أو غير صالح', '<span class="' + (bad ? 'pp-bd' : 'pp-ok') + '">' + bad + '</span>') + '</div><div class="acts"><button class="btn" id="ppbk" type="button">⬇ تنزيل ملف البنك (CSV)</button></div>' + (bad ? '<p class="pp-wn">⚠ راجع تبويب «فحص الجودة» لمعرفة أصحاب IBAN المعطوب قبل الإرسال للبنك.</p>' : '');
    }
    if (TAB === 'sl') {
      return '<div class="row"><label>اسم المنشأة (يظهر على القسيمة)<input type="text" id="ppco" value="' + X(m.co) + '"></label><label>فترة الراتب<input type="text" id="ppper" value="' + X(m.pe) + '" placeholder="مثال: نوفمبر 2026"></label></div><div class="acts"><button class="btn" id="ppsl" type="button">🖨 طباعة قسائم كل الموظفين (' + E.length + ')</button></div><p class="hint">قسيمتان في الصفحة الواحدة تقريبًا. لحفظها PDF اختر «حفظ كـ PDF» من نافذة الطباعة.</p>';
    }
    if (TAB === 'cmp') {
      if (!PREV) return '<p class="hint">ارفع كشف الشهر السابق لمعرفة من أُضيف ومن غادر ومن تغيّر راتبه وفرق التكلفة.</p><div class="acts"><label class="btn alt" style="cursor:pointer">📂 رفع كشف الشهر السابق<input type="file" id="ppcf" accept=".xlsx,.csv,.txt,.pdf" hidden></label></div>';
      var P = PREV, kf = function (e) { return e.i ? 'i' + e.i : 'n' + key(e.n); }, pm = {}; P.forEach(function (e) { pm[kf(e)] = e; });
      var added = [], chg = [], seen = {};
      E.forEach(function (e) { var k = kf(e), p = pm[k]; seen[k] = 1; if (!p) added.push(e); else { var a = calcFull(e).net, b = calcFull(p).net; if (Math.abs(a - b) > .009) chg.push([e, b, a]); } });
      var left = P.filter(function (p) { return !seen[kf(p)]; }), TP = totals(P);
      return '<p class="hint">مقارنة الكشف الحالي بـ «' + X(PREVN) + '» (بنفس نسب التأمينات الحالية).</p><div class="pp-k">' + kp('الموظفون', E.length, 'كان ' + P.length) + kp('صافي الرواتب', f2(T.net), 'الفرق ' + (T.net - TP.net >= 0 ? '+' : '') + f2(T.net - TP.net)) + kp('التكلفة الكلية', f2(T.cost), 'الفرق ' + (T.cost - TP.cost >= 0 ? '+' : '') + f2(T.cost - TP.cost)) + kp('جدد / غادروا / تغيّر راتبهم', added.length + ' / ' + left.length + ' / ' + chg.length) + '</div>' +
        (added.length ? '<h4>➕ موظفون جدد</h4>' + added.map(function (e) { return '<div>' + X(e.n) + ' — ' + f2(calcFull(e).net) + '</div>'; }).join('') : '') + (left.length ? '<h4>➖ غادروا الكشف</h4>' + left.map(function (e) { return '<div>' + X(e.n) + ' — كان ' + f2(calcFull(e).net) + '</div>'; }).join('') : '') +
        (chg.length ? '<h4>🔁 تغيّر الصافي</h4><table class="pp-tb"><thead><tr><th>الموظف</th><th class="n">السابق</th><th class="n">الحالي</th><th class="n">الفرق</th></tr></thead><tbody>' + chg.map(function (x) { return '<tr><td>' + X(x[0].n) + '</td><td class="n">' + f2(x[1]) + '</td><td class="n">' + f2(x[2]) + '</td><td class="n ' + (x[2] > x[1] ? 'pp-wn' : 'pp-ok') + '">' + (x[2] - x[1] >= 0 ? '+' : '') + f2(x[2] - x[1]) + '</td></tr>'; }).join('') + '</tbody></table>' : '') + '<div class="acts"><button class="btn alt" id="ppcl" type="button">مسح المقارنة</button></div>';
    }
    if (TAB === 'exp') {
      return '<div class="acts"><button class="btn" id="ppx" type="button">⬇ تصدير Excel (3 أوراق: الكشف، الأقسام، التأمينات)</button><button class="btn alt" id="ppc2" type="button">⬇ CSV كامل (بكل الحقول)</button><button class="btn alt" id="ppjs" type="button">⬇ نسخة احتياطية JSON</button></div><p class="hint">ملف Excel بالاتجاه من اليمين لليسار ومعه صف إجماليات بمعادلات.</p>';
    }
    return '';
  }
  function bind() {
    var g = function (i) { return $('#' + i); };
    if (g('ppbk')) g('ppbk').onclick = function () { dl(new Blob([rows2csv(bankRows().rows)], { type: 'text/csv;charset=utf-8' }), 'bank-transfer.csv'); };
    if (g('ppco')) g('ppco').oninput = function () { try { localStorage.setItem('pp_co', this.value); } catch (e) {} };
    if (g('ppper')) g('ppper').oninput = function () { try { localStorage.setItem('pp_pe', this.value); } catch (e) {} };
    if (g('ppsl')) g('ppsl').onclick = printSlips;
    if (g('ppcl')) g('ppcl').onclick = function () { PREV = null; rep_(); };
    if (g('ppcf')) g('ppcf').onchange = function () { if (this.files[0]) handleFile(this.files[0], true); };
    if (g('ppx')) g('ppx').onclick = exportXlsx;
    if (g('ppjs')) g('ppjs').onclick = function () { dl(new Blob([JSON.stringify({ E: E, rates: rates() })], { type: 'application/json' }), 'payroll-backup.json'); };
    if (g('ppc2')) g('ppc2').onclick = function () { var r = [['الموظف', 'الهوية', 'القسم', 'المسمى', 'سعودي', 'أساسي', 'سكن', 'بدلات أخرى (شاملة النقل)', 'خصومات أخرى', 'إجمالي المستحق', 'تأمينات الموظف', 'الصافي', 'تأمينات المنشأة', 'تكلفة المنشأة', 'IBAN', 'البنك']]; E.forEach(function (e) { var c = calcFull(e); r.push([e.n, e.i || '', e.dp || '', e.jb || '', e.s ? 'نعم' : 'لا', e.b, e.h, e.o, e.d, c.tot.toFixed(2), c.ded.toFixed(2), c.net.toFixed(2), c.erGosi.toFixed(2), c.cost.toFixed(2), e.ib || '', e.bk || '']); }); dl(new Blob([rows2csv(r)], { type: 'text/csv;charset=utf-8' }), 'payroll-full.csv'); };
  }
  function setPrev(rows, name) { var d = detect(rows), r = toEmployees(rows, d.hi, d.map); if (!r.list.length) return status('لم أستطع قراءة موظفين من ملف الشهر السابق.', 'pp-bd'); PREV = r.list; PREVN = name; TAB = 'cmp'; rep_(); status('✔ قُرئ ملف الشهر السابق (' + r.list.length + ' موظف).', 'pp-ok'); }
  function rep_() {
    rep.innerHTML = '<h2>📑 التقارير والتحليل</h2><div class="pp-tabs">' + TABS.map(function (t) { return '<button class="pp-tab' + (t[0] === TAB ? ' on' : '') + '" type="button" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="pptab">' + tabHtml() + '</div>';
    $$('.pp-tab', rep).forEach(function (b) { b.onclick = function () { TAB = b.dataset.t; rep_(); }; }); bind();
  }
  var tmr = 0, lastTab = '';
  function refresh() { clearTimeout(tmr); tmr = setTimeout(function () { var a = document.activeElement; if (a && rep.contains(a) && (a.tagName === 'INPUT')) return; rep_(); }, 150); }
  new MutationObserver(refresh).observe($('#pf'), { childList: true, subtree: true });
  rep_();

  /* ===== القسائم ===== */
  function printSlips() {
    var m = meta();
    slip.innerHTML = E.map(function (e) { var c = calcFull(e); return '<div class="sl"><h3>' + X(m.co || 'قسيمة راتب') + ' — قسيمة راتب ' + X(m.pe) + '</h3><table><tr><th>الموظف</th><td>' + X(e.n) + '</td><th>الهوية</th><td>' + X(e.i || '—') + '</td></tr><tr><th>القسم</th><td>' + X(e.dp || '—') + '</td><th>المسمى</th><td>' + X(e.jb || '—') + '</td></tr></table><table style="margin-top:4px"><tr><th>المستحقات</th><th class="n">المبلغ</th><th>الاستقطاعات</th><th class="n">المبلغ</th></tr><tr><td>الراتب الأساسي</td><td class="n">' + f2(e.b) + '</td><td>التأمينات الاجتماعية</td><td class="n">' + f2(c.ded) + '</td></tr><tr><td>بدل السكن</td><td class="n">' + f2(e.h) + '</td><td>خصومات أخرى</td><td class="n">' + f2(c.other) + '</td></tr><tr><td>بدلات أخرى</td><td class="n">' + f2(e.o) + '</td><td></td><td></td></tr><tr><th>إجمالي المستحقات</th><th class="n">' + f2(c.tot) + '</th><th>إجمالي الاستقطاعات</th><th class="n">' + f2(c.ded + c.other) + '</th></tr><tr><th colspan="3">صافي الراتب</th><th class="n" style="font-size:13px">' + f2(c.net) + '</th></tr></table></div>'; }).join('');
    document.body.classList.add('ps'); var off = function () { document.body.classList.remove('ps'); window.removeEventListener('afterprint', off); }; window.addEventListener('afterprint', off); setTimeout(function () { window.print(); }, 50);
  }

  /* ===== تصدير xlsx ===== */
  function colL(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function sheetXml(rows, totalCols) {
    var cols = rows[0].length, xs = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="' + cols + '" width="18" customWidth="1"/></cols><sheetData>';
    rows.forEach(function (r, ri) { xs += '<row r="' + (ri + 1) + '">'; r.forEach(function (v, ci) { var ref = colL(ci) + (ri + 1), hdr = ri === 0; if (v && typeof v === 'object' && v.f) xs += '<c r="' + ref + '" s="3"><f>' + X(v.f) + '</f><v>' + (+v.v || 0) + '</v></c>'; else if (typeof v === 'number') xs += '<c r="' + ref + '" s="2"><v>' + v + '</v></c>'; else if (v === '' || v == null) xs += ''; else xs += '<c r="' + ref + '" t="inlineStr" s="' + (hdr || (v && v.__b) ? 1 : 0) + '"><is><t xml:space="preserve">' + X(v) + '</t></is></c>'; }); xs += '</row>'; });
    return xs + '</sheetData></worksheet>';
  }
  function exportXlsx() {
    getZip().then(function (Z) {
      var z = new Z(), n = E.length, rows1 = [['الموظف', 'الهوية', 'القسم', 'المسمى', 'سعودي', 'أساسي', 'سكن', 'بدلات أخرى', 'خصومات أخرى', 'إجمالي المستحق', 'تأمينات الموظف', 'الصافي', 'تأمينات المنشأة', 'تكلفة المنشأة', 'IBAN', 'البنك']], T = totals(E);
      E.forEach(function (e) { var c = calcFull(e); rows1.push([e.n, e.i || '', e.dp || '', e.jb || '', e.s ? 'نعم' : 'لا', nn(e.b), nn(e.h), nn(e.o), nn(e.d), +c.tot.toFixed(2), +c.ded.toFixed(2), +c.net.toFixed(2), +c.erGosi.toFixed(2), +c.cost.toFixed(2), e.ib || '', e.bk || '']); });
      var tr = ['الإجمالي', '', '', '', '']; for (var c = 5; c <= 13; c++) tr.push({ f: 'SUM(' + colL(c) + '2:' + colL(c) + (n + 1) + ')', v: n ? rows1.slice(1).reduce(function (a, r) { return a + (r[c] || 0); }, 0) : 0 }); tr.push('', ''); if (n) rows1.push(tr);
      var D = byDept(), rows2 = [['القسم', 'الموظفون', 'الإجمالي', 'الصافي', 'التكلفة']]; D.forEach(function (d) { rows2.push([d.k, d.n, +d.tot.toFixed(2), +d.net.toFixed(2), +d.cost.toFixed(2)]); });
      var rows3 = [['الموظف', 'سعودي', 'أجر الاشتراك', 'حصة الموظف', 'حصة المنشأة', 'الإجمالي']]; E.forEach(function (e) { var c = calcFull(e); rows3.push([e.n, e.s ? 'نعم' : 'لا', +c.base.toFixed(2), +c.ded.toFixed(2), +c.erGosi.toFixed(2), +(c.ded + c.erGosi).toFixed(2)]); });
      var S = [['كشف الرواتب', rows1], ['حسب القسم', rows2], ['التأمينات', rows3]];
      z.file('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + S.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>');
      z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
      z.file('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + S.map(function (s, i) { return '<sheet name="' + s[0] + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>');
      z.file('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + S.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
      z.file('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEDE9FE"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="4" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/></cellXfs></styleSheet>');
      S.forEach(function (s, i) { z.file('xl/worksheets/sheet' + (i + 1) + '.xml', sheetXml(s[1])); });
      return z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    }).then(function (b) { dl(b, 'payroll-' + (meta().pe || 'report').replace(/\s+/g, '-') + '.xlsx'); tt('تم تنزيل ملف Excel'); }).catch(function () { tt('تعذّر إنشاء Excel — جرّب CSV'); });
  }
  window.__pp = { detect: detect, toEmployees: toEmployees, ibanOk: ibanOk, parseText: parseText, readFile: readFile, exportXlsx: exportXlsx };
})();
