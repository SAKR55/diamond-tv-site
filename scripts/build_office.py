# -*- coding: utf-8 -*-
"""مساعد أوفيس الذكي /tools/office-assistant/ — Excel + Word. تشغيل: python3 scripts/build_office.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portal_common import *
CSS='''<style>.otb{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}.tb{border:1px solid #ddd6fe;background:#fff;border-radius:999px;padding:9px 16px;font:700 14px Cairo,sans-serif;cursor:pointer}.tb.on{background:#7c3aed;color:#fff;border-color:#7c3aed}.pn{display:none}
.oc{border:1px solid #e2e8f0;border-radius:12px;padding:14px;margin:10px 0;background:#fff}.of{font:600 15px Consolas,monospace;background:#0f172a;color:#a5f3fc;padding:10px 12px;border-radius:8px;overflow:auto;text-align:left}.ob{margin:8px 0}.cp,.sg,.btn{border:0;background:#ede9fe;color:#4c1d95;border-radius:8px;padding:6px 12px;margin:2px;font:700 12px Cairo,sans-serif;cursor:pointer}.btn{background:#7c3aed;color:#fff;padding:9px 16px;font-size:14px}.on2{color:#475569}.on{color:#475569}
.of2{display:flex;gap:10px;flex-wrap:wrap;margin:8px 0}.of2 label{font-size:12px;color:#64748b;display:flex;flex-direction:column}.of2 input,.o-in,textarea.o-in,select.o-in{border:1px solid #cbd5e1;border-radius:8px;padding:8px;font:14px Cairo,sans-serif}.of2 input{width:70px}textarea.o-in{width:100%;min-height:90px;box-sizing:border-box}
.nd{padding:2px 0;font-size:14px}.rl{color:#7c3aed;font-size:12px;font-weight:700}.vv{color:#047857;font-weight:800}.pb{background:#fef2f2;border:1px solid #fecaca;color:#991b1b;border-radius:8px;padding:8px;margin:6px 0}.ex{padding:8px}
.sh{border-collapse:collapse;direction:ltr;background:#fff}.sh th{background:#f1f5f9;font-size:12px;padding:4px 10px;border:1px solid #e2e8f0}.sh td{border:1px solid #e2e8f0;min-width:84px;height:28px;padding:2px 8px;cursor:cell;font-size:14px}.sh td.nm{text-align:right}.sh td.fm{background:#faf5ff}.sh td.sl{outline:2px solid #7c3aed}.sh td.er{color:#dc2626}
#sheetw{overflow:auto;max-width:100%}#fbar{width:70%;border:1px solid #cbd5e1;border-radius:8px;padding:8px;font:14px Consolas,monospace;direction:ltr;text-align:left}.fn{display:inline-block;background:#7c3aed;color:#fff;border-radius:6px;padding:6px 10px;font-weight:800;direction:ltr}#sugg{margin:8px 0}</style>'''
def ex(t): return f'<button class="cp ex1">{t}</button>'
BODY='''
<main class="wrap"><section class="sec">
<div class="otb"><button class="tb on" data-p="p1">🧮 اكتب بالعربي ← معادلة</button><button class="tb" data-p="p2">🔍 اشرح وافحص معادلة</button><button class="tb" data-p="p3">📊 ورقة ذكية</button><button class="tb" data-p="p4">📝 Word: تنظيف النص</button><button class="tb" data-p="p5">✉️ Word: دمج مراسلات وتفقيط</button></div>

<div class="pn" id="p1" style="display:block"><h2>صف ما تريده، تأتيك المعادلة</h2>
<p>اكتب طلبك بالعربية كما تقوله لزميلك، فتحصل على المعادلة جاهزة للنسخ مع شرح وبدائل للإصدارات القديمة.</p>
<textarea id="gt" class="o-in" placeholder="مثال: مجموع المبيعات إذا كانت المدينة تساوي الرياض">مجموع المبيعات إذا كانت المدينة تساوي "الرياض"</textarea>
<div class="of2"><label>عمود الشرط/الأسماء<input id="gk" value="A"></label><label>عمود القيم<input id="gv" value="B"></label><label>من صف<input id="g1" value="2" type="number"></label><label>إلى صف<input id="g2" value="100" type="number"></label></div>
<div>جرّب: '''+ex('مجموع القيم إذا كانت أكبر من 1000')+ex('عدد الصفوف التي تحتوي "عاجل"')+ex('إذا كانت الدرجة أكبر من أو تساوي 50 فـ "ناجح" وإلا "راسب"')+ex('ابحث عن السعر')+ex('نسبة كل قيمة من الإجمالي')+ex('تقدير الدرجات')+ex('عمر الشخص من تاريخ الميلاد')+ex('إزالة التكرار')+ex('ترتيب الطلاب')+ex('الرصيد التراكمي')+ex('تنظيف المسافات')+ex('ضريبة القيمة المضافة')+'''</div>
<div id="gout"></div></div>

<div class="pn" id="p2"><h2>الصق أي معادلة، أشرحها لك وأكشف أخطاءها</h2>
<p>تفكيك المعادلة طبقة طبقة بالعربية، مع كشف الأقواس الناقصة والفاصلة الخاطئة والدوال غير المعروفة.</p>
<textarea id="et" class="o-in" dir="ltr" style="text-align:left">=IFERROR(VLOOKUP(D2,A:B,2,FALSE),"غير موجود"</textarea><div id="eout"></div></div>

<div class="pn" id="p3"><h2>ورقة حسابية حيّة</h2>
<p>اكتب أرقامًا ومعادلات (SUM, AVERAGE, IF, SUMIF, COUNTIF, RANK, ROUND…). <b>اضغط أي خلية</b> ليشرح لك المعادلة ويعرض قيمة كل جزء فيها. وتقترح الورقة إجمالي الأعمدة تلقائيًا.</p>
<div><button class="btn" id="sdemo">مثال جاهز</button> <button class="btn" id="spaste">لصق من Excel</button> <button class="cp" id="scsv">تصدير CSV (يُفتح في Excel)</button> <button class="cp" id="sclr">مسح</button></div>
<p><span class="fn" id="fname">fx</span> <input id="fbar" placeholder="اضغط خلية ثم اكتب… ثم Enter"></p><div id="sugg"></div>
<div id="sheetw"><div id="sheet"></div></div><div id="sexp" class="ex"></div></div>

<div class="pn" id="p4"><h2>منظّف نصوص Word</h2>
<p>الصق نصًا منسوخًا من PDF أو واتساب أو ChatGPT فينظَّف تنسيقه العربي بضغطة.</p>
<textarea id="cin" class="o-in">هذا   نص  فيه مسافات   زائدة , وعلامات ترقيم خاطئة  !
السعر 1500 ريال؟

</textarea>
<div class="of2"><label><span><input type="checkbox" id="c1" checked style="width:auto"> مسافات زائدة</span></label><label><span><input type="checkbox" id="c2" checked style="width:auto"> علامات الترقيم العربية</span></label><label><span><input type="checkbox" id="c3" style="width:auto"> حذف التشكيل والتطويل</span></label><label><span><input type="checkbox" id="c4" checked style="width:auto"> توحيد علامات الاقتباس</span></label><label><span><input type="checkbox" id="c5" checked style="width:auto"> حذف الأسطر الفارغة المتكررة</span></label><label><span><input type="checkbox" id="c6" checked style="width:auto"> قصّ الأسطر</span></label>
<label>الأرقام<select id="cd" class="o-in"><option value="">كما هي</option><option value="ar">إلى 0123</option><option value="hi">إلى ٠١٢٣</option></select></label></div>
<button class="btn" id="cgo">نظّف</button> <button class="cp" id="ccp">نسخ</button> <button class="cp" id="cdoc">تنزيل Word (.doc)</button>
<textarea id="cout" class="o-in" style="margin-top:10px"></textarea></div>

<div class="pn" id="p5"><h2>دمج مراسلات بدفعة واحدة + تفقيط تلقائي</h2>
<p>اختر قالبًا أو اكتب قالبك بحقول مثل <code>{{الاسم}}</code>، وألصق جدولًا من Excel (السطر الأول عناوين الأعمدة). يُنتج مستندًا لكل صف في ملف Word واحد، كل مستند في صفحة. الحقل <code>{{تفقيط:المبلغ}}</code> يكتب المبلغ بالحروف، و<code>{{تاريخ}}</code> تاريخ اليوم.</p>
<select id="mtpl" class="o-in"><option>خطاب رسمي</option><option>عرض سعر</option><option>استقالة</option><option>إفادة</option></select>
<textarea id="mt" class="o-in" style="min-height:200px"></textarea><p><b>البيانات (من Excel):</b></p><textarea id="md" class="o-in" style="min-height:110px"></textarea>
<button class="btn" id="mgo">معاينة</button> <button class="btn" id="mdoc">تنزيل Word</button><pre id="mout" style="white-space:pre-wrap"></pre>
<hr><h3>مفقّط سريع</h3><input id="tf" class="o-in" placeholder="اكتب مبلغًا مثل 12500.50"> <p id="tfo" style="font-weight:800"></p></div>
</section></main><script src="/assets/office.js"></script>'''
t='مساعد Excel وWord الذكي: معادلات بالعربي وشرح وورقة حيّة ودمج مراسلات | DIAMOND HUB'
d='اكتب طلبك بالعربية فتحصل على معادلة Excel جاهزة، اشرح أي معادلة وافحص أخطاءها، ورقة حسابية حيّة، وأدوات Word: تنظيف النص ودمج المراسلات والتفقيط. مجانًا.'
body=hero('مساعد Excel وWord الذكي','اكتب ما تريد بالعربية… يعطيك المعادلة، يشرحها لك، ويجهّز مستنداتك.',breadcrumb([("الرئيسية","/"),("الأدوات","/tools/"),("مساعد أوفيس","/tools/office-assistant/")]))+BODY
ABOUT_FAQ=[('ماذا يفعل المساعد؟', 'يحوّل طلبك العربي إلى معادلة Excel، ويشرح أي معادلة بالعربية، ويكتب رسائل وخطابات رسمية، ويفقّط المبالغ.'), ('هل هو ذكاء اصطناعي؟', 'يعمل بقواعد برمجية داخل المتصفح بدون إرسال بياناتك، لذا قد لا يفهم كل صياغة.')]
body+='<main class="wrap"><section class="sec"><h2>أسئلة شائعة عن مساعد Excel وWord</h2>'+faq_html(ABOUT_FAQ)+'<p class="mn">أدوات مجانية بالكامل داخل المتصفح من DIAMOND HUB: <a href="/tools/smart-excel/">إكسل ذكي</a> · <a href="/tools/smart-word/">وورد ذكي</a> · <a href="/tools/meetings-pro/">الاجتماعات</a> · <a href="/tools/office-assistant/">مساعد المعادلات</a></p></section></main>'
write('tools/office-assistant/index.html',page('/tools/office-assistant/',t,d,body,active='/tools/',extra_ld=faq_ld(ABOUT_FAQ),css_extra=CSS))
