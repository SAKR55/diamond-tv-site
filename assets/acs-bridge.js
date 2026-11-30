/* جسر النظام المحاسبي: يضيف زر «أرسل للنظام المحاسبي» لأدوات الموقع المحاسبية */
(function () {
  var path = location.pathname, embed = /[?&]embed=1/.test(location.search), tool = (path.match(/\/tools\/([^\/]+)\//) || [])[1] || '';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } }
  function v(id) { var e = document.getElementById(id); return e ? e.value : ''; }
  var BUILD = {
    'quotation-maker': function () {
      var ty = v('qtype'), map = { q: 'qt', p: 'qt', i: 'inv', o: 'bill', n: 'cn' }, items = (window.IT || []).filter(function (r) { return r.n || r.p; });
      if (!items.length) return null; return { kind: 'doc', docType: map[ty] || 'qt', party: v('qc'), items: items.map(function (r) { return { n: r.n, q: +r.q || 1, p: +r.p || 0 }; }), vr: +v('qvat') || 0, d: (v('qd') || '').slice(0, 10), note: v('qnote'), ref: v('qn') };
    },
    'receipt-payment-voucher': function () {
      var amt = +v('va') || 0; if (!(amt > 0)) return null; return { kind: 'voucher', type: v('vt') === 'p' ? 'pay' : 'rec', party: v('vw'), amt: amt, desc: v('vp'), d: v('vd'), ref: v('vn') };
    },
    'payroll-calculator-saudi': function () {
      var E = window.E || []; if (!E.length) return null; return { kind: 'payroll', emps: E.map(function (e) { return { n: e.n, b: +e.b || 0, h: +e.h || 0, al: (+e.h || 0) + (+e.o || 0), dd: +e.d || 0, ins: e.s ? 1 : 0 }; }) };
    },
    'depreciation-calculator': function () {
      var c = +v('co') || 0; if (!(c > 0)) return null; return { kind: 'asset', n: v('nm'), cost: c, salv: +v('sv') || 0, life: +v('lf') || 5 };
    }
  };
  var fn = BUILD[tool]; if (!fn) return;
  function toast(t) { var e = document.createElement('div'); e.textContent = t; e.style.cssText = 'position:fixed;bottom:70px;left:50%;transform:translateX(-50%);background:#14213d;color:#fff;padding:9px 18px;border-radius:12px;z-index:99999;font:600 14px Cairo,sans-serif'; document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }
  var bar = document.createElement('div'); bar.setAttribute('dir', 'rtl'); bar.style.cssText = 'position:fixed;bottom:14px;inset-inline-start:14px;z-index:9999;display:flex;gap:6px;align-items:center;font:600 13px Cairo,sans-serif';
  var b = document.createElement('button'); b.type = 'button'; b.textContent = '💎 أرسل للنظام المحاسبي'; b.style.cssText = 'background:#2563eb;color:#fff;border:0;border-radius:99px;padding:9px 16px;cursor:pointer;font:inherit;box-shadow:0 4px 14px rgba(0,0,0,.25)';
  b.onclick = function () {
    var x; try { x = fn(); } catch (e) { x = null; } if (!x) return toast('أكمل بيانات الأداة أولًا');
    var q = []; try { q = JSON.parse(ls('acs:inbox') || '[]'); } catch (e) { } q.push(x); ls('acs:inbox', JSON.stringify(q));
    toast('✓ أُرسل — افتح النظام المحاسبي واعتمده'); try { if (embed && parent !== window) parent.postMessage({ acs: 'inbox' }, '*'); } catch (e) { }
  };
  bar.appendChild(b);
  if (!embed) { var a = document.createElement('a'); a.href = '/tools/accounting-system/#tools'; a.textContent = 'فتح النظام'; a.style.cssText = 'background:#fff;color:#14213d;border-radius:99px;padding:9px 14px;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.2);font:inherit'; bar.appendChild(a); }
  function add() { document.body.appendChild(bar); } if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
