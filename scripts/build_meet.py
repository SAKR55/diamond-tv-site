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
<div class="otb"><button class="tb on" data-p="p1">📋 مخطط الاجتماع</button><button class="tb" data-p="p2">🗓 جدول المهام والاجتماعات + تنبيهات</button><button class="tb" data-p="p3">🌍 مواعيد بين المدن</button><button class="tb" data-p="p4">📝 محضر ← مهام</button><button class="tb" data-p="p5">💰 تكلفة الاجتماع</button></div>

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
</section></main><script src="/assets/meet.js"></script>'''
t='أدوات الاجتماعات والمواعيد: مخطط أجندة، جدول مهام بتنبيهات، محضر، مواعيد بين المدن | DIAMOND HUB'
d='مخطط اجتماعات لـ 10 أنواع بتفاصيل كاملة، جدول مهام واجتماعات مع تنبيهات وكشف التعارض وتصدير تقويم، أفضل وقت بين المدن، محضر يستخرج المهام، وحاسبة تكلفة الاجتماع.'
body=hero('الاجتماعات والمواعيد… باحتراف','خطّط، جدول، نبّه، ودوّن: كل ما يحتاجه اجتماعك في صفحة واحدة.',breadcrumb([("الرئيسية","/"),("الأدوات","/tools/"),("الاجتماعات","/tools/meetings-pro/")]))+BODY
ABOUT_FAQ=[('هل يرسل تنبيهات؟', 'يعرض تنبيهات المتصفح وصوتًا عند اقتراب الموعد وهو مفتوح، ويصدّر ملف ICS يُضاف إلى تقويم الجوال لتنبيهات موثوقة.'), ('أين تُحفظ المواعيد؟', 'في متصفحك فقط، ولا تُرسل لأي خادم.'), ('هل يحلل ملاحظات الاجتماع؟', 'يستخرج القرارات والمهام والمسؤولين من ملاحظاتك بقواعد نصية، وليس بذكاء اصطناعي توليدي.')]
body+='<main class="wrap"><section class="sec"><h2>أسئلة شائعة عن الاجتماعات والمواعيد</h2>'+faq_html(ABOUT_FAQ)+'<p class="mn">أدوات مجانية بالكامل داخل المتصفح من DIAMOND HUB: <a href="/tools/smart-excel/">إكسل ذكي</a> · <a href="/tools/smart-word/">وورد ذكي</a> · <a href="/tools/meetings-pro/">الاجتماعات</a> · <a href="/tools/office-assistant/">مساعد المعادلات</a></p></section></main>'
write('tools/meetings-pro/index.html',page('/tools/meetings-pro/',t,d,body,active='/tools/',extra_ld=faq_ld(ABOUT_FAQ),css_extra=CSS))
