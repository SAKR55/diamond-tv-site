/* اطلب أداة: مطابقة فورية مع الأدوات الموجودة + تقدير توفير الوقت + طلب جاهز. كل شيء في المتصفح، لا يُرسل شيء تلقائيًا. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var WA = '966507844688', MAIL = 'sales@diamond-tv.shop', LS = 'dh-reqs', DR = 'dh-req-draft';
  var touched = {}, state = {};

  var S = window.DHSearch, nz = S.nz, match = S.match;
  /* ---------- رقائق الاختيار ---------- */
  var INS = [['xl', 'ملف Excel / CSV', 'اكسل excel xlsx csv جدول جداول'], ['wd', 'ملف Word', 'ورد word docx مستند'], ['pdf', 'ملف PDF', 'pdf بي دي اف'], ['img', 'صور / لقطات شاشة', 'صور صوره لقطه سكرين'], ['txt', 'نص أكتبه أو ألصقه', 'نص كتابه الصق رساله'], ['num', 'أرقام ومبالغ', 'ارقام رقم مبلغ مبالغ نسبه اسعار'], ['url', 'رابط / موقع', 'رابط موقع url'], ['none', 'لا شيء (أبدأ من الصفر)', 'من الصفر']];
  var OUTS = [['xl', 'ملف Excel', 'اكسل excel xlsx'], ['wd', 'ملف Word', 'ورد word docx'], ['pdf', 'ملف PDF', 'pdf بي دي اف'], ['img', 'صورة / تصميم', 'صوره صور تصميم بنر'], ['txt', 'نص جاهز للنسخ', 'نص رسالة رد صياغه'], ['wa', 'رسائل واتساب', 'واتساب واتس'], ['prt', 'نموذج مطبوع', 'طباعه مطبوع ورقه'], ['num', 'نتيجة حسابية', 'حساب احسب نتيجه رقم']];
  function chipsHtml(arr, g) { return arr.map(function (a) { return '<label class="rq-chip"><input type="checkbox" data-g="' + g + '" value="' + a[0] + '"><span>' + a[1] + '</span></label>'; }).join(''); }
  var EXAMPLES = ['أنسخ أسماء وجوالات العملاء من Excel وأرسل لكل واحد رسالة واتساب مخصصة', 'أحوّل كشف حساب بنكي PDF إلى جدول مصنّف حسب نوع الصرف', 'أحسب ربح كل منتج بعد الشحن وعمولة المنصة والإعلان', 'أرتب جدول دوام الموظفين وأحسب التأخير والإضافي كل شهر', 'أكتب ردًّا جاهزًا لكل نوع شكوى من العملاء بنبرة لطيفة', 'أجهّز عرض سعر لكل عميل من قائمة منتجات ثابتة'];

  /* ---------- حالة النموذج ---------- */
  function read() {
    var g = function (id) { var e = $('#' + id); return e ? e.value : ''; };
    state = {
      task: g('rq-task').trim(), ins: $$('input[data-g=in]:checked').map(function (c) { return c.value; }), outs: $$('input[data-g=out]:checked').map(function (c) { return c.value; }),
      freq: g('rq-freq'), min: +g('rq-min') || 0, ppl: +g('rq-ppl') || 1, pct: +g('rq-pct') || 80, field: g('rq-field'), urg: g('rq-urg'), priv: $('#rq-priv').checked,
      sample: g('rq-sample').trim(), name: g('rq-name').trim(), contact: g('rq-contact').trim()
    };
    return state;
  }
  function label(arr, v) { var r = ''; arr.forEach(function (a) { if (a[0] === v) r = a[1]; }); return r; }
  var FREQ = { many: ['عدة مرات في اليوم', 66], day: ['يوميًا', 22], week: ['أسبوعيًا', 4.3], month: ['شهريًا', 1], once: ['مرة واحدة', 0] };
  function savings(s) {
    var f = FREQ[s.freq] || FREQ.week, perMonth = f[1], total = s.min * s.ppl * s.pct / 100;
    if (!s.min) return null;
    if (!perMonth) return { once: true, hours: total / 60 };
    return { once: false, month: total * perMonth / 60, year: total * perMonth * 12 / 60 };
  }
  function fmt(h) { return h >= 10 ? Math.round(h) : (Math.round(h * 10) / 10); }
  function renderSave() {
    var s = read(), v = savings(s), el = $('#rq-save');
    if (!v) { el.innerHTML = '<b>⏱ كم توفّر؟</b> اكتب عدد الدقائق التي تستغرقها المهمة في كل مرة لنحسب لك التوفير المتوقع.'; return; }
    if (v.once) { el.innerHTML = '<b>⏱ توفير مرة واحدة:</b> نحو ' + fmt(v.hours) + ' ساعة. لمهمة لن تتكرر، الأفضل أداة جاهزة أو بناؤها بنفسك بالذكاء الاصطناعي (القسم 4).'; return; }
    var pr = v.month >= 10 ? ['عالية', 'hi'] : v.month >= 3 ? ['متوسطة', 'md'] : ['خفيفة', 'lo'];
    el.innerHTML = '<b>⏱ توفير متوقع:</b> نحو <b>' + fmt(v.month) + ' ساعة شهريًا</b> (' + fmt(v.year) + ' ساعة سنويًا ≈ ' + fmt(v.year / 8) + ' يوم عمل) إن اختصرت الأداة ' + s.pct + '% من الوقت. <span class="rq-pr ' + pr[1] + '">أولوية ' + pr[0] + '</span>';
  }

  /* ---------- النص الجاهز ---------- */
  function spec() {
    var s = read(), v = savings(s), L = [];
    var t = s.task || '(لم تُكتب المهمة بعد)';
    L.push('طلب أداة — DIAMOND HUB', '', 'المهمة: ' + t);
    if (s.ins.length) L.push('المدخلات: ' + s.ins.map(function (x) { return label(INS, x); }).join('، '));
    if (s.outs.length) L.push('المخرجات المطلوبة: ' + s.outs.map(function (x) { return label(OUTS, x); }).join('، '));
    if (s.sample) L.push('مثال: ' + s.sample);
    if (s.freq) L.push('التكرار: ' + (FREQ[s.freq] || FREQ.week)[0] + (s.min ? ' — ' + s.min + ' دقيقة في كل مرة' : '') + (s.ppl > 1 ? ' — ' + s.ppl + ' أشخاص' : ''));
    if (v && !v.once) L.push('التوفير المتوقع: ≈ ' + fmt(v.month) + ' ساعة شهريًا (' + s.pct + '%)');
    if (s.field) L.push('المجال: ' + s.field);
    if (s.urg) L.push('الاستعجال: ' + s.urg);
    if (s.priv) L.push('الخصوصية: ملفاتي حساسة، أريد أن تعمل الأداة على جهازي دون رفع.');
    if (s.name || s.contact) L.push('', 'للتواصل: ' + [s.name, s.contact].filter(Boolean).join(' — '));
    return L.join('\n');
  }
  function aiPrompt() {
    var s = read();
    var p = 'أنت مطوّر ويب خبير. ابنِ لي أداة في ملف HTML واحد (HTML وCSS وJavaScript دون مكتبات خارجية ودون خادم)، واجهتها عربية من اليمين لليسار وتعمل على الجوال والحاسوب.\n\nالمهمة التي تحلّها الأداة: ' + (s.task || '...');
    if (s.ins.length) p += '\nالمدخلات: ' + s.ins.map(function (x) { return label(INS, x); }).join('، ');
    if (s.outs.length) p += '\nالمخرجات: ' + s.outs.map(function (x) { return label(OUTS, x); }).join('، ');
    if (s.sample) p += '\nمثال على مدخل ومخرج: ' + s.sample;
    p += '\n\nالمتطلبات: زر رئيسي واحد واضح؛ مثال تجريبي يُملأ بنقرة؛ التحقق من المدخلات مع رسائل خطأ مفهومة؛ زر نسخ النتيجة وزر تنزيلها' + (s.priv ? '؛ كل المعالجة داخل المتصفح دون رفع أي ملف' : '') + '؛ تصميم بسيط وسريع. بعد الانتهاء اشرح لي في ثلاثة أسطر كيف أستخدمها وكيف أحفظها.';
    return p;
  }
  function renderOut() {
    var s = read(); $('#rq-spec').value = spec(); $('#rq-prompt').value = aiPrompt(); renderSave();
    var ok = s.task.length >= 8; $$('.rq-act').forEach(function (b) { b.disabled = !ok; });
    try { localStorage.setItem(DR, JSON.stringify(s)); } catch (e) {}
  }

  /* ---------- النتائج المطابقة ---------- */
  function renderMatch() {
    var q = $('#rq-task').value, box = $('#rq-match');
    if (nz(q).length < 4) { box.innerHTML = ''; return; }
    var r = match(q);
    if (!r.length) { box.innerHTML = '<div class="rq-none">لم نجد أداة قريبة من وصفك. أكمل الخطوات التالية لنحوّله إلى طلب جاهز. 👇</div>'; return; }
    var best = r[0].s, head = best >= .5 ? '✅ غالبًا لدينا ما تريده — جرّب هذه قبل أن تنتظر:' : best >= .3 ? '🔎 أدوات قد تحلّ جزءًا من المهمة:' : '🔎 أقرب ما لدينا (تطابق جزئي):';
    box.innerHTML = '<div class="rq-mh">' + head + '</div>' + r.map(function (m) {
      var pc = Math.min(99, Math.round(m.s * 100)), cl = m.s >= .5 ? 'hi' : m.s >= .3 ? 'md' : 'lo';
      return '<a class="rq-m" href="' + m.x.u + '"><span class="rq-mt">' + esc(m.x.t) + '</span><span class="rq-md">' + esc(m.x.d) + '</span><span class="rq-bar ' + cl + '"><i style="width:' + pc + '%"></i></span></a>';
    }).join('');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- اقتراح تلقائي للمدخلات والمخرجات والتكرار ---------- */
  function words(m, txt) { var n = ' ' + nz(txt) + ' '; return m.some(function (w) { return n.indexOf(' ' + w + ' ') >= 0 || (w.length > 3 && n.indexOf(w) >= 0); }); }
  function autoFill() {
    var txt = $('#rq-task').value, n = nz(txt), parts = n.split(/ الي | ل | يصير | بحيث /), L = parts[0], Rr = parts.length > 1 ? parts.slice(1).join(' ') : '';
    if (!touched.in) INS.forEach(function (a) { var c = $('input[data-g=in][value=' + a[0] + ']'); if (c && a[0] !== 'none') c.checked = words(a[2].split(' '), L); });
    if (!touched.out) OUTS.forEach(function (a) { var c = $('input[data-g=out][value=' + a[0] + ']'); if (c) c.checked = !!Rr && words(a[2].split(' '), Rr); });
    if (!touched.freq) { var f = /كل يوم|يوميا|يومي/.test(n) ? 'day' : /اسبوع/.test(n) ? 'week' : /شهر/.test(n) ? 'month' : ''; if (f) $('#rq-freq').value = f; }
    if (!touched.min) { var m = n.match(/(\d+)\s*(دقيقه|دقايق|دقائق|ساعه|ساعات)/); if (m) $('#rq-min').value = /ساع/.test(m[2]) ? +m[1] * 60 : +m[1]; }
  }

  /* ---------- حفظ وإرسال ---------- */
  function hist() { try { return JSON.parse(localStorage.getItem(LS) || '[]'); } catch (e) { return []; } }
  function saveReq() {
    var s = read(); if (s.task.length < 8) return;
    var h = hist().filter(function (x) { return x.task !== s.task; }); h.unshift({ id: Date.now(), task: s.task, data: s, text: spec() }); h = h.slice(0, 20);
    try { localStorage.setItem(LS, JSON.stringify(h)); } catch (e) {} renderHist();
  }
  function renderHist() {
    var h = hist(), el = $('#rq-hist'); if (!h.length) { el.innerHTML = '<p class="rq-mut">لا طلبات محفوظة بعد على هذا الجهاز.</p>'; return; }
    el.innerHTML = h.map(function (x) { return '<div class="rq-h" data-id="' + x.id + '"><span>' + esc(x.task.slice(0, 90)) + '</span><span><button type="button" data-a="load">فتح</button><button type="button" data-a="cp">نسخ</button><button type="button" data-a="del">حذف</button></span></div>'; }).join('');
  }
  function toast(m) { var t = $('#rq-toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('on'); }, 2200); }
  function copy(txt, ok) { (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast(ok || 'تم النسخ'); }, function () { var a = document.createElement('textarea'); a.value = txt; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(ok || 'تم النسخ'); } catch (e) {} a.remove(); }); }
  function link() { var s = read(); try { return location.origin + location.pathname + '#r=' + btoa(unescape(encodeURIComponent(JSON.stringify(s)))); } catch (e) { return location.href; } }
  function apply(s) {
    if (!s) return; var set = function (id, v) { var e = $('#' + id); if (e && v != null) e.value = v; };
    set('rq-task', s.task); set('rq-freq', s.freq); set('rq-min', s.min || ''); set('rq-ppl', s.ppl || 1); set('rq-pct', s.pct || 80); set('rq-field', s.field); set('rq-urg', s.urg); set('rq-sample', s.sample); set('rq-name', s.name); set('rq-contact', s.contact);
    $('#rq-priv').checked = !!s.priv;
    $$('input[data-g=in]').forEach(function (c) { c.checked = (s.ins || []).indexOf(c.value) >= 0; }); $$('input[data-g=out]').forEach(function (c) { c.checked = (s.outs || []).indexOf(c.value) >= 0; });
    if ((s.ins || []).length) touched.in = 1; if ((s.outs || []).length) touched.out = 1; if (s.min) touched.min = 1; $('#rq-pctv').textContent = $('#rq-pct').value + '%';
  }

  function init() {
    $('#rq-in').innerHTML = chipsHtml(INS, 'in'); $('#rq-out').innerHTML = chipsHtml(OUTS, 'out');
    $('#rq-ex').innerHTML = '<span class="rq-mut">أمثلة بنقرة:</span>' + EXAMPLES.map(function (e) { return '<button type="button" class="rq-ex">' + e + '</button>'; }).join('');
    $('#rq-ex').addEventListener('click', function (ev) { var b = ev.target.closest('.rq-ex'); if (!b) return; $('#rq-task').value = b.textContent; all(); $('#rq-task').focus(); });
    $('#rq-in').addEventListener('change', function () { touched.in = 1; all(true); }); $('#rq-out').addEventListener('change', function () { touched.out = 1; all(true); });
    $('#rq-freq').addEventListener('change', function () { touched.freq = 1; }); $('#rq-min').addEventListener('input', function () { touched.min = 1; });
    $('#rq-pct').addEventListener('input', function () { $('#rq-pctv').textContent = this.value + '%'; });
    function all(skipAuto) { if (!skipAuto) autoFill(); renderMatch(); renderOut(); }
    var tm; $('#rq-task').addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(all, 200); });
    $$('#s2 input,#s2 select,#s2 textarea').forEach(function (e) { e.addEventListener('input', function () { renderOut(); }); e.addEventListener('change', function () { renderOut(); }); });
    $('#rq-task').addEventListener('keydown', function (ev) { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { $('#s2').scrollIntoView({ behavior: 'smooth' }); } });
    /* صوت */
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = $('#rq-mic');
    if (!SR) mic.style.display = 'none'; else mic.onclick = function () { var r = new SR(); r.lang = 'ar-SA'; r.interimResults = false; mic.classList.add('on'); r.onresult = function (e) { var t = e.results[0][0].transcript; var ta = $('#rq-task'); ta.value = (ta.value ? ta.value + ' ' : '') + t; all(); }; r.onend = function () { mic.classList.remove('on'); }; r.onerror = function () { mic.classList.remove('on'); toast('تعذّر الإملاء الصوتي'); }; try { r.start(); } catch (e) { mic.classList.remove('on'); } };
    /* أزرار الإرسال */
    $('#rq-wa').onclick = function () { saveReq(); window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(spec()), '_blank', 'noopener'); };
    $('#rq-mail').onclick = function () { saveReq(); var t = read().task; location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('طلب أداة: ' + t.slice(0, 60)) + '&body=' + encodeURIComponent(spec()); };
    $('#rq-cp').onclick = function () { saveReq(); copy(spec(), 'تم نسخ الطلب'); };
    $('#rq-lk').onclick = function () { saveReq(); copy(link(), 'تم نسخ رابط الطلب'); };
    $('#rq-sh').onclick = function () { saveReq(); if (navigator.share) navigator.share({ title: 'طلب أداة', text: spec(), url: link() }).catch(function () {}); else copy(spec(), 'تم نسخ الطلب'); };
    if (!navigator.share) $('#rq-sh').style.display = 'none';
    $('#rq-cpai').onclick = function () { copy($('#rq-prompt').value, 'تم نسخ التعليمات — الصقها في Claude أو ChatGPT'); };
    $('#rq-hist').addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return; var id = +b.closest('.rq-h').dataset.id, h = hist(), x = h.filter(function (y) { return y.id === id; })[0]; if (!x) return;
      if (b.dataset.a === 'del') { try { localStorage.setItem(LS, JSON.stringify(h.filter(function (y) { return y.id !== id; }))); } catch (e) {} renderHist(); }
      else if (b.dataset.a === 'cp') copy(x.text, 'تم نسخ الطلب'); else { apply(x.data); all(true); scrollTo({ top: 0, behavior: 'smooth' }); }
    });
    /* استعادة: رابط مشارك ← ?q= ← مسودة */
    var m = location.hash.match(/#r=([^&]+)/), q = new URLSearchParams(location.search).get('q'), done = false;
    if (m) { try { apply(JSON.parse(decodeURIComponent(escape(atob(m[1]))))); done = true; } catch (e) {} }
    if (!done && q) { $('#rq-task').value = q.slice(0, 400); done = true; autoFill(); }
    if (!done) { try { var d = JSON.parse(localStorage.getItem(DR) || 'null'); if (d && d.task) apply(d); } catch (e) {} }
    renderHist(); renderMatch(); renderOut();
    S.load().then(function () { renderMatch(); }).catch(function () {});
    window.__rq = { match: match, spec: spec, savings: function () { return savings(read()); }, ready: function () { return S.ready(); } };
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
