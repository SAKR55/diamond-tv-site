/* شريط الأوامر في وورد ذكي: اكتب ما تريد بالعربي فيُنفَّذ على النص المحدد أو على المستند كله. (Ctrl+K) */
(function () {
  var W, inp, msg, chips;
  var EX = ['اجعل النص عريضًا', 'عنوان رئيسي', 'عنوان فرعي', 'فقرة عادية', 'وسّط النص', 'ضبط الفقرة من الطرفين', 'كبّر الخط', 'حجم الخط 18', 'الخط Cairo', 'لون الخط أحمر', 'ظلّل بالأصفر', 'قائمة نقطية', 'قائمة مرقمة',
    'أدرج فهرس المحتويات', 'أدرج فاصل صفحة', 'أدرج سطر توقيع', 'أدرج صفحة غلاف', 'أضف علامة مائية', 'أدرج جدولًا', 'مربع ملاحظة', 'مربع تنبيه', 'مربع نصيحة', 'نظّف المسافات الزائدة', 'اضبط الترقيم العربي', 'احذف الفقرات المكررة',
    'رتّب الفقرات أبجديًا', 'رقّم الفقرات', 'استبدل «كلمة» بـ «أخرى»', 'تفقيط 12500', 'لخّص النص', 'افحص المستند', 'كثافة الكلمات', 'أرقام عربية', 'أرقام إنجليزية', 'احذف التشكيل', 'عمودان', 'ثيم رسمي', 'تباعد الأسطر 1.5', 'احفظ كملف docx', 'طباعة PDF', 'تراجع'];
  function nz(s) { return String(s || '').toLowerCase().replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[«»"“”'‘’]/g, ' ').replace(/[؟?!،,؛]/g, ' ').replace(/\s+/g, ' ').trim(); }
  var C = { احمر: '#dc2626', حمراء: '#dc2626', اخضر: '#16a34a', خضراء: '#16a34a', اصفر: '#fde047', صفراء: '#fde047', ازرق: '#2563eb', زرقاء: '#2563eb', برتقالي: '#ea580c', بنفسجي: '#7c3aed', وردي: '#db2777', رمادي: '#6b7280', اسود: '#000000', سوداء: '#000000', ابيض: '#ffffff', بيضاء: '#ffffff' };
  var HL = { احمر: '#fecaca', حمراء: '#fecaca', اخضر: '#bbf7d0', خضراء: '#bbf7d0', اصفر: '#fef08a', صفراء: '#fef08a', ازرق: '#bfdbfe', زرقاء: '#bfdbfe', برتقالي: '#fed7aa', بنفسجي: '#ddd6fe', وردي: '#fbcfe8', رمادي: '#e5e7eb' };
  var FONTS = { كايرو: 'Cairo', cairo: 'Cairo', تاهوما: 'Tahoma', tahoma: 'Tahoma', اريال: 'Arial', arial: 'Arial', تايمز: 'Times New Roman', times: 'Times New Roman', 'تقليدي': 'Traditional Arabic', مجله: 'Sakkal Majalla', كوريير: 'Courier New' };
  function openPanel(tab) { var sm = document.getElementById('smart'); if (sm) sm.classList.add('open'); var b = document.querySelector('.smtab[data-p=' + tab + ']'); if (b) b.click(); }
  function click(id) { var e = document.getElementById(id); if (e) { e.click(); return true; } return false; }
  function has(t, re) { return re.test(t); }
  function tokOf(t, map) { var k = null; t.split(' ').forEach(function (w) { if (k !== null) return; [w, w.replace(/^(وال|بال|ال|و|ب)/, '')].forEach(function (x) { if (k === null && map[x] !== undefined) k = x; }); }); return k; }

  function run(raw) {
    var t = nz(raw); if (!t) return ''; var toks = t.split(' '), n = (t.match(/(\d+(?:\.\d+)?)/) || [])[1];
    var did = [];
    /* استبدال */
    var rep = String(raw).match(/استبدل\s*[«"“]?(.+?)[»"”]?\s+ب[ـ]?\s*[«"“]?(.+?)[»"”]?\s*$/);
    if (rep) { W.act('find'); var fq = document.getElementById('fq'), fr = document.getElementById('fr'); if (fq && fr) { fq.value = rep[1].trim(); fr.value = rep[2].trim(); fq.dispatchEvent(new Event('input')); if (click('fra')) return 'استُبدلت «' + rep[1].trim() + '» بـ «' + rep[2].trim() + '»'; } }
    /* تفقيط */
    if (/(تفقيط|فقط)/.test(t) && n) { openPanel('w4'); var a = document.getElementById('amt'); if (a) { a.value = n; click('amtin'); return 'أُدرج التفقيط'; } }
    /* أنماط الفقرة */
    if (/(عنوان رئيسي|عنوان 1|h1)/.test(t)) { W.cmd('formatBlock', '<h1>'); return 'عنوان رئيسي' }
    if (/(عنوان فرعي|عنوان 2|h2)/.test(t)) { W.cmd('formatBlock', '<h2>'); return 'عنوان فرعي' }
    if (/(عنوان 3|h3)/.test(t)) { W.cmd('formatBlock', '<h3>'); return 'عنوان 3' }
    if (/(فقره عاديه|نص عادي|فقره عاديه)/.test(t)) { W.cmd('formatBlock', '<p>'); return 'فقرة عادية' }
    if (/^اقتباس$|حول.*اقتباس/.test(t)) { W.cmd('formatBlock', '<blockquote>'); return 'اقتباس' }
    /* مربعات وأدوات نصية بعمليات المحرر */
    var WX = [[/مربع ملاحظه/, 'note'], [/مربع تنبيه/, 'warn'], [/مربع نصيحه/, 'tip'], [/(نظف|نظّف).*(مسافات)|(مسافات).*(زائده)/, 'clean'], [/(الترقيم العربي|ضبط الترقيم|علامات الترقيم)/, 'quotes'], [/(رتب|فرز).*(فقرات)/, 'sortl'],
      [/(احذف|ازل).*(مكرر).*(فقرات)|(احذف|ازل).*(فقرات).*(مكرر)|احذف الفقرات المكرره/, 'uniql'], [/(اعكس).*(فقرات)/, 'revl'], [/(رقم|ترقيم).*(الفقرات)/, 'numl'], [/نقاط.*فقرات|فقرات.*نقاط/, 'bull'], [/قائمه مهام/, 'chk'], [/(كثافه|تكرار) الكلمات/, 'freq'],
      [/نص تجريبي|lorem/, 'lorem'], [/(خط فاصل زخرفي|فاصل زخرفي)/, 'sep'], [/(خانه|خانات) توقيع/, 'sign'], [/(هجري.*ميلادي)/, 'dates'], [/مسافه بادئه/, 'indent'], [/مسافه بين الفقرات/, 'spc'], [/(markdown|ماركداون)/, 'md'], [/(ازل|الغ).*(تظليل)/, 'emptyhl']];
    for (var i = 0; i < WX.length; i++) if (WX[i][0].test(t)) { if (WX[i][1] === 'freq') openPanel('w7'); W.wxOp(WX[i][1]); return 'نُفّذ'; }
    var WY = [[/(صفحه غلاف|غلاف)/, 'cover'], [/علامه مائيه/, 'wm'], [/(اطار|حدود).*(الصفحه)/, 'bdr'], [/(حاشيه)/, 'fn'], [/(تعليق).*(شكل|صوره)/, 'capf'], [/(تعليق).*(جدول)/, 'capt'], [/مرجع apa|apa/, 'apa'], [/مرجع mla|mla/, 'mla'], [/مربع نص/, 'tbox'], [/(عمودان|عمودين)/, 'c2'], [/(3 اعمده|ثلاثه اعمده)/, 'c3'], [/(عمود واحد)/, 'c1'],
      [/(ثيم|نمط).*(بنفسجي|عصري)/, 'th1'], [/(ثيم|نمط).*(رسمي|كلاسيكي)/, 'th2'], [/(ثيم|نمط).*(اخضر|مهني)/, 'th3'], [/(ثيم|نمط).*(ازرق|اكاديمي)/, 'th4'], [/(جدول مخطط|جدول جاهز)/, 'tz'], [/(رأس|راس) داكن/, 'td'], [/(جدول).*(بلا حدود)/, 'tb'], [/(كسر)/, 'eqf'], [/(جذر)/, 'eqs'], [/(انتاج|ولد).*(نسخه).*(صف)|دمج المراسلات/, 'mm']];
    for (i = 0; i < WY.length; i++) if (WY[i][0].test(t)) { W.wyOp(WY[i][1]); return 'نُفّذ'; }
    /* أدوات اللوحة */
    if (/(لخص|تلخيص)/.test(t)) { openPanel('w3'); click('sumgo'); return 'التلخيص في اللوحة الجانبية'; }
    if (/(افحص|فحص).*(مستند|نص)|مدقق/.test(t)) { openPanel('w2'); click('cknow'); return 'الفحص في اللوحة الجانبية'; }
    if (/(حلل|تحليل).*(نص|مستند)|قراءه|وقت القراءه/.test(t)) { openPanel('w3'); click('rdgo'); return 'تحليل النص في اللوحة الجانبية'; }
    if (/(فهرس|محتويات)/.test(t)) { click('tocbtn'); return 'أُدرج فهرس المحتويات'; }
    if (/(فاصل صفحه|صفحه جديده)/.test(t)) { click('pgbr'); return 'أُدرج فاصل صفحة'; }
    if (/(سطر توقيع|توقيع)/.test(t)) { click('sigb'); return 'أُدرج سطر التوقيع'; }
    if (/(ترقيم الصفحات|رقم الصفحه|ارقام الصفحات)/.test(t)) { var pg = document.getElementById('pgn'); if (pg) { pg.checked = !pg.checked; pg.dispatchEvent(new Event('change')); return pg.checked ? 'فُعّل ترقيم الصفحات' : 'أُلغي ترقيم الصفحات'; } }
    if (/(ارقام).*(عربي|هندي)|ترقيم هندي/.test(t)) { click('chi'); return 'حُوّلت الأرقام إلى هندية'; }
    if (/(ارقام).*(انجليزي|لاتيني|غربي)/.test(t)) { click('cdg'); return 'حُوّلت الأرقام إلى إنجليزية'; }
    if (/(احذف|ازل).*(تشكيل|تطويل)/.test(t)) { click('ctk'); return 'حُذف التشكيل'; }
    if (/(احذف|ازل).*(المسافات المتكرره)/.test(t)) { click('csp'); return 'حُذفت المسافات المتكررة'; }
    if (/(نص).*(جدول)/.test(t) && !/(جدول).*(نص)/.test(t)) { click('t2t'); return 'حُوّل النص إلى جدول'; }
    if (/(جدول).*(الي نص|نص)/.test(t)) { click('tb2t'); return 'حُوّل الجدول إلى نص'; }
    if (/(جدول).*(اكسل)/.test(t)) { click('xl2w'); return 'أُدرج جدول من إكسل ذكي'; }
    if (/(ادرج|انشئ|اضف|اعمل).*(جدول)|^جدول$/.test(t)) { W.act('table'); return 'أُدرج جدول'; }
    if (/(ادرج|اضف).*رابط/.test(t)) { W.act('link'); return ''; }
    if (/(ادرج|اضف).*صوره/.test(t)) { W.act('img'); return 'اختر الصورة'; }
    if (/(خط فاصل|خط افقي)/.test(t)) { W.act('hr'); return 'أُدرج خط فاصل'; }
    if (/تاريخ/.test(t)) { W.act('date'); return 'أُدرج التاريخ الهجري'; }
    if (/(بحث)/.test(t)) { W.act('find'); return 'فُتح البحث'; }
    if (/(احفظ|docx|وورد)/.test(t)) { W.act('docx'); return 'جارٍ حفظ docx'; }
    if (/(طباعه|pdf)/.test(t)) { W.act('print'); return 'فُتحت الطباعة'; }
    if (/(جديد).*(مستند)|مستند جديد/.test(t)) { W.act('new'); return ''; }
    if (/تراجع/.test(t)) { W.act('undo'); return 'تراجعت'; }
    if (/اعاده/.test(t)) { W.act('redo'); return 'أعدت'; }
    /* خصائص النص (تراكمية) */
    if (/(عريض|غامق)/.test(t)) { W.act('b'); did.push('عريض'); }
    if (/مائل/.test(t)) { W.act('i'); did.push('مائل'); }
    if (/(تسطير|خط تحت)/.test(t)) { W.act('u'); did.push('تسطير'); }
    if (/(يتوسطه خط|شطب)/.test(t)) { W.act('s'); did.push('شطب'); }
    var al = /(^| )و?(وسط|توسيط|منتصف)( |$)|وسط النص/.test(t) ? 'alC' : /(ضبط|توزيع|طرفين)/.test(t) ? 'alJ' : /(^| )و?(يمين|لليمين)( |$)/.test(t) ? 'alR' : /(^| )و?(يسار|لليسار)( |$)/.test(t) ? 'alL' : '';
    if (al) { W.act(al); did.push('محاذاة'); }
    if (/(قائمه نقطيه|نقاط)/.test(t)) { W.act('ul'); did.push('قائمة نقطية'); }
    if (/(قائمه مرقمه|ترقيم)/.test(t)) { W.act('ol'); did.push('قائمة مرقمة'); }
    if (/(كبر|تكبير|اكبر)( |$)/.test(t) && !n) { W.act('fup'); did.push('تكبير'); }
    if (/(صغر|تصغير|اصغر)( |$)/.test(t) && !n) { W.act('fdn'); did.push('تصغير'); }
    if (n && /(حجم الخط|الخط)\s*\d|حجم/.test(t) && !/تباعد/.test(t)) { W.fontSize(+n); did.push('حجم ' + n); }
    var fk = tokOf(t, FONTS); if (fk) { W.cmd('fontName', FONTS[fk]); did.push('الخط ' + FONTS[fk]); }
    var ck = tokOf(t, C);
    if (ck) { var hl = /(ظلل|تظليل|خلفيه|هايلايت)/.test(t); if (hl) { W.cmd('hiliteColor', HL[ck] || C[ck]); did.push('تظليل'); } else { W.cmd('foreColor', C[ck]); did.push('لون الخط'); } }
    if (/تباعد/.test(t) && n) { var lh = document.getElementById('lh'); if (lh) { var best = null; [].forEach.call(lh.options, function (o) { if (o.value !== '' && (best === null || Math.abs(+o.value - +n) < Math.abs(+best.value - +n))) best = o; }); if (best) { lh.value = best.value; lh.dispatchEvent(new Event('change')); did.push('تباعد ' + best.value); } } }
    if (/(امسح|ازل).*(التنسيق)/.test(t)) { W.act('clr'); did.push('مسح التنسيق'); }
    if (did.length) return 'طُبّق: ' + did.join('، ');
    return 'لم أفهم الأمر. جرّب أحد الأمثلة أدناه.';
  }
  function say(t, bad) { msg.textContent = t; msg.className = 'cb-msg' + (bad ? ' bad' : ''); }
  function exec(text) {
    text = String(text || inp.value).trim(); if (!text) return;
    var out; try { out = run(text); } catch (e) { say('تعذّر تنفيذ الأمر: ' + (e && e.message || e), true); return; }
    say(out || '', /^لم أفهم/.test(out)); if (out && !/^لم أفهم/.test(out)) W.toast(out.slice(0, 80));
    try { var h = JSON.parse(localStorage.getItem('sw-cmd-hist') || '[]').filter(function (x) { return x !== text; }); h.unshift(text); localStorage.setItem('sw-cmd-hist', JSON.stringify(h.slice(0, 8))); } catch (e) {}
    renderChips();
  }
  function renderChips() {
    var q = nz(inp.value), selTxt = ''; try { selTxt = String(getSelection()).trim(); } catch (e) {} var cx = !q ? (selTxt ? ['اجعل النص عريضًا', 'وسّط النص', 'عنوان رئيسي', 'عنوان فرعي', 'لون الخط أحمر', 'ظلّل بالأصفر', 'قائمة نقطية', 'كبّر الخط', 'ضبط الفقرة من الطرفين'] : ['أدرج فهرس المحتويات', 'نظّف المسافات الزائدة', 'لخّص النص', 'افحص المستند', 'أدرج فاصل صفحة', 'كثافة الكلمات', 'أدرج سطر توقيع', 'اضبط الترقيم العربي']) : null;
    var list = EX.filter(function (e) { return !q || q.split(' ').every(function (w) { return nz(e).indexOf(w) >= 0; }); }).slice(0, q ? 8 : 10), hist = [];
    try { hist = JSON.parse(localStorage.getItem('sw-cmd-hist') || '[]'); } catch (e) {}
    if (cx) list = cx.concat(hist.slice(0, 2)); else if (!q && hist.length) list = hist.slice(0, 4).concat(list.slice(0, 6));
    chips.innerHTML = (cx ? '<span class="cb-h">' + (selTxt ? 'مقترح للنص المحدد:' : 'مقترح للمستند:') + '</span>' : '') + list.map(function (e) { return '<button type="button" tabindex="-1">' + e.replace(/</g, '&lt;') + '</button>'; }).join('');
  }
  function build() {
    var app = document.querySelector('.swapp'); if (!app || document.getElementById('cmdbar')) return;
    var st = document.createElement('style'); st.textContent = '#cmdbar{background:linear-gradient(135deg,#eff6ff,#f5f3ff);border-bottom:1px solid #e0e7ff;padding:8px 10px}#cmdbar .cb-row{display:flex;gap:6px;align-items:center}#cmdbar input{flex:1;min-width:0;border:2px solid #c7d2fe;border-radius:12px;padding:9px 12px;font:600 14px Cairo,sans-serif;background:#fff}#cmdbar input:focus{outline:none;border-color:#4f46e5;box-shadow:0 0 0 4px #4f46e51f}#cmdbar .go,#cmdbar .mic{border:0;border-radius:10px;padding:9px 14px;background:#4f46e5;color:#fff;font:800 13px Cairo,sans-serif;cursor:pointer}#cmdbar .mic{background:#e0e7ff;color:#312e81;padding:9px 11px}#cmdbar .mic.on{background:#dc2626;color:#fff}#cmdbar .cb-msg{font-size:12.5px;color:#047857;margin:5px 2px 0;min-height:16px}#cmdbar .cb-msg.bad{color:#b91c1c}#cmdbar .cb-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;max-height:62px;overflow:hidden}#cmdbar .cb-chips button{border:1px dashed #a5b4fc;background:#fff;color:#312e81;border-radius:999px;padding:3px 10px;font:600 12px Cairo,sans-serif;cursor:pointer}#cmdbar .cb-chips button:hover{background:#eef2ff}#cmdbar .cb-h{font-size:12px;color:#6b6490;align-self:center}';
    document.head.appendChild(st);
    var bar = document.createElement('div'); bar.id = 'cmdbar';
    bar.innerHTML = '<div class="cb-row"><span aria-hidden="true">✨</span><input id="cmdin" type="text" autocomplete="off" aria-label="اكتب ما تريد بالعربي" placeholder="حدّد النص ثم اكتب ما تريد… مثال: عنوان رئيسي، وسّط، لون الخط أحمر  (Ctrl+K)"><button type="button" class="mic" id="cmdmic" title="إملاء صوتي" aria-label="إملاء صوتي">🎙</button><button type="button" class="go" id="cmdgo">نفّذ ↵</button></div><div class="cb-msg" id="cmdmsg" role="status" aria-live="polite"></div><div class="cb-chips" id="cmdchips"></div>';
    app.insertBefore(bar, app.firstChild);
    inp = document.getElementById('cmdin'); msg = document.getElementById('cmdmsg'); chips = document.getElementById('cmdchips');
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); exec(); } });
    inp.addEventListener('input', renderChips); inp.addEventListener('focus', renderChips);
    document.getElementById('cmdgo').onclick = function () { exec(); };
    /* mousedown يمنع فقدان تحديد النص في المحرر قبل تنفيذ الأمر */
    chips.addEventListener('mousedown', function (e) { e.preventDefault(); });
    document.getElementById('cmdgo').addEventListener('mousedown', function (e) { e.preventDefault(); });
    chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; inp.value = b.textContent; exec(); });
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, mic = document.getElementById('cmdmic');
    if (!SR) mic.style.display = 'none'; else mic.onclick = function () { var r = new SR(); r.lang = 'ar-SA'; mic.classList.add('on'); r.onresult = function (e) { inp.value = e.results[0][0].transcript; exec(); }; r.onend = r.onerror = function () { mic.classList.remove('on'); }; try { r.start(); } catch (x) { mic.classList.remove('on'); } };
    document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inp.focus(); inp.select(); } });
    renderChips(); var ls = ''; setInterval(function () { if (inp.value) return; var sg = ''; try { sg = String(getSelection()).length > 0 ? '1' : '0'; } catch (e) {} if (sg !== ls) { ls = sg; renderChips(); } }, 500); window.__swcmd = { run: run };
  }
  function boot() { W = window.__sw; if (!W || !W.act) { setTimeout(boot, 200); return; } build(); }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
})();
