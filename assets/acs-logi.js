/* DIAMOND Accounting System — logistics engine (Odoo-style: warehouses, locations, transfers, SO/PO stages) */
(function (g) {
  'use strict';
  var A = g.ACS;
  function S() { return A.S; }
  function ens() { var s = S(); if (!s.whs || !s.whs.length) s.whs = [{ id: 'wh1', n: 'المستودع الرئيسي', c: 'WH' }]; if (!s.locs || !s.locs.length) s.locs = [{ id: 'l1', wh: 'wh1', n: 'المخزون' }]; if (!s.picks) s.picks = []; if (!s.plists) s.plists = []; if (!s.reps) s.reps = []; return s; }
  A.logiEnsure = ens;
  var VIRT = { vend: ['المورّدون', 'Vendors'], cust: ['العملاء', 'Customers'], loss: ['فقد / تسوية جرد', 'Inventory loss / adjustment'], prod: ['الإنتاج', 'Production'] };
  A.isVirt = function (id) { return !!VIRT[id]; };
  A.defLoc = function () { return ens().locs[0].id; };
  A.loc = function (id) { return ens().locs.find(function (l) { return l.id === id; }); };
  A.locName = function (id) { if (VIRT[id]) return VIRT[id][A.L === 'en' ? 1 : 0]; var l = A.loc(id); if (!l) return '—'; var w = S().whs.find(function (x) { return x.id === l.wh; }); return (w ? w.c : '') + '/' + l.n; };
  var PRE = { in: 'IN/', out: 'OUT/', int: 'INT/', adj: 'ADJ/' };
  A.pickNo = function (type) { return A.nextNo('pk' + type, (ens().whs[0].c || 'WH') + '/' + PRE[type]); };
  A.pick = function (id) { return ens().picks.find(function (p) { return p.id === id; }); };
  /* effective state: a not-done transfer of a cancelled order is cancelled */
  A.pickSt = function (p) { if (p.st === 'done' || p.st === 'cancel') return p.st; var d = p.origin ? A.S.docs.find(function (x) { return x.id === p.origin; }) : null; return d && d.cancel ? 'cancel' : p.st; };
  A.mkPick = function (o) {
    var p = { id: A.uid(), no: A.pickNo(o.type), type: o.type, st: o.st || 'ready', d: o.d || A.today(), party: o.party || '', origin: o.origin || '', from: o.from, to: o.to, lines: o.lines || [], carrier: o.carrier || '', track: o.track || '', addr: o.addr || '', back: o.back || '', ret: o.ret || '', note: o.note || '' };
    ens().picks.push(p); return p;
  };
  function stockable(l) { return l.item && +l.q > 0; }
  A.docPick = function (d) {
    var lines = []; d.items.forEach(function (l, i) { if (stockable(l)) lines.push({ item: l.item, n: l.n || '', q: +l.q, dq: 0, sl: i }); });
    if (!lines.length) return null;
    var p = d.party && A.party(d.party) || {};
    return d.type === 'so'
      ? A.mkPick({ type: 'out', party: d.party, origin: d.id, from: A.defLoc(), to: 'cust', lines: lines, d: d.del || d.d, addr: d.addr || p.addr || '', carrier: d.carrier || '' })
      : A.mkPick({ type: 'in', party: d.party, origin: d.id, from: 'vend', to: A.defLoc(), lines: lines, d: d.del || d.d });
  };
  A.confirmOrder = function (d) { if (d.conf) return null; d.conf = true; var p = A.docPick(d); A.docLog && A.docLog(d, (A.L === 'en' ? 'Confirmed' : 'تم التأكيد') + (p ? ' → ' + p.no : '')); A.mutate('confirm ' + d.no); return p; };
  A.pickDone = function (p) { return p.type === 'adj' ? 1 : 0; };
  A.validatePick = function (id, dqs, back, lots) {
    var p = A.pick(id); if (!p || p.st === 'done' || p.st === 'cancel') throw new Error('x');
    var rest = [];
    p.lines.forEach(function (l, i) { var q = Math.max(0, +dqs[i] || 0); l.dq = q; var it = A.S.items.find(function (x) { return x.id === l.item; }) || {}, lt = lots && lots[i] || []; if (it.track && q > 0) { var sm = lt.reduce(function (a, z) { return a + z.q; }, 0); if (Math.abs(sm - q) > 1e-9) throw new Error((A.L === 'en' ? 'Lot/serial quantities must equal done qty for ' : 'كميات الدفعات/التسلسل يجب أن تساوي المنجز للصنف ') + (it.n || '')); if (it.track === 'sn' && lt.some(function (z) { return z.q !== 1; })) throw new Error(A.L === 'en' ? 'Serial numbers are one per unit' : 'الرقم التسلسلي لكل وحدة مرة واحدة'); l.lots = lt; } else l.lots = undefined; if (q < l.q - 1e-9) rest.push({ item: l.item, n: l.n, q: l.q - q, dq: 0, sl: l.sl }); });
    if (p.lines.every(function (l) { return !l.dq; })) throw new Error(A.L === 'en' ? 'Enter at least one done quantity' : 'أدخل كمية منجزة واحدة على الأقل');
    p.st = 'done'; p.dd = A.today(); var b = null;
    if (rest.length && back) b = A.mkPick({ type: p.type, party: p.party, origin: p.origin, from: p.from, to: p.to, lines: rest, d: p.d, addr: p.addr, carrier: p.carrier, back: p.id });
    var d = p.origin && A.S.docs.find(function (x) { return x.id === p.origin; }); if (d && A.docLog) A.docLog(d, (A.L === 'en' ? 'Validated ' : 'اعتماد ') + p.no);
    A.mutate('validate ' + p.no); return b;
  };
  A.returnPick = function (id) {
    var p = A.pick(id), lines = p.lines.filter(function (l) { return l.dq > 0; }).map(function (l) { return { item: l.item, n: l.n, q: l.dq, dq: 0, sl: l.sl, lots: l.lots ? JSON.parse(JSON.stringify(l.lots)) : undefined }; });
    var r = A.mkPick({ type: p.type === 'out' ? 'in' : 'out', party: p.party, origin: p.origin, from: p.to, to: p.from, lines: lines, ret: p.id, note: (A.L === 'en' ? 'Return of ' : 'مرتجع ') + p.no });
    A.mutate('return ' + p.no); return r;
  };
  /* quantity per location from validated transfers */
  A.locStock = function () {
    var R = {}; function add(loc, it, q) { if (A.isVirt(loc)) return; (R[loc] = R[loc] || {})[it] = ((R[loc] || {})[it] || 0) + q; }
    ens().picks.forEach(function (p) { if (p.st !== 'done') return; p.lines.forEach(function (l) { if (!l.dq) return; add(p.from, l.item, -l.dq); add(p.to, l.item, l.dq); }); });
    return R;
  };
  /* lot / serial stock: {item:{lot:{loc:qty}}} from validated transfers */
  A.lotStock = function () {
    var R = {}; function add(loc, it, lot, q) { if (A.isVirt(loc)) return; var a = R[it] = R[it] || {}, b = a[lot] = a[lot] || {}; b[loc] = (b[loc] || 0) + q; }
    ens().picks.forEach(function (p) { if (p.st !== 'done') return; p.lines.forEach(function (l) { (l.lots || []).forEach(function (z) { add(p.from, l.item, z.lot, -z.q); add(p.to, l.item, z.lot, z.q); }); }); }); return R;
  };
  A.onHand = function (item) { var t = 0, R = A.locStock(); Object.keys(R).forEach(function (k) { t += R[k][item] || 0; }); return t; };
  /* delivered/received qty per order line (returns subtract) */
  A.doneQty = function (d, idx) {
    var t = 0, ret = d.type === 'so' ? 'in' : 'out', main = d.type === 'so' ? 'out' : 'in';
    ens().picks.forEach(function (p) { if (p.origin !== d.id || p.st !== 'done') return; p.lines.forEach(function (l) { if (l.sl !== idx) return; if (p.type === main && !p.ret) t += l.dq; else if (p.type === ret && p.ret) t -= l.dq; }); });
    return t;
  };
  A.billedQty = function (d, idx) {
    var t = 0, ty = d.type === 'so' ? 'inv' : 'bill';
    S().docs.forEach(function (x) { if (x.type === ty && x.fromQ === d.id && !x.cancel) x.items.forEach(function (l) { if (l.sl === idx) t += +l.q || 0; }); });
    return t;
  };
  A.orderProg = function (d) {
    var ord = 0, dn = 0, ordAll = 0, bl = 0;
    d.items.forEach(function (l, i) { var q = +l.q || 0; ordAll += q; bl += Math.min(q, A.billedQty(d, i)); if (stockable(l)) { ord += q; dn += Math.min(q, Math.max(0, A.doneQty(d, i))); } });
    return { ord: ord, dn: dn, ordAll: ordAll, bl: bl, dp: ord ? dn / ord : 1, bp: ordAll ? bl / ordAll : 0, stock: ord > 0 };
  };
  A.orderPicks = function (d) { return ens().picks.filter(function (p) { return p.origin === d.id; }); };
  /* lines still to invoice/bill; policy 'del' = delivered/received qty only */
  A.remLines = function (d, pol) {
    var out = []; d.items.forEach(function (l, i) {
      var q = +l.q || 0, cap = (pol === 'del' && stockable(l)) ? Math.max(0, A.doneQty(d, i)) : q, rem = cap - A.billedQty(d, i);
      if (rem > 1e-9) { var o = JSON.parse(JSON.stringify(l)); o.q = rem; o.sl = i; out.push(o); }
    }); return out;
  };
  A.fullyBilled = function (d) { return d.items.every(function (l, i) { return A.billedQty(d, i) >= (+l.q || 0) - 1e-9; }); };
  /* forecast = on hand + incoming - outgoing */
  A.forecast = function (item) {
    var f = A.onHand(item); ens().picks.forEach(function (p) { if (A.pickSt(p) !== 'ready' && A.pickSt(p) !== 'draft') return; p.lines.forEach(function (l) { if (l.item !== item) return; if (p.type === 'in') f += l.q; else if (p.type === 'out') f -= l.q; }); }); return f;
  };
})(window);
