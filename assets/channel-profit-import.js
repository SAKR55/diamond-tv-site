(function () {
  'use strict';
  const field = document.getElementById('rows');
  if (!field || !field.parentElement || !document.getElementById('form')) return;
  const wrap = document.createElement('div');
  wrap.className = 'note';
  wrap.style.cssText = 'margin:10px 0;padding:16px';
  wrap.innerHTML = '<b>📥 استيراد ملف المبيعات</b><p>اختر CSV أو TSV. إذا كان الملف بصيغة Excel، احفظ نسخة CSV أولًا. تتم القراءة والحساب على جهازك.</p><label class="btn btn-s" style="cursor:pointer">اختيار ملف<input id="cpi-file" type="file" accept=".csv,.tsv,text/csv,text/tab-separated-values" hidden></label><div id="cpi-map" style="display:none;margin-top:12px"></div><div id="cpi-msg" role="status" style="margin-top:8px"></div>';
  field.parentElement.appendChild(wrap);
  const $ = (id) => document.getElementById(id);
  const norm = (s) => String(s || '').toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').trim();
  function parse(text) {
    const first = text.split(/\r?\n/)[0] || '';
    const delim = (first.match(/\t/g) || []).length > (first.match(/;/g) || []).length && (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? '\t' : ((first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',');
    const out = []; let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (c === '"') { if (quoted && text[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
      else if (!quoted && c === delim) { row.push(cell); cell = ''; }
      else if (!quoted && (c === '\n' || c === '\r')) { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); if (row.some(x => String(x).trim())) out.push(row); row = []; cell = ''; }
      else cell += c;
    }
    row.push(cell); if (row.some(x => String(x).trim())) out.push(row);
    return out;
  }
  function num(x) {
    const s = String(x == null ? '' : x).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٬,\s]/g, '').replace(/٫/g, '.').replace(/[^0-9.+-]/g, '');
    const n = Number(s); return Number.isFinite(n) ? n : 0;
  }
  let matrix = [], headers = [];
  const guess = {
    channel: ['قناة', 'منصة', 'متجر', 'channel', 'marketplace'], orders: ['طلبات', 'كمية', 'عدد', 'orders', 'quantity', 'units'], revenue: ['ايراد', 'مبيعات', 'اجمالي البيع', 'revenue', 'sales', 'total'], cost: ['تكلفة المنتجات', 'تكلفة المنتج', 'تكلفة البضاعة', 'cost of goods', 'product cost', 'cogs'], fees: ['رسوم', 'عمولة', 'fees', 'commission'], ads: ['اعلان', 'اعلانات', 'تسويق', 'ads', 'advertising'], returns: ['مرتجع', 'تكلفة الارجاع', 'خسائر المرتجعات', 'return cost', 'returns cost']
  };
  const labels = {channel:'قناة البيع',orders:'عدد الطلبات',revenue:'الإيراد أو المبيعات',cost:'تكلفة المنتجات',fees:'الرسوم والعمولات',ads:'الإنفاق الإعلاني',returns:'تكلفة المرتجعات'};
  $('cpi-file').addEventListener('change', e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        matrix = parse(String(reader.result || '').replace(/^\uFEFF/, ''));
        if (matrix.length < 2) throw new Error('الملف لا يحتوي على صفوف بيانات كافية.');
        headers = matrix[0].map((h, i) => String(h || '').trim() || ('عمود ' + (i + 1)));
        renderMap(); $('cpi-msg').textContent = 'تمت قراءة ' + (matrix.length - 1) + ' صفًا. راجع مطابقة الأعمدة ثم أنشئ المقارنة.';
      } catch (err) { $('cpi-msg').textContent = err.message || 'تعذر قراءة الملف.'; }
    };
    reader.onerror = () => { $('cpi-msg').textContent = 'تعذر فتح الملف. جرّب حفظه بصيغة CSV UTF-8.'; };
    reader.readAsText(file, 'UTF-8');
  });
  function renderMap() {
    const map = $('cpi-map'); map.style.display = 'block';
    map.innerHTML = '<div class="row2">' + Object.keys(labels).map(key => {
      const hints = guess[key], idx = headers.findIndex(h => hints.some(x => norm(h).includes(norm(x))));
      return '<label class="field">' + labels[key] + '<select data-col="' + key + '"><option value="">— اختر عمودًا —</option>' + headers.map((h, i) => '<option value="' + i + '"' + (i === idx ? ' selected' : '') + '>' + h.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</option>').join('') + '</select></label>';
    }).join('') + '</div><button type="button" id="cpi-apply" class="btn btn-g">تحليل ومقارنة القنوات</button>';
    $('cpi-apply').onclick = apply;
  }
  function apply() {
    const ix = {}; document.querySelectorAll('#cpi-map [data-col]').forEach(el => ix[el.dataset.col] = el.value === '' ? -1 : Number(el.value));
    if (ix.channel < 0 || ix.revenue < 0) { $('cpi-msg').textContent = 'حدد عمود قناة البيع وعمود الإيراد على الأقل.'; return; }
    const agg = {};
    matrix.slice(1).forEach(row => {
      const channel = String(row[ix.channel] || '').trim(); if (!channel) return;
      if (!agg[channel]) agg[channel] = {orders:0,revenue:0,cost:0,fees:0,ads:0,returns:0};
      const a = agg[channel], val = key => ix[key] < 0 ? 0 : num(row[ix[key]]);
      a.orders += val('orders'); a.revenue += val('revenue'); a.cost += val('cost'); a.fees += val('fees'); a.ads += val('ads'); a.returns += val('returns');
    });
    const rows = Object.entries(agg).map(([channel,x]) => [channel,x.orders,x.revenue,x.cost,x.fees,x.ads,x.returns].join(' | '));
    if (!rows.length) { $('cpi-msg').textContent = 'لم أجد قنوات بيع في العمود المحدد.'; return; }
    field.value = rows.join('\n'); field.dispatchEvent(new Event('input', {bubbles:true}));
    $('cpi-msg').textContent = 'تم تجميع ' + rows.length + ' قنوات. راجع البيانات ثم اضغط «احسب» لرؤية النتائج.';
    const calc = document.getElementById('gocalc'); if (calc) calc.click();
  }
})();
