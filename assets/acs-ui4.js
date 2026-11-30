/* DIAMOND Accounting System — UI part 4: recurring, budgets, cost centres, collections, FX revaluation, checklist, search, XLSX */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, $$ = U.$$, opt = U.opt;

  /* ---------- navigation ---------- */
  (function () {
    var N = U.NAV, i = N.findIndex(function (n) { return n[0] === 'vouchers'; });
    N.splice(i + 1, 0, ['collect', '📲', 'التحصيل والتذكيرات', 'Collections'], ['recur', '🔁', 'المتكررة', 'Recurring']);
    var k = N.findIndex(function (n) { return n[0] === 'journal'; });
    N.splice(k, 0, ['budget', '🎯', 'الموازنات', 'Budgets'], ['ccs', '🏗️', 'مراكز التكلفة والمشاريع', 'Cost centres']);
  })();

  /* ---------- XLSX (JSZip, loaded on demand) ---------- */
  function loadZip(cb) {
    if (g.JSZip) return cb(); var s = document.createElement('script'); s.src = '/assets/vendor/jszip/jszip.min.js'; s.onload = cb; s.onerror = function () { U.err(T('تعذر تحميل مكتبة XLSX — استخدم CSV', 'XLSX library failed — use CSV')); }; document.head.appendChild(s);
  }
  function colName(i) { var s = ''; i++; while (i > 0) { var r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; }
  function xe(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }
  function sheetXML(rows) {
    var out = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"' + (A.L === 'en' ? '' : ' ') + '><sheetViews><sheetView workbookViewId="0"' + (A.L === 'en' ? '' : ' rightToLeft="1"') + '/></sheetViews><sheetData>';
    rows.forEach(function (r, ri) {
      out += '<row r="' + (ri + 1) + '">';
      r.forEach(function (c, ci) {
        var ref = colName(ci) + (ri + 1), v = c;
        if (typeof v === 'string' && /^-?\d+(\.\d+)?$/.test(v.trim()) && v.trim().length < 15 && !/^0\d/.test(v.trim())) v = parseFloat(v);
        if (v == null || v === '') return;
        if (typeof v === 'number' && isFinite(v)) out += '<c r="' + ref + '"><v>' + v + '</v></c>';
        else out += '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xe(String(v).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&')) + '</t></is></c>';
      });
      out += '</row>';
    });
    return out + '</sheetData></worksheet>';
  }
  U.xlsx = function (name, sheets) {
    loadZip(function () {
      try {
        var z = new JSZip(), ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>',
          wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>', rl = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
        sheets.forEach(function (s, i) {
          var n = (s.n || 'Sheet' + (i + 1)).replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31);
          ct += '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
          wb += '<sheet name="' + xe(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
          rl += '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
          z.file('xl/worksheets/sheet' + (i + 1) + '.xml', sheetXML(s.rows));
        });
        z.file('[Content_Types].xml', ct + '</Types>'); z.file('xl/workbook.xml', wb + '</sheets></workbook>'); z.file('xl/_rels/workbook.xml.rels', rl + '</Relationships>');
        z.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
        z.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }).then(function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name + '.xlsx'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); });
      } catch (e) { U.err(e); }
    });
  };
  U.acts.rxlsx = function () { var R = U.lastRep; U.xlsx(R.title, [{ n: R.title, rows: R.csv || [] }]); };
  var vr = U.views.reports; U.views.reports = function () { return vr().replace('data-act="rcsv">CSV</button>', 'data-act="rcsv">CSV</button><button class="btn alt sm" data-act="rxlsx">Excel (XLSX)</button>'); };
  U.acts.books = function () {
    var S = A.S, rg = { from: '2000-01-01', to: '2099-12-31' }, tb = A.trialBalance(rg.from, rg.to), je = [['No', 'Date', 'Description', 'Account', 'Account name', 'Debit', 'Credit', 'Source']];
    A.all().forEach(function (j) { j.lines.forEach(function (l) { je.push([j.no || '', j.d, j.desc || '', l.a, A.aname(l.a), l.dr, l.cr, j.src || '']); }); });
    var docs = [['Type', 'No', 'Date', 'Due', 'Party', 'Currency', 'Net', 'Tax', 'Total', 'Remaining']]; S.docs.forEach(function (d) { var t = A.docTotals(d), p = A.party(d.party) || {}; docs.push([d.type, d.no, d.d, d.due || '', p.n || '', d.cur, t.net, t.tax, t.total, A.isDraft(d) ? '' : A.docState(d.id).remFc]); });
    var pays = [['Type', 'No', 'Date', 'Party', 'Currency', 'Amount']]; S.pays.forEach(function (p) { pays.push([p.type, p.no, p.d, (A.party(p.party) || {}).n || '', p.cur, p.amt]); });
    var pr = [['Name', 'Type', 'Tax ID', 'Phone', 'Email', 'Balance']]; S.parties.forEach(function (p) { pr.push([p.n, p.k === 's' ? 'Supplier' : 'Customer', p.tax || '', p.ph || '', p.email || '', A.partyBalance(p.id)]); });
    var cd = [['Code', 'Account', 'Type']]; S.accts.forEach(function (a) { cd.push([a.c, a.n, a.t]); });
    U.xlsx(S.co.name + ' - books', [{ n: 'Trial balance', rows: [['Code', 'Account', 'Debit', 'Credit']].concat(tb.rows.map(function (x) { return [x.a.c, x.a.n, x.cd, x.cc]; })) }, { n: 'Journal', rows: je }, { n: 'Documents', rows: docs }, { n: 'Payments', rows: pays }, { n: 'Parties', rows: pr }, { n: 'Chart of accounts', rows: cd }]);
  };
  var vs = U.views.settings; U.views.settings = function () { return vs() + '<div class="card"><h3>' + T('تصدير الدفاتر إلى Excel', 'Export books to Excel') + '</h3><p class="hint">' + T('ميزان المراجعة والقيود والمستندات والسندات والعملاء ودليل الحسابات في ملف XLSX واحد.', 'Trial balance, journal, documents, payments, parties and chart of accounts in one XLSX file.') + '</p><div class="acts"><button class="btn" data-act="books">Excel (XLSX)</button></div></div>'; };

  /* ---------- extra reports ---------- */
  function addRep(k, ar, en, fn) { U.REPS.push([k, ar, en]); U.extRep[k] = fn; }
  addRep('bva', 'الفعلي مقابل الموازنة', 'Budget vs actual', function (rg) {
    var rows = A.budgetActual(rg.from, rg.to), R = { title: T('الفعلي مقابل الموازنة', 'Budget vs actual'), csv: [['Account', 'Budget', 'Actual', 'Variance', '%']] };
    if (!rows.length) { R.html = '<p class="hint">' + T('لا توجد موازنة. أدخلها من صفحة «الموازنات».', 'No budget yet — enter it in Budgets.') + '</p>'; return R; }
    var tb = 0, ta = 0, tr = rows.map(function (x) { tb += x.bud; ta += x.act; R.csv.push([x.a.c + ' ' + x.a.n, x.bud, x.act, x.var, x.pct == null ? '' : Math.round(x.pct * 1000) / 10]); return [esc(x.a.c + ' ' + (A.L === 'en' ? x.a.e || x.a.n : x.a.n)) + (x.a.t === 'R' ? ' <span class="hint">(' + T('إيراد', 'rev') + ')</span>' : ''), m(x.bud), m(x.act), '<span style="color:var(--' + (x.var >= 0 ? 'ok' : 'bad') + ')">' + m(x.var) + '</span>', x.pct == null ? '' : Math.round(x.pct * 100) + '%']; });
    R.html = U.table([T('الحساب', 'Account'), T('الموازنة', 'Budget'), T('الفعلي', 'Actual'), T('الفرق (+ مُجدٍ)', 'Variance (+ good)'), '%'], tr, { n: [1, 2, 3, 4] }) + '<p class="hint">' + T('الفرق الموجب = أفضل من الموازنة (إيراد أعلى أو مصروف أقل).', 'Positive = better than budget (higher revenue or lower expense).') + '</p>'; return R;
  });
  addRep('cc', 'الربحية حسب مركز التكلفة', 'P&L by cost centre', function (rg) {
    var S = A.S, rows = A.byCC(rg.from, rg.to), R = { title: T('الربحية حسب مركز التكلفة / المشروع', 'P&L by cost centre / project'), csv: [['Cost centre', 'Revenue', 'Expenses', 'Net']] };
    function nm(id) { var c = (S.ccs || []).find(function (x) { return x.id === id; }); return c ? c.n : T('— بدون مركز —', '— Unassigned —'); }
    var tr = rows.map(function (x) { R.csv.push([nm(x.cc), x.rev, x.exp, x.net]); return [esc(nm(x.cc)), m(x.rev), m(x.exp), '<b style="color:var(--' + (x.net >= 0 ? 'ok' : 'bad') + ')">' + m(x.net) + '</b>']; });
    R.html = rows.length ? U.table([T('المركز / المشروع', 'Cost centre'), T('الإيرادات', 'Revenue'), T('المصروفات', 'Expenses'), T('الصافي', 'Net')], tr, { n: [1, 2, 3] }) : '<p class="hint">' + T('لا حركات.', 'No activity.') + '</p>'; return R;
  });
  addRep('eq', 'قائمة التغير في حقوق الملكية', 'Statement of changes in equity', function (rg) {
    var e = A.equityStatement(rg.from, rg.to), R = { title: T('قائمة التغير في حقوق الملكية', 'Statement of changes in equity') };
    var rows = [[T('حقوق الملكية في بداية الفترة', 'Equity at start'), m(e.open)], [T('زيادة (نقص) رأس المال', 'Capital contributed (returned)'), m(e.capMv)], [T('صافي ربح (خسارة) الفترة', 'Net profit (loss) for the period'), m(e.net)], [T('المسحوبات', 'Drawings / dividends'), m(-e.drMv)], { _c: 'tot', c: [T('حقوق الملكية في نهاية الفترة', 'Equity at end'), m(e.close)] }];
    R.html = U.table([T('البند', 'Item'), T('المبلغ', 'Amount')], rows, { n: [1] }) + '<p class="hint">' + T('تتطابق مع حقوق الملكية في الميزانية (مع الأخذ في الحسبان قيود الإقفال).', 'Agrees with balance-sheet equity (closing entries considered).') + '</p>';
    R.csv = [['Item', 'Amount'], ['Opening equity', e.open], ['Capital movement', e.capMv], ['Net profit', e.net], ['Drawings', -e.drMv], ['Closing equity', e.close]]; return R;
  });

  /* ---------- cost centres ---------- */
  U.views.ccs = function () {
    var S = A.S; S.ccs = S.ccs || []; var rg = U.range(), by = {}; A.byCC(rg.from, rg.to).forEach(function (x) { by[x.cc] = x; });
    var rows = S.ccs.map(function (c) { var x = by[c.id] || { rev: 0, exp: 0, net: 0 }; return [esc(c.n), m(x.rev), m(x.exp), '<b>' + m(x.net) + '</b>', '<button class="btn bad sm" data-act="ccdel" data-id="' + c.id + '">🗑</button>']; });
    return '<h2 class="vt">' + T('مراكز التكلفة والمشاريع', 'Cost centres & projects') + '</h2><div class="card"><p class="hint">' + T('أنشئ مشروعًا أو فرعًا أو قسمًا ثم اختره في الفواتير والقيود لتحصل على ربحية كل منها.', 'Create a project, branch or department, then tag invoices and entries to get profitability for each.') + '</p><div class="frow">' + U.field('cc-n', T('الاسم', 'Name'), '<input id="cc-n">') + '</div><div class="acts"><button class="btn" data-act="ccadd">＋ ' + T('إضافة', 'Add') + '</button><button class="btn alt" data-act="go" data-v="reports" data-s="cc">' + T('تقرير الربحية', 'P&L report') + '</button></div></div>' + (rows.length ? U.table([T('المركز', 'Centre'), T('الإيرادات', 'Revenue'), T('المصروفات', 'Expenses'), T('الصافي', 'Net'), ''], rows, { n: [1, 2, 3] }) + '<p class="hint">' + rg.from + ' → ' + rg.to + '</p>' : '');
  };
  U.acts.ccadd = function () { var n = $('#cc-n').value.trim(); if (!n) return U.err(T('اكتب الاسم', 'Enter a name')); A.S.ccs = A.S.ccs || []; A.S.ccs.push({ id: A.uid(), n: n }); A.mutate('cc ' + n); U.render(); };
  U.acts.ccdel = function (el) { U.confirm(T('حذف المركز؟ تبقى الحركات السابقة بلا مركز.', 'Delete? Past entries stay unassigned.'), function () { A.S.ccs = A.S.ccs.filter(function (c) { return c.id !== el.dataset.id; }); A.mutate('cc del'); U.render(); }); };

  /* ---------- budgets ---------- */
  U.views.budget = function () {
    var S = A.S, y = U.sub.budget ? +U.sub.budget : A.fyOf(A.today()), fr = A.fyRange(y), ms = [], k = fr[0].slice(0, 7);
    for (var i = 0; i < 12; i++) { ms.push(k); var p = k.split('-'), mo = +p[1] + 1, yy = +p[0]; if (mo > 12) { mo = 1; yy++; } k = yy + '-' + ('0' + mo).slice(-2); }
    var accts = S.accts.filter(function (a) { return (a.t === 'R' || a.t === 'X') && a.on !== 0; }), head = '<tr><th>' + T('الحساب', 'Account') + '</th><th>' + T('سنوي', 'Annual') + '</th>' + ms.map(function (x) { return '<th>' + x.slice(5) + '</th>'; }).join('') + '</tr>';
    var body = accts.map(function (a) { var b = S.budget[a.c] || {}, tot = 0; ms.forEach(function (x) { tot += +b[x] || 0; }); return '<tr><td style="white-space:nowrap">' + esc(a.c + ' ' + (A.L === 'en' ? a.e || a.n : a.n)) + '</td><td><input data-ba="' + a.c + '" type="number" step="any" value="' + (tot || '') + '" style="width:92px" placeholder="' + T('توزيع', 'spread') + '"></td>' + ms.map(function (x) { return '<td><input data-bd="' + a.c + '|' + x + '" type="number" step="any" value="' + (b[x] || '') + '" style="width:72px"></td>'; }).join('') + '</tr>'; }).join('');
    return '<h2 class="vt">' + T('الموازنات التقديرية', 'Budgets') + '</h2><div class="card"><div class="frow">' + U.field('bd-y', T('السنة المالية', 'Fiscal year'), '<input id="bd-y" type="number" value="' + y + '" data-chg="bdyear">') + '</div><p class="hint">' + T('اكتب المبلغ السنوي في العمود الأول ليُوزَّع على 12 شهرًا، أو عدّل كل شهر. يُحفظ تلقائيًا.', 'Type an annual amount to spread over 12 months, or edit each month. Saved automatically.') + '</p><div class="acts"><button class="btn" data-act="go" data-v="reports" data-s="bva">' + T('تقرير الفعلي مقابل الموازنة', 'Budget vs actual report') + '</button></div><div class="sc"><table class="t" id="bd-t"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div></div>';
  };
  U.acts.bdyear = function (el) { U.sub.budget = el.value; U.render(); };
  U.after.budget = function () {
    var t = $('#bd-t'); if (!t) return; var S = A.S;
    t.addEventListener('change', function (e) {
      var el = e.target, v = U.num(el.value);
      if (el.dataset.bd) { var p = el.dataset.bd.split('|'); (S.budget[p[0]] = S.budget[p[0]] || {})[p[1]] = v || 0; if (!v) delete S.budget[p[0]][p[1]]; A.mutate('budget'); U.toast('✓'); var tr = el.closest('tr'), tot = 0; $$('[data-bd]', tr).forEach(function (i) { tot += U.num(i.value); }); $('[data-ba]', tr).value = tot || ''; }
      else if (el.dataset.ba) { var c = el.dataset.ba, per = Math.round(v / 12 * 100) / 100; S.budget[c] = {}; if (v) $$('[data-bd^="' + c + '|"]', t).forEach(function (i) { var mo = i.dataset.bd.split('|')[1]; S.budget[c][mo] = per; i.value = per; }); else $$('[data-bd^="' + c + '|"]', t).forEach(function (i) { i.value = ''; }); A.mutate('budget'); U.toast('✓'); }
    });
  };

  /* ---------- recurring ---------- */
  var EV = { week: ['أسبوعي', 'Weekly'], month: ['شهري', 'Monthly'], quarter: ['ربع سنوي', 'Quarterly'], year: ['سنوي', 'Yearly'] };
  U.views.recur = function () {
    var S = A.S, rows = (S.rec || []).map(function (r) { return [esc(r.name), r.kind === 'je' ? T('قيد', 'Entry') : A.docTitle(r.tpl.type), T(EV[r.every][0], EV[r.every][1]), r.next || '—', r.count || 0, r.off ? '<span class="pill">' + T('متوقف', 'Paused') + '</span>' : '<span class="pill ok">' + T('فعّال', 'Active') + '</span>', '<button class="btn alt sm" data-act="rectog" data-id="' + r.id + '">' + (r.off ? '▶' : '⏸') + '</button> <button class="btn bad sm" data-act="recdel" data-id="' + r.id + '">🗑</button>']; });
    return '<h2 class="vt">' + T('الفواتير والقيود المتكررة', 'Recurring invoices & entries') + '</h2><div class="card"><p class="hint">' + T('إيجار شهري، اشتراكات، فواتير ثابتة: تُنشأ تلقائيًا عند فتح النظام في موعدها (ويتجاوز الفترات المقفلة).', 'Rent, subscriptions, fixed invoices: created automatically when you open the system on or after the due date (locked periods are skipped).') + '</p><div class="acts"><button class="btn" data-act="recnewdoc">＋ ' + T('من فاتورة/مستند موجود', 'From an existing document') + '</button><button class="btn alt" data-act="recnewje">＋ ' + T('مصروف/قيد متكرر', 'Recurring expense / entry') + '</button><button class="btn alt" data-act="recrun">▶ ' + T('تشغيل المستحق الآن', 'Run due now') + '</button></div></div>' +
      (rows.length ? U.table([T('الاسم', 'Name'), T('النوع', 'Type'), T('التكرار', 'Every'), T('الموعد القادم', 'Next'), T('مرات التنفيذ', 'Runs'), T('الحالة', 'Status'), ''], rows, { n: [4] }) : '<p class="hint">' + T('لا عناصر متكررة بعد.', 'None yet.') + '</p>');
  };
  function everySel(id, v) { return '<select id="' + id + '">' + Object.keys(EV).map(function (k) { return opt(k, T(EV[k][0], EV[k][1]), v || 'month'); }).join('') + '</select>'; }
  U.acts.recnewdoc = function () {
    var S = A.S, ds = S.docs.filter(function (d) { return d.type === 'inv' || d.type === 'bill'; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; }).slice(0, 80);
    if (!ds.length) return U.err(T('أنشئ فاتورة أولًا ثم كرّرها', 'Create an invoice first'));
    var ov = U.modal(T('مستند متكرر', 'Recurring document'), '<div class="frow">' + U.field('rc-d', T('المستند النموذج', 'Template document'), '<select id="rc-d">' + ds.map(function (d) { return opt(d.id, d.no + ' — ' + ((A.party(d.party) || {}).n || '') + ' — ' + m(A.docTotals(d).total) + ' ' + d.cur); }).join('') + '</select>', 'full') + U.field('rc-e', T('التكرار', 'Every'), everySel('rc-e')) + U.field('rc-n', T('أول موعد', 'First date'), '<input type="date" id="rc-n" value="' + A.ymAdd(A.today()) + '">') + U.field('rc-x', T('ينتهي في (اختياري)', 'Ends (optional)'), '<input type="date" id="rc-x">') + '</div><div class="acts"><button class="btn" id="rc-ok">' + T('حفظ', 'Save') + '</button></div>', { sm: 1 });
    $('#rc-ok', ov).onclick = function () { var d = A.doc($('#rc-d', ov).value), tpl = JSON.parse(JSON.stringify(d)); ['id', 'no', 'd', 'due', 'conv', 'fromQ', 'rec'].forEach(function (k) { delete tpl[k]; }); S.rec.push({ id: A.uid(), kind: 'doc', name: A.docTitle(d.type) + ' — ' + ((A.party(d.party) || {}).n || ''), every: $('#rc-e', ov).value, next: $('#rc-n', ov).value, end: $('#rc-x', ov).value, tpl: tpl, count: 0 }); A.mutate('recurring new'); U.close(); U.render(); };
  };
  A.ymAdd = A.ymAdd || function (s) { return A.addMonths(s, 1); };
  U.acts.recnewje = function () {
    var S = A.S, ov = U.modal(T('مصروف / قيد متكرر', 'Recurring expense / entry'), '<div class="frow">' + U.field('rj-t', T('البيان', 'Description'), '<input id="rj-t" placeholder="' + T('إيجار المكتب', 'Office rent') + '">', 'full') + U.field('rj-a', T('حساب المصروف (مدين)', 'Expense account (Dr)'), '<select id="rj-a">' + U.accOpts(['X', 'A', 'L'], '') + '</select>') + U.field('rj-b', T('يُدفع من (دائن)', 'Paid from (Cr)'), '<select id="rj-b">' + U.cashOpts(S.roles.bank) + '</select>') + U.field('rj-m', T('المبلغ', 'Amount'), '<input id="rj-m" type="number" step="any">') + U.field('rj-e', T('التكرار', 'Every'), everySel('rj-e')) + U.field('rj-n', T('أول موعد', 'First date'), '<input type="date" id="rj-n" value="' + A.today() + '">') + U.field('rj-x', T('ينتهي في (اختياري)', 'Ends (optional)'), '<input type="date" id="rj-x">') + '</div><div class="acts"><button class="btn" id="rj-ok">' + T('حفظ', 'Save') + '</button></div>', { sm: 1 });
    $('#rj-ok', ov).onclick = function () { var t = $('#rj-t', ov).value.trim(), v = U.num($('#rj-m', ov).value); if (!t || !(v > 0)) return U.err(T('البيان والمبلغ مطلوبان', 'Description and amount required')); S.rec.push({ id: A.uid(), kind: 'je', name: t, every: $('#rj-e', ov).value, next: $('#rj-n', ov).value, end: $('#rj-x', ov).value, count: 0, tpl: { desc: t, lines: [{ a: $('#rj-a', ov).value, dr: v, cr: 0 }, { a: $('#rj-b', ov).value, dr: 0, cr: v }] } }); A.mutate('recurring new'); U.close(); U.render(); };
  };
  U.acts.rectog = function (el) { var r = A.S.rec.find(function (x) { return x.id === el.dataset.id; }); r.off = !r.off; A.mutate('recurring toggle'); U.render(); };
  U.acts.recdel = function (el) { U.confirm(T('حذف هذا العنصر المتكرر؟ لا تُحذف المستندات المُنشأة سابقًا.', 'Delete? Already created documents stay.'), function () { A.S.rec = A.S.rec.filter(function (x) { return x.id !== el.dataset.id; }); A.mutate('recurring del'); U.render(); }); };
  U.acts.recrun = function () { var r = A.runRecurring(); U.render(); U.toast(r.n ? '✓ ' + T('أُنشئ ', 'Created ') + r.n : T('لا مستحق الآن', 'Nothing due') + (r.skipped ? ' (' + r.skipped + ' ' + T('في فترة مقفلة', 'in locked periods') + ')' : '')); };
  var boot0 = U.boot; U.boot = function () { boot0(); try { if (A.S) { var r = A.runRecurring(); if (r.n) { U.render(); U.toast('🔁 ' + T('أُنشئ تلقائيًا: ', 'Auto-created: ') + r.n); } } } catch (e) { } };

  /* ---------- collections & reminders ---------- */
  var DIAL = { SA: '966', AE: '971', EG: '20', KW: '965', BH: '973', OM: '968', QA: '974', JO: '962', GB: '44', DE: '49', FR: '33', TR: '90', IN: '91', US: '1' };
  function waNum(ph) { var d = String(ph || '').replace(/[^\d]/g, ''); if (!d) return ''; if (d.indexOf('00') === 0) d = d.slice(2); var cc = DIAL[A.S.co.country]; if (d.charAt(0) === '0' && cc) d = cc + d.slice(1); return d; }
  U.waNum = waNum;
  function remMsg(row) { var co = A.S.co, lines = row.docs.filter(function (x) { return x.days > 0; }).map(function (x) { return '• ' + x.d.no + ' (' + x.d.due + ') ' + m(x.v) + ' ' + co.base; }); return T('السلام عليكم ' + ((row.p || {}).n || '') + '،\nتذكير ودّي من ' + co.name + ' بوجود مبلغ مستحق: ' + m(row.all) + ' ' + co.base + (lines.length ? '\n' + lines.join('\n') : '') + '\nنرجو السداد في أقرب وقت. شكرًا لتعاونكم.', 'Dear ' + ((row.p || {}).n || '') + ',\nFriendly reminder from ' + co.name + ': an outstanding balance of ' + m(row.all) + ' ' + co.base + (lines.length ? '\n' + lines.join('\n') : '') + '\nKindly arrange payment at your earliest convenience. Thank you.'); }
  U.views.collect = function () {
    var S = A.S, ag = A.aging('ar', A.today()), over = ag.rows.filter(function (r) { return r.all > 0; });
    var rows = over.map(function (r) { var od = r.b30 + r.b60 + r.b90 + r.b90p, p = r.p || {}, ph = waNum(p.ph); return [esc(p.n || '—'), m(r.all), '<span style="color:var(--' + (od > 0 ? 'bad' : 'ok') + ')">' + m(od) + '</span>', (ph ? '<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/' + ph + '?text=' + encodeURIComponent(remMsg(r)) + '">WhatsApp</a> ' : '') + (p.email ? '<a class="btn alt sm" href="mailto:' + esc(p.email) + '?subject=' + encodeURIComponent(T('تذكير بمبلغ مستحق — ', 'Payment reminder — ') + S.co.name) + '&body=' + encodeURIComponent(remMsg(r)) + '">' + T('بريد', 'Email') + '</a> ' : '') + '<button class="btn alt sm" data-act="copyrem" data-p="' + (p.id || '') + '">' + T('نسخ الرسالة', 'Copy') + '</button> <button class="btn alt sm" data-act="stmt" data-p="' + (p.id || '') + '">' + T('كشف حساب', 'Statement') + '</button>']; });
    return '<h2 class="vt">' + T('التحصيل والتذكيرات', 'Collections & reminders') + '</h2><div class="card"><p class="hint">' + T('عملاء عليهم أرصدة. أرسل تذكيرًا جاهزًا بالواتساب أو البريد (يُفتح للمراجعة قبل الإرسال — لا يُرسل شيء تلقائيًا). أضف رقم الجوال في بطاقة العميل.', 'Customers with balances. Open a ready reminder in WhatsApp or email (you review it before sending — nothing is sent automatically). Add phone numbers on the customer card.') + '</p></div>' + (rows.length ? U.table([T('العميل', 'Customer'), T('الرصيد', 'Balance'), T('المتأخر', 'Overdue'), ''], rows, { n: [1, 2] }) : '<p class="hint">✓ ' + T('لا أرصدة مستحقة.', 'No outstanding balances.') + '</p>');
  };
  U.acts.copyrem = function (el) { var ag = A.aging('ar', A.today()), r = ag.rows.find(function (x) { return (x.p || {}).id === el.dataset.p; }); if (!r) return; var t = remMsg(r); if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { U.toast('✓'); }); else U.toast(t); };
  U.acts.stmt = function (el) {
    var p = A.party(el.dataset.p), rg = U.range(), st = A.statement(p.id, rg.from, rg.to), rows = [[rg.from, T('رصيد افتتاحي', 'Opening balance'), '', '', m(st.open)]].concat(st.rows.map(function (x) { return [x.j.d, esc(x.j.desc || x.j.no || ''), x.v > 0 ? m(x.v) : '', x.v < 0 ? m(-x.v) : '', m(x.bal)]; })); rows.push({ _c: 'tot', c: ['', T('الرصيد الختامي', 'Closing balance'), '', '', m(st.close)] });
    U.print(T('كشف حساب — ', 'Statement — ') + p.n, U.letterhead() + '<h3>' + T('كشف حساب: ', 'Account statement: ') + esc(p.n) + '</h3><p>' + rg.from + ' → ' + rg.to + ' — ' + A.S.co.base + '</p>' + U.table([T('التاريخ', 'Date'), T('البيان', 'Description'), T('مدين', 'Debit'), T('دائن', 'Credit'), T('الرصيد', 'Balance')], rows, { n: [2, 3, 4] }));
  };

  /* ---------- tax & closing extras: FX revaluation + month-end checklist ---------- */
  var vt = U.views.tax; U.views.tax = function () {
    var S = A.S, asOf = A.today(), rv = A.fxReval(asOf), foreign = S.docs.some(function (d) { return d.cur !== S.co.base; });
    var fx = foreign ? '<div class="card"><h3>' + T('تقييم أرصدة العملات الأجنبية (IAS 21)', 'Foreign currency revaluation (IAS 21)') + '</h3><p class="hint">' + T('يُعيد تقييم الذمم المفتوحة بالعملة الأجنبية بسعر اليوم ويرحّل فرق العملة.', 'Revalues open foreign-currency receivables/payables at today\'s rate and posts the exchange difference.') + '</p>' + (rv.rows.length ? U.table([T('المستند', 'Document'), T('المتبقي', 'Remaining'), T('الدفتري', 'Book'), T('بسعر اليوم', 'At today\'s rate'), T('ربح/(خسارة)', 'Gain/(loss)')], rv.rows.map(function (x) { return [esc(x.d.no), m(x.remFc) + ' ' + x.d.cur, m(x.book), m(x.now), m(x.gain)]; }).concat([{ _c: 'tot', c: [T('الصافي', 'Net'), '', '', '', m(rv.net)] }]), { n: [1, 2, 3, 4] }) + (S.je.some(function (x) { return x.src === 'fxreval' && x.d === asOf && !x.rev; }) ? '<p style="color:var(--ok)">✓ ' + T('قيد التقييم مُرحَّل اليوم (ويُعكس تلقائيًا في اليوم التالي).', 'Revaluation posted today (auto-reverses next day).') + '</p>' : '<div class="acts"><button class="btn" data-act="fxpost">' + T('ترحيل قيد التقييم', 'Post revaluation entry') + '</button></div>') + '<p class="hint">' + T('يُرحَّل قيد يوم اليوم ويُعكس تلقائيًا في اليوم التالي (لتُسدَّد الفواتير بقيمتها الدفترية). حدّث أسعار الصرف قبل الترحيل (الإعدادات).', 'Posted today and auto-reversed next day (so settlements clear at book value). Set rates first (Settings).') + '</p>' : '<p class="hint">✓ ' + T('لا فروق تقييم.', 'No differences.') + '</p>') + '</div>' : '';
    return vt() + fx + checklist();
  };
  U.acts.fxpost = function () { U.confirm(T('ترحيل قيد تقييم العملات بتاريخ اليوم؟ (يظهر في فروق العملة)', 'Post FX revaluation entry dated today?'), function () { try { A.postFxReval(A.today()); U.toast('✓'); U.render(); } catch (e) { U.err(e); } }); };
  function checklist() {
    var S = A.S, ym = U.range().to.slice(0, 7), f = ym + '-01', t = A.monthEnd(ym), tb = A.trialBalance('2000-01-01', t), chk = [];
    var bal = Math.abs(tb.tot.cd - tb.tot.cc) < 0.005; chk.push([bal, T('ميزان المراجعة متوازن', 'Trial balance balanced'), 'reports', 'tb']);
    var drafts = S.docs.filter(function (d) { return !A.isDraft(d) && d.d >= f && d.d <= t && (!d.party); }).length; chk.push([!drafts, T('كل مستند له عميل/مورد', 'Every document has a party'), 'sales']);
    var od = A.openDocs('ar').filter(function (o) { return (o.d.due || o.d.d) < t; }).length; chk.push([!od, T('لا فواتير مبيعات متأخرة (' + od + ')', 'No overdue sales invoices (' + od + ')'), 'collect']);
    var cl = Object.keys(S.cleared || {}).length; chk.push([cl > 0 || !S.pays.length, T('مطابقة البنك أُجريت', 'Bank reconciliation done'), 'banking']);
    var dep = !S.assets.length || (S.depUpto && S.depUpto >= t.slice(0, 7)); chk.push([!!dep, T('إهلاك الأصول مُرحَّل للشهر', 'Depreciation posted for the month'), 'assets']);
    var neg = A.stock().filter(function (x) { return x.q < -1e-9; }).length; chk.push([!neg, T('لا مخزون سالب', 'No negative stock'), 'items']);
    var lk = S.lock && S.lock >= t; chk.push([!!lk, T('قفل الفترة حتى نهاية ' + ym, 'Period locked through ' + ym), 'tax']);
    return '<div class="card"><h3>' + T('قائمة إقفال الشهر — ', 'Month-end checklist — ') + ym + '</h3><ul style="list-style:none;padding:0;margin:0">' + chk.map(function (c) { return '<li style="padding:5px 0">' + (c[0] ? '<span style="color:var(--ok)">✓</span>' : '<span style="color:var(--bad)">✗</span>') + ' ' + c[1] + (c[0] ? '' : ' <a data-act="go" data-v="' + c[2] + '"' + (c[3] ? ' data-s="' + c[3] + '"' : '') + ' style="cursor:pointer;color:var(--pri)">→</a>') + '</li>'; }).join('') + '</ul><p class="hint">' + T('الشهر المعروض هو شهر نهاية الفترة المختارة في التقارير.', 'Month shown is that of the period end chosen in Reports.') + '</p></div>';
  }

  /* ---------- import customers/suppliers from a file ---------- */
  var vp = U.views.parties; U.views.parties = function () { return vp() + '<div class="card noprint"><h3>' + T('استيراد من ملف', 'Import from a file') + '</h3><p class="hint">' + T('Excel أو CSV بأعمدة: الاسم، الهاتف، البريد، الرقم الضريبي (يتعرف النظام على الأعمدة تلقائيًا).', 'Excel or CSV with columns: name, phone, email, tax ID (columns detected automatically).') + '</p><div class="acts"><button class="btn alt" data-act="impparty" data-k="c">' + T('استيراد عملاء', 'Import customers') + '</button><button class="btn alt" data-act="impparty" data-k="s">' + T('استيراد موردين', 'Import suppliers') + '</button></div></div>'; };
  U.acts.impparty = function (el) {
    var k = el.dataset.k, inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xls,.xlsx,.csv,.tsv,.txt,.html,.htm';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f || !g.DocSmart) return;
      DocSmart.readSheets(f).then(function (sh) {
        var b = null; (sh || []).forEach(function (x) { if (!x.hidden && x.rows.length && (!b || x.rows.length > b.rows.length)) b = x; }); if (!b) throw new Error(T('لا بيانات', 'No data'));
        var rows = b.rows, hi = 0; for (var i = 0; i < Math.min(rows.length, 8); i++) { if (rows[i].filter(function (c) { return String(c).trim(); }).length >= 2) { hi = i; break; } }
        var H = rows[hi].map(function (h) { return String(h).toLowerCase().trim(); });
        function col(rx) { return H.findIndex(function (h) { return rx.test(h); }); }
        var cn = col(/اسم|name|عميل|مورد|customer|supplier|client|vendor/), cp = col(/هاتف|جوال|موبايل|phone|mobile|tel/), ce = col(/بريد|mail/), ct = col(/ضريب|vat|tax|trn/), ca = col(/عنوان|address/);
        if (cn < 0) cn = 0;
        var S = A.S, add = 0, dup = 0; rows.slice(hi + 1).forEach(function (r) { var n = String(r[cn] || '').trim(); if (!n) return; if (S.parties.some(function (p) { return p.n === n && p.k === k; })) { dup++; return; } S.parties.push({ id: A.uid(), k: k, n: n, ph: cp >= 0 ? String(r[cp] || '').trim() : '', email: ce >= 0 ? String(r[ce] || '').trim() : '', tax: ct >= 0 ? String(r[ct] || '').trim() : '', addr: ca >= 0 ? String(r[ca] || '').trim() : '', terms: 0 }); add++; });
        A.mutate('import parties ' + add); U.render(); U.toast('✓ ' + T('أُضيف ', 'Added ') + add + (dup ? ' — ' + T('مكرر متجاهَل ', 'duplicates skipped ') + dup : ''));
      }).catch(U.err);
    }; inp.click();
  };

  /* ---------- global search (Ctrl+K) ---------- */
  function searchIndex(q) {
    q = q.toLowerCase().trim(); if (!q) return []; var S = A.S, out = [];
    function hit(s) { return String(s || '').toLowerCase().indexOf(q) >= 0; }
    S.docs.forEach(function (d) { var p = A.party(d.party) || {}; if (hit(d.no) || hit(p.n) || hit(d.ref) || (d.items || []).some(function (i) { return hit(i.n); })) out.push(['📄', A.docTitle(d.type) + ' ' + d.no, (p.n || '') + ' · ' + d.d + ' · ' + m(A.docTotals(d).total) + ' ' + d.cur, 'doc', d.id]); });
    S.parties.forEach(function (p) { if (hit(p.n) || hit(p.ph) || hit(p.email) || hit(p.tax)) out.push(['👤', p.n, (p.k === 's' ? T('مورد', 'Supplier') : T('عميل', 'Customer')) + ' · ' + m(A.partyBalance(p.id)), 'party', p.id]); });
    S.accts.forEach(function (a) { if (hit(a.c) || hit(a.n) || hit(a.e)) out.push(['🗂️', a.c + ' ' + A.aname(a.c), T('كشف حساب', 'Ledger'), 'acct', a.c]); });
    S.items.forEach(function (i) { if (hit(i.n) || hit(i.code)) out.push(['📦', i.n, T('صنف', 'Item'), 'view', 'items']); });
    S.pays.forEach(function (p) { if (hit(p.no) || hit((A.party(p.party) || {}).n)) out.push(['💵', p.no, ((A.party(p.party) || {}).n || '') + ' · ' + p.d + ' · ' + m(p.amt) + ' ' + p.cur, 'view', 'vouchers']); });
    NAVHIT(q, out); return out.slice(0, 40);
  }
  function NAVHIT(q, out) { U.NAV.forEach(function (n) { if (n[0][0] !== '_' && (n[2].indexOf(q) >= 0 || n[3].toLowerCase().indexOf(q) >= 0)) out.unshift(['➜', T(n[2], n[3]), T('انتقال', 'Go to'), 'view', n[0]]); }); }
  U.acts.search = function () {
    if (!A.S) return; var ov = U.modal(T('بحث شامل', 'Search everything'), '<input id="gs-q" placeholder="' + esc(T('رقم فاتورة، اسم عميل، حساب، صنف، شاشة…', 'Invoice no., customer, account, item, screen…')) + '" style="width:100%" autocomplete="off"><div id="gs-r" style="margin-top:8px;max-height:55vh;overflow:auto"></div>', {});
    var inp = $('#gs-q', ov), res = $('#gs-r', ov), cur = [];
    function draw() { cur = searchIndex(inp.value); res.innerHTML = cur.length ? cur.map(function (x, i) { return '<div class="gs-i" data-i="' + i + '" style="padding:7px 8px;border-radius:8px;cursor:pointer;display:flex;gap:8px;align-items:center"><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b><span class="hint" style="margin-inline-start:auto">' + esc(x[2]) + '</span></div>'; }).join('') : (inp.value ? '<p class="hint">' + T('لا نتائج', 'No results') + '</p>' : ''); }
    function open(i) { var x = cur[i]; if (!x) return; U.close(); if (x.indexOf) { } if (x[3] === 'doc') U.docModal(null, x[4]); else if (x[3] === 'party') U.go('parties'); else if (x[3] === 'acct') { U.go('reports', 'gl'); U.glAcct = x[4]; } else U.go(x[4]); }
    inp.oninput = draw; inp.onkeydown = function (e) { if (e.key === 'Enter') open(0); }; res.onclick = function (e) { var d = e.target.closest('.gs-i'); if (d) open(+d.dataset.i); }; inp.focus();
  };
  document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K') && A.S) { e.preventDefault(); U.acts.search(); } });
  (function () { var r = U.render; U.render = function () { r(); var top = $('#top'); if (top && !$('#gs-b')) { var b = document.createElement('button'); b.id = 'gs-b'; b.className = 'btn alt sm'; b.dataset.act = 'search'; b.title = 'Ctrl+K'; b.textContent = '🔎'; top.appendChild(b); } }; })();
})(window);
