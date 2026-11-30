# -*- coding: utf-8 -*-
"""أدوات المواعيد والاجتماعات /tools/meetings-pro/. تشغيل: python3 scripts/build_meet.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portal_common import *
CSS='''<style>.otb{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}.tb,.tp{border:1px solid #ddd6fe;background:#fff;border-radius:999px;padding:9px 14px;font:700 13px Cairo,sans-serif;cursor:pointer;margin:2px}.tb.on,.tp.on{background:#7c3aed;color:#fff;border-color:#7c3aed}.pn{display:none}
.cp,.btn{border:0;background:#ede9fe;color:#4c1d95;border-radius:8px;padding:7px 12px;margin:2px;font:700 12px Cairo,sans-serif;cursor:pointer;text-decoration:none;display:inline-block}.btn{background:#7c3aed;color:#fff;padding:10px 16px;font-size:14px}
.f{display:flex;gap:10px;flex-wrap:wrap;margin:10px 0}.f label{font-size:12px;color:#64748b;display:flex;flex-direction:column}.f input,.f select,textarea.o-in,.mi{border:1px solid #cbd5e1;border-radius:8px;padding:8px;font:14px Cairo,sans-serif;background:#fff}textarea.o-in{width:100%;min-height:130px;box-sizing:border-box}.mi{width:100%;box-sizing:border-box}
.mc{background:#f5f3ff;border-radius:14px;padding:14px;margin:10px 0}.mt{border-collapse:collapse;width:100%;background:#fff}.mt th,.mt td{border:1px solid #e2e8f0;padding:6px 8px;text-align:right;font-size:14px}.mt th{background:#f1f5f9}
.mg{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-top:12px}.mb{border:1px solid #e2e8f0;border-radius:12px;padding:6px 14px;background:#fff}.mb h4{margin:8px 0}.mb ul{padding-inline-start:18px;line-height:1.9;margin:4px 0 10px}.mn{color:#64748b;font-size:13px;margin:4px 0}
.wn{background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:8px;padding:6px 10px;margin:6px 0;font-size:13px}
.si{border:1px solid #e2e8f0;border-radius:12px;padding:10px 14px;margin:8px 0;background:#fff;position:relative}.si.ov{border-color:#fca5a5;background:#fef2f2}.si.dn{opacity:.55}.tm{position:absolute;left:14px;top:10px;font-weight:800;color:#7c3aed}.dg{margin:18px 0 4px;color:#4c1d95}.ac{margin-top:6px}.bd{display:inline-block;background:#ede9fe;color:#4c1d95;border-radius:999px;padding:4px 12px;margin:2px;font-weight:700;font-size:13px}
.zg{display:grid;grid-template-columns:90px repeat(24,1fr);gap:2px;margin:3px 0;direction:ltr}.zn{direction:rtl;font-weight:700;font-size:13px;align-self:center}.zh{font-size:10px;text-align:center;color:#94a3b8}.zc{text-align:center;font-size:10px;padding:6px 0;background:#f1f5f9;border-radius:4px;color:#94a3b8}.zc.w{background:#c4b5fd;color:#3b0764}.zc.b{background:#22c55e;color:#fff;font-weight:800}
.toast{position:fixed;top:16px;left:50%;transform:translateX(-50%);background:#4c1d95;color:#fff;border-radius:12px;padding:14px 22px;z-index:9999;font-weight:700;box-shadow:0 8px 30px #0005;cursor:pointer;max-width:90vw}
.big{font-size:44px;font-weight:900;color:#4c1d95;text-align:center;margin:10px 0}</style>'''
BODY='''<main class="wrap"><section class="sec">
<div class="otb"><button class="tb on" data-p="p1">📋 مخطط الاجتماع</button><button class="tb" data-p="p2">🗓 جدول المهام والاجتماعات + تنبيهات</button><button class="tb" data-p="p3">🌍 مواعيد بين المدن</button><button class="tb" data-p="p4">📝 محضر ← مهام</button><button class="tb" data-p="p5">💰 تكلفة الاجتماع</button><button class="tb" data-p="p6">⏱ مؤقت الأجندة</button><button class="tb" data-p="p7">🎲 ورشة: بوكر وتصويت وقرعة</button><button class="tb" data-p="p8">🧩 مصفوفة RACI</button><button class="tb" data-p="p9">🔁 ريترو (مراجعة الفريق)</button><button class="tb" data-p="p10">🎤 عدّاد وقت الكلام</button><button class="tb" data-p="p11">✉ دعوة + تقويم متكرر</button><button class="tb" data-p="p12">❓ هل نحتاج اجتماعًا؟</button></div>

<div class="pn" id="p1" style="display:block"><h2>اختر نوع الاجتماع، تحصل على كل تفاصيله</h2>
<p>لكل نوع: الغرض، الحضور المثالي، أجندة موزّعة بالدقائق، التجهيزات، أسئلة تفتح النقاش، الأخطاء الشائعة، ومؤشرات النجاح.</p>
<div id="ptypes"></div>
<div class="f"><label>التاريخ<input id="pdate" type="date"></label><label>وقت البدء<input id="pstart" type="time"></label><label>المدة (دقيقة)<input id="pdur" type="number" min="10" step="5" style="width:90px"></label><label>المكان / الرابط<input id="ploc" placeholder="Zoom / قاعة 2" style="width:200px"></label></div>
<button class="btn" id="padd">➕ أضفه لجدولي مع تنبيه</button> <button class="cp" id="pics">ملف تقويم .ics</button> <button class="cp" id="pdoc">تنزيل Word</button> <button class="cp" id="pcopy">نسخ للواتساب</button>
<div id="pout"></div></div>

<div class="pn" id="p2"><h2>جدول المهام والاجتماعات</h2>
<p>أضف مهمة أو اجتماعًا بموعد وتنبيه. يكشف الجدول <b>تعارض الاجتماعات</b> ووقت صلاة الجمعة، ويُنبّهك بنافذة وصوت واهتزاز (وإشعار النظام إن فعّلته) وأنت داخل الصفحة. <b>للتنبيه المضمون وهي مغلقة:</b> صدّر الجدول كملف تقويم .ics وافتحه في تقويم هاتفك، فيرن التنبيه من التقويم نفسه.</p>
<div class="f"><label>النوع<select id="skind"><option value="meeting">اجتماع 👥</option><option value="task">مهمة ✅</option></select></label><label>العنوان<input id="stitle" placeholder="مثال: اجتماع مع عميل" style="width:220px"></label><label>التاريخ<input id="sdate" type="date"></label><label>الوقت<input id="stime" type="time" value="09:00"></label><label>المدة (د)<input id="sdur" type="number" value="30" style="width:70px"></label><label>نبّهني قبل<select id="srem"><option value="0">عند الموعد</option><option value="5">5 دقائق</option><option value="15" selected>15 دقيقة</option><option value="30">30 دقيقة</option><option value="60">ساعة</option><option value="1440">يوم</option></select></label><label>المكان<input id="sloc" style="width:140px"></label><label>ملاحظات<input id="snotes" style="width:200px"></label></div>
<button class="btn" id="sadd">إضافة</button> <button class="cp" id="snot">🔔 تفعيل إشعارات النظام</button> <button class="cp" id="stest">تجربة التنبيه</button> <button class="cp" id="sall">تصدير الكل .ics</button> <button class="cp" id="scsv">تصدير جدول CSV</button> <span class="mn">الساعة الآن: <b id="clk"></b></span>
<div id="sstat" style="margin:10px 0"></div><div id="slist"></div></div>

<div class="pn" id="p3"><h2>أفضل وقت مشترك بين المدن</h2>
<div class="f"><label>المدينة 1<select id="z1"></select></label><label>المدينة 2<select id="z2"></select></label><label>المدينة 3<select id="z3"></select></label><label>اليوم<input id="zdate" type="date"></label><label>بداية الدوام<input id="zws" type="number" value="9" style="width:70px"></label><label>نهاية الدوام<input id="zwe" type="number" value="17" style="width:70px"></label></div><div id="zout"></div></div>

<div class="pn" id="p4"><h2>حوّل ملاحظاتك إلى محضر ومهام</h2>
<p>الصق ملاحظات الاجتماع سطرًا بسطر. أستخرج القرارات والمهام (مع المسؤول والموعد) والأسئلة المفتوحة، ويمكنك إضافة كل مهمة لجدولك بضغطة. الاستخراج بالقواعد اللغوية وليس بالذكاء الاصطناعي، فراجع النتيجة.</p>
<input id="ntitle" class="mi" placeholder="عنوان المحضر" style="margin-bottom:8px"><textarea id="nin" class="o-in"></textarea>
<button class="btn" id="ngo">استخرج</button> <button class="cp" id="ndoc">تنزيل Word</button> <button class="cp" id="ncopy">نسخ</button><div id="nout"></div></div>

<div class="pn" id="p5"><h2>كم يكلّفك هذا الاجتماع؟</h2>
<div class="f"><label>عدد الحضور<input id="cn" type="number" value="6" style="width:80px"></label><label>متوسط الراتب الشهري (ريال)<input id="cs" type="number" value="10000" style="width:120px"></label><label>مدة الاجتماع (د)<input id="cm" type="number" value="60" style="width:80px"></label></div>
<p id="cstat" style="font-weight:800"></p><div class="big" id="ccost">0.00 ريال</div><div class="big" id="ctime" style="font-size:22px">00:00</div>
<div style="text-align:center"><button class="btn" id="cgo">▶ ابدأ العدّاد</button> <button class="cp" id="crs">تصفير</button></div>
<p class="mn">التقدير: الراتب ÷ 22 يومًا ÷ 8 ساعات × عدد الحضور. تقريبي ولا يشمل التكاليف غير المباشرة.</p></div>

<div class="pn" id="p6"><h2>مؤقت الأجندة: التزم بالوقت بند بند</h2>
<p class="mn">اكتب كل بند وبعده عدد الدقائق (مثال: النقاش الرئيسي 20). يعدّ المؤقت تنازليًا، ينبّه قبل نهاية البند بدقيقة وعند انتهائه، ويُظهر تجاوز الخطة.</p>
<textarea id="tin" class="o-in" rows="6" style="min-height:0" placeholder="بند 10"></textarea>
<div style="margin:10px 0"><button class="btn" id="tgo">▶ ابدأ</button> <button class="cp" id="tnx">⏭ البند التالي</button> <button class="cp" id="tpl">+1 دقيقة</button> <button class="cp" id="trs">تصفير</button></div>
<p style="font-weight:800" id="tcur"></p><div class="big" id="tclk">00:00</div>
<div style="height:10px;background:#ede9fe;border-radius:6px"><div id="tbar" style="height:10px;width:0;background:#7c3aed;border-radius:6px"></div></div><p class="mn" id="tstat"></p><div id="tlist"></div></div>

<div class="pn" id="p7"><h2>أدوات الورشة والقرار الجماعي</h2>
<div class="mc"><h3>🃏 تخطيط بوكر (تقدير المهام)</h3><p class="mn">أدخل الأسماء ثم مرّروا الجهاز: كل شخص يختار بطاقته سرًّا، وفي النهاية تظهر البطاقات والمتوسط والفجوة.</p><textarea id="pkn" class="o-in" rows="2" style="min-height:0" placeholder="أحمد، سارة، خالد"></textarea><button class="btn" id="pkgo">ابدأ الجولة</button><div id="pkout"></div></div>
<div class="mc"><h3>🔵 تصويت بالنقاط (Dot Voting)</h3><div class="f"><label>عدد المصوّتين<input id="dvv" type="number" value="5" min="1" style="width:80px"></label><label>نقاط لكل مصوّت<input id="dvd" type="number" value="3" min="1" style="width:80px"></label></div><textarea id="dvo" class="o-in" rows="4" style="min-height:0" placeholder="الخيارات، كل خيار في سطر"></textarea><button class="btn" id="dvgo">ابدأ التصويت</button><div id="dvout"></div></div>
<div class="mc"><h3>🎯 قرعة عادلة</h3><p class="mn">اختر مدير الوقت أو كاتب المحضر عشوائيًا، أو رتّب المتحدثين.</p><textarea id="rnn" class="o-in" rows="2" style="min-height:0" placeholder="أسماء المشاركين"></textarea><button class="btn" id="rnpk">اختر شخصًا</button> <button class="cp" id="rnod">رتّب عشوائيًا</button><div id="rnout"></div></div></div>

<div class="pn" id="p8"><h2>مصفوفة RACI: من يفعل ماذا؟</h2><p class="mn">وزّع الأدوار على المهام، ويتحقق الجدول أن لكل مهمة مسؤولًا نهائيًا واحدًا ومنفّذًا على الأقل.</p><label class="mn">المهام (سطر لكل مهمة)</label><textarea id="rat" class="o-in" rows="3" style="min-height:0" placeholder="إعداد التقرير"></textarea><label class="mn">الأشخاص (مفصولون بفاصلة أو سطر)</label><textarea id="rap" class="o-in" rows="2" style="min-height:0" placeholder="أحمد، سارة، المدير"></textarea><button class="btn" id="rago">أنشئ المصفوفة</button><div id="raout" style="overflow:auto;margin-top:10px"></div></div>

<div class="pn" id="p9"><h2>ريترو: مراجعة الفريق</h2><p class="mn">لوحة ملاحظات تُحفظ في متصفحك، مع تصويت وتصدير. اختر القالب:</p><button class="cp rtt" data-t="a">ما نجح / يحتاج تحسين / أفكار / إجراءات</button> <button class="cp rtt" data-t="b">نبدأ / نتوقف / نستمر</button> <button class="cp" id="rtcp">نسخ المحضر</button> <button class="cp" id="rtdl">تنزيل txt</button> <button class="cp" id="rtcl">مسح</button><div id="rtout"></div></div>

<div class="pn" id="p10"><h2>عدّاد وقت الكلام: مشاركة متوازنة</h2><p class="mn">اضغط اسم المتحدث ليبدأ احتساب وقته، واضغطه ثانية للإيقاف. ينبّهك إن استحوذ أحد على أكثر من نصف الوقت أو لم يشارك آخرون.</p><textarea id="tkn" class="o-in" rows="2" style="min-height:0" placeholder="أحمد، سارة، خالد، نورة"></textarea><button class="btn" id="tkgo">ابدأ</button><div id="tkout"></div></div>

<div class="pn" id="p11"><h2>دعوة اجتماع + تقويم متكرر</h2><p class="mn">ينتج دعوة بالعربية والإنجليزية للواتساب والبريد، وملف تقويم فيه التكرار والتذكير والمدعوون.</p>
<div class="f"><label>العنوان<input id="ivt" placeholder="اجتماع الفريق الأسبوعي" style="width:240px"></label><label>التاريخ<input id="ivd" type="date"></label><label>الوقت<input id="ivs" type="time" value="10:00"></label><label>المدة (د)<input id="ivm" type="number" value="30" style="width:80px"></label><label>المكان / الرابط<input id="ivl" placeholder="https://meet.google.com/…" style="width:220px"></label></div>
<div class="f"><label>التكرار<select id="ivr"><option value="">بلا تكرار</option><option value="d">يوميًا</option><option value="w">أسبوعيًا</option><option value="b">كل أسبوعين</option><option value="m">شهريًا</option></select></label><label>عدد المرات (0 = مفتوح)<input id="ivn" type="number" value="0" min="0" style="width:90px"></label><label>تذكير قبل<select id="ival"><option value="10">10 دقائق</option><option value="30">30 دقيقة</option><option value="60">ساعة</option><option value="1440">يوم</option><option value="-1">بلا تذكير</option></select></label></div>
<label class="mn">الأجندة (سطر لكل بند)</label><textarea id="iva" class="o-in" rows="3" style="min-height:0" placeholder=""></textarea><label class="mn">بريد المدعوين (اختياري)</label><textarea id="ivat" class="o-in" rows="2" style="min-height:0" placeholder="a@example.com, b@example.com"></textarea><button class="btn" id="ivgo">أنشئ الدعوة</button><div id="ivout"></div></div>

<div class="pn" id="p12"><h2>هل نحتاج اجتماعًا أصلًا؟</h2><p class="mn">حدّد ما ينطبق على موضوعك لتعرف إن كان الأفضل اجتماعًا أم رسالة.</p><div id="nmq"></div><div class="wn" id="nmr">حدّد ما ينطبق.</div>
<h3 style="margin-top:20px">✅ فحص صحة اجتماعك قبل البدء</h3><div id="hcq"></div><p id="hcr" style="font-weight:800"></p></div>
</section></main><script src="/assets/meet.js"></script><script src="/assets/meet2.js"></script>'''
t='أدوات الاجتماعات: مؤقت أجندة، RACI، ريترو، بوكر تخطيط، دعوة وتقويم متكرر ICS | DIAMOND HUB'
d='أدوات اجتماعات مجانية بالعربية: مؤقت أجندة، تخطيط بوكر، تصويت بالنقاط، مصفوفة RACI، ريترو، عدّاد وقت الكلام، دعوة اجتماع بالتقويم المتكرر، ومحضر يستخرج المهام وتنبيهات وحاسبة تكلفة.'
body=hero('الاجتماعات والمواعيد… باحتراف','خطّط، جدول، نبّه، ودوّن: كل ما يحتاجه اجتماعك في صفحة واحدة.',breadcrumb([("الرئيسية","/"),("الأدوات","/tools/"),("الاجتماعات","/tools/meetings-pro/")]))+BODY
ABOUT_FAQ=[('كيف أنشئ اجتماعًا متكررًا في التقويم؟', 'من تبويب دعوة + تقويم متكرر اختر التكرار (يوميًا أو أسبوعيًا أو كل أسبوعين أو شهريًا) وعدد المرات، ثم نزّل ملف ICS وافتحه في تقويم جوالك أو Outlook أو Google Calendar.'), ('ما هو مصفوفة RACI؟', 'جدول يحدد لكل مهمة من هو المنفّذ (R) والمسؤول النهائي (A) ومن يُستشار (C) ومن يُبلَّغ (I). تتحقق الأداة أن لكل مهمة مسؤولًا واحدًا ومنفّذًا على الأقل.'), ('كيف أتجنب الاجتماعات الطويلة؟', 'استخدم مؤقت الأجندة لتحديد دقائق كل بند، وعدّاد وقت الكلام لموازنة المشاركة، وأداة هل نحتاج اجتماعًا لتقرر إن كان الأفضل رسالة مكتوبة.'), ('هل يرسل تنبيهات؟', 'يعرض تنبيهات المتصفح وصوتًا عند اقتراب الموعد وهو مفتوح، ويصدّر ملف ICS يُضاف إلى تقويم الجوال لتنبيهات موثوقة.'), ('أين تُحفظ المواعيد؟', 'في متصفحك فقط، ولا تُرسل لأي خادم.'), ('هل يحلل ملاحظات الاجتماع؟', 'يستخرج القرارات والمهام والمسؤولين من ملاحظاتك بقواعد نصية، وليس بذكاء اصطناعي توليدي.')]
body+='<main class="wrap"><section class="sec"><h2>أسئلة شائعة عن الاجتماعات والمواعيد</h2>'+faq_html(ABOUT_FAQ)+'<p class="mn">أدوات مجانية بالكامل داخل المتصفح من DIAMOND HUB: <a href="/tools/smart-excel/">إكسل ذكي</a> · <a href="/tools/smart-word/">وورد ذكي</a> · <a href="/tools/meetings-pro/">الاجتماعات</a> · <a href="/tools/office-assistant/">مساعد المعادلات</a></p></section></main>'
write('tools/meetings-pro/index.html',page('/tools/meetings-pro/',t,d,body,active='/tools/',extra_ld=faq_ld(ABOUT_FAQ),css_extra=CSS))
