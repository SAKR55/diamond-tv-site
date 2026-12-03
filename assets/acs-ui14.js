/* DIAMOND Accounting System — UI part 14: CRM pipeline, projects/tasks/timesheets, employee expenses, manufacturing */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, opt = U.opt;
  function today() { return A.today(); }
  function X() { var s = A.logiEnsure(); ['crm', 'projects', 'tasks', 'ts', 'exps', 'boms', 'mos'].forEach(function (k) { if (!s[k]) s[k] = []; }); return s; }
  function pname(id) { return (A.party(id) || {}).n || '—'; }
  function iname(id) { var i = A.S.items.find(function (x) { return x.id === id; }); return i ? i.n : '—'; }
  function ename(id) { var e = (A.S.emps || []).find(function (x) { return x.id === id; }); return e ? e.n : '—'; }
  function empOpts(sel) { return opt('', '—', sel) + (A.S.emps || []).filter(function (e) { return e.status !== 'terminated'; }).map(function (e) { return opt(e.id, e.n, sel); }).join(''); }
  function itemOpts(sel) { return opt('', '—', sel) + A.S.items.map(function (i) { return opt(i.id, i.n, sel); }).join(''); }
  /* generic drag & drop for kanban cards */
  var drag = null;
  document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('.kb-c'); if (c) { drag = { k: c.dataset.k, id: c.dataset.id }; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', c.dataset.id); } catch (x) { } } });
  document.addEventListener('dragover', function (e) { if (drag && e.target.closest && e.target.closest('.kb-col')) e.preventDefault(); });
  document.addEventListener('drop', function (e) { var col = e.target.closest && e.target.closest('.kb-col'); if (!col || !drag) return; e.preventDefault(); var d = drag; drag = null; move(d.k, d.id, col.dataset.s); });
  function move(k, id, st) { var o = X()[k === 'lead' ? 'crm' : 'tasks'].find(function (x) { return x.id === id; }); if (!o || o.st === st) return; if (k === 'lead' && st === 'lost') return lostModal(o); o.st = st; if (k === 'lead' && st === 'won') o.prob = 100; A.mutate(k + ' move'); U.render(); }
  U.acts.kbmove = function (el) { move(el.dataset.k, el.dataset.id, el.dataset.s); };

  /* ================= CRM ================= */
  var STG = [['new', 'جديد', 'New', 10], ['qual', 'مؤهَّل', 'Qualified', 30], ['prop', 'عرض مقدَّم', 'Proposal', 60], ['neg', 'تفاوض', 'Negotiation', 80], ['won', 'مكسوب', 'Won', 100], ['lost', 'خسارة', 'Lost', 0]];
  function leadModal(id, pre) {
    var s = X(), l = id ? s.crm.find(function (x) { return x.id === id; }) : Object.assign({ st: 'new', prob: 10, d: today() }, pre || {});
    function f(k, ar, en, type) { return U.field('ld-' + k, T(ar, en), '<input id="ld-' + k + '" ' + (type ? 'type="' + type + '" ' : '') + (type === 'number' ? 'step="any" ' : '') + 'value="' + esc(l[k] == null ? '' : l[k]) + '">'); }
    var ov = U.modal(id ? T('فرصة بيع', 'Opportunity') : T('فرصة جديدة', 'New opportunity'), '<div class="frow">' + f('n', 'عنوان الفرصة', 'Opportunity') + f('co', 'الشركة / جهة الاتصال', 'Company / contact') + U.field('ld-p', T('عميل مسجَّل (اختياري)', 'Existing customer'), '<select id="ld-p">' + U.partyOpts('c', l.party) + '</select>') + f('ph', 'الجوال', 'Phone') + f('email', 'البريد', 'Email') + f('val', 'الإيراد المتوقع', 'Expected revenue', 'number') + U.field('ld-st', T('المرحلة', 'Stage'), '<select id="ld-st">' + STG.map(function (x) { return opt(x[0], T(x[1], x[2]), l.st); }).join('') + '</select>') + f('prob', 'احتمال النجاح %', 'Probability %', 'number') + f('exp', 'الإغلاق المتوقع', 'Expected close', 'date') + f('src', 'المصدر', 'Source') + U.field('ld-rep', T('المندوب', 'Salesperson'), '<select id="ld-rep">' + opt('', '—', l.rep) + X().reps.map(function (r) { return opt(r.id, r.n, l.rep); }).join('') + '</select>') + f('nextD', 'النشاط القادم (تاريخ)', 'Next activity date', 'date') + f('nextN', 'النشاط القادم (ما هو)', 'Next activity') + '</div>' + U.field('ld-notes', T('ملاحظات', 'Notes'), '<textarea id="ld-notes" rows="3">' + esc(l.notes || '') + '</textarea>') +
      '<div class="acts"><button class="btn" id="ld-s">' + T('حفظ', 'Save') + '</button>' + (id ? '<button class="btn alt" id="ld-q">📄 ' + T('إنشاء عرض سعر', 'Create quotation') + '</button><button class="btn alt" id="ld-w">🏆 ' + T('مكسوب', 'Won') + '</button><button class="btn alt" id="ld-l">✖ ' + T('خسارة', 'Lost') + '</button><button class="btn bad" id="ld-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>' + (l.reason ? '<p class="hint">' + T('سبب الخسارة: ', 'Lost reason: ') + esc(l.reason) + '</p>' : ''), {});
    function save() { var n = $('#ld-n', ov).value.trim(); if (!n) { U.err(T('العنوان مطلوب', 'Title required')); return null; } var o = id ? l : { id: A.uid(), d: today() }; ['n', 'co', 'ph', 'email', 'exp', 'src', 'nextD', 'nextN', 'notes'].forEach(function (k) { o[k] = $('#ld-' + k, ov).value.trim(); }); o.party = $('#ld-p', ov).value; o.st = $('#ld-st', ov).value; o.rep = $('#ld-rep', ov).value; o.val = U.num($('#ld-val', ov).value); o.prob = U.num($('#ld-prob', ov).value); if (!id) s.crm.push(o); A.mutate('lead'); return o; }
    $('#ld-s', ov).onclick = function () { if (save()) { U.close(); U.render(); } };
    if (id) {
      $('#ld-x', ov).onclick = function () { s.crm = s.crm.filter(function (x) { return x.id !== id; }); A.mutate('del lead'); U.close(); U.render(); };
      $('#ld-w', ov).onclick = function () { var o = save(); if (!o) return; o.st = 'won'; o.prob = 100; A.mutate('won'); U.close(); U.render(); };
      $('#ld-l', ov).onclick = function () { var o = save(); if (!o) return; U.close(); lostModal(o); };
      $('#ld-q', ov).onclick = function () { var o = save(); if (!o) return; var pid = o.party; if (!pid) { var np = { id: A.uid(), k: 'c', n: o.co || o.n, ph: o.ph, email: o.email, tax: '', addr: '', terms: 0 }; A.S.parties.push(np); pid = o.party = np.id; } if (o.st === 'new' || o.st === 'qual') o.st = 'prop'; A.mutate('lead quote'); U.close(); U.render(); U.docModal('qt', null, { party: pid, notes: o.n }); };
    }
  }
  function lostModal(l) { var ov = U.modal(T('سبب الخسارة', 'Lost reason'), U.field('ls-r', T('السبب', 'Reason'), '<select id="ls-r">' + ['السعر', 'منافس', 'لا ميزانية', 'لم يعد مهتمًا', 'أخرى'].map(function (x) { return opt(x, x, ''); }).join('') + '</select>') + '<div class="acts"><button class="btn" id="ls-s">' + T('تأكيد', 'Confirm') + '</button></div>', { sm: 1 }); $('#ls-s', ov).onclick = function () { l.st = 'lost'; l.prob = 0; l.reason = $('#ls-r', ov).value; A.mutate('lost'); U.close(); U.render(); }; }
  U.acts.ldnew = function () { leadModal(); }; U.acts.ldedit = function (el) { leadModal(el.dataset.id); };
  U.views.crm = function () {
    var s = X(), sub = U.sub.crm || 'kb', t = today(), open = s.crm.filter(function (l) { return l.st !== 'won' && l.st !== 'lost'; });
    var head = '<h2 class="vt">' + T('إدارة العلاقات والفرص (CRM)', 'CRM & pipeline') + '</h2>' + U.tabs([['kb', T('لوحة الفرص', 'Pipeline')], ['list', T('القائمة', 'List')], ['an', T('تحليلات', 'Analytics')]], sub);
    if (sub === 'an') {
      var won = s.crm.filter(function (l) { return l.st === 'won'; }), lost = s.crm.filter(function (l) { return l.st === 'lost'; }), wr = won.length + lost.length ? Math.round(won.length / (won.length + lost.length) * 100) : 0, fc = open.reduce(function (a, l) { return a + (l.val || 0) * (l.prob || 0) / 100; }, 0), src = {}, why = {};
      s.crm.forEach(function (l) { var k = l.src || '—'; src[k] = src[k] || { n: 0, w: 0, v: 0 }; src[k].n++; if (l.st === 'won') { src[k].w++; src[k].v += l.val || 0; } if (l.st === 'lost') why[l.reason || '—'] = (why[l.reason || '—'] || 0) + 1; });
      return head + '<div class="grid g4"><div class="kpi"><span>' + T('فرص مفتوحة', 'Open') + '</span><b>' + open.length + '</b></div><div class="kpi"><span>' + T('قيمة مرجّحة', 'Weighted forecast') + '</span><b>' + m(fc) + '</b></div><div class="kpi"><span>' + T('نسبة الفوز', 'Win rate') + '</span><b>' + wr + '%</b></div><div class="kpi"><span>' + T('إيراد مكسوب', 'Won revenue') + '</span><b>' + m(won.reduce(function (a, l) { return a + (l.val || 0); }, 0)) + '</b></div></div><h3>' + T('حسب المصدر', 'By source') + '</h3>' + U.table([T('المصدر', 'Source'), T('الفرص', 'Leads'), T('مكسوب', 'Won'), T('إيراد', 'Revenue')], Object.keys(src).map(function (k) { return [esc(k), src[k].n, src[k].w, m(src[k].v)]; }), { n: [1, 2, 3] }) + '<h3>' + T('أسباب الخسارة', 'Lost reasons') + '</h3>' + U.table([T('السبب', 'Reason'), T('العدد', 'Count')], Object.keys(why).map(function (k) { return [esc(k), why[k]]; }), { n: [1] });
    }
    if (sub === 'list') return head + '<div class="acts"><button class="btn" data-act="ldnew">+ ' + T('فرصة', 'Opportunity') + '</button></div>' + U.table([T('الفرصة', 'Opportunity'), T('الجهة', 'Contact'), T('المرحلة', 'Stage'), T('القيمة', 'Value'), T('الاحتمال', 'Prob.'), T('الإغلاق المتوقع', 'Close'), T('النشاط القادم', 'Next'), ''], s.crm.map(function (l) { var st = STG.find(function (x) { return x[0] === l.st; }) || STG[0]; return [esc(l.n), esc(l.co || pname(l.party)), T(st[1], st[2]), m(l.val || 0), (l.prob || 0) + '%', l.exp || '', l.nextD ? '<span style="color:var(--' + (l.nextD < t ? 'bad' : 'mut') + ')">' + l.nextD + ' ' + esc(l.nextN || '') + '</span>' : '', '<button class="btn alt sm" data-act="ldedit" data-id="' + l.id + '">✎</button>']; }), { n: [3, 4] });
    return head + '<div class="acts"><button class="btn" data-act="ldnew">+ ' + T('فرصة', 'Opportunity') + '</button></div><p class="hint">' + T('اسحب البطاقة بين المراحل (أو افتحها للتعديل).', 'Drag cards between stages (or open to edit).') + '</p><div class="kb">' + STG.map(function (st) {
      var L = s.crm.filter(function (l) { return l.st === st[0]; }), tv = L.reduce(function (a, l) { return a + (l.val || 0); }, 0);
      return '<div class="kb-col" data-s="' + st[0] + '"><b>' + T(st[1], st[2]) + '</b> <span class="pill">' + L.length + '</span><div class="hint">' + m(tv) + '</div>' + L.map(function (l) { var od = l.nextD && l.nextD < t; return '<div class="kb-c" draggable="true" data-k="lead" data-id="' + l.id + '" data-act="ldedit"><b>' + esc(l.n) + '</b><div class="hint">' + esc(l.co || pname(l.party)) + '</div><div>' + m(l.val || 0) + ' · ' + (l.prob || 0) + '%</div>' + (l.nextD ? '<div class="hint" style="color:var(--' + (od ? 'bad' : 'mut') + ')">⏰ ' + l.nextD + ' ' + esc(l.nextN || '') + '</div>' : '') + '</div>'; }).join('') + '</div>';
    }).join('') + '</div>';
  };

  /* ================= Projects, tasks, timesheets ================= */
  var TS = [['todo', 'للتنفيذ', 'To do'], ['doing', 'قيد العمل', 'In progress'], ['review', 'مراجعة', 'Review'], ['done', 'منجزة', 'Done']];
  function costRate(empId) { var e = (A.S.emps || []).find(function (x) { return x.id === empId; }); if (!e) return 0; var s = (A.S.hr && A.S.hr.set) || { month: 30, hrs: 8 }; return ((+e.b || 0) + (+e.al || 0)) / s.month / s.hrs; }
  function pStats(p) { var s = X(), ts = s.ts.filter(function (x) { return x.proj === p.id; }), h = 0, hb = 0, cost = 0; ts.forEach(function (x) { h += x.h; cost += x.h * costRate(x.emp); if (x.bill) hb += x.h; }); var tk = s.tasks.filter(function (x) { return x.proj === p.id; }), dn = tk.filter(function (x) { return x.st === 'done'; }).length; return { h: h, hb: hb, cost: cost, rev: h * (p.rate || 0), billed: hb * (p.rate || 0), pct: tk.length ? Math.round(dn / tk.length * 100) : 0, nt: tk.length }; }
  function projModal(id) {
    var s = X(), p = id ? s.projects.find(function (x) { return x.id === id; }) : { st: 'active', rate: 0 };
    var ov = U.modal(id ? T('مشروع', 'Project') : T('مشروع جديد', 'New project'), '<div class="frow">' + U.field('pj-n', T('اسم المشروع', 'Name'), '<input id="pj-n" value="' + esc(p.n || '') + '">') + U.field('pj-p', T('العميل', 'Customer'), '<select id="pj-p">' + U.partyOpts('c', p.party) + '</select>') + U.field('pj-r', T('سعر الساعة للفوترة', 'Billing rate / hour'), '<input id="pj-r" type="number" step="any" value="' + (p.rate || '') + '">') + U.field('pj-b', T('الميزانية', 'Budget'), '<input id="pj-b" type="number" step="any" value="' + (p.budget || '') + '">') + U.field('pj-s', T('البداية', 'Start'), '<input id="pj-s" type="date" value="' + (p.start || today()) + '">') + U.field('pj-e', T('النهاية', 'End'), '<input id="pj-e" type="date" value="' + (p.end || '') + '">') + U.field('pj-st', T('الحالة', 'Status'), '<select id="pj-st">' + opt('active', T('نشط', 'Active'), p.st) + opt('hold', T('معلّق', 'On hold'), p.st) + opt('done', T('منتهٍ', 'Done'), p.st) + '</select>') + '</div><div class="acts"><button class="btn" id="pj-ok">' + T('حفظ', 'Save') + '</button>' + (id ? '<button class="btn bad" id="pj-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', { sm: 1 });
    $('#pj-ok', ov).onclick = function () { var n = $('#pj-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required')); var o = id ? p : { id: A.uid() }; o.n = n; o.party = $('#pj-p', ov).value; o.rate = U.num($('#pj-r', ov).value); o.budget = U.num($('#pj-b', ov).value); o.start = $('#pj-s', ov).value; o.end = $('#pj-e', ov).value; o.st = $('#pj-st', ov).value; if (!id) s.projects.push(o); A.mutate('project'); U.close(); U.render(); };
    if (id) $('#pj-x', ov).onclick = function () { s.projects = s.projects.filter(function (x) { return x.id !== id; }); s.tasks = s.tasks.filter(function (x) { return x.proj !== id; }); s.ts = s.ts.filter(function (x) { return x.proj !== id; }); A.mutate('del project'); U.close(); U.sub.projects = 'list'; U.render(); };
  }
  function taskModal(proj, id) {
    var s = X(), t = id ? s.tasks.find(function (x) { return x.id === id; }) : { st: 'todo', proj: proj };
    var ov = U.modal(id ? T('مهمة', 'Task') : T('مهمة جديدة', 'New task'), '<div class="frow">' + U.field('tk-n', T('المهمة', 'Task'), '<input id="tk-n" value="' + esc(t.n || '') + '">') + U.field('tk-e', T('المسؤول', 'Assignee'), '<select id="tk-e">' + empOpts(t.emp) + '</select>') + U.field('tk-d', T('الاستحقاق', 'Due'), '<input id="tk-d" type="date" value="' + (t.due || '') + '">') + U.field('tk-h', T('الساعات المقدرة', 'Est. hours'), '<input id="tk-h" type="number" step="any" value="' + (t.est || '') + '">') + U.field('tk-st', T('الحالة', 'Status'), '<select id="tk-st">' + TS.map(function (x) { return opt(x[0], T(x[1], x[2]), t.st); }).join('') + '</select>') + '</div><div class="acts"><button class="btn" id="tk-ok">' + T('حفظ', 'Save') + '</button>' + (id ? '<button class="btn bad" id="tk-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', { sm: 1 });
    $('#tk-ok', ov).onclick = function () { var n = $('#tk-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required')); var o = id ? t : { id: A.uid(), proj: proj }; o.n = n; o.emp = $('#tk-e', ov).value; o.due = $('#tk-d', ov).value; o.est = U.num($('#tk-h', ov).value); o.st = $('#tk-st', ov).value; if (!id) s.tasks.push(o); A.mutate('task'); U.close(); U.render(); };
    if (id) $('#tk-x', ov).onclick = function () { s.tasks = s.tasks.filter(function (x) { return x.id !== id; }); A.mutate('del task'); U.close(); U.render(); };
  }
  function tsModal(proj) {
    var s = X(), ov = U.modal(T('تسجيل ساعات', 'Log time'), '<div class="frow">' + U.field('ts-t', T('المهمة', 'Task'), '<select id="ts-t">' + opt('', '—', '') + s.tasks.filter(function (x) { return x.proj === proj; }).map(function (x) { return opt(x.id, x.n, ''); }).join('') + '</select>') + U.field('ts-e', T('الموظف', 'Employee'), '<select id="ts-e">' + empOpts('') + '</select>') + U.field('ts-d', T('التاريخ', 'Date'), '<input id="ts-d" type="date" value="' + today() + '">') + U.field('ts-h', T('الساعات', 'Hours'), '<input id="ts-h" type="number" step="any">') + '</div>' + U.field('ts-n', T('الوصف', 'Description'), '<input id="ts-n">') + '<div class="acts"><button class="btn" id="ts-ok">' + T('حفظ', 'Save') + '</button></div>', { sm: 1 });
    $('#ts-ok', ov).onclick = function () { var h = U.num($('#ts-h', ov).value); if (!(h > 0)) return U.err(T('أدخل الساعات', 'Enter hours')); s.ts.push({ id: A.uid(), proj: proj, task: $('#ts-t', ov).value, emp: $('#ts-e', ov).value, d: $('#ts-d', ov).value, h: h, note: $('#ts-n', ov).value }); A.mutate('timesheet'); U.close(); U.render(); };
  }
  U.acts.pjnew = function () { projModal(); }; U.acts.pjedit = function (el) { projModal(el.dataset.id); }; U.acts.pjopen = function (el) { U.sub.projects = el.dataset.id; U.render(); }; U.acts.pjback = function () { U.sub.projects = 'list'; U.render(); };
  U.acts.tknew = function (el) { taskModal(el.dataset.p); }; U.acts.tkedit = function (el) { taskModal(null, el.dataset.id); }; U.acts.tsnew = function (el) { tsModal(el.dataset.p); };
  U.acts.tsdel = function (el) { var s = X(); s.ts = s.ts.filter(function (x) { return x.id !== el.dataset.id || x.bill; }); A.mutate('ts del'); U.render(); };
  U.acts.tsinv = function (el) {
    var s = X(), p = s.projects.find(function (x) { return x.id === el.dataset.p; }), L = s.ts.filter(function (x) { return x.proj === p.id && !x.bill; }); if (!L.length) return U.toast(T('لا ساعات غير مفوترة', 'No unbilled hours')); if (!p.party) return U.err(T('حدد عميل المشروع أولًا', 'Set the project customer first')); if (!(p.rate > 0)) return U.err(T('حدد سعر الساعة', 'Set the hourly rate'));
    var by = {}; L.forEach(function (x) { var k = x.task || ''; by[k] = (by[k] || 0) + x.h; });
    var items = Object.keys(by).map(function (k) { var tk = s.tasks.find(function (x) { return x.id === k; }); return { n: p.n + ' — ' + (tk ? tk.n : T('ساعات عامة', 'General hours')), q: by[k], p: p.rate, vr: A.S.co.rates[0] }; });
    U.docModal('inv', null, { party: p.party, items: items, notes: T('ساعات مشروع ', 'Project hours ') + p.n, tsIds: L.map(function (x) { return x.id; }), draft: true });
  };
  var dm = U.docModal; U.docModal = function (type, id, pre) {
    var ov0 = dm(type, id, pre); if (!(pre && pre.tsIds)) return ov0; var ids = pre.tsIds;
    var go = function () { var no = ($('#dm-no') || { value: '' }).value.trim(); setTimeout(function () { var d = A.S.docs.find(function (y) { return y.no === no && y.type === 'inv'; }); if (!d) return; d.tsIds = ids; X().ts.forEach(function (x) { if (ids.indexOf(x.id) >= 0) x.bill = d.id; }); A.save(); U.render(); }, 0); };
    ['#dm-s', '#dm-sd', '#dm-sp'].forEach(function (s) { var b = $(s); if (b) b.addEventListener('click', go, true); });
    return ov0;
  };
  U.views.projects = function () {
    var s = X(), sub = U.sub.projects || 'list', head = '<h2 class="vt">' + T('المشاريع والمهام', 'Projects & tasks') + '</h2>';
    var p = sub !== 'list' && s.projects.find(function (x) { return x.id === sub; });
    if (!p) return head + '<div class="acts"><button class="btn" data-act="pjnew">+ ' + T('مشروع', 'Project') + '</button></div>' + U.table([T('المشروع', 'Project'), T('العميل', 'Customer'), T('التقدم', 'Progress'), T('الساعات', 'Hours'), T('قيمة الساعات', 'Billable'), T('مفوتر', 'Invoiced'), T('الحالة', 'Status'), ''], s.projects.map(function (q) { var st = pStats(q); return ['<b>' + esc(q.n) + '</b>', esc(pname(q.party)), '<div style="background:var(--line);border-radius:6px;height:8px;min-width:90px"><div style="width:' + st.pct + '%;height:8px;border-radius:6px;background:var(--ok)"></div></div> ' + st.pct + '%', st.h.toFixed(1), m(st.rev), m(st.billed), q.st === 'active' ? T('نشط', 'Active') : q.st === 'hold' ? T('معلّق', 'On hold') : T('منتهٍ', 'Done'), '<button class="btn alt sm" data-act="pjopen" data-id="' + q.id + '">' + T('فتح', 'Open') + '</button>']; }), { n: [3, 4, 5] });
    var st = pStats(p), tk = s.tasks.filter(function (x) { return x.proj === p.id; }), L = s.ts.filter(function (x) { return x.proj === p.id; }).sort(function (a, b) { return a.d < b.d ? 1 : -1; });
    return head + '<div class="acts"><button class="btn alt" data-act="pjback">← ' + T('المشاريع', 'Projects') + '</button><button class="btn alt" data-act="pjedit" data-id="' + p.id + '">✎ ' + esc(p.n) + '</button><button class="btn" data-act="tknew" data-p="' + p.id + '">+ ' + T('مهمة', 'Task') + '</button><button class="btn alt" data-act="tsnew" data-p="' + p.id + '">⏱ ' + T('تسجيل ساعات', 'Log time') + '</button><button class="btn" data-act="tsinv" data-p="' + p.id + '">🧾 ' + T('فوترة الساعات', 'Invoice hours') + '</button></div>' +
      '<div class="grid g4"><div class="kpi"><span>' + T('الساعات', 'Hours') + '</span><b>' + st.h.toFixed(1) + '</b></div><div class="kpi"><span>' + T('إيراد الساعات', 'Time revenue') + '</span><b>' + m(st.rev) + '</b></div><div class="kpi"><span>' + T('تكلفة تقديرية', 'Est. cost') + '</span><b>' + m(st.cost) + '</b></div><div class="kpi"><span>' + T('الربحية', 'Margin') + '</span><b>' + m(st.rev - st.cost) + '</b>' + (p.budget ? '<small>' + T('الميزانية ', 'Budget ') + m(p.budget) + '</small>' : '') + '</div></div>' +
      '<p class="hint">' + T('اسحب المهام بين الأعمدة.', 'Drag tasks between columns.') + '</p><div class="kb">' + TS.map(function (c) { return '<div class="kb-col" data-s="' + c[0] + '"><b>' + T(c[1], c[2]) + '</b>' + tk.filter(function (x) { return x.st === c[0]; }).map(function (x) { var h = s.ts.filter(function (y) { return y.task === x.id; }).reduce(function (a, y) { return a + y.h; }, 0); return '<div class="kb-c" draggable="true" data-k="task" data-id="' + x.id + '" data-act="tkedit"><b>' + esc(x.n) + '</b><div class="hint">' + esc(ename(x.emp)) + (x.due ? ' · ' + x.due : '') + '</div><div class="hint">' + h.toFixed(1) + (x.est ? ' / ' + x.est : '') + ' ' + T('س', 'h') + '</div></div>'; }).join('') + '</div>'; }).join('') + '</div>' +
      '<h3>' + T('سجل الساعات', 'Timesheet') + '</h3>' + U.table([T('التاريخ', 'Date'), T('الموظف', 'Employee'), T('المهمة', 'Task'), T('الساعات', 'Hours'), T('الوصف', 'Note'), T('الفوترة', 'Billing'), ''], L.map(function (x) { var t = tk.find(function (y) { return y.id === x.task; }); return [x.d, esc(ename(x.emp)), esc(t ? t.n : '—'), x.h, esc(x.note || ''), x.bill ? '<span class="pill ok">' + T('مفوترة', 'Billed') + '</span>' : '', x.bill ? '' : '<button class="btn alt sm" data-act="tsdel" data-id="' + x.id + '">🗑</button>']; }), { n: [3] });
  };

  /* ================= Employee expenses ================= */
  var EC = [['travel', 'سفر وانتقالات', 'Travel', '5290'], ['meal', 'ضيافة ووجبات', 'Meals', '5290'], ['fuel', 'وقود', 'Fuel', '5290'], ['stat', 'قرطاسية ومستلزمات', 'Supplies', '5340'], ['comm', 'اتصالات', 'Communications', '5230'], ['other', 'أخرى', 'Other', '5290']];
  var XS = { draft: ['مسودة', 'Draft', ''], sub: ['مقدَّم', 'Submitted', 'warn'], appr: ['معتمد', 'Approved', 'ok'], paid: ['مسدَّد', 'Reimbursed', 'ok'], ref: ['مرفوض', 'Refused', 'bad'] };
  function expModal(id) {
    var s = X(), x = id ? s.exps.find(function (e) { return e.id === id; }) : { st: 'draft', d: today(), cat: 'travel' }, ro = x.st === 'appr' || x.st === 'paid';
    var ov = U.modal(id ? T('مصروف موظف', 'Expense') : T('مصروف جديد', 'New expense'), '<div class="frow">' + U.field('ex-e', T('الموظف', 'Employee'), '<select id="ex-e">' + empOpts(x.emp) + '</select>') + U.field('ex-d', T('التاريخ', 'Date'), '<input id="ex-d" type="date" value="' + x.d + '">') + U.field('ex-c', T('الفئة', 'Category'), '<select id="ex-c">' + EC.map(function (c) { return opt(c[0], T(c[1], c[2]), x.cat); }).join('') + '</select>') + U.field('ex-a', T('المبلغ (شامل الضريبة)', 'Amount (incl. VAT)'), '<input id="ex-a" type="number" step="any" value="' + (x.amt || '') + '">') + U.field('ex-v', T('منها ضريبة', 'Of which VAT'), '<input id="ex-v" type="number" step="any" value="' + (x.vat || '') + '">') + '</div>' + U.field('ex-n', T('الوصف', 'Description'), '<input id="ex-n" value="' + esc(x.n || '') + '">') + '<div class="acts">' + (ro ? '' : '<button class="btn alt" id="ex-s">' + T('حفظ مسودة', 'Save draft') + '</button><button class="btn" id="ex-u">' + T('تقديم للاعتماد', 'Submit') + '</button>') + '</div>', {});
    function save(st) { var a = U.num($('#ex-a', ov).value); if (!(a > 0)) return U.err(T('أدخل المبلغ', 'Enter amount')); var o = id ? x : { id: A.uid() }; o.emp = $('#ex-e', ov).value; o.d = $('#ex-d', ov).value; o.cat = $('#ex-c', ov).value; o.amt = a; o.vat = U.num($('#ex-v', ov).value); o.n = $('#ex-n', ov).value; o.st = st; if (!id) s.exps.push(o); A.mutate('expense'); U.close(); U.render(); }
    if (!ro) { $('#ex-s', ov).onclick = function () { save('draft'); }; $('#ex-u', ov).onclick = function () { save('sub'); }; }
  }
  U.acts.exnew = function () { expModal(); }; U.acts.exedit = function (el) { expModal(el.dataset.id); };
  U.acts.exset = function (el) {
    var s = X(), x = s.exps.find(function (e) { return e.id === el.dataset.id; }), st = el.dataset.s, R = A.S.roles; if (!x) return;
    try {
      if (st === 'appr') { var c = EC.find(function (z) { return z[0] === x.cat; }), net = A.r(x.amt - (x.vat || 0)); var j = A.addJE({ d: x.d, desc: T('مصروف موظف — ', 'Employee expense — ') + ename(x.emp) + ' ' + (x.n || ''), src: 'payroll', lines: [{ a: c[3], dr: net, cr: 0 }, { a: R.taxIn, dr: A.r(x.vat || 0), cr: 0 }, { a: R.salpay, dr: 0, cr: A.r(x.amt) }] }); x.je = j.id; }
      if (st === 'paid') return payExp(x);
      x.st = st; A.mutate('expense ' + st); U.render();
    } catch (e) { U.err(e); }
  };
  function payExp(x) { var ov = U.modal(T('سداد مصروف للموظف', 'Reimburse employee'), '<div class="frow">' + U.field('xp-a', T('الدفع من', 'Pay from'), '<select id="xp-a">' + U.cashOpts(A.S.roles.cash) + '</select>') + '</div><p>' + m(x.amt) + '</p><div class="acts"><button class="btn" id="xp-s">' + T('تسجيل', 'Post') + '</button></div>', { sm: 1 }); $('#xp-s', ov).onclick = function () { try { A.addJE({ d: today(), desc: T('سداد مصروف — ', 'Expense reimbursement — ') + ename(x.emp), src: 'payroll', lines: [{ a: A.S.roles.salpay, dr: A.r(x.amt), cr: 0 }, { a: $('#xp-a', ov).value, dr: 0, cr: A.r(x.amt) }] }); x.st = 'paid'; A.mutate('expense paid'); U.close(); U.render(); } catch (e) { U.err(e); } }; }
  U.views.expenses = function () {
    var s = X(), tot = { sub: 0, appr: 0 }; s.exps.forEach(function (x) { if (tot[x.st] != null) tot[x.st] += x.amt; });
    return '<h2 class="vt">' + T('مصروفات الموظفين', 'Employee expenses') + '</h2><div class="grid g4"><div class="kpi"><span>' + T('بانتظار الاعتماد', 'To approve') + '</span><b>' + m(tot.sub) + '</b></div><div class="kpi"><span>' + T('معتمد غير مسدَّد', 'Approved, unpaid') + '</span><b>' + m(tot.appr) + '</b></div></div><div class="acts"><button class="btn" data-act="exnew">+ ' + T('مصروف', 'Expense') + '</button></div>' + U.table([T('التاريخ', 'Date'), T('الموظف', 'Employee'), T('الفئة', 'Category'), T('الوصف', 'Description'), T('المبلغ', 'Amount'), T('الحالة', 'Status'), ''], s.exps.slice().sort(function (a, b) { return a.d < b.d ? 1 : -1; }).map(function (x) { var c = EC.find(function (z) { return z[0] === x.cat; }), st = XS[x.st]; return [x.d, esc(ename(x.emp)), T(c[1], c[2]), esc(x.n || ''), m(x.amt), '<span class="pill ' + st[2] + '">' + T(st[0], st[1]) + '</span>', (x.st === 'sub' ? '<button class="btn sm" data-act="exset" data-id="' + x.id + '" data-s="appr">✔</button> <button class="btn alt sm" data-act="exset" data-id="' + x.id + '" data-s="ref">✖</button> ' : '') + (x.st === 'appr' ? '<button class="btn sm" data-act="exset" data-id="' + x.id + '" data-s="paid">' + T('سداد', 'Pay') + '</button> ' : '') + '<button class="btn alt sm" data-act="exedit" data-id="' + x.id + '">✎</button>']; }), { n: [4] });
  };

  /* ================= Manufacturing ================= */
  function bomCost(b) { var av = {}; A.stock().forEach(function (z) { av[z.it.id] = z.avg || z.it.cost || 0; }); var c = (b.comps || []).reduce(function (a, k) { return a + k.q * (av[k.item] || 0); }, 0) + (+b.conv || 0); return { total: c, unit: b.q ? c / b.q : c, av: av }; }
  function bomModal(id) {
    var s = X(), saved = id ? s.boms.find(function (x) { return x.id === id; }) : null, b = saved ? { id: saved.id, item: saved.item, q: saved.q, conv: saved.conv || 0, comps: (saved.comps || []).map(function (c) { return { item: c.item, q: c.q }; }) } : { q: 1, comps: [{ item: '', q: 1 }], conv: 0 };
    var ov = U.modal(id ? T('قائمة مواد', 'Bill of materials') : T('قائمة مواد جديدة', 'New BoM'), '<div class="frow">' + U.field('bm-i', T('المنتج النهائي', 'Finished product'), '<select id="bm-i">' + itemOpts(b.item) + '</select>') + U.field('bm-q', T('الكمية الناتجة للدفعة', 'Output quantity per batch'), '<input id="bm-q" type="number" min="0.000001" step="any" value="' + b.q + '">') + U.field('bm-c', T('تكلفة التصنيع الإضافية للدفعة', 'Extra conversion cost per batch'), '<input id="bm-c" type="number" min="0" step="any" value="' + (b.conv || '') + '">') + '</div><div id="bm-info" style="border:1px solid var(--line);border-radius:10px;padding:12px;margin:10px 0"></div><div id="bm-l"></div><div class="acts"><button class="btn alt" id="bm-a">+ ' + T('مكوّن', 'Component') + '</button><button class="btn" id="bm-s">' + T('حفظ', 'Save') + '</button>' + (id ? '<button class="btn alt" id="bm-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', {});
    function sync() {
      var r = [].slice.call($('#bm-l', ov).querySelectorAll('tbody tr'));
      b.comps = r.map(function (tr) { return { item: tr.querySelector('[data-k="item"]').value, q: U.num(tr.querySelector('[data-k="q"]').value) }; });
      b.q = U.num($('#bm-q', ov).value); b.conv = U.num($('#bm-c', ov).value);
    }
    function draw() {
      $('#bm-l', ov).innerHTML = '<table class="t"><thead><tr><th>' + T('المكوّن', 'Component') + '</th><th>' + T('الكمية لكل دفعة', 'Qty per batch') + '</th><th></th></tr></thead><tbody>' + b.comps.map(function (c, i) { return '<tr><td><select data-i="' + i + '" data-k="item">' + itemOpts(c.item) + '</select></td><td><input data-i="' + i + '" data-k="q" type="number" min="0.000001" step="any" value="' + c.q + '" style="width:110px"></td><td><button type="button" class="btn alt sm" data-d="' + i + '">' + T('حذف', 'Remove') + '</button></td></tr>'; }).join('') + '</tbody></table>';
    }
    function preview() {
      sync();
      var finalId = $('#bm-i', ov).value, qty = b.q, material = 0, costs = {};
      A.stock().forEach(function (z) { costs[z.it.id] = z.avg || z.it.cost || 0; });
      b.comps.forEach(function (c) { material += c.q * (costs[c.item] || 0); });
      var total = material + (+b.conv || 0), unit = qty > 0 ? total / qty : 0;
      var finalItem = A.S.items.find(function (x) { return x.id === finalId; }) || {}, price = +finalItem.price || 0;
      var margin = price > 0 ? (price - unit) / price * 100 : null;
      $('#bm-info', ov).innerHTML = '<div class="frow"><div><b>' + T('تكلفة المواد للدفعة: ', 'Materials per batch: ') + m(material) + '</b></div><div><b>' + T('التكلفة الكلية للدفعة: ', 'Total batch cost: ') + m(total) + '</b></div><div><b>' + T('تكلفة وحدة الناتج: ', 'Cost per output unit: ') + (qty > 0 ? m(unit) : '—') + '</b></div>' + (price > 0 ? '<div><b>' + T('سعر البيع: ', 'Sale price: ') + m(price) + ' · ' + T('هامش إجمالي تقريبي: ', 'Estimated gross margin: ') + '<span style="color:var(--' + (margin >= 0 ? 'ok' : 'bad') + ')">' + Math.round(margin) + '%</span></b></div>' : '') + '</div><div class="muted" style="font-size:.85em;margin-top:6px">' + T('التكلفة تستخدم متوسط تكلفة المخزون، أو تكلفة الصنف عند عدم توفر متوسط.', 'Cost uses inventory average cost, or item cost when no average is available.') + '</div>';
    }
    draw(); preview();
    $('#bm-a', ov).onclick = function () { sync(); b.comps.push({ item: '', q: 1 }); draw(); preview(); };
    $('#bm-l', ov).addEventListener('input', preview);
    $('#bm-l', ov).addEventListener('change', preview);
    $('#bm-l', ov).addEventListener('click', function (e) { var d = e.target.dataset.d; if (d != null && e.target.tagName === 'BUTTON') { sync(); b.comps.splice(+d, 1); draw(); preview(); } });
    $('#bm-q', ov).oninput = preview; $('#bm-c', ov).oninput = preview; $('#bm-i', ov).onchange = preview;
    $('#bm-s', ov).onclick = function () {
      sync();
      var it = $('#bm-i', ov).value, qty = U.num($('#bm-q', ov).value), conv = U.num($('#bm-c', ov).value);
      if (!it) return U.err(T('اختر المنتج النهائي', 'Pick the finished product'));
      if (!(qty > 0)) return U.err(T('يجب أن تكون كمية الناتج أكبر من صفر', 'Output quantity must be greater than zero'));
      if (conv < 0) return U.err(T('لا يمكن أن تكون تكلفة التصنيع سالبة', 'Conversion cost cannot be negative'));
      if (b.comps.some(function (c) { return c.q < 0; })) return U.err(T('راجع كميات المكوّنات', 'Review component quantities'));
      var C = b.comps.filter(function (c) { return c.item && c.q > 0; });
      if (!C.length) return U.err(T('أضف مكوّنًا بكمية أكبر من صفر', 'Add a component with a quantity greater than zero'));
      if (C.some(function (c) { return c.item === it; })) return U.err(T('المنتج لا يكون مكوّنًا لنفسه', 'A product cannot be its own component'));
      var grouped = {};
      C.forEach(function (c) { grouped[c.item] = (grouped[c.item] || 0) + c.q; });
      C = Object.keys(grouped).map(function (k) { return { item: k, q: grouped[k] }; });
      var o = b; o.id = o.id || A.uid(); o.item = it; o.q = qty; o.conv = conv; o.comps = C;
      if (id) { var at = s.boms.findIndex(function (x) { return x.id === id; }); if (at < 0) return U.err(T('لم تعد قائمة المواد موجودة', 'Bill of materials no longer exists')); s.boms[at] = o; } else s.boms.push(o);
      A.mutate('bom'); U.close(); U.render();
    };
    if (id) $('#bm-x', ov).onclick = function () { s.boms = s.boms.filter(function (x) { return x.id !== id; }); A.mutate('del bom'); U.close(); U.render(); };
  }
  U.acts.bmnew = function () { bomModal(); }; U.acts.bmedit = function (el) { bomModal(el.dataset.id); };
  U.acts.monew = function () {
    var s = X(); if (!s.boms.length) return U.toast(T('أنشئ قائمة مواد أولًا', 'Create a BoM first'));
    var ov = U.modal(T('أمر إنتاج', 'Manufacturing order'), '<div class="frow">' + U.field('mo-b', T('قائمة المواد', 'BoM'), '<select id="mo-b">' + s.boms.map(function (b) { return opt(b.id, iname(b.item), ''); }).join('') + '</select>') + U.field('mo-q', T('عدد الدفعات', 'Batches'), '<input id="mo-q" type="number" min="0.000001" step="any" value="1">') + U.field('mo-d', T('التاريخ', 'Date'), '<input id="mo-d" type="date" value="' + today() + '">') + '</div><div id="mo-i"></div><div class="acts"><button class="btn" id="mo-s">' + T('إنشاء', 'Create') + '</button></div>', { sm: 1 });
    function info() {
      var b = s.boms.find(function (x) { return x.id === $('#mo-b', ov).value; }), k = Math.max(0, U.num($('#mo-q', ov).value)), st = {}, costs = {};
      A.stock().forEach(function (z) { st[z.it.id] = z.q; costs[z.it.id] = z.avg || z.it.cost || 0; });
      if (!b) { $('#mo-i', ov).innerHTML = ''; return; }
      var shortages = [], totalMaterials = 0, lines = b.comps.map(function (c) {
        var need = c.q * k, have = st[c.item] || 0, miss = Math.max(0, need - have), unitCost = costs[c.item] || 0, amount = need * unitCost;
        totalMaterials += amount; if (miss > 0.000001) shortages.push(iname(c.item) + ' (' + m(miss, 2) + ')');
        return [esc(iname(c.item)), m(need, 2), m(have, 2), '<span style="color:var(--' + (miss > 0.000001 ? 'bad' : 'ok') + ')">' + m(miss, 2) + '</span>', m(unitCost), m(amount)];
      });
      var outputQty = b.q * k, extraCost = (+b.conv || 0) * k, total = totalMaterials + extraCost, unit = outputQty > 0 ? total / outputQty : 0;
      $('#mo-i', ov).innerHTML = '<div style="border:1px solid var(--line);border-radius:10px;padding:11px;margin:10px 0"><b>' + T('الناتج المتوقع: ', 'Expected output: ') + m(outputQty, 2) + ' · ' + T('تكلفة الأمر: ', 'Order cost: ') + m(total) + ' · ' + T('تكلفة الوحدة: ', 'Unit cost: ') + m(unit) + '</b>' + (shortages.length ? '<div style="color:var(--bad);margin-top:5px">' + T('نقص مخزون مطلوب قبل الإنجاز: ', 'Stock needed before production: ') + shortages.map(esc).join('، ') + '</div>' : '<div style="color:var(--ok);margin-top:5px">' + T('المخزون يكفي لهذا الأمر.', 'Available stock covers this order.') + '</div>') + '</div>' + U.table([T('المكوّن', 'Component'), T('المطلوب', 'Required'), T('المتوفر', 'On hand'), T('النقص', 'Shortage'), T('تكلفة الوحدة', 'Unit cost'), T('تكلفة السطر', 'Line cost')], lines, { n: [1, 2, 3, 4, 5] });
    }
    info(); $('#mo-b', ov).onchange = info; $('#mo-q', ov).oninput = info;
    $('#mo-s', ov).onclick = function () { var q = U.num($('#mo-q', ov).value), d = $('#mo-d', ov).value; if (!(q > 0)) return U.err(T('يجب أن يكون عدد الدفعات أكبر من صفر', 'Batch count must be greater than zero')); if (!d) return U.err(T('حدد تاريخ أمر الإنتاج', 'Choose an order date')); var o = { id: A.uid(), no: A.nextNo('mo', 'MO-'), bom: $('#mo-b', ov).value, q: q, d: d, st: 'draft' }; s.mos.push(o); A.mutate('mo'); U.close(); U.render(); };
  };
  U.acts.modone = function (el) {
    var s = X(), o = s.mos.find(function (x) { return x.id === el.dataset.id; }), b = s.boms.find(function (x) { return x.id === o.bom; }); if (!o || !b) return;
    var cost = bomCost(b), st = {}; A.stock().forEach(function (z) { st[z.it.id] = z.q; });
    var short = b.comps.filter(function (c) { return (st[c.item] || 0) < c.q * o.q - 1e-9; }); if (short.length) return U.err(T('نقص في: ', 'Shortage: ') + short.map(function (c) { return iname(c.item); }).join('، '));
    try {
      var out = [], inn = [], total = cost.total * o.q;
      b.comps.forEach(function (c) { var q = c.q * o.q; A.S.stk.push({ id: A.uid(), no: A.nextNo('stk', 'STK-'), d: o.d, item: c.item, q: -q, note: T('استهلاك إنتاج ', 'Consumed in ') + o.no }); out.push({ item: c.item, n: iname(c.item), q: q, dq: q }); });
      var fq = b.q * o.q; A.S.stk.push({ id: A.uid(), no: A.nextNo('stk', 'STK-'), d: o.d, item: b.item, q: fq, cost: fq ? total / fq : 0, note: T('إنتاج ', 'Produced by ') + o.no }); inn.push({ item: b.item, n: iname(b.item), q: fq, dq: fq });
      var p1 = A.mkPick({ type: 'adj', st: 'done', from: A.defLoc(), to: 'prod', lines: out, note: o.no }); p1.dd = o.d; var p2 = A.mkPick({ type: 'adj', st: 'done', from: 'prod', to: A.defLoc(), lines: inn, note: o.no }); p2.dd = o.d;
      o.st = 'done'; o.cost = A.r(total); A.mutate('mo done ' + o.no); U.render(); U.toast('✓ ' + T('اكتمل الإنتاج — التكلفة ', 'Done — cost ') + m(total));
    } catch (e) { U.err(e); }
  };
  U.acts.model = function (el) { var s = X(); var o = s.mos.find(function (x) { return x.id === el.dataset.id; }); if (o && o.st === 'draft') { s.mos = s.mos.filter(function (x) { return x.id !== o.id; }); A.mutate('mo del'); U.render(); } else U.err(T('الأمر منجز — لا يُحذف', 'Completed — cannot delete')); };
  U.views.mrp = function () {
    var s = X(), sub = U.sub.mrp || 'mo', head = '<h2 class="vt">' + T('التصنيع', 'Manufacturing') + '</h2>' + U.tabs([['mo', T('أوامر الإنتاج', 'Orders')], ['bom', T('قوائم المواد', 'Bills of materials')]], sub);
    if (sub === 'bom') return head + '<div class="acts"><button class="btn" data-act="bmnew">+ ' + T('قائمة مواد', 'BoM') + '</button></div>' + U.table([T('المنتج', 'Product'), T('الناتج', 'Output'), T('المكوّنات', 'Components'), T('تكلفة الوحدة', 'Unit cost'), T('سعر البيع', 'Price'), T('الهامش', 'Margin'), ''], s.boms.map(function (b) { var c = bomCost(b), it = A.S.items.find(function (x) { return x.id === b.item; }) || {}; return [esc(iname(b.item)), b.q, esc(b.comps.map(function (k) { return iname(k.item) + '×' + k.q; }).join('، ')), m(c.unit), m(it.price || 0), it.price ? Math.round((it.price - c.unit) / it.price * 100) + '%' : '', '<button class="btn alt sm" data-act="bmedit" data-id="' + b.id + '">✎</button>']; }), { n: [1, 3, 4, 5] });
    return head + '<div class="acts"><button class="btn" data-act="monew">+ ' + T('أمر إنتاج', 'Manufacturing order') + '</button></div>' + U.table([T('الرقم', 'No.'), T('التاريخ', 'Date'), T('المنتج', 'Product'), T('الدفعات', 'Batches'), T('الكمية', 'Qty'), T('التكلفة', 'Cost'), T('الحالة', 'State'), ''], s.mos.slice().reverse().map(function (o) { var b = s.boms.find(function (x) { return x.id === o.bom; }) || { q: 1, comps: [] }; return [esc(o.no), o.d, esc(iname(b.item)), o.q, m(b.q * o.q, 2), o.st === 'done' ? m(o.cost) : m(bomCost(b).total * o.q), o.st === 'done' ? '<span class="pill ok">' + T('منجز', 'Done') + '</span>' : '<span class="pill warn">' + T('مسودة', 'Draft') + '</span>', o.st === 'done' ? '' : '<button class="btn sm" data-act="modone" data-id="' + o.id + '">✔ ' + T('إنجاز', 'Produce') + '</button> <button class="btn alt sm" data-act="model" data-id="' + o.id + '">🗑</button>']; }), { n: [3, 4, 5] });
  };

  /* ================= nav + icons ================= */
  (function () {
    var N = U.NAV, i = N.findIndex(function (n) { return n[0] === 'purchases'; }); [['crm', '🎯', 'الفرص (CRM)', 'CRM'], ['projects', '📁', 'المشاريع والمهام', 'Projects'], ['mrp', '🏭', 'التصنيع', 'Manufacturing'], ['expenses', '🧳', 'مصروفات الموظفين', 'Expenses']].reverse().forEach(function (n) { if (!N.some(function (x) { return x[0] === n[0]; })) N.splice(i + 1, 0, n); });
  })();
  var ICN = { crm: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', projects: '<path d="M3 7h6l2 2h10v10H3z"/>', mrp: '<path d="M3 21V10l6 4V10l6 4V6h6v15z"/>', expenses: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4h8v2M3 12h18"/>' };
  var oi = U.ic; U.ic = function (k) { return ICN[k] ? '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + ICN[k] + '</svg>' : oi(k); };
})(window);
