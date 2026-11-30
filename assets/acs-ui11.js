/* DIAMOND Accounting System — UI part 11: pay straight from the invoice/bill (or leave it due) */
(function (g) {
  'use strict';
  var A = g.ACS, U = g.ACSUI, T = U.T, esc = U.esc, m = U.m, $ = U.$, opt = U.opt;
  var dm = U.docModal;
  U.docModal = function (type, id, pre) {
    dm(type, id, pre);
    var ex = id ? A.doc(id) : null, ty = ex ? ex.type : type; if (ty !== 'inv' && ty !== 'bill') return;
    if (ex && !ex.draft) return;                    /* posted docs are paid via vouchers */
    var n = $('#dm-n'); if (!n) return; var host = n.closest('label') || n.parentNode, S = A.S, rec = ty === 'inv', def = (S.roles.cash && A.cashAccts().indexOf(S.roles.cash) >= 0) ? S.roles.cash : (A.cashAccts()[0] || S.roles.bank);
    host.insertAdjacentHTML('beforebegin',
      '<div class="card" style="margin:8px 0"><div class="frow">' +
      U.field('dm-pay', rec ? T('التحصيل', 'Payment') : T('السداد', 'Payment'), '<select id="dm-pay">' + opt('due', T('غير مدفوعة — تبقى مستحقة', 'Not paid — keep as due'), 'due') + opt('full', rec ? T('مدفوعة بالكامل الآن', 'Paid in full now') : T('مسدَّدة بالكامل الآن', 'Paid in full now'), 'due') + opt('part', T('دفعة جزئية الآن', 'Partial payment now'), 'due') + '</select>') +
      '<span id="dm-pw" style="display:none;contents">' + U.field('dm-pa', rec ? T('الإيداع في', 'Deposit to') : T('الدفع من', 'Pay from'), '<select id="dm-pa">' + U.cashOpts(def) + '</select>') + U.field('dm-pm', T('طريقة الدفع', 'Method'), '<select id="dm-pm">' + ['نقدًا', 'تحويل بنكي', 'مدى', 'بطاقة', 'شيك'].map(function (x) { return opt(x, x, ''); }).join('') + '</select>') + U.field('dm-pamt', T('المبلغ (للدفعة الجزئية)', 'Amount (partial)'), '<input id="dm-pamt" type="number" step="any">') + '</span></div><p class="hint">' + T('الدفع يُسجَّل فورًا بسند ' + (rec ? 'قبض' : 'صرف') + ' مرتبط بالفاتورة عند «تأكيد وحفظ». «غير مدفوعة» تُبقيها ذمة مستحقة بتاريخ الاستحقاق.', 'Payment is posted at "Confirm & save" as a linked ' + (rec ? 'receipt' : 'payment') + ' voucher. "Not paid" keeps it as a receivable/payable due on its due date.') + '</p></div>');
    var sel = $('#dm-pay'), w = $('#dm-pw'); w.style.display = 'none';
    sel.onchange = function () { w.style.cssText = sel.value === 'due' ? 'display:none' : 'display:contents'; $('#dm-pamt').closest('label').style.display = sel.value === 'part' ? '' : 'none'; };
    sel.onchange();
    var go = function () {
      var mode = sel.value, acct = $('#dm-pa').value, meth = $('#dm-pm').value, part = U.num($('#dm-pamt').value), no = ($('#dm-no') || { value: '' }).value.trim(), date = ($('#dm-d') || { value: '' }).value;
      if (mode === 'due') return;
      setTimeout(function () {
        var d = id ? A.doc(id) : S.docs.find(function (y) { return y.no === no && y.type === ty; }); if (!d || !d.id || d.draft || d.cancel) return;
        var tot = A.docTotals(d).total, amt = mode === 'part' ? Math.min(part, tot) : tot; if (!(amt > 0)) return;
        var k = rec ? 'rec' : 'pay', pre = rec ? 'RV-' : 'PV-', pv = { id: A.uid(), type: k, no: A.nextNo(k, pre), d: date || A.today(), party: d.party, cur: d.cur, fx: d.fx || 1, amt: A.r(amt, 4), acct: acct, alloc: [{ doc: d.id, amt: A.r(amt, 4) }], method: meth, ref: '', desc: d.no, acct2: '' };
        S.pays.push(pv); A.docLog && A.docLog(d, T('سُجّل ' + (rec ? 'تحصيل ' : 'سداد ') + m(amt), 'Payment recorded ' + m(amt)) + ' — ' + pv.no); A.mutate('pay from doc ' + d.no); U.render(); U.toast('✓ ' + T('تم تسجيل الدفع ', 'Payment recorded ') + pv.no);
      }, 0);
    };
    ['#dm-s', '#dm-sp'].forEach(function (s) { var b = $(s); if (b) b.addEventListener('click', go, true); });
  };
})(window);
