# -*- coding: utf-8 -*-
"""وورد ذكي /tools/smart-word/ — محرر مستندات كامل داخل المتصفح. تشغيل: python3 scripts/build_sw.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portal_common import *
CSS='''<style>
.swapp{border:1px solid #cbd5e1;border-radius:14px;background:#fff;overflow:hidden;font-family:Cairo,sans-serif;position:relative}
.rib{display:flex;flex-wrap:wrap;gap:4px 10px;padding:8px 10px;background:#f8fafc;border-bottom:1px solid #e2e8f0;align-items:center}.rg{display:flex;gap:3px;align-items:center;padding-inline-end:10px;border-inline-end:1px solid #e2e8f0;flex-wrap:wrap}
.rib button,.rib select{border:1px solid #e2e8f0;background:#fff;border-radius:6px;padding:5px 9px;font:700 12px Cairo,sans-serif;cursor:pointer;color:#1e293b}.rib button:hover{background:#ede9fe}.rib input[type=color]{width:28px;height:28px;border:1px solid #e2e8f0;border-radius:6px;padding:1px;background:#fff}.rib input[type=text]{border:1px solid #e2e8f0;border-radius:6px;padding:5px 8px;font:13px Cairo,sans-serif;width:150px}
.smbtn{background:#7c3aed!important;color:#fff!important;border-color:#7c3aed!important}
#findbar{display:none;gap:6px;padding:6px 10px;background:#fffbeb;border-bottom:1px solid #fde68a;align-items:center}#findbar input{border:1px solid #cbd5e1;border-radius:6px;padding:5px 8px;font:13px Cairo,sans-serif}
.body{display:flex;min-height:70vh;background:#e2e8f0}.pgwrap{flex:1;min-width:0;overflow:auto;height:72vh;padding:18px 10px}
#doc{background:#fff;margin:0 auto;box-shadow:0 2px 12px #0002;outline:none;font:16px/1.9 Cairo,'Sakkal Majalla',Arial,sans-serif;box-sizing:border-box;direction:rtl;text-align:right;min-width:300px}
#doc h1{font-size:30px;color:#4c1d95;margin:.4em 0}#doc h2{font-size:24px;color:#4c1d95;margin:.5em 0}#doc h3{font-size:20px;color:#4c1d95}#doc table.t{border-collapse:collapse;width:100%;margin:8px 0}#doc table.t td{border:1px solid #94a3b8;padding:6px 8px;min-width:40px}#doc img{max-width:100%}#doc .pb{border-top:2px dashed #94a3b8;margin:16px 0;height:0;position:relative}#doc .pb:after{content:"فاصل صفحة";position:absolute;top:-10px;left:10px;background:#fff;color:#94a3b8;font-size:11px;padding:0 6px}
.bar{display:flex;gap:12px;align-items:center;padding:5px 12px;font-size:12px;color:#475569;background:#fff;border-top:1px solid #e2e8f0}
#smart{width:0;overflow:hidden;border-inline-start:1px solid #e2e8f0;background:#faf5ff;transition:width .2s}#smart.open{width:360px;overflow:auto}.sminner{width:360px;padding:10px}.smtabs{display:flex;flex-wrap:wrap;gap:4px}.smtab{border:1px solid #ddd6fe;background:#fff;border-radius:999px;padding:4px 10px;font:700 12px Cairo,sans-serif;cursor:pointer}.smtab.on{background:#7c3aed;color:#fff}.smp{display:none;margin-top:10px}
.an{background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:13px;line-height:1.7}.an.bad{border-color:#fca5a5;background:#fef2f2}.ok{color:#166534}.mn{color:#64748b;font-size:12px;margin:4px 0}
.cp{border:0;background:#ede9fe;color:#4c1d95;border-radius:8px;padding:5px 10px;margin:2px;font:700 12px Cairo,sans-serif;cursor:pointer}.smp input[type=text],.smp input:not([type]),.smp select{border:1px solid #cbd5e1;border-radius:8px;padding:6px 8px;font:13px Cairo,sans-serif;width:100%;box-sizing:border-box;margin:3px 0}
.ol{display:block;padding:3px 6px;color:#1e293b;text-decoration:none;font-size:13px}.ol.l2{padding-inline-start:18px}.ol.l3{padding-inline-start:34px}.ol:hover{background:#ede9fe}
#tpm{display:none;position:fixed;inset:0;background:#0008;z-index:9998;align-items:center;justify-content:center}#tpbody{background:#fff;border-radius:14px;padding:16px;min-width:300px;max-width:92vw;max-height:86vh;overflow:auto}#tpbody label{display:block;font-size:12px;color:#64748b;margin-top:8px}#tpbody input{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:8px;padding:7px;font:14px Cairo,sans-serif}.toast{position:fixed;top:16px;left:50%;transform:translateX(-50%);background:#4c1d95;color:#fff;border-radius:12px;padding:10px 20px;z-index:9999;font-weight:700}
@media(max-width:800px){#smart.open{position:absolute;inset-block:0;inset-inline-end:0;z-index:20;box-shadow:-8px 0 30px #0003}}
@media print{body *{visibility:hidden}#doc,#doc *{visibility:visible}#doc{position:absolute;inset:0;box-shadow:none!important;zoom:1!important;width:auto!important}}
</style>'''
def b(act,label,extra=''): return f'<button data-act="{act}" {extra}>{label}</button>'
BODY='''<main class="wrap" style="max-width:1500px"><section class="sec" style="padding-top:10px">
<div class="swapp">
<div class="rib">
<div class="rg"><input type="text" id="dtitle" value="مستند-ذكي" title="اسم الملف">'''+b('new','📄 جديد')+b('open','📂 فتح docx')+b('docx','💾 حفظ docx')+b('html','HTML')+b('txt','TXT')+b('print','🖨 PDF/طباعة')+'''<input type="file" id="fopen" accept=".docx,.txt,.md,.html,.htm" style="display:none"><input type="file" id="fimg" accept="image/*" style="display:none"></div>
<div class="rg">'''+b('undo','↶')+b('redo','↷')+b('find','🔍 بحث')+'''</div>
<div class="rg"><select id="sty"><option value="">النمط</option><option value="p">نص عادي</option><option value="h1">عنوان 1</option><option value="h2">عنوان 2</option><option value="h3">عنوان 3</option><option value="blockquote">اقتباس</option></select><select id="fnt"><option value="">الخط</option><option>Cairo</option><option>Tahoma</option><option>Arial</option><option>Times New Roman</option><option>Traditional Arabic</option><option>Sakkal Majalla</option><option>Courier New</option></select><select id="fsz"><option value="">الحجم</option><option>12</option><option>14</option><option>16</option><option>18</option><option>20</option><option>24</option><option>28</option><option>36</option><option>48</option></select></div>
<div class="rg">'''+b('b','<b>B</b>')+b('i','<i>I</i>')+b('u','<u>U</u>')+b('s','<s>S</s>')+b('sub','x₂')+b('sup','x²')+'''<input type="color" id="tc" value="#0f172a" title="لون الخط"><input type="color" id="bgc" value="#fef08a" title="تظليل">'''+b('clr','✖ مسح التنسيق')+'''</div>
<div class="rg">'''+b('alR','⇥')+b('alC','↔')+b('alL','⇤')+b('alJ','☰')+b('ul','• قائمة')+b('ol','1. قائمة')+b('outd','⇤ ')+b('ind',' ⇥')+'''<select id="lh"><option value="">تباعد</option><option>1</option><option>1.15</option><option>1.5</option><option>2</option><option>2.5</option></select>'''+b('rtl','⇄ اتجاه المستند')+b('prgdir','⇄ اتجاه الفقرة')+'''</div>
<div class="rg">'''+b('table','▦ جدول')+b('img','🖼 صورة')+b('link','🔗 رابط')+b('hr','― خط')+b('pb','⤓ صفحة جديدة')+b('toc','☰ فهرس')+b('date','📅 تاريخ هجري')+'''</div>
<div class="rg">'''+b('tAddR','+ صف ↓')+b('tAddRB','+ صف ↑')+b('tAddC','+ عمود')+b('tDelR','− صف')+b('tDelC','− عمود')+b('tShade','تظليل خلية')+b('tDel','حذف الجدول')+'''</div>
<div class="rg"><select id="pgm"><option value="n">هوامش عادية</option><option value="w">ضيقة</option><option value="m">واسعة</option></select><select id="pgo"><option value="p">عمودي</option><option value="l">أفقي</option></select><input type="range" id="zoom" min="50" max="150" value="100" title="تكبير"></div>
<div class="rg" style="border:0">'''+b('smart','✨ الذكاء','class="smbtn"')+'''</div></div>
<div id="findbar"><input id="fq" placeholder="بحث"><input id="fr" placeholder="استبدال بـ"><button class="cp" id="fnx">التالي</button><button class="cp" id="fra">استبدال الكل</button><button class="cp" id="fcl">✕</button></div>
<div class="body"><div class="pgwrap"><div id="doc" contenteditable="true" dir="rtl" spellcheck="true" lang="ar"></div></div>
<aside id="smart"><div class="sminner"><div class="smtabs"><button class="smtab on" data-p="w1">📄 قوالب</button><button class="smtab" data-p="w2">✅ مدقق</button><button class="smtab" data-p="w3">📊 قراءة</button><button class="smtab" data-p="w4">➕ إدراج</button><button class="smtab" data-p="w5">🔄 تحويل</button><button class="smtab" data-p="w6">🗂 هيكل</button></div>
<div class="smp" id="w1" style="display:block"><p class="mn">اختر قالبًا، املأ حقوله، فيُدرج في مستندك جاهزًا (التاريخ هجري/ميلادي، والمبالغ تُفقَّط تلقائيًا).</p><div id="tplist"></div></div>
<div class="smp" id="w2"><p class="mn">يفحص الأخطاء الشائعة: همزات، تكرار كلمات، مسافات وترقيم. قواعدي وليس ذكاءً اصطناعيًا، فراجع قبل القبول.</p><button class="cp" id="cknow">افحص المستند</button><div id="ckout"></div></div>
<div class="smp" id="w3"><button class="cp" id="rdgo">حلّل النص</button><div id="rdout"></div></div>
<div class="smp" id="w4"><b>تفقيط مبلغ</b><input id="amt" placeholder="مثال: 12500.50"><p id="amto" style="font-weight:800;color:#4c1d95"></p><button class="cp" id="amtin">أدرج التفقيط</button><hr><button class="cp" id="xl2w">📊 إدراج جدول من «إكسل ذكي»</button><button class="cp" id="tocbtn">☰ فهرس المحتويات</button><button class="cp" id="pgbr">⤓ فاصل صفحة</button><button class="cp" id="sigb">✍ سطر توقيع وتاريخ</button></div>
<div class="smp" id="w5"><p class="mn">حدّد النص (أو اترك التحديد فارغًا للمستند كله).</p><button class="cp" id="t2t">نص ← جدول (فواصل/Tab)</button><button class="cp" id="tb2t">جدول ← نص</button><button class="cp" id="cdg">أرقام ٠١٢ ← 012</button><button class="cp" id="chi">أرقام 012 ← ٠١٢</button><button class="cp" id="cpu">ترقيم عربي ، ؛ ؟</button><button class="cp" id="csp">حذف المسافات المتكررة</button><button class="cp" id="ctk">حذف التشكيل والتطويل</button></div>
<div class="smp" id="w6"><div id="olout"></div></div></div></aside></div>
<div class="bar"><span id="wc"></span><span>يُحفظ تلقائيًا في متصفحك · Ctrl+S ينزّل docx</span></div></div>
<div id="tpm"><div id="tpbody"></div></div>
</section></main><script src="/assets/ozip.js"></script><script src="/assets/office.js"></script><script src="/assets/sw.js"></script>'''
t='وورد ذكي: محرر مستندات عربي مجاني مع قوالب ومدقق وتفقيط وفتح وحفظ docx | DIAMOND HUB'
d='محرر مستندات كامل في المتصفح: تنسيق وجداول وصور وفتح وحفظ docx، مع قوالب جاهزة ومدقق عربي وتفقيط المبالغ والتاريخ الهجري وفهرس تلقائي.'
body=hero('وورد ذكي','محرر مستندات يفتح ملفات docx ويحفظها، ومعه قوالب جاهزة ومدقق وتفقيط وفهرس تلقائي.',breadcrumb([("الرئيسية","/"),("الأدوات","/tools/"),("وورد ذكي","/tools/smart-word/")]))+BODY
write('tools/smart-word/index.html',page('/tools/smart-word/',t,d,body,active='/tools/',css_extra=CSS))
