# -*- coding: utf-8 -*-
"""يولّد الصفحة الرئيسية الجديدة (بوابة). تشغيل: python3 scripts/build_home.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from portal_common import *
from ecom_articles2 import ARTICLES2
from ecom_content import ARTICLES as A1


# ---- فئات الأدوات + الشريط المتحرك (تُقرأ من tools/index.html) ----
import re as _re2, html as _html
def _tools_cats():
    t = open(os.path.join(ROOT, "tools/index.html"), encoding="utf-8").read()
    out = []
    for sec in _re2.split(r'<section class="tsec"', t)[1:]:
        m = _re2.search(r'id="([\w-]+)"', sec)
        h = _re2.search(r'<h2>(.*?)</h2><p>(.*?)</p>', sec)
        if not (m and h) or m.group(1) == "recent": continue
        title = _re2.sub(r'<[^>]+>', '', h.group(1)).strip()
        ic, _, name = title.partition(" ")
        tools = []
        for a in _re2.finditer(r'<a class="card" href="([^"]+)"><div class="ic">(.*?)</div><h3>(.*?)</h3>', sec):
            e = _re2.sub(r'<[^>]+>', '', a.group(2)).strip()
            tools.append((a.group(1), e if e and len(e) < 5 else "🛠️", _re2.sub(r'<[^>]+>', '', a.group(3)).strip()))
        if tools: out.append((m.group(1), ic, name, _re2.sub(r'<[^>]+>', '', h.group(2)).strip(), tools))
    return out
CATS = _tools_cats()
def _mq(items, rev=False):
    a = ''.join(f'<a href="{u}"><span>{e}</span>{n}</a>' for u, e, n in items)
    dur = len(items) * 9  # ~21px/s تقريبًا: السرعة ثابتة مهما كان عدد الأدوات
    return f'<div class="mq{" r" if rev else ""}" aria-label="أدوات مختارة"><div class="tr" style="animation-duration:{dur}s">{a}{a}</div></div>'
_seen=set(); _all=[]
for _c in CATS:
    for _t in _c[4][:9]:
        if _t[0] not in _seen: _seen.add(_t[0]); _all.append(_t)
_h=len(_all)//2
MARQUEE = '<section class="mqs"><div class="mqh">🛠️ أدوات مجانية تعمل الآن في متصفحك</div>' + _mq(_all[:_h]) + _mq(_all[_h:], True) + '</section>'
_PAL=["#7c3aed","#0ea5e9","#fb923c","#14b8a6","#ec4899","#2563eb","#0f9f6e","#8b5cf6","#f59e0b","#0891b2"]
def _cat_html():
    c = '<section class="s" id="tool-cats"><div class="wrap"><div class="center"><span class="eyebrow">فئات الأدوات</span><h2 class="h2">كل أداة في قسمها</h2><p class="lead" style="margin:6px auto 0">' + str(sum(len(x[4]) for x in CATS)) + ' أداة موزّعة على ' + str(len(CATS)) + ' فئة — اختر الفئة وافتح الأداة مباشرة.</p></div><br><div class="tcats">'
    for i, (cid, ic, name, desc, tools) in enumerate(CATS):
        chips = ''.join(f'<a href="{u}">{e} {n}</a>' for u, e, n in tools[:5])
        c += f'<div class="tcat" style="--c:{_PAL[i % len(_PAL)]}"><div class="th"><span class="ti">{ic}</span><div><h3><a href="/tools/#{cid}">{name}</a></h3><small>{len(tools)} أداة</small></div></div><p>{desc}</p><div class="chips">{chips}</div><a class="all" href="/tools/#{cid}">عرض كل أدوات الفئة ←</a></div>'
    return c + '</div><p class="center" style="margin-top:22px"><a class="btn btn-g" href="/tools/">🛠️ تصفّح كل الأدوات</a></p></div></section>'

SITE_FAQ = [
 ("ما هو DIAMOND HUB؟", "منصة عربية مجانية تضم أكاديمية Claude وكورس ChatGPT، مكتبة أطفال، تعلّم الإنجليزية، قسم التجارة الإلكترونية بأدواته ومقالاته، وتطبيق IPTV للمشاهدة."),
 ("هل المحتوى والأدوات مجانية؟", "نعم، الكورسات والأدوات والمقالات مجانية وتعمل في متصفحك دون تسجيل. كذلك تطبيق المشاهدة مجاني بكود تفعيل."),
 ("من أين أبدأ في تعلّم Claude؟", "ابدأ من أكاديمية Claude: كورس من درسين إلى عشرين درسًا بمستويات، ثم استخدم أداة كتابة المتطلبات والبرومت والخطة."),
 ("هل يوجد قسم للتجار؟", "نعم، قسم التجارة الإلكترونية فيه حاسبات الهامش وROAS وتكلفة الاستيراد وقوالب الموردين والعملاء ومقالات الإدارة وحل المشكلات."),
 ("أين تطبيق المشاهدة؟", "كل ما يخص تطبيق DIAMOND TV من تحميل وتفعيل وشرح وأسئلة موجود الآن في قسم التطبيق /app/."),
 ("هل بياناتي تُحفظ على خوادمكم؟", "الأدوات تعمل في متصفحك، وتقدّمك يُحفظ محليًا على جهازك فقط. لا نرسل ما تكتبه في الأدوات."),
]
SECS = [
 ("🤖","أكاديمية Claude","كورس موسّع بمستويات، وأداة تكتب المتطلبات والبرومت والخطة، ومقالات تطبيقية.","#7c3aed",[("الكورس","/claude/course/"),("أداة البرومت","/claude/prompt-builder/"),("الأكاديمية","/claude/")]),
 ("💬","مختبر ChatGPT","دروس وأدلة وأدوات لاستخدام ChatGPT في العمل والدراسة.","#0f9f6e",[("المختبر","/prompt-studio/")]),
 ("📚","مكتبة الأطفال","كتب وقصص وأنشطة للأطفال مع نصائح للقراءة.","#ec4899",[("المكتبة","/store/")]),
 ("🗣️","تعلّم الإنجليزية","خطة تعلّم وعبارات يومية وممارسة للمحادثة.","#2563eb",[("ابدأ","/mugharrid/")]),
 ("🛒","التجارة الإلكترونية","أدوات وقوالب ومقالات للاستيراد والبيع أونلاين وإدارة المتجر وحل المشكلات.","#fb923c",[("المركز","/ecommerce/"),("الأدوات","/ecommerce/tools/"),("حاسبة الاستيراد","/import/calc.html")]),
 ("🧰","أدوات الأعمال","أكثر من 220 أداة للمحاسبة والتسويق ودراسة السوق والإدارة والموارد البشرية وأدوات الموظف، وبعضها يجهّز لك برومت للذكاء الاصطناعي.","#0ea5e9",[("كل الأدوات","/business/"),("محاسبة","/business/finance/"),("تسويق","/business/marketing/"),("موارد بشرية","/business/hr/")]),
 ("🧮","مرجع المحاسب","43 معيارًا دوليًا بملخصات وقيود وأمثلة رقمية ونصائح، وأدوات ذكية للمطابقات والفحوص.","#0891b2",[("المرجع","/accounting/"),("مطابقة البنك","/business/tools/bank-reconciliation-matcher/")]),
 ("🎨","استوديو التصميم والفيديو","محرر تصميم بقوالب وخطوط عربية وأشكال وأيقونات وفلاتر، وصانع فيديو احترافي، ومصمم متاجر وصفحات هبوط بالنقر والسحب — مثل كانفا مجانًا.","#ec4899",[("المحرر","/studio/design/"),("الفيديو","/studio/video/"),("مصمم المتاجر","/tools/landing-page-builder/"),("نظرة عامة","/studio/")]),
("📄","السيرة الذاتية","440 قالب سيرة، فحص ATS، تحسين الإنجازات، خطاب تقديم وتحضير مقابلات.","#14b8a6",[("المركز","/cv/"),("ابنِ سيرتك","/cv/builder/"),("فحص ATS","/cv/ats-checker/")]),
 ("📖","كتب الذكاء الاصطناعي","12 كتابًا عربيًا مجانيًا بفصول مفصلة عن الذكاء الاصطناعي والاستيراد وبدء المتجر للقراءة أو الطباعة.","#8b5cf6",[("المكتبة","/library/")]),
 ("📺","تطبيق DIAMOND TV","مشغّل IPTV عربي مجاني: تحميل وتفعيل وشرح كامل.","#7c3aed",[("التطبيق","/app/"),("تحميل","/download/")]),
]
body = '<header class="phero"><div class="wrap center"><span class="pill">💎 أدوات احترافية مجانية بالعربية</span>' \
 '<h1>أدواتك المهنية في مكان واحد<br><span class="g-text">PDF · محاسبة · تصميم · تعلّم</span></h1>' \
 '<p class="lead">حوّل وحرّر PDF وExcel، أدر حساباتك وضرائبك، صمّم متجرك وعروضك وسيرتك، وتعلّم الذكاء الاصطناعي — كل شيء مجاني وبالعربية ويعمل داخل متصفحك.</p>' \
 '<form class="hsearch" action="/search/" method="get" role="search"><input type="search" name="q" placeholder="ابحث في 300+ أداة: PDF، محاسبة، سيرة ذاتية، متجر…" aria-label="ابحث في الموقع" autocomplete="off"><button type="submit">🔍 ابحث</button></form>' \
 '<ul class="trust"><li>✔ بلا تسجيل</li><li>🔒 ملفاتك لا تغادر جهازك</li><li>🌐 عربي بالكامل</li><li>📱 يعمل على الجوال</li></ul>' \
 '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;margin-top:18px"><a class="btn btn-g" href="/tools/">🛠️ تصفّح كل الأدوات (300+)</a><a class="btn btn-o" href="/claude/course/">🚀 كورس Claude</a><a class="btn" href="/paths/" style="background:#fff;color:#4c1d95;border:1px solid #ddd6fe">🧭 مسارات جاهزة لهدفك</a></div>' \
 '<div class="path"><a href="/tools/smart-excel/">📗 إكسل ذكي</a><a href="/tools/smart-word/">📘 وورد ذكي</a><a href="/tools/meetings-pro/">🗓 الاجتماعات والمواعيد</a><a href="/tools/pdf-editor/">📄 PDF Editor</a><a href="/tools/pdf-to-excel/">📊 PDF to Excel</a><a href="/tools/general-ledger-trial-balance/">📒 اليومية والأستاذ</a><a href="/tools/quotation-maker/">🧾 عرض سعر</a><a href="/studio/design/">🎨 استيديو التصميم</a><a href="/cv/builder/">💼 سيرة ذاتية</a><a href="/tools/landing-page-builder/">🏪 مصمم المتاجر</a></div>' \
 '<div class="stats"><div class="stat"><b>9</b><span>أقسام</span></div><div class="stat"><b>+210</b><span>مقالًا ودليلًا</span></div><div class="stat"><b>+300</b><span>أداة مجانية</span></div><div class="stat"><b>100%</b><span>مجاني بلا تسجيل</span></div></div></div></header>' + MARQUEE + '<main>' \
 '<section class="s"><div class="wrap"><h2 style="text-align:center;margin-bottom:14px">⚡ ابدأ صنع شيء الآن في دقيقة</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px">' \
 '<a class="card" href="/studio/animation/" style="text-decoration:none;color:inherit"><div style="font-size:30px">🎭</div><b>أنيميشن من قالب</b><p style="margin:6px 0 0;font-size:14px">اختر قالبًا جاهزًا (إعلان، قصة، درس) وعدّل النص وصدّر MP4.</p></a>' \
 '<a class="card" href="/studio/video/" style="text-decoration:none;color:inherit"><div style="font-size:30px">🎬</div><b>فيديو من صورك ومقاطعك</b><p style="margin:6px 0 0;font-size:14px">اقصّ المقاطع وغيّر سرعتها وأضف موسيقى وصدّر بسرعة.</p></a>' \
 '<a class="card" href="/studio/photos/" style="text-decoration:none;color:inherit"><div style="font-size:30px">🖼️</div><b>صور بمقاسات السوشيال</b><p style="margin:6px 0 0;font-size:14px">فلاتر وتعديل مباشر وقص لكل المنصات في ZIP واحد.</p></a>' \
 '<a class="card" href="/tools/landing-page-builder/" style="text-decoration:none;color:inherit"><div style="font-size:30px">🏪</div><b>متجر أو صفحة هبوط</b><p style="margin:6px 0 0;font-size:14px">صمّم بالنقر والسحب وانسخ شكل أي متجر.</p></a>' \
 '</div></div></section>' \
 '<section class="s whyus"><div class="wrap"><div class="why"><div class="w"><i>🔒</i><b>خصوصية حقيقية</b><span>الأدوات تعمل داخل متصفحك، فلا تُرفع ملفاتك ولا بياناتك إلى أي خادم.</span></div><div class="w"><i>🆓</i><b>مجاني بلا تسجيل</b><span>افتح أي أداة وابدأ في ثوانٍ، بلا اشتراك ولا بطاقة ولا علامة مائية.</span></div><div class="w"><i>🌐</i><b>عربي من الأساس</b><span>واجهات من اليمين لليسار وخطوط عربية وقوالب تناسب السوق السعودي والخليجي.</span></div><div class="w"><i>⚡</i><b>سريع واحترافي</b><span>أدوات متقدمة بنتائج جاهزة للطباعة والتصدير، تعمل على الجوال والحاسوب.</span></div></div></div></section>'
PERS=[("🛒","أنا تاجر","ابدأ من الأرقام: هامش وتسعير وعمولات","/ecommerce/tools/margin-calculator/",[("حاسبة الهامش","/ecommerce/tools/margin-calculator/"),("حاسبة العمولات","/business/tools/sales-commission-calculator/"),("عرض سعر بشعارك","/tools/quotation-maker/"),("ملصق شحن","/tools/shipping-label-maker/"),("كل أدوات التاجر","/ecommerce/tools/")]),
 ("🧮","أنا محاسب","معايير وقيود وأدوات مطابقة","/accounting/",[("دليل القيود بالشرح","/tools/journal-entries-guide/"),("مرجع المعايير","/accounting/"),("مطابقة البنك","/business/tools/bank-reconciliation-matcher/"),("أدوات المحاسبة","/business/finance/")]),
 ("💼","أبحث عن وظيفة","سيرة ذاتية ATS وتحضير مقابلات","/cv/",[("ابنِ سيرتك","/cv/builder/"),("فحص ATS","/cv/ats-checker/"),("مركز السير","/cv/")]),
 ("🎨","أريد تصميمًا","محرر وفيديو وصور وشعارات وQR","/studio/design/",[("المحرر (جديد: تبويب ذكي)","/studio/design/"),("أدوات الصور","/studio/photos/"),("صانع الفيديو","/studio/video/")]),
 ("🏪","أريد متجرًا أو صفحة هبوط","صمّم متجرك وانسخ شكل أي متجر وعدّل بالنقر والسحب","/tools/landing-page-builder/",[("مصمم المتاجر والصفحات","/tools/landing-page-builder/"),("فاحص المتاجر (إضافة)","/tools/store-scanner-extension/"),("بنرات وتصميم","/studio/design/")]),
 ("🤖","أتعلم الذكاء الاصطناعي","كورسات وكتب وأدوات برومت","/claude/course/",[("كورس Claude","/claude/course/"),("كتب الذكاء الاصطناعي","/library/"),("مختبر ChatGPT","/prompt-studio/")])]
body += '<section class="s"><div class="wrap"><div class="center"><span class="eyebrow">ابدأ بسرعة</span><h2 class="h2">ما الذي تحتاجه اليوم؟</h2></div><br><div class="grid gx m2 pers">' + ''.join(f'<div class="card pers-c"><div class="ic">{i}</div><h3><a href="{u}" style="color:inherit">{t}</a></h3><p>{d}</p><div class="links">' + ''.join(f'<a href="{lu}">{ln}</a>' for ln, lu in ls) + '</div></div>' for i, t, d, u, ls in PERS) + '</div></div></section>'
NEW=[("🏪","مصمم المتاجر والصفحات","متجر متعدد المنتجات، هيدر وبنرات وسلايدر، تحرير بالنقر والسحب","/tools/landing-page-builder/"),("🎬","محرر الفيديو الاحترافي","قص وسرعة وفلاتر وترجمة وصوت وتصدير GIF","/studio/video/"),("🖼","استوديو الصور والخامات","خلفيات وإطارات وتراكبات وتدرجات لونية","/studio/photos/"),("🧩","فاحص المتاجر (إضافة متصفح)","افحص أي متجر واستنسخ شكله إلى المحرر","/tools/store-scanner-extension/"),("🧠","مخطط المشروع الذكي","اكتب اسم مشروعك واحصل على خطة وتوصيات","/tools/smart-project-planner/"),("🧾","سندات قبض وصرف","قوالب بترويسة شركتك وتفقيط تلقائي","/tools/receipt-payment-voucher/"),("🔳","باركود الفاتورة الضريبية","QR بصيغة TLV لهيئة الزكاة","/tools/zatca-invoice-qr/"),("📈","محلل النسب المالية","سيولة وربحية ورافعة مع توصيات","/tools/financial-ratios-analyzer/"),("⏳","أعمار الذمم","شرائح ومخصص خسائر ائتمانية","/tools/receivables-aging-report/"),("⚖️","PDF Compare","قارن نسختين وأظهر الفروق بالألوان","/tools/pdf-compare/"),("🛡️","PDF Redact","حجب نهائي للآيبان والجوال والهوية","/tools/pdf-redact/"),("🧾","Invoice Extractor","فواتير PDF إلى جدول بيانات جاهز","/tools/pdf-invoice-extractor/"),("📊","PDF to Excel","جداول PDF في ملف Excel منسّق وخيارات تقسيم النص","/tools/pdf-to-excel/"),("📄","PDF Editor","دمج وتقسيم وتدوير ونص عربي وتوقيع وعلامة مائية","/tools/pdf-editor/"),("🔁","PDF Converter","إلى صور ونص، صور إلى PDF، ضغط وتقسيم","/tools/pdf-converter/"),("📝","محوّل المستندات","Word ↔ نص وHTML، Markdown إلى Word وPDF، CSV وJSON","/tools/document-converter/"),("📒","دليل القيود المحاسبية","36 قيدًا بالشرح والحسابات T وضريبة 15%","/tools/journal-entries-guide/"),("✨","المحرر الذكي","تغيير مقاس ذكي وتبديل ألوان وفحص جودة التصميم","/studio/design/"),("🧾","عرض سعر + ملصق شحن","بشعارك وضريبة 15% وباركود والدفع عند الاستلام","/tools/quotation-maker/"),("📦","إثبات التسليم","إيصال بصور مختومة وتوقيع وبصمة تحقق","/tools/delivery-proof/"),("🏦","فاحص الآيبان السعودي","تحقق MOD 97 وتعرّف على البنك","/tools/saudi-iban-checker/")]
NEW=NEW[:15]
body += _cat_html()
body += '<section class="s alt"><div class="wrap"><div class="center"><span class="eyebrow">جديد</span><h2 class="h2">أحدث الإضافات</h2></div><br><div class="newstrip">' + ''.join(f'<a class="nw" href="{u}"><span class="ni">{i}</span><b>{t}</b><small>{d}</small></a>' for i, t, d, u in NEW) + '</div></div></section>'
GR=[("🎓","التعلّم والمحتوى","كورسات وكتب ومقالات بالعربية",["أكاديمية Claude","مختبر ChatGPT","كتب الذكاء الاصطناعي","تعلّم الإنجليزية","مكتبة الأطفال"]),("🧰","الأعمال والمال","أدوات ومراجع للتاجر والمحاسب والباحث عن عمل",["أدوات الأعمال","التجارة الإلكترونية","مرجع المحاسب","السيرة الذاتية"]),("🎨","الإبداع والتصميم","صمّم وأنتج صورًا وفيديوهات احترافية",["استوديو التصميم والفيديو"]),("📺","التطبيق","مشاهدة وتحميل وتفعيل",["تطبيق DIAMOND TV"])]
body += '<section class="s" id="sections"><div class="wrap"><div class="center"><span class="eyebrow">الأقسام</span><h2 class="h2">اختر ما يناسبك</h2><p class="lead" style="margin:6px auto 0">كل الأقسام مرتبطة ببعضها — <a href="/map/">🗺 شاهد خريطة الموقع الكاملة</a></p></div>'
for gi,gt,gd,names in GR:
    items=[x for n in names for x in SECS if x[1]==n]
    body += f'<h3 class="grp-h"><span>{gi}</span> {gt} <small>{gd}</small></h3><div class="grid gx ' + ('o1' if len(items)==1 else 'm1' if len(items)%3==1 else 'm2' if len(items)%3==2 else 'm0') + '">' + ''.join(f'<div class="card sec-card" style="--c:{c}"><div class="ic">{ic}</div><h3>{t}</h3><p>{d}</p><div class="links">' + ''.join(f'<a href="{u}">{n}</a>' for n, u in ls) + '</div></div>' for ic, t, d, c, ls in items) + '</div>'
body += '</div></section>'
body += '<section class="s alt"><div class="wrap"><div class="center"><span class="eyebrow">كل يوم جديد</span><h2 class="h2">مبتكر اليوم</h2></div><br><div data-spark="all"></div></div></section>'
feat = [("🎯","مخطط الأرباح العكسي","/business/tools/reverse-profit-planner/"),("🧮","حاسبة الهامش وسعر البيع","/ecommerce/tools/margin-calculator/"),("🤖","مجهّز برومت المحاسب","/business/tools/finance-ai-prompts/"),("✍️","أداة كتابة البرومت والخطة","/claude/prompt-builder/"),("🧳","حاسبة نهاية الخدمة","/business/tools/end-of-service/"),("💸","حاسبة عمولات المبيعات","/business/tools/sales-commission-calculator/")]
body += '<section class="s"><div class="wrap"><div class="center"><span class="eyebrow">الأكثر استخدامًا</span><h2 class="h2">أدوات تعمل فورًا</h2></div><br><div class="grid g3">' + ''.join(f'<a class="card" href="{u}"><div class="ic">{i}</div><h3>{t}</h3><span class="more">افتحها ←</span></a>' for i, t, u in feat) + '</div></div></section>'
arts = [("/articles/claude-prompt-writing-guide/","الذكاء الاصطناعي","كيف تكتب برومت ناجحًا لـClaude","قواعد عملية وقالب جاهز."),
        ("/articles/solve-low-sales-new-store/","حلول مشكلات","متجري لا يبيع: تشخيص من 7 خطوات","اعرف أين تضيع مبيعاتك."),
        ("/articles/ecommerce-pricing-margin-guide/","التسعير","كيف تحسب سعر البيع وهامش الربح","مثال بالأرقام وحاسبة."),
        ("/articles/cash-flow-small-store/","إدارة مالية","إدارة السيولة في المتجر الصغير","لماذا يخسر المربحون؟")]
body += '<section class="s alt"><div class="wrap"><div class="center"><span class="eyebrow">مقالات مختارة</span><h2 class="h2">اقرأ وتعلّم</h2></div><br><div class="grid g4">' + ''.join(f'<a class="card" href="{u}"><span class="tag">{t}</span><h3>{h}</h3><p>{p}</p></a>' for u, t, h, p in arts) + '</div><p class="center" style="margin-top:26px"><a class="btn btn-o" href="/articles/">كل المقالات</a></p></div></section>'
body += '<section class="s"><div class="wrap"><div class="ctaband"><div><h2>ابدأ الآن — كل شيء مجاني</h2><p>لا تسجيل ولا بطاقة. افتح أي أداة أو كورس وابدأ في ثوانٍ.</p></div><div><a class="btn btn-w" href="/claude/course/">🚀 ابدأ التعلّم</a> <a class="btn btn-w2" href="/business/tools/">🧰 تصفّح الأدوات</a></div></div></div></section>'
body += '<section class="s"><div class="wrap narrow"><div class="center"><h2 class="h2">أسئلة شائعة</h2></div><br>' + faq_html(SITE_FAQ) + '</div></section>'
body += '''<section class="s alt" id="contact"><div class="wrap narrow center"><span class="eyebrow">تواصل معنا</span><h2 class="h2">يسعدنا سماعك</h2><p class="lead">للاستفسار أو الاقتراح أو طلب كود التطبيق المجاني.</p><br><a class="btn btn-g" href="mailto:sales@diamond-tv.shop" data-mail-text>sales@diamond-tv.shop</a><div class="social-wrap" style="margin-top:20px"><div class="social-bar" id="socialMain"></div></div></div></section></main>'''
body += '<script>/* مصادر الروابط الاجتماعية */</script>' + open('/tmp/contact_script.html', encoding='utf-8').read()

org = {"@context": "https://schema.org", "@graph": [
 {"@type": "Organization", "name": "DIAMOND HUB", "url": BASE + "/", "email": "sales@diamond-tv.shop", "logo": BASE + "/assets/og.png", "description": "منصة عربية مجانية بأكثر من 300 أداة تعمل داخل المتصفح: PDF، محاسبة، تصميم وفيديو، مصمم متاجر وصفحات هبوط، سير ذاتية، وكورسات الذكاء الاصطناعي."},
 {"@type": "WebSite", "name": "DIAMOND HUB", "url": BASE + "/", "inLanguage": "ar", "potentialAction": {"@type": "SearchAction", "target": BASE + "/search/?q={search_term_string}", "query-input": "required name=search_term_string"}}]}
title = "DIAMOND HUB | 300+ أداة مجانية بالعربية: PDF والمحاسبة والتصميم والمتاجر"
desc = "منصة عربية مجانية بأكثر من 300 أداة تعمل داخل متصفحك دون رفع ملفاتك: PDF وExcel، محاسبة وضرائب، تصميم وفيديو، مصمم متاجر وصفحات هبوط، سيرة ذاتية، مع كورس Claude وتعلّم الإنجليزية."
h = page("/", title, desc, body, ld(org) + faq_ld(SITE_FAQ), "/",
         css_extra='<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css"><link rel="alternate" type="application/rss+xml" title="مقالات DIAMOND HUB" href="/feed.xml"><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1133894458639371" crossorigin="anonymous"></script>')
write("index.html", h)
print("home", len(h))
