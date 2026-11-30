/* DIAMOND Accounting System — UI part 12: professional HR (employees, attendance, leave, advances, payroll runs, end-of-service) */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, opt = U.opt;
  function today() { return A.today(); }
  /* ---------- data ---------- */
  function H() {
    var S = A.S; S.payroll = S.payroll || { gsEmp: 9.75, gsCo: 11.75, cap: 45000 }; S.emps = S.emps || [];
    var h = S.hr = S.hr || {}; h.leaves = h.leaves || []; h.att = h.att || []; h.adv = h.adv || []; h.runs = h.runs || []; h.adj = h.adj || {};
    h.set = h.set || {}; var d = { annual: 21, annual5: 30, otRate: 1.5, hrs: 8, month: 30, weekend: '5,6', eos: 1 }; Object.keys(d).forEach(function (k) { if (h.set[k] == null) h.set[k] = d[k]; });
    S.emps.forEach(function (e, i) { if (!e.id) e.id = A.uid(); if (!e.no) e.no = 'E' + String(i + 1).padStart(3, '0'); if (!e.status) e.status = 'active'; });
    return h;
  }
  function emp(id) { return H() && A.S.emps.find(function (e) { return e.id === id; }); }
  function gross(e) { return (+e.b || 0) + (+e.al || 0); }
  function wknd(dt) { return H().set.weekend.split(',').indexOf(String(dt.getDay())) >= 0; }
  function dts(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function mEnd(ym) { var a = ym.split('-'); return iso(new Date(+a[0], +a[1], 0)); }
  function workdays(f, t) { var n = 0, d = dts(f), e = dts(t); while (d <= e) { if (!wknd(d)) n++; d.setDate(d.getDate() + 1); } return n; }
  function overlap(f, t, f2, t2) { var a = f > f2 ? f : f2, b = t < t2 ? t : t2; return a <= b ? workdays(a, b) : 0; }
  function tenure(e, to) { return e.hire ? Math.max(0, A.daysBetween(e.hire, to || (e.end || today())) / 365.25) : 0; }
  function activeIn(e, ym) { var s = ym + '-01', t = mEnd(ym); return (!e.hire || e.hire <= t) && (!e.end || e.end >= s); }
  function pc(x) { return Math.round(x * 100) / 100; }
  var ST = { active: ['نشط', 'Active', 'ok'], terminated: ['منتهي الخدمة', 'Terminated', 'bad'], leave: ['في إجازة', 'On leave', 'warn'] };
  /* ---------- leave balance ---------- */
  function annualBalance(e) {
    var h = H(), y = tenure(e), base = e.lvAsOf && e.lvAsOf > (e.hire || '') ? e.lvAsOf : e.hire, ay = base ? Math.max(0, A.daysBetween(base, e.end || today()) / 365.25) : 0, per = y >= 5 ? h.set.annual5 : h.set.annual, acc = ay * per + (+e.lvOpen || 0), used = 0;
    h.leaves.forEach(function (l) { if (l.emp === e.id && l.st === 'approved' && l.type === 'annual') used += l.days; });
    return { acc: acc, used: used, bal: acc - used };
  }
  /* ---------- end of service (Saudi labour law style, configurable on/off) ---------- */
  A.eosb = function (e, end, reason) {
    var y = tenure(e, end), w = gross(e), f5 = Math.min(y, 5) * 0.5 * w, af = Math.max(y - 5, 0) * w, tot = f5 + af, fac = 1;
    if (reason === 'resign') fac = y < 2 ? 0 : y < 5 ? 1 / 3 : y < 10 ? 2 / 3 : 1;
    return { years: y, full: tot, factor: fac, amt: pc(tot * fac) };
  };
  /* ---------- payroll computation ---------- */
  function calcLine(e, ym) {
    var h = H(), P = A.S.payroll, set = h.set, mS = ym + '-01', mE = mEnd(ym), gr = gross(e), day = gr / set.month, hr = day / set.hrs;
    var base = Math.min((+e.b || 0) + (+e.h || 0), P.cap || 1e12), gi = e.ins === 0 ? 0 : base * P.gsEmp / 100, gc = e.ins === 0 ? 0 : base * P.gsCo / 100;
    var absent = 0, late = 0, ot = 0; h.att.forEach(function (a) { if (a.emp !== e.id || a.d < mS || a.d > mE) return; if (a.st === 'absent') absent++; late += +a.late || 0; ot += +a.ot || 0; });
    var unpaid = 0; h.leaves.forEach(function (l) { if (l.emp === e.id && l.st === 'approved' && l.type === 'unpaid') unpaid += overlap(l.from, l.to, mS, mE); });
    var otPay = ot * ((+e.b || 0) / set.month / set.hrs) * set.otRate, adjs = (h.adj[ym] || {})[e.id] || {}, adv = 0;
    h.adv.forEach(function (v) { if (v.emp === e.id && v.amt - v.paid > 0.005) adv += Math.min(v.inst || v.amt, v.amt - v.paid); });
    var dAbs = absent * day, dUn = unpaid * day, dLate = late / 60 * hr, bonus = +adjs.bonus || 0, pen = +adjs.pen || 0, dd = +e.dd || 0;
    var E = gr + otPay + bonus - dAbs - dUn - dLate - pen, net = E - gi - dd - adv;
    return { emp: e.id, n: e.n, gross: pc(gr), ot: pc(otPay), bonus: bonus, absent: absent, dAbs: pc(dAbs), unpaid: unpaid, dUn: pc(dUn), late: late, dLate: pc(dLate), pen: pen, gi: pc(gi), gc: pc(gc), dd: dd, adv: pc(adv), earned: pc(E), net: pc(net) };
  }
  function runOf(ym) { return H().runs.find(function (r) { return r.ym === ym; }); }
  function tot(lines, k) { return lines.reduce(function (s, l) { return s + (l[k] || 0); }, 0); }

  /* ---------- employee list + profile ---------- */
  U.hrs = U.hrs || { q: '', dep: '', st: 'active', ym: today().slice(0, 7), ad: today() };
  var DOCS = [['idExp', 'الهوية/الإقامة', 'ID / Iqama'], ['passExp', 'جواز السفر', 'Passport'], ['contractEnd', 'نهاية العقد', 'Contract end'], ['licExp', 'الرخصة / الشهادة', 'Licence / cert.']];
  function alerts() {
    var out = [], t = today(), lim = A.addDays(t, 60); A.S.emps.forEach(function (e) { if (e.status === 'terminated') return; DOCS.forEach(function (d) { var v = e[d[0]]; if (v && v <= lim) out.push({ e: e, d: d, v: v, late: v < t }); }); });
    return out.sort(function (a, b) { return a.v < b.v ? -1 : 1; });
  }
  function depts() { var o = {}; A.S.emps.forEach(function (e) { if (e.dep) o[e.dep] = 1; }); return Object.keys(o).sort(); }
  function empModal(id) {
    var h = H(), e = id ? emp(id) : { status: 'active', ins: 1, hire: today(), contract: 'unlimited' };
    function f(k, ar, en, type, extra) { return U.field('e-' + k, T(ar, en), '<input id="e-' + k + '" ' + (type ? 'type="' + type + '" ' : '') + (type === 'number' ? 'step="any" ' : '') + 'value="' + esc(e[k] == null ? '' : e[k]) + '"' + (extra || '') + '>'); }
    var body = '<h4>' + T('البيانات الأساسية', 'Basic info') + '</h4><div class="frow">' + f('n', 'الاسم الكامل', 'Full name') + f('no', 'الرقم الوظيفي', 'Employee no.') + f('job', 'المسمى الوظيفي', 'Job title') + U.field('e-dep', T('القسم', 'Department'), '<input id="e-dep" list="e-dl" value="' + esc(e.dep || '') + '"><datalist id="e-dl">' + depts().map(function (d) { return '<option value="' + esc(d) + '">'; }).join('') + '</datalist>') + f('nat', 'الجنسية', 'Nationality') + f('idno', 'رقم الهوية/الإقامة', 'ID / Iqama no.') + f('ph', 'الجوال', 'Mobile') + f('email', 'البريد', 'Email', 'email') + f('dob', 'تاريخ الميلاد', 'Date of birth', 'date') + '</div>' +
      '<h4>' + T('العقد', 'Contract') + '</h4><div class="frow">' + f('hire', 'تاريخ التعيين', 'Hire date', 'date') + U.field('e-contract', T('نوع العقد', 'Contract type'), '<select id="e-contract">' + opt('unlimited', T('غير محدد المدة', 'Unlimited'), e.contract) + opt('fixed', T('محدد المدة', 'Fixed term'), e.contract) + opt('part', T('دوام جزئي', 'Part time'), e.contract) + opt('trial', T('تجربة', 'Probation'), e.contract) + '</select>') + f('contractEnd', 'نهاية العقد', 'Contract end', 'date') + f('idExp', 'انتهاء الهوية/الإقامة', 'ID expiry', 'date') + f('passExp', 'انتهاء الجواز', 'Passport expiry', 'date') + f('licExp', 'انتهاء رخصة/شهادة', 'Licence expiry', 'date') + f('lvOpen', 'رصيد إجازة افتتاحي (أيام)', 'Opening leave balance (days)', 'number') + f('lvAsOf', 'تاريخ الرصيد الافتتاحي', 'Opening balance date', 'date') + '</div>' +
      '<h4>' + T('الراتب', 'Salary') + '</h4><div class="frow">' + f('b', 'الأساسي', 'Basic', 'number') + f('h', 'بدل السكن (خاضع للتأمينات)', 'Housing (insurable)', 'number') + f('t', 'بدل مواصلات', 'Transport', 'number') + f('ao', 'بدلات أخرى', 'Other allowances', 'number') + f('dd', 'خصومات ثابتة شهرية', 'Fixed monthly deductions', 'number') + '<label class="f"><span><input type="checkbox" id="e-ins" ' + (e.ins === 0 ? '' : 'checked') + '> ' + T('يخضع للتأمينات الاجتماعية', 'Subject to social insurance') + '</span></label></div>' +
      '<h4>' + T('البنك والطوارئ', 'Bank & emergency') + '</h4><div class="frow">' + f('bank', 'البنك', 'Bank') + f('iban', 'الآيبان', 'IBAN') + f('emg', 'جهة اتصال الطوارئ', 'Emergency contact') + f('emgph', 'هاتف الطوارئ', 'Emergency phone') + '</div>' + U.field('e-notes', T('ملاحظات', 'Notes'), '<textarea id="e-notes" rows="2">' + esc(e.notes || '') + '</textarea>');
    var ov = U.modal(id ? T('ملف الموظف — ', 'Employee file — ') + e.n : T('موظف جديد', 'New employee'), body + '<div class="acts"><button class="btn" id="e-s">' + T('حفظ', 'Save') + '</button>' + (id && e.status !== 'terminated' ? '<button class="btn alt" id="e-t">' + T('إنهاء الخدمة / المخالصة', 'Terminate / settlement') + '</button>' : '') + (id ? '<button class="btn alt" id="e-c">' + T('بطاقة تعريف', 'Print card') + '</button><button class="btn bad" id="e-x">' + T('حذف', 'Delete') + '</button>' : '') + '</div>', {});
    $('#e-s', ov).onclick = function () {
      var n = $('#e-n', ov).value.trim(); if (!n) return U.err(T('الاسم مطلوب', 'Name required'));
      var o = id ? e : { id: A.uid(), status: 'active' }; ['n', 'no', 'job', 'dep', 'nat', 'idno', 'ph', 'email', 'dob', 'hire', 'contract', 'contractEnd', 'idExp', 'passExp', 'licExp', 'bank', 'iban', 'emg', 'emgph', 'notes'].forEach(function (k) { o[k] = $('#e-' + k, ov).value.trim(); });
      ['b', 'h', 't', 'ao', 'dd', 'lvOpen'].forEach(function (k) { o[k] = U.num($('#e-' + k, ov).value); }); o.al = o.h + o.t + o.ao; o.lvAsOf = $('#e-lvAsOf', ov).value; if (o.lvOpen && !o.lvAsOf) o.lvAsOf = today(); o.ins = $('#e-ins', ov).checked ? 1 : 0;
      if (!id) { if (!o.no) o.no = 'E' + String(A.S.emps.length + 1).padStart(3, '0'); A.S.emps.push(o); } A.mutate('employee ' + n); U.close(); U.render();
    };
    if (id) {
      $('#e-x', ov).onclick = function () { if (h.runs.some(function (r) { return r.lines.some(function (l) { return l.emp === id; }); })) return U.err(T('له كشوف رواتب — أنهِ خدمته بدل الحذف', 'Has payroll history — terminate instead of deleting')); A.S.emps = A.S.emps.filter(function (x) { return x.id !== id; }); A.mutate('del emp'); U.close(); U.render(); };
      if ($('#e-t', ov)) $('#e-t', ov).onclick = function () { U.close(); termModal(id); };
      $('#e-c', ov).onclick = function () { U.print(T('بطاقة موظف', 'Employee card'), U.letterhead() + '<h2>' + esc(e.n) + '</h2><table class="dm">' + [['الرقم الوظيفي', e.no], ['المسمى', e.job], ['القسم', e.dep], ['الجنسية', e.nat], ['الهوية/الإقامة', e.idno], ['تاريخ التعيين', e.hire], ['الجوال', e.ph], ['الطوارئ', (e.emg || '') + ' ' + (e.emgph || '')]].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + esc(r[1] || '') + '</td></tr>'; }).join('') + '</table>'); };
    }
  }
  function termModal(id) {
    var e = emp(id), ov = U.modal(T('إنهاء خدمة — ', 'Termination — ') + e.n, '<div class="frow">' + U.field('t-d', T('تاريخ الإنهاء', 'End date'), '<input id="t-d" type="date" value="' + today() + '">') + U.field('t-r', T('السبب', 'Reason'), '<select id="t-r">' + opt('end', T('انتهاء العقد / إنهاء من المنشأة', 'Contract end / employer'), 'end') + opt('resign', T('استقالة', 'Resignation'), 'end') + '</select>') + '</div><div id="t-b"></div><div class="acts"><button class="btn" id="t-s">' + T('تأكيد الإنهاء', 'Confirm termination') + '</button></div>', { sm: 1 }), cur;
    function calc() { var d = $('#t-d', ov).value, r = $('#t-r', ov).value, x = A.eosb(e, d, r), b = annualBalance(Object.assign({}, e, { end: d })), day = gross(e) / H().set.month, lv = Math.max(0, b.bal) * day; cur = { eos: x.amt, lv: pc(lv), total: pc(x.amt + lv) };
      $('#t-b', ov).innerHTML = U.table([T('البند', 'Item'), T('القيمة', 'Value')], [[T('مدة الخدمة', 'Service'), x.years.toFixed(2) + ' ' + T('سنة', 'yrs')], [T('مكافأة نهاية الخدمة (كاملة)', 'EOSB (full)'), m(x.full)], [T('نسبة الاستحقاق', 'Entitlement'), Math.round(x.factor * 100) + '%'], [T('المكافأة المستحقة', 'EOSB due'), m(x.amt)], [T('رصيد إجازة (' + b.bal.toFixed(1) + ' يوم)', 'Leave balance (' + b.bal.toFixed(1) + ' d)'), m(cur.lv)], [T('<b>الإجمالي</b>', '<b>Total</b>'), '<b>' + m(cur.total) + '</b>']], { n: [1] }) + '<p class="hint">' + T('الحساب وفق نظام العمل السعودي (نصف شهر عن أول 5 سنوات ثم شهر لكل سنة، مع نسب الاستقالة). راجع أحكام بلدك/عقدك.', 'Based on Saudi labour-law style rules (half a month per year for 5 yrs, then a full month; resignation fractions). Check your jurisdiction/contract.') + '</p>'; }
    calc(); $('#t-d', ov).onchange = calc; $('#t-r', ov).onchange = calc;
    $('#t-s', ov).onclick = function () {
      try { var d = $('#t-d', ov).value; e.status = 'terminated'; e.end = d; e.reason = $('#t-r', ov).value; e.settle = cur;
        if (cur.total > 0) A.addJE({ d: d, desc: T('مخالصة نهاية خدمة — ', 'End-of-service settlement — ') + e.n, src: 'payroll', lines: [{ a: A.S.roles.salaries, dr: cur.total, cr: 0 }, { a: A.S.roles.salpay, dr: 0, cr: cur.total }] });
        A.mutate('terminate ' + e.n); U.close(); U.render(); U.toast('✓ ' + T('أُنهيت الخدمة وسُجّلت المستحقات', 'Terminated; dues accrued')); } catch (x) { U.err(x); }
    };
  }
  U.acts.hrnew = function () { empModal(); }; U.acts.hredit = function (el) { empModal(el.dataset.id); };
  U.acts.hrq = function (el) { U.hrs.q = el.value; U.render(); var e = $('#hr-q'); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } };
  U.acts.hrdep = function (el) { U.hrs.dep = el.value; U.render(); }; U.acts.hrst = function (el) { U.hrs.st = el.value; U.render(); };
  U.acts.hrym = function (el) { U.hrs.ym = el.value || U.hrs.ym; U.render(); }; U.acts.hrad = function (el) { U.hrs.ad = el.value || U.hrs.ad; U.render(); };

  /* ---------- attendance ---------- */
  U.acts.attsave = function () {
    var h = H(), d = U.hrs.ad, n = 0; h.att = h.att.filter(function (a) { return a.d !== d; });
    document.querySelectorAll('#view .at-r').forEach(function (r) { var st = r.querySelector('.at-s').value, late = U.num(r.querySelector('.at-l').value), ot = U.num(r.querySelector('.at-o').value); if (st === 'present' && !late && !ot) return; h.att.push({ id: A.uid(), emp: r.dataset.e, d: d, st: st, late: late, ot: ot }); n++; });
    A.mutate('attendance ' + d); U.render(); U.toast('✓ ' + T('حُفظ الحضور', 'Attendance saved'));
  };
  /* ---------- leave ---------- */
  function leaveModal() {
    var act = A.S.emps.filter(function (e) { return e.status !== 'terminated'; }); if (!act.length) return U.toast(T('أضف موظفين أولًا', 'Add employees first'));
    var ov = U.modal(T('طلب إجازة', 'Leave request'), '<div class="frow">' + U.field('l-e', T('الموظف', 'Employee'), '<select id="l-e">' + act.map(function (e) { return opt(e.id, e.n, ''); }).join('') + '</select>') + U.field('l-t', T('النوع', 'Type'), '<select id="l-t">' + opt('annual', T('سنوية', 'Annual'), '') + opt('sick', T('مرضية', 'Sick'), '') + opt('unpaid', T('بدون راتب', 'Unpaid'), '') + opt('maternity', T('وضع/أمومة', 'Maternity'), '') + opt('marriage', T('زواج', 'Marriage'), '') + opt('other', T('أخرى', 'Other'), '') + '</select>') + U.field('l-f', T('من', 'From'), '<input id="l-f" type="date" value="' + today() + '">') + U.field('l-to', T('إلى', 'To'), '<input id="l-to" type="date" value="' + today() + '">') + '</div>' + U.field('l-n', T('ملاحظة', 'Note'), '<input id="l-n">') + '<p class="hint" id="l-i"></p><div class="acts"><button class="btn" id="l-s">' + T('حفظ (بانتظار الاعتماد)', 'Save (pending)') + '</button></div>', { sm: 1 });
    function info() { var e = emp($('#l-e', ov).value), d = workdays($('#l-f', ov).value, $('#l-to', ov).value), b = annualBalance(e); $('#l-i', ov).textContent = T('الأيام: ', 'Days: ') + d + ' · ' + T('رصيد الإجازة السنوية: ', 'Annual balance: ') + b.bal.toFixed(1); }
    ['l-e', 'l-f', 'l-to'].forEach(function (i) { $('#' + i, ov).onchange = info; }); info();
    $('#l-s', ov).onclick = function () { var f = $('#l-f', ov).value, t = $('#l-to', ov).value; if (!f || !t || t < f) return U.err(T('تواريخ غير صحيحة', 'Invalid dates')); var days = workdays(f, t); if (!days) return U.err(T('الفترة كلها عطلة', 'Period is all weekend')); H().leaves.push({ id: A.uid(), emp: $('#l-e', ov).value, type: $('#l-t', ov).value, from: f, to: t, days: days, st: 'pending', note: $('#l-n', ov).value }); A.mutate('leave'); U.close(); U.render(); };
  }
  U.acts.lvnew = leaveModal;
  U.acts.lvset = function (el) { var l = H().leaves.find(function (x) { return x.id === el.dataset.id; }); if (!l) return; l.st = el.dataset.s; A.mutate('leave ' + l.st); U.render(); };
  U.acts.lvdel = function (el) { var h = H(); h.leaves = h.leaves.filter(function (x) { return x.id !== el.dataset.id; }); A.mutate('leave del'); U.render(); };
  /* ---------- advances ---------- */
  function advModal() {
    var act = A.S.emps.filter(function (e) { return e.status !== 'terminated'; }); if (!act.length) return U.toast(T('أضف موظفين أولًا', 'Add employees first'));
    var ov = U.modal(T('سلفة / قرض موظف', 'Employee advance / loan'), '<div class="frow">' + U.field('v-e', T('الموظف', 'Employee'), '<select id="v-e">' + act.map(function (e) { return opt(e.id, e.n, ''); }).join('') + '</select>') + U.field('v-d', T('التاريخ', 'Date'), '<input id="v-d" type="date" value="' + today() + '">') + U.field('v-a', T('المبلغ', 'Amount'), '<input id="v-a" type="number" step="any">') + U.field('v-i', T('القسط الشهري', 'Monthly instalment'), '<input id="v-i" type="number" step="any">') + U.field('v-c', T('الدفع من', 'Paid from'), '<select id="v-c">' + U.cashOpts(A.S.roles.bank) + '</select>') + '</div><p class="hint">' + T('يُسجَّل قيد: مدين سلف الموظفين / دائن الصندوق أو البنك، وتُخصم الأقساط تلقائيًا من كشف الراتب.', 'Posts Dr employee advances / Cr cash or bank; instalments are deducted automatically in payroll.') + '</p><div class="acts"><button class="btn" id="v-s">' + T('حفظ', 'Save') + '</button></div>', { sm: 1 });
    $('#v-s', ov).onclick = function () { try { var a = U.num($('#v-a', ov).value); if (!(a > 0)) throw new Error(T('أدخل المبلغ', 'Enter amount')); var e = emp($('#v-e', ov).value), d = $('#v-d', ov).value, j = A.addJE({ d: d, desc: T('سلفة موظف — ', 'Employee advance — ') + e.n, src: 'payroll', lines: [{ a: '1160', dr: a, cr: 0 }, { a: $('#v-c', ov).value, dr: 0, cr: a }] }); H().adv.push({ id: A.uid(), emp: e.id, d: d, amt: a, inst: U.num($('#v-i', ov).value) || a, paid: 0, je: j.id }); A.mutate('advance'); U.close(); U.render(); } catch (x) { U.err(x); } };
  }
  U.acts.advnew = advModal;
  /* ---------- payroll run ---------- */
  U.acts.adjset = function (el) { var h = H(), ym = U.hrs.ym; h.adj[ym] = h.adj[ym] || {}; var o = h.adj[ym][el.dataset.e] = h.adj[ym][el.dataset.e] || {}; o[el.dataset.k] = U.num(el.value); A.mutate('adj'); U.render(); };
  U.acts.runpost = function () {
    var h = H(), ym = U.hrs.ym; if (runOf(ym)) return U.err(T('كشف هذا الشهر مرحَّل مسبقًا', 'This month is already posted'));
    var L = A.S.emps.filter(function (e) { return activeIn(e, ym); }).map(function (e) { return calcLine(e, ym); }); if (!L.length) return U.err(T('لا موظفين لهذا الشهر', 'No employees this month'));
    try {
      var R = A.S.roles, ed = tot(L, 'earned'), gc = tot(L, 'gc'), gi = tot(L, 'gi'), net = tot(L, 'net'), oth = tot(L, 'dd') + tot(L, 'adv'), d = mEnd(ym);
      var j = A.addJE({ d: d, desc: T('رواتب شهر ', 'Payroll ') + ym, src: 'payroll', lines: [{ a: R.salaries, dr: A.r(ed), cr: 0 }, { a: R.gosi, dr: A.r(gc), cr: 0 }, { a: R.salpay, dr: 0, cr: A.r(net) }, { a: R.gosipay, dr: 0, cr: A.r(gi + gc) }, { a: '1160', dr: 0, cr: A.r(oth) }] });
      L.forEach(function (l) { h.adv.forEach(function (v) { if (v.emp === l.emp && v.amt - v.paid > 0.005 && l.adv > 0) { var x = Math.min(v.inst || v.amt, v.amt - v.paid); v.paid = pc(v.paid + x); (v.rep = v.rep || []).push({ ym: ym, x: x }); } }); });
      h.runs.push({ id: A.uid(), ym: ym, d: d, lines: L, je: j.id, paid: false }); A.mutate('payroll run ' + ym); U.render(); U.toast('✓ ' + T('رُحّل كشف ', 'Posted payroll ') + ym + ' — ' + m(net));
    } catch (e) { U.err(e); }
  };
  U.acts.runundo = function () {
    var h = H(), r = runOf(U.hrs.ym); if (!r) return; if (r.paid) return U.err(T('الكشف مصروف — ألغِ الصرف أولًا من اليومية', 'Already paid — reverse the payment in the journal first'));
    U.confirm(T('حذف الكشف وقيده؟', 'Delete this run and its entry?'), function () { try { var je = A.S.je.find(function (x) { return x.id === r.je; }); if (je && A.locked(je.d)) throw new Error(T('الفترة مقفلة', 'Period locked')); A.S.je = A.S.je.filter(function (x) { return x.id !== r.je; }); h.adv.forEach(function (v) { (v.rep || []).filter(function (z) { return z.ym === r.ym; }).forEach(function (z) { v.paid = pc(v.paid - z.x); }); v.rep = (v.rep || []).filter(function (z) { return z.ym !== r.ym; }); }); h.runs = h.runs.filter(function (x) { return x.id !== r.id; }); A.mutate('undo run'); U.close(); U.render(); } catch (e) { U.err(e); } });
  };
  U.acts.runpay = function () {
    var h = H(), r = runOf(U.hrs.ym); if (!r || r.paid) return; var net = tot(r.lines, 'net');
    var ov = U.modal(T('صرف رواتب ', 'Pay salaries ') + r.ym, '<div class="frow">' + U.field('rp-a', T('الدفع من', 'Pay from'), '<select id="rp-a">' + U.cashOpts(A.S.roles.bank) + '</select>') + U.field('rp-d', T('التاريخ', 'Date'), '<input id="rp-d" type="date" value="' + today() + '">') + '</div><p>' + T('الصافي: ', 'Net: ') + '<b>' + m(net) + '</b></p><div class="acts"><button class="btn" id="rp-s">' + T('تسجيل الصرف', 'Record payment') + '</button></div>', { sm: 1 });
    $('#rp-s', ov).onclick = function () { try { var j = A.addJE({ d: $('#rp-d', ov).value, desc: T('صرف رواتب ', 'Salary payment ') + r.ym, src: 'payroll', lines: [{ a: A.S.roles.salpay, dr: A.r(net), cr: 0 }, { a: $('#rp-a', ov).value, dr: 0, cr: A.r(net) }] }); r.paid = true; r.payJe = j.id; A.mutate('pay run'); U.close(); U.render(); } catch (e) { U.err(e); } };
  };
  U.acts.runwps = function () { var r = runOf(U.hrs.ym); if (!r) return; U.csv('wps-' + r.ym, [['Employee no', 'Name', 'ID', 'Bank', 'IBAN', 'Net salary']].concat(r.lines.map(function (l) { var e = emp(l.emp) || {}; return [e.no || '', l.n, e.idno || '', e.bank || '', e.iban || '', l.net]; }))); };
  function slipHTML(r, l) {
    var e = emp(l.emp) || {}, rows = [[T('الراتب الأساسي والبدلات', 'Basic & allowances'), l.gross, ''], [T('عمل إضافي', 'Overtime'), l.ot, ''], [T('مكافأة', 'Bonus'), l.bonus, ''], [T('خصم غياب (' + l.absent + ' يوم)', 'Absence (' + l.absent + ' d)'), '', l.dAbs], [T('خصم إجازة بدون راتب (' + l.unpaid + ' يوم)', 'Unpaid leave (' + l.unpaid + ' d)'), '', l.dUn], [T('خصم تأخير (' + l.late + ' د)', 'Late (' + l.late + ' min)'), '', l.dLate], [T('جزاءات', 'Penalties'), '', l.pen], [T('تأمينات اجتماعية', 'Social insurance'), '', l.gi], [T('خصومات ثابتة', 'Fixed deductions'), '', l.dd], [T('قسط سلفة', 'Advance instalment'), '', l.adv]].filter(function (x) { return x[1] || x[2]; });
    return U.letterhead() + '<h2>' + T('قسيمة راتب — ', 'Payslip — ') + r.ym + '</h2><table class="dm"><tr><td>' + T('الموظف', 'Employee') + '</td><td>' + esc(l.n) + ' (' + esc(e.no || '') + ')</td></tr><tr><td>' + T('المسمى', 'Job') + '</td><td>' + esc(e.job || '') + '</td></tr></table>' + U.table([T('البند', 'Item'), T('استحقاقات', 'Earnings'), T('استقطاعات', 'Deductions')], rows.map(function (x) { return [x[0], x[1] ? m(x[1]) : '', x[2] ? m(x[2]) : '']; }), { n: [1, 2] }) + '<h3>' + T('صافي الراتب: ', 'Net pay: ') + m(l.net) + '</h3><div class="sig"><div>' + T('توقيع الموظف', 'Employee') + '</div><div>' + T('الإدارة', 'Management') + '</div></div>';
  }
  U.acts.slip = function (el) { var r = runOf(U.hrs.ym), l = r && r.lines.find(function (x) { return x.emp === el.dataset.e; }); if (l) U.print(T('قسيمة راتب', 'Payslip') + ' ' + l.n, slipHTML(r, l)); };
  U.acts.slipall = function () { var r = runOf(U.hrs.ym); if (!r) return; U.print(T('قسائم الرواتب ', 'Payslips ') + r.ym, r.lines.map(function (l) { return '<div style="page-break-after:always">' + slipHTML(r, l) + '</div>'; }).join('')); };
  U.acts.hrset = function (el) { var s = H().set; s[el.dataset.k] = el.dataset.k === 'weekend' ? el.value : U.num(el.value); A.mutate('hr set'); U.toast('✓'); };
  U.acts.prset2 = function () { var P = A.S.payroll; P.gsEmp = U.num($('#pr-e').value); P.gsCo = U.num($('#pr-c').value); P.cap = U.num($('#pr-m').value); A.mutate('payroll set'); U.toast('✓'); };

  /* ---------- view ---------- */
  U.views.payroll = function () {
    var h = H(), S = A.S, sub = U.sub.payroll || 'dash', X = U.hrs, t = today();
    var head = '<h2 class="vt">' + T('الموظفون والرواتب', 'HR & payroll') + '</h2>' + U.tabs([['dash', T('نظرة عامة', 'Overview')], ['emps', T('الموظفون', 'Employees')], ['att', T('الحضور', 'Attendance')], ['leave', T('الإجازات', 'Leave')], ['adv', T('السلف', 'Advances')], ['run', T('كشف الرواتب', 'Payroll run')], ['set', T('الإعدادات', 'Settings')]], sub);
    var act = S.emps.filter(function (e) { return e.status !== 'terminated'; });
    if (sub === 'dash') {
      var ym = t.slice(0, 7), L = act.map(function (e) { return calcLine(e, ym); }), al = alerts(), pend = h.leaves.filter(function (l) { return l.st === 'pending'; }).length, onl = h.leaves.filter(function (l) { return l.st === 'approved' && l.from <= t && l.to >= t; }), adv = h.adv.reduce(function (s, v) { return s + v.amt - v.paid; }, 0), dp = {};
      act.forEach(function (e) { var k = e.dep || T('بلا قسم', 'No dept'); dp[k] = (dp[k] || 0) + 1; });
      var eos = act.reduce(function (s, e) { return s + A.eosb(e, t, 'end').amt; }, 0);
      return head + '<div class="grid g2"><div class="kpi"><span>' + T('عدد الموظفين النشطين', 'Active headcount') + '</span><b>' + act.length + '</b></div><div class="kpi"><span>' + T('تكلفة الرواتب الشهرية (تقديري)', 'Monthly payroll cost (est.)') + '</span><b>' + m(tot(L, 'earned') + tot(L, 'gc')) + '</b></div><div class="kpi"><span>' + T('إجازات بانتظار الاعتماد', 'Leave awaiting approval') + '</span><b>' + pend + '</b></div><div class="kpi"><span>' + T('في إجازة اليوم', 'On leave today') + '</span><b>' + onl.length + '</b></div><div class="kpi"><span>' + T('سلف قائمة', 'Outstanding advances') + '</span><b>' + m(adv) + '</b></div><div class="kpi"><span>' + T('التزام نهاية الخدمة (تقديري)', 'End-of-service liability (est.)') + '</span><b>' + m(eos) + '</b></div></div>' +
        '<div class="card"><h3 style="margin-top:0">⚠ ' + T('تنبيهات الوثائق والعقود (60 يومًا)', 'Document & contract alerts (60 days)') + '</h3>' + (al.length ? U.table([T('الموظف', 'Employee'), T('الوثيقة', 'Document'), T('تاريخ الانتهاء', 'Expiry'), ''], al.map(function (a) { return [esc(a.e.n), T(a.d[1], a.d[2]), a.v, '<span class="pill ' + (a.late ? 'bad' : 'warn') + '">' + (a.late ? T('منتهية', 'Expired') : T('تنتهي قريبًا', 'Soon')) + '</span>']; })) : '<p class="hint">✓ ' + T('لا تنبيهات.', 'No alerts.') + '</p>') + '</div>' +
        '<div class="card"><h3 style="margin-top:0">' + T('توزيع الأقسام', 'By department') + '</h3>' + Object.keys(dp).map(function (k) { return '<span class="pill" style="margin:3px">' + esc(k) + ': ' + dp[k] + '</span>'; }).join('') + '</div>';
    }
    if (sub === 'emps') {
      var q = (X.q || '').toLowerCase(), list = S.emps.filter(function (e) { return (!X.dep || e.dep === X.dep) && (X.st === 'all' || (X.st === 'active' ? e.status !== 'terminated' : e.status === 'terminated')) && (!q || [e.n, e.no, e.job, e.idno, e.ph].join(' ').toLowerCase().indexOf(q) >= 0); });
      return head + '<div class="acts"><button class="btn" data-act="hrnew">+ ' + T('موظف', 'Employee') + '</button><button class="btn alt" data-act="impemp">📎 ' + T('استيراد من ملف', 'Import from file') + '</button><input id="hr-q" data-chg="hrq" placeholder="' + T('بحث', 'Search') + '" value="' + esc(X.q) + '" style="max-width:200px"><select data-chg="hrdep">' + opt('', T('كل الأقسام', 'All depts'), X.dep) + depts().map(function (d) { return opt(d, d, X.dep); }).join('') + '</select><select data-chg="hrst">' + opt('active', T('النشطون', 'Active'), X.st) + opt('terminated', T('المنتهية خدمتهم', 'Terminated'), X.st) + opt('all', T('الكل', 'All'), X.st) + '</select></div>' +
        U.table([T('الرقم', 'No.'), T('الموظف', 'Employee'), T('المسمى', 'Job'), T('القسم', 'Dept'), T('التعيين', 'Hired'), T('الخدمة', 'Service'), T('إجمالي الراتب', 'Gross'), T('الإجازة', 'Leave bal.'), T('الحالة', 'Status'), ''], list.map(function (e) { var s = ST[e.status] || ST.active, b = annualBalance(e), ex = alerts().some(function (a) { return a.e.id === e.id; }); return [esc(e.no), '<b>' + esc(e.n) + '</b>' + (ex ? ' <span class="pill warn" title="' + T('وثيقة تنتهي', 'Doc expiring') + '">⚠</span>' : ''), esc(e.job || ''), esc(e.dep || ''), e.hire || '', tenure(e).toFixed(1), m(gross(e)), b.bal.toFixed(1), '<span class="pill ' + s[2] + '">' + T(s[0], s[1]) + '</span>', '<button class="btn alt sm" data-act="hredit" data-id="' + e.id + '">✎</button>']; }), { n: [5, 6, 7] });
    }
    if (sub === 'att') {
      var d0 = X.ad, rec = {}; h.att.forEach(function (a) { if (a.d === d0) rec[a.emp] = a; });
      var rowsA = act.filter(function (e) { return !e.hire || e.hire <= d0; }).map(function (e) { var a = rec[e.id] || { st: 'present', late: 0, ot: 0 }, onl = h.leaves.some(function (l) { return l.emp === e.id && l.st === 'approved' && l.from <= d0 && l.to >= d0; }); return '<tr class="at-r" data-e="' + e.id + '"><td>' + esc(e.n) + (onl ? ' <span class="pill warn">' + T('إجازة', 'Leave') + '</span>' : '') + '</td><td><select class="at-s">' + opt('present', T('حاضر', 'Present'), a.st) + opt('absent', T('غائب', 'Absent'), a.st) + '</select></td><td><input class="at-l" type="number" min="0" value="' + (a.late || '') + '" style="width:80px"></td><td><input class="at-o" type="number" step="any" min="0" value="' + (a.ot || '') + '" style="width:80px"></td></tr>'; }).join('');
      var ymA = X.ym, mf = ymA + '-01', mt = mEnd(ymA), sm = act.map(function (e) { var a = 0, l = 0, o = 0; h.att.forEach(function (r) { if (r.emp === e.id && r.d >= mf && r.d <= mt) { if (r.st === 'absent') a++; l += +r.late || 0; o += +r.ot || 0; } }); return [esc(e.n), a, l, o]; });
      return head + '<div class="card"><div class="frow">' + U.field('hr-ad', T('تاريخ اليوم', 'Day'), '<input id="hr-ad" type="date" value="' + d0 + '" data-chg="hrad">') + '</div><div class="sc"><table class="t"><thead><tr><th>' + T('الموظف', 'Employee') + '</th><th>' + T('الحالة', 'Status') + '</th><th>' + T('تأخير (دقائق)', 'Late (min)') + '</th><th>' + T('عمل إضافي (ساعات)', 'Overtime (h)') + '</th></tr></thead><tbody>' + (rowsA || '<tr><td colspan="4" class="hint">' + T('لا موظفين', 'No employees') + '</td></tr>') + '</tbody></table></div><div class="acts"><button class="btn" data-act="attsave">' + T('حفظ حضور اليوم', 'Save day') + '</button></div><p class="hint">' + T('الحاضر بلا تأخير أو إضافي لا يُسجَّل. الغياب والتأخير والإضافي تدخل تلقائيًا في كشف الراتب.', 'Plain "present" is not stored. Absence, lateness and overtime flow into payroll automatically.') + '</p></div>' +
        '<div class="card"><h3 style="margin-top:0">' + T('ملخص الشهر', 'Month summary') + '</h3><div class="frow">' + U.field('hr-ym', T('الشهر', 'Month'), '<input id="hr-ym" type="month" value="' + ymA + '" data-chg="hrym">') + '</div>' + U.table([T('الموظف', 'Employee'), T('أيام الغياب', 'Absent days'), T('دقائق التأخير', 'Late min'), T('ساعات إضافي', 'OT hours')], sm, { n: [1, 2, 3] }) + '</div>';
    }
    if (sub === 'leave') {
      var LV = { annual: ['سنوية', 'Annual'], sick: ['مرضية', 'Sick'], unpaid: ['بدون راتب', 'Unpaid'], maternity: ['أمومة', 'Maternity'], marriage: ['زواج', 'Marriage'], other: ['أخرى', 'Other'] }, SS = { pending: ['بانتظار', 'Pending', 'warn'], approved: ['معتمدة', 'Approved', 'ok'], rejected: ['مرفوضة', 'Rejected', 'bad'] };
      return head + '<div class="acts"><button class="btn" data-act="lvnew">+ ' + T('طلب إجازة', 'Leave request') + '</button></div>' + U.table([T('الموظف', 'Employee'), T('النوع', 'Type'), T('من', 'From'), T('إلى', 'To'), T('الأيام', 'Days'), T('الحالة', 'Status'), ''], h.leaves.slice().sort(function (a, b) { return a.from < b.from ? 1 : -1; }).map(function (l) { var e = emp(l.emp) || { n: '—' }, s = SS[l.st]; return [esc(e.n), T(LV[l.type][0], LV[l.type][1]), l.from, l.to, l.days, '<span class="pill ' + s[2] + '">' + T(s[0], s[1]) + '</span>', (l.st === 'pending' ? '<button class="btn sm" data-act="lvset" data-id="' + l.id + '" data-s="approved">✔</button> <button class="btn alt sm" data-act="lvset" data-id="' + l.id + '" data-s="rejected">✖</button> ' : '') + '<button class="btn alt sm" data-act="lvdel" data-id="' + l.id + '">🗑</button>']; }), { n: [4] }) +
        '<h3>' + T('أرصدة الإجازة السنوية', 'Annual leave balances') + '</h3>' + U.table([T('الموظف', 'Employee'), T('المستحق', 'Accrued'), T('المستخدم', 'Used'), T('الرصيد', 'Balance')], act.map(function (e) { var b = annualBalance(e); return [esc(e.n), b.acc.toFixed(1), b.used.toFixed(1), '<b>' + b.bal.toFixed(1) + '</b>']; }), { n: [1, 2, 3] });
    }
    if (sub === 'adv') {
      return head + '<div class="acts"><button class="btn" data-act="advnew">+ ' + T('سلفة / قرض', 'Advance / loan') + '</button></div>' + U.table([T('الموظف', 'Employee'), T('التاريخ', 'Date'), T('المبلغ', 'Amount'), T('القسط', 'Instalment'), T('المسدَّد', 'Repaid'), T('المتبقي', 'Remaining')], h.adv.map(function (v) { var e = emp(v.emp) || { n: '—' }; return [esc(e.n), v.d, m(v.amt), m(v.inst), m(v.paid), '<b>' + m(v.amt - v.paid) + '</b>']; }), { n: [2, 3, 4, 5] });
    }
    if (sub === 'run') {
      var ymR = X.ym, r = runOf(ymR), L2 = r ? r.lines : S.emps.filter(function (e) { return activeIn(e, ymR); }).map(function (e) { return calcLine(e, ymR); }), adjs = h.adj[ymR] || {};
      var ctl = '<div class="card"><div class="frow">' + U.field('hr-ym', T('الشهر', 'Month'), '<input id="hr-ym" type="month" value="' + ymR + '" data-chg="hrym">') + '</div><div class="acts">' + (r ? '<span class="pill ' + (r.paid ? 'ok' : 'warn') + '">' + (r.paid ? T('مرحَّل ومصروف', 'Posted & paid') : T('مرحَّل — بانتظار الصرف', 'Posted — awaiting payment')) + '</span>' + (r.paid ? '' : '<button class="btn" data-act="runpay">' + T('صرف الرواتب', 'Pay salaries') + '</button>') + '<button class="btn alt" data-act="slipall">🖨 ' + T('كل القسائم', 'All payslips') + '</button><button class="btn alt" data-act="runwps">⬇ ' + T('ملف تحويل البنك', 'Bank transfer file') + '</button><button class="btn bad" data-act="runundo">' + T('حذف الكشف', 'Delete run') + '</button>' : '<button class="btn" data-act="runpost">' + T('ترحيل كشف الرواتب', 'Post payroll') + '</button>') + '</div></div>';
      return head + ctl + U.table([T('الموظف', 'Employee'), T('الإجمالي', 'Gross'), T('إضافي', 'OT'), T('مكافأة', 'Bonus'), T('غياب/إجازة/تأخير', 'Abs./unpaid/late'), T('جزاء', 'Penalty'), T('تأمينات', 'Insur.'), T('ثابتة', 'Fixed'), T('سلف', 'Adv.'), T('الصافي', 'Net'), ''], L2.map(function (l) { var a = adjs[l.emp] || {}; return [esc(l.n), m(l.gross), m(l.ot), r ? m(l.bonus) : '<input type="number" step="any" data-chg="adjset" data-e="' + l.emp + '" data-k="bonus" value="' + (a.bonus || '') + '" style="width:70px">', m(l.dAbs + l.dUn + l.dLate), r ? m(l.pen) : '<input type="number" step="any" data-chg="adjset" data-e="' + l.emp + '" data-k="pen" value="' + (a.pen || '') + '" style="width:70px">', m(l.gi), m(l.dd), m(l.adv), '<b>' + m(l.net) + '</b>', r ? '<button class="btn alt sm" data-act="slip" data-e="' + l.emp + '">🖨</button>' : '']; }).concat([{ _c: 'tot', c: [T('الإجمالي', 'Total'), m(tot(L2, 'gross')), m(tot(L2, 'ot')), m(tot(L2, 'bonus')), m(tot(L2, 'dAbs') + tot(L2, 'dUn') + tot(L2, 'dLate')), m(tot(L2, 'pen')), m(tot(L2, 'gi')), m(tot(L2, 'dd')), m(tot(L2, 'adv')), '<b>' + m(tot(L2, 'net')) + '</b>', ''] }]), { n: [1, 2, 3, 4, 5, 6, 7, 8, 9] }) + '<p class="hint">' + T('تكلفة المنشأة الإضافية (حصة التأمينات): ', 'Extra employer cost (insurance share): ') + m(tot(L2, 'gc')) + '</p>';
    }
    var s = h.set, P = S.payroll;
    return head + '<div class="card"><h3 style="margin-top:0">' + T('إعدادات التأمينات', 'Social insurance') + '</h3><div class="frow">' + U.field('pr-e', T('نسبة الموظف %', 'Employee %'), '<input id="pr-e" type="number" step="any" value="' + P.gsEmp + '" data-chg="prset2">') + U.field('pr-c', T('نسبة المنشأة %', 'Employer %'), '<input id="pr-c" type="number" step="any" value="' + P.gsCo + '" data-chg="prset2">') + U.field('pr-m', T('الحد الأقصى للأجر الخاضع', 'Wage cap'), '<input id="pr-m" type="number" step="any" value="' + P.cap + '" data-chg="prset2">') + '</div></div>' +
      '<div class="card"><h3 style="margin-top:0">' + T('سياسات الموارد البشرية', 'HR policies') + '</h3><div class="frow">' + [['annual', 'أيام الإجازة السنوية (أقل من 5 سنوات)', 'Annual leave days (<5 yrs)'], ['annual5', 'أيام الإجازة السنوية (5 سنوات فأكثر)', 'Annual leave days (5+ yrs)'], ['hrs', 'ساعات الدوام اليومي', 'Daily hours'], ['month', 'أيام الشهر لحساب اليومية', 'Days per month for daily rate'], ['otRate', 'معامل العمل الإضافي', 'Overtime multiplier']].map(function (x) { return U.field('hs-' + x[0], T(x[1], x[2]), '<input type="number" step="any" value="' + s[x[0]] + '" data-chg="hrset" data-k="' + x[0] + '">'); }).join('') + U.field('hs-w', T('أيام العطلة (0=أحد … 6=سبت)', 'Weekend days (0=Sun … 6=Sat)'), '<input value="' + esc(s.weekend) + '" data-chg="hrset" data-k="weekend">') + '</div><p class="hint">' + T('الافتراضي: عطلة الجمعة والسبت (5,6). اليومية = إجمالي الراتب ÷ أيام الشهر؛ العمل الإضافي على الأساسي.', 'Default weekend Fri/Sat (5,6). Daily rate = gross ÷ days/month; overtime on basic.') + '</p></div>' +
      '<div class="acts"><button class="btn alt" data-act="go" data-v="tools" data-s="payroll-calculator-saudi">👥 ' + T('أداة كشف الرواتب والتأمينات الكاملة', 'Full payroll tool') + '</button></div>';
  };
  /* imported employees keep working: add fields for list import */
  var imp = U.acts.impemp; U.acts.impemp = function () { imp(); };

  /* ---------- reports ---------- */
  function addRep(k, ar, en, fn) { if (!U.REPS.some(function (r) { return r[0] === k; })) U.REPS.push([k, ar, en]); U.extRep[k] = fn; }
  function rep(title, hd, rows, nums) { var pl = rows.map(function (r) { return r.map(function (c) { return String(c).replace(/<[^>]+>/g, '').replace(/,/g, ''); }); }); return { title: title, html: U.table(hd, rows, { n: nums || [] }), csv: [hd].concat(pl) }; }
  addRep('hr_reg', 'سجل الرواتب الشهرية', 'Payroll register', function (rg) {
    var rows = H().runs.filter(function (r) { return r.d >= rg.from && r.d <= rg.to; }).map(function (r) { return [r.ym, r.lines.length, m(tot(r.lines, 'gross')), m(tot(r.lines, 'earned')), m(tot(r.lines, 'gi')), m(tot(r.lines, 'gc')), m(tot(r.lines, 'net')), r.paid ? T('مصروف', 'Paid') : T('غير مصروف', 'Unpaid')]; });
    return rep(T('سجل الرواتب', 'Payroll register'), [T('الشهر', 'Month'), T('الموظفون', 'Staff'), T('الإجمالي', 'Gross'), T('المستحق بعد الخصم', 'Earned'), T('تأمينات الموظف', 'Emp. ins.'), T('تأمينات المنشأة', 'Employer ins.'), T('الصافي', 'Net'), T('الحالة', 'State')], rows, [1, 2, 3, 4, 5, 6]);
  });
  addRep('hr_head', 'قوة العمل حسب القسم والجنسية', 'Headcount by dept / nationality', function () {
    var a = {}; A.S.emps.forEach(function (e) { if (e.status === 'terminated') return; var k = (e.dep || '—') + '|' + (e.nat || '—'); a[k] = a[k] || { n: 0, g: 0 }; a[k].n++; a[k].g += gross(e); });
    return rep(T('قوة العمل', 'Headcount'), [T('القسم', 'Dept'), T('الجنسية', 'Nationality'), T('العدد', 'Count'), T('إجمالي الرواتب', 'Total gross')], Object.keys(a).map(function (k) { var p = k.split('|'); return [esc(p[0]), esc(p[1]), a[k].n, m(a[k].g)]; }), [2, 3]);
  });
  addRep('hr_leave', 'أرصدة الإجازات', 'Leave balances', function () { return rep(T('أرصدة الإجازات', 'Leave balances'), [T('الموظف', 'Employee'), T('المستحق', 'Accrued'), T('المستخدم', 'Used'), T('الرصيد', 'Balance'), T('قيمة الرصيد', 'Value')], A.S.emps.filter(function (e) { return e.status !== 'terminated'; }).map(function (e) { var b = annualBalance(e); return [esc(e.n), b.acc.toFixed(1), b.used.toFixed(1), b.bal.toFixed(1), m(Math.max(0, b.bal) * gross(e) / H().set.month)]; }), [1, 2, 3, 4]); });
  addRep('hr_eosb', 'التزام نهاية الخدمة', 'End-of-service liability', function () { var t = 0, rows = A.S.emps.filter(function (e) { return e.status !== 'terminated'; }).map(function (e) { var x = A.eosb(e, today(), 'end'); t += x.amt; return [esc(e.n), x.years.toFixed(2), m(gross(e)), m(x.amt)]; }); rows.push([T('الإجمالي', 'Total'), '', '', '<b>' + m(t) + '</b>']); return rep(T('التزام نهاية الخدمة (تقديري)', 'EOSB liability (est.)'), [T('الموظف', 'Employee'), T('سنوات الخدمة', 'Service yrs'), T('الراتب', 'Wage'), T('المكافأة المستحقة', 'EOSB')], rows, [1, 2, 3]); });
  addRep('hr_adv', 'السلف القائمة', 'Outstanding advances', function () { return rep(T('السلف القائمة', 'Outstanding advances'), [T('الموظف', 'Employee'), T('التاريخ', 'Date'), T('المبلغ', 'Amount'), T('المسدّد', 'Repaid'), T('المتبقي', 'Remaining')], H().adv.filter(function (v) { return v.amt - v.paid > 0.005; }).map(function (v) { return [esc((emp(v.emp) || {}).n || '—'), v.d, m(v.amt), m(v.paid), m(v.amt - v.paid)]; }), [2, 3, 4]); });
  addRep('hr_att', 'ملخص الحضور', 'Attendance summary', function (rg) { var R = {}; H().att.forEach(function (a) { if (a.d < rg.from || a.d > rg.to) return; var r = R[a.emp] = R[a.emp] || { a: 0, l: 0, o: 0 }; if (a.st === 'absent') r.a++; r.l += +a.late || 0; r.o += +a.ot || 0; }); return rep(T('ملخص الحضور', 'Attendance summary'), [T('الموظف', 'Employee'), T('أيام الغياب', 'Absent'), T('دقائق التأخير', 'Late min'), T('ساعات إضافي', 'OT h')], Object.keys(R).map(function (k) { return [esc((emp(k) || {}).n || '—'), R[k].a, R[k].l, R[k].o]; }), [1, 2, 3]); });
  addRep('hr_exp', 'انتهاء الوثائق والعقود', 'Document expiries', function () { return rep(T('انتهاء الوثائق', 'Document expiries'), [T('الموظف', 'Employee'), T('الوثيقة', 'Document'), T('تاريخ الانتهاء', 'Expiry')], alerts().map(function (a) { return [esc(a.e.n), T(a.d[1], a.d[2]), a.v]; })); });
  (function () { var N = U.NAV.find(function (n) { return n[0] === 'payroll'; }); if (N) { N[2] = 'الموظفون والرواتب'; N[3] = 'HR & payroll'; } })();
})(window);
