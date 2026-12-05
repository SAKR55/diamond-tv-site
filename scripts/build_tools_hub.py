# -*- coding: utf-8 -*-
"""مركز الأدوات /tools/: دليل موحّد منظّم لكل أدوات الموقع. تشغيل: python3 scripts/build_tools_hub.py"""
import os, sys, re, io, contextlib, glob, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portal_common import *
with contextlib.redirect_stdout(io.StringIO()):
    import build_business as BB
T, CATS = BB.T, BB.CATS
HERE = os.path.dirname(os.path.abspath(__file__))
NEW = set()
for f in ('biz_tools14.py', 'biz_tools15.py', 'biz_tools16.py', 'biz_tools17.py', 'biz_tools18.py', 'biz_tools19.py'):
    NEW |= set(re.findall(r"^add\('([a-z0-9-]+)'", open(os.path.join(HERE, f), encoding='utf-8').read(), re.M))

EXTRA = [
 ('creative', '🎨', 'التصميم والصور والفيديو', 'محررات تعمل في المتصفح دون رفع ملفاتك.', [
  ('/studio/design/', '🎨', 'استيديو التصميم', 'قوالب وخطوط عربية ودفعات وباركود وكاروسيل بانورامي.'),
  ('/studio/animation/', '🎭', 'صانع الأنيميشن', 'شخصيات كرتونية بعظام كاملة وسيناريو وخلفيات وفيديو.'),
  ('/studio/video/', '🎬', 'صانع الفيديو', 'اجمع الصور والتصاميم في فيديو بانتقالات وموسيقى.'),
  ('/studio/presentation/', '🎞', 'صانع العروض التقديمية', '500 قالب عروض عربية قابلة للتعديل وتصدير PPTX وPDF.'),
  ('/studio/portfolio/', '💼', 'صانع البورتفوليو', '500 قالب بورتفوليو احترافي وتصدير PDF وPPTX وHTML.'),
  ('/studio/photos/', '🖼️', 'أدوات الصور', 'ضغط وتحويل وتغيير حجم وعلامة مائية وكولاج وPDF.')]),
 ('daily', '🧰', 'الأدوات اليومية والتجارة', 'حاسبات ومحوّلات ومولّدات بدون ذكاء اصطناعي، وبطاقات الأسعار للمحلات.', [
  ('/studio/design/?tool=price', '🏷', 'بطاقات الأسعار والعروض (في المحرر)', 'قوالب وأحجام وتقسيط وباركود، وتعديل كل عنصر كطبقة.'),
  ('/studio/design/?tool=sheet', '🗂', 'ورقة بطاقات أسعار A4 (في المحرر)', 'عدة منتجات في ورقة واحدة جاهزة للطباعة.'),
  ('/studio/design/?tool=split', '🧬', 'رفع تصميم وتفكيكه إلى طبقات', 'ارفع صورة تصميم لتفصل المحرر خلفيتها وأشكالها وصورها ونصوصها وتعدّل كل جزء.'),
  ('/studio/design/?tool=magazine', '📰', 'مجلات العروض والكتالوجات (في المحرر)', 'غلاف وصفحات أسعار وتصدير PDF مع تحكم كامل.'),
  ('/tools/smart-excel/', '📗', 'إكسل ذكي', 'محرر جداول كامل يفتح xlsx ويحفظه + مساعد معادلات بالعربية وتحليل وتنظيف بيانات.'),
  ('/tools/smart-word/', '📘', 'وورد ذكي', 'محرر مستندات يفتح docx ويحفظه + قوالب ومدقق عربي وتفقيط وفهرس.'),
  ('/tools/meetings-pro/', '🗓', 'الاجتماعات والمواعيد والتنبيهات', 'مخطط أجندة لـ 10 أنواع، جدول مهام بتنبيهات، محضر، ومواعيد بين المدن.'),
  ('/tools/office-assistant/', '📊', 'مساعد Excel وWord الذكي', 'معادلات بالعربي، شرح وفحص، ورقة حيّة، دمج مراسلات وتفقيط.'),
  ('/tools/everyday/', '🧰', 'الأدوات اليومية', 'عمر، تاريخ هجري، ضريبة، تفقيط، كلمات مرور وأكثر.'),
  ('/tools/vat-calculator/', '🧾', 'حاسبة ضريبة القيمة المضافة', 'أضف الضريبة أو استخرجها.'),
  ('/tools/zakat-calculator/', '🕌', 'حاسبة الزكاة', 'زكاة المال والذهب والتجارة مع النصاب.'),
  ('/tools/loan-calculator/', '🏦', 'حاسبة القروض والأقساط', 'قسط شهري وجدول سداد.'),
  ('/tools/end-of-service-calculator-saudi/', '💼', 'مكافأة نهاية الخدمة', 'وفق نظام العمل السعودي.'),
  ('/tools/qr-code-generator/', '▦', 'مولّد QR', 'رابط أو واي فاي أو واتساب.'),
  ('/tools/random-picker-draw/', '🎲', 'قرعة واختيار عشوائي', 'فائز أو فرق أو نرد.'),
  ('/tools/pomodoro-timer/', '⏱', 'مؤقت بومودورو', 'جلسات تركيز وراحة.'),
  ('/tools/profit-margin-calculator/', '📈', 'حاسبة هامش الربح', 'هامش وMarkup وسعر البيع للتجار.'),
  ('/tools/gpa-calculator/', '🎓', 'حاسبة المعدل GPA', 'فصلي وتراكمي من 5 أو 4.'),
  ('/tools/developer-text-tools/', '🧑‍💻', 'أدوات المطورين', 'JSON وBase64 وURL وSlug.'),
  ('/tools/accessibility-audit/', '♿', 'فاحص إتاحة الموقع', 'افحص HTML محليًا لرصد مشكلات الصور والنماذج والتنقل وفق WCAG 2.2.'),
  ('/tools/schema-markup-builder/', '🧩', 'منشئ وفاحص البيانات المنظمة', 'أنشئ وافحص Schema.org بصيغة JSON-LD للمقالات والمنتجات والمنشآت والخدمات.'),
  ('/tools/core-web-vitals-analyzer/', '⚡', 'محلل Core Web Vitals', 'حلل JSON من PageSpeed Insights وافصل قياسات الزوار الحقيقيين عن Lighthouse مع خطة تحسين.'),
  ('/tools/color-contrast-checker/', '🎨', 'الألوان وفحص التباين', 'HEX وRGB وHSL وWCAG.'),
  ('/tools/time-zone-converter/', '🌍', 'محوّل المناطق الزمنية', 'اجتماعات دولية بالتوقيت الصيفي.'),
  ('/tools/business-email-writer/', '✉️', 'كاتب الإيميل المهني', 'مسودات احترافية مع فحص جودة وخيارات النسخ والفتح في البريد.'),
  ('/tools/lead-follow-up-planner/', '🔁', 'مخطط متابعة العملاء', 'تسلسل مواعيد ورسائل بريد وواتساب ونصوص مكالمات مع قاعدة توقف واضحة.')]),
 ('ai', '🤖', 'الذكاء الاصطناعي والبرومت', 'أدوات تجهيز الطلبات واستخدام Claude وChatGPT باحتراف.', [
  ('/tools/smart-project-planner/', '🧠', 'مخطط المشروع الذكي', 'اكتب اسم مشروعك فتحصل على خطة 12 أسبوعًا وSWOT وميزانية وبرومتات جاهزة.'),
  ('/claude/prompt-builder/', '🧩', 'باني برومت Claude', 'متطلبات وبرومت وخطة واختبارات في أداة واحدة.'),
  ('/prompt-studio/', '✍️', 'مختبر ChatGPT', 'تجهيز الطلبات والدورة التطبيقية.'),
  ('/tools/ai-skill-quiz/', '🎯', 'اختبار مستواك في الذكاء الاصطناعي', '10 أسئلة وبطاقة نتيجة تشاركها.'),
  ('/tools/data-card/', '📇', 'بطاقة البيانات', 'حوّل صورتك لأنمي واجمع بيانات تواصلك في بطاقة لامعة بباركود واحد.'),
  ('/tools/museum-of-unmade/', '🏛', 'متحف الأشياء التي لم تُصنع', 'اختراع مستحيل أو لقب كل ساعة على بطاقة تشاركها.')
 ]),
 ('office', '🧾', 'المحاسبة والمستندات والأعمال', 'حاسبات محاسبية وسندات وفواتير وأدوات PDF وتحويل المستندات.', [
  ('/tools/signature-stamp-designer/', '✍', 'مصمم الأختام والتوقيعات', 'ختم رسمي (دائري/بيضاوي/مستطيل) وتوقيع بخط اليد بخلفية شفافة وتأثيرات متقدمة.'),
  ('/tools/receipt-payment-voucher/', '🧾', 'سندات قبض وصرف', 'قوالب احترافية بترويسة وشعار شركتك وتفقيط تلقائي وطباعة A4/A5/حراري.'),
  ('/tools/zatca-invoice-qr/', '🔳', 'باركود الفاتورة الضريبية', 'رمز QR (TLV) للفاتورة المبسطة وفق متطلبات هيئة الزكاة.'),
  ('/tools/financial-ratios-analyzer/', '📈', 'محلل النسب المالية', 'سيولة وربحية ونشاط ورافعة وDuPont مع تقييم وتوصيات.'),
  ('/tools/receivables-aging-report/', '⏳', 'تقرير أعمار الذمم', 'شرائح الأيام ومخصص الخسائر الائتمانية والقيد المقترح.'),
  ('/tools/quotation-maker/', '🧾', 'صانع عرض السعر', 'عرض سعر بشعارك وضريبة 15% وطباعة PDF.'),
  ('/tools/shipping-label-maker/', '📦', 'صانع ملصق الشحن', 'ملصق شحنة بباركود والدفع عند الاستلام.'),
  ('/tools/saudi-iban-checker/', '🏦', 'فاحص الآيبان السعودي', 'تحقق من صحة الآيبان السعودي واعرف البنك.'),
  ('/tools/pdf-editor/', '📄', 'PDF Editor', 'دمج وتقسيم وتدوير وإضافة نص عربي وتوقيع وختم وعلامة مائية وترقيم لملفات PDF.'),
  ('/tools/accounting-system/', '💎', 'النظام المحاسبي الذكي', 'فواتير وقيود ومخزون وأصول وعملات وضرائب وتقارير كاملة داخل المتصفح.'),
  ('/tools/general-ledger-trial-balance/', '📒', 'اليومية والأستاذ وميزان المراجعة', 'سجّل القيود لتحصل على الأستاذ والميزان وقائمتي الدخل والمركز المالي.'),
  ('/tools/depreciation-calculator/', '🏭', 'حاسبة الإهلاك', 'جدول إهلاك بأربع طرق مع قيد الإهلاك.'),
  ('/tools/break-even-calculator/', '⚖️', 'حاسبة نقطة التعادل', 'التعادل وهامش المساهمة والأمان والربح المستهدف.'),
  ('/tools/withholding-tax-calculator-saudi/', '🛂', 'حاسبة ضريبة الاستقطاع', '5% و15% و20% بالإجمالي أو الصافي مع القيد.'),
  ('/tools/payroll-calculator-saudi/', '👥', 'كشف الرواتب والتأمينات', 'الصافي وتكلفة المنشأة لعدة موظفين.'),
  ('/tools/pdf-compare/', '⚖️', 'PDF Compare', 'قارن نسختين من PDF أو نص وأظهر الإضافات والحذف والتعديلات بالألوان.'),
  ('/tools/pdf-redact/', '🛡️', 'PDF Redact', 'احجب الآيبان والجوال والهوية والبريد وأي كلمات من PDF بشكل نهائي مع معاينة.'),
  ('/tools/pdf-invoice-extractor/', '🧾', 'Invoice Extractor', 'استخرج رقم الفاتورة والتاريخ والرقم الضريبي والإجمالي من فواتير PDF إلى جدول.'),
  ('/tools/pdf-to-excel/', '📊', 'PDF to Excel', 'حوّل جداول وبيانات أي PDF إلى Excel منسّق بأعمدة وأرقام حقيقية وخيارات تقسيم النص.'),
  ('/tools/pdf-converter/', '🔁', 'PDF Converter', 'تحويل PDF إلى صور ونص، دمج صور في PDF، ضغط وتقسيم واستخراج صفحات.'),
  ('/tools/document-converter/', '📝', 'محوّل المستندات', 'تحويل Word إلى نص وHTML وMarkdown، ونص وMarkdown إلى Word وPDF، وCSV إلى JSON.'),
  ('/tools/journal-entries-guide/', '📒', 'دليل القيود المحاسبية', '36 قيد يومية شائعة بالشرح وحسابات T مع ضريبة القيمة المضافة 15%.'),
  ('/tools/delivery-proof/', '🧾', 'إثبات التسليم', 'إيصال تسليم بصور مختومة وتوقيع وبصمة تحقق، بترويسة وشعار وطباعة.'),
 ]),
 ('cvjobs', '📄', 'السيرة الذاتية والتوظيف', 'من بناء السيرة إلى التحضير للمقابلة.', [
  ('/cv/builder/', '📄', 'منشئ السيرة الذاتية', '440 قالبًا مع تصدير PDF.'),
  ('/cv/ats-checker/', '✅', 'فاحص ATS', 'درجة سيرتك ومطابقتها لكلمات الوظيفة.'),
  ('/cv/bullet-improver/', '⚡', 'محسّن نقاط السيرة', 'حوّل المهام إلى إنجازات قابلة للقياس.'),
  ('/cv/cover-letter/', '✉️', 'خطاب التقديم', 'مولّد خطاب بالعربية.'),
  ('/cv/interview-prep/', '🎤', 'التحضير للمقابلة', 'أسئلة وقالب STAR وتدريب.'),
  ('/cv/keywords/', '🔑', 'كلمات مفتاحية للسيرة', '14 مجالًا وظيفيًا.'),
  ('/cv/linkedin-summary/', '💼', 'نبذة لينكدإن', 'عنوان ونبذة جاهزان.')]),
 ('shop', '🛒', 'أدوات المتجر السريعة', 'حاسبات وقوائم لمن يبدأ متجرًا إلكترونيًا.', [
  ('/ecommerce/tools/margin-calculator/', '📈', 'حاسبة هامش الربح', 'السعر والتكلفة والعمولات.'),
  ('/ecommerce/tools/roas-breakeven/', '🎯', 'ROAS التعادلي', 'أقل عائد إعلاني تحتاجه.'),
  ('/ecommerce/tools/product-description/', '📝', 'وصف المنتج', 'مولّد وصف جذاب.'),
  ('/ecommerce/tools/product-idea-score/', '💡', 'تقييم فكرة منتج', 'درجة جدوى سريعة.'),
  ('/ecommerce/tools/supplier-compare/', '⚖️', 'مقارنة الموردين', 'السعر والجودة والشحن.'),
  ('/ecommerce/tools/supplier-message/', '💬', 'رسالة للمورد', 'قوالب تفاوض ومراسلة.'),
  ('/ecommerce/tools/launch-checklist/', '🚀', 'قائمة إطلاق المتجر', 'تحقق قبل الإطلاق.'),
  ('/tools/whatsapp-link-generator/', '🟢', 'رابط واتساب ورمز QR', 'رابط مباشر مع رسالة جاهزة ورمز QR وكود زر لموقعك.')]),
]
def card(url, ic, title, desc, key, new=False, ai=False):
    badge = ('<span class="tbadge">جديد</span>' if new else '') + ('<span class="badge-ai">AI</span>' if ai else '')
    return (f'<div class="tc" data-k="{key}" data-t="{e(title+" "+desc)}"{" data-new=1" if new else ""}>'
            f'<button type="button" class="fav" aria-label="أضف للمفضلة" title="مفضلة">☆</button>'
            f'<a class="card" href="{url}"><div class="ic">{ic}</div><h3>{e(title)}{badge}</h3><p>{e(desc)}</p><span class="more">افتح الأداة ←</span></a></div>')
groups = []
for c, (ic, nm, ds) in CATS.items():
    cards = [card(f'/business/tools/{t["slug"]}/', t['icon'], t['title'], t['desc'], t['slug'], t['slug'] in NEW, bool(t['ai'])) for t in T if t['cat'] == c]
    groups.append((c, ic, nm, ds, cards))
for g, ic, nm, ds, items in EXTRA:
    groups.append((g, ic, nm, ds, [card(u, i, t, d, u) for u, i, t, d in items]))
total = sum(len(g[4]) for g in groups)
_idx = [{'u': t_['url'], 't': t_['title'], 'd': t_['desc'], 'g': c_} for c_, t_ in [(t['cat'], dict(url='/business/tools/%s/' % t['slug'], title=t['title'], desc=t['desc'])) for t in T]]
_idx += [{'u': u, 't': ti, 'd': de, 'g': g[0]} for g in EXTRA for u, ic, ti, de in g[4]]
with open(os.path.join(ROOT, 'assets', 'tools-index.json'), 'w', encoding='utf-8') as _f:
    json.dump(_idx, _f, ensure_ascii=False, separators=(',', ':'))
newc = sum(1 for g in groups for c in g[4] if 'data-new' in c)
chips = '<button type="button" class="chip on" data-f="all">الكل <i>%d</i></button><button type="button" class="chip" data-f="fav">⭐ المفضلة <i id="favn">0</i></button><button type="button" class="chip" data-f="new">🆕 جديد <i>%d</i></button>' % (total, newc)
chips += ''.join(f'<button type="button" class="chip" data-f="{g[0]}">{g[1]} {g[2]} <i>{len(g[4])}</i></button>' for g in groups)
sections = ''.join(f'<section class="tsec" data-g="{g[0]}" id="{g[0]}"><div class="thead"><h2>{g[1]} {g[2]}</h2><p>{g[3]}</p></div><div class="grid g3">{"".join(g[4])}</div></section>' for g in groups)
CSS = '''<style>
.thub-hero{padding:28px 0 8px;text-align:center}.thub-hero h1{font-size:clamp(1.6rem,4vw,2.3rem);margin:6px 0}.thub-hero p{color:#6b6490;margin:0 auto;max-width:640px}
.tbar{position:sticky;top:var(--nh,66px);z-index:20;background:rgba(255,255,255,.94);backdrop-filter:blur(10px);border-bottom:1px solid #ece8fb;padding:12px 0;margin-top:14px}
.tbar input{width:100%;padding:13px 18px;border:2px solid #e4def9;border-radius:14px;font:inherit;font-size:1rem}.tbar input:focus{outline:none;border-color:#7c3aed;box-shadow:0 0 0 4px #7c3aed22}
.chips{display:flex;flex-wrap:wrap;gap:8px;padding:10px 2px 2px;max-height:52px;overflow:hidden;transition:max-height .25s}.chips.open{max-height:600px}.tmeta{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:8px;font-size:.85rem;color:#6b6490}.tmeta button{border:0;background:#f1edff;color:#5b21b6;border-radius:999px;padding:5px 14px;font:inherit;font-weight:700;cursor:pointer}.tbar{position:sticky}@media(max-width:700px){.chips{max-height:48px}}.chip{flex:none;border:1.5px solid #e4def9;background:#fff;border-radius:999px;padding:7px 14px;font:inherit;font-size:.88rem;font-weight:700;color:#3b2d73;cursor:pointer;white-space:nowrap}
.chip i{font-style:normal;background:#f1edff;border-radius:999px;padding:1px 8px;margin-inline-start:4px;font-size:.78rem;color:#5b21b6}.chip.on{background:linear-gradient(135deg,#7c3aed,#db2777);border-color:transparent;color:#fff}.chip.on i{background:#ffffff33;color:#fff}
.tsec{padding:26px 0 6px}.thead h2{margin:0;font-size:1.35rem}.thead p{margin:4px 0 14px;color:#6b6490}
.tc{position:relative}.tc .card{height:100%}.fav{position:absolute;top:10px;inset-inline-end:10px;z-index:2;border:0;background:#f5f3ff;border-radius:50%;width:32px;height:32px;font-size:17px;cursor:pointer;color:#a78bfa}.fav.on{color:#f59e0b;background:#fef3c7}
.tbadge{background:#10b981;color:#fff;border-radius:6px;font-size:.68rem;padding:2px 7px;margin-inline-start:6px;vertical-align:middle}
.tempty{text-align:center;padding:40px 0;color:#6b6490;display:none}
@media(max-width:600px){.tbar{padding:8px 0}.thub-hero{padding-top:16px}}
</style>'''
JS = '''<script>(function(){var K='dh-favs',F=[];try{F=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}
var q=document.getElementById('tq'),cards=[].slice.call(document.querySelectorAll('.tc')),secs=[].slice.call(document.querySelectorAll('.tsec[data-g]')),cur='all',em=document.getElementById('tempty');
function sv(){try{localStorage.setItem(K,JSON.stringify(F))}catch(e){}document.getElementById('favn').textContent=F.length}
cards.forEach(function(c){var b=c.querySelector('.fav'),k=c.dataset.k;if(F.indexOf(k)>=0){b.classList.add('on');b.textContent='★'}b.onclick=function(ev){ev.preventDefault();var i=F.indexOf(k);if(i>=0){F.splice(i,1);b.classList.remove('on');b.textContent='☆'}else{F.push(k);b.classList.add('on');b.textContent='★'}sv();apply()}});
function nz(x){return String(x||'').replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase()}
cards.forEach(function(c){c._n=nz(c.dataset.t)});
function apply(){var ws=nz(q.value.trim()).split(/\s+/).filter(Boolean),n=0;cards.forEach(function(c){var g=c.closest('.tsec').dataset.g,ok=ws.every(function(w){return c._n.indexOf(w)>=0})&&(cur==='all'||(cur==='fav'?F.indexOf(c.dataset.k)>=0:cur==='new'?c.hasAttribute('data-new'):g===cur));c.style.display=ok?'':'none';if(ok)n++});
 secs.forEach(function(s){s.style.display=[].some.call(s.querySelectorAll('.tc'),function(c){return c.style.display!=='none'})?'':'none'});em.style.display=n?'none':'block';document.getElementById('treq').href='/tools/request/'+(q.value.trim()?'?q='+encodeURIComponent(q.value.trim()):'');document.getElementById('tcount').textContent=n+' أداة'+(q.value?' مطابقة':'');document.getElementById('tclr').style.display=q.value?'':'none'}
document.getElementById('tclr').onclick=function(){q.value='';apply();q.focus()};var ch=document.getElementById('chs'),tm=document.getElementById('tmore');tm.onclick=function(){var o=ch.classList.toggle('open');tm.textContent=o?'طيّ الفئات ▴':'كل الفئات ▾'};var u0=new URLSearchParams(location.search).get('q');if(u0)q.value=u0;
q.oninput=apply;[].forEach.call(document.querySelectorAll('.chip'),function(b){b.onclick=function(){cur=b.dataset.f;[].forEach.call(document.querySelectorAll('.chip'),function(x){x.classList.toggle('on',x===b)});apply();if(window.scrollY>260)document.querySelector('.tbar').scrollIntoView({behavior:'smooth'})}});
(function(){var R=[];try{R=JSON.parse(localStorage.getItem('dh-recent')||'[]')}catch(e){}if(!R.length)return;var g=document.getElementById('recentg');R.slice(0,6).forEach(function(r){var a=document.createElement('a');a.className='card';a.href='/business/tools/'+r.s+'/';a.innerHTML='<div class="ic"></div><h3></h3><span class="more">افتح ←</span>';a.querySelector('.ic').textContent=r.i;a.querySelector('h3').textContent=r.t;g.appendChild(a)});document.getElementById('recent').style.display=''})();
(function(){var u=new URLSearchParams(location.search).get('q');if(u)q.value=u})();apply();sv();var h=location.hash.slice(1);if(h&&document.querySelector('.chip[data-f="'+h+'"]'))document.querySelector('.chip[data-f="'+h+'"]').click();
document.addEventListener('keydown',function(ev){if(ev.key==='/'&&document.activeElement!==q){ev.preventDefault();q.focus()}})})();</script>'''
body = (f'<header class="thub-hero"><div class="wrap narrow"><div class="crumbs"><a href="/">الرئيسية</a> › الأدوات</div><h1>🛠️ كل <span class="g-text">الأدوات</span> في مكان واحد</h1>'
        f'<p>{total} أداة مجانية تعمل في متصفحك، مرتّبة بالفئات. ابحث، رشّح، وأضف المفضلة لتعود إليها بسرعة. اضغط «/» للبحث.</p><p><a class="btn btn-o" href="/tools/request/">💡 لم تجد أداتك؟ اطلبها</a></p></div></header>'
        f'<div class="tbar"><div class="wrap"><input id="tq" type="search" placeholder="ابحث في {total} أداة: ضريبة، سيرة، تصميم، شحن…" aria-label="بحث في الأدوات"><div class="chips" id="chs">{chips}</div><div class="tmeta"><span id="tcount"></span><span><button type="button" id="tclr" style="display:none">مسح البحث ✕</button> <button type="button" id="tmore">كل الفئات ▾</button></span></div></div></div>'
        f'<main class="wrap"><section class="tsec" id="recent" style="display:none"><div class="thead"><h2>🕘 آخر ما استخدمت</h2><p>أدوات فتحتها مؤخرًا على هذا الجهاز.</p></div><div class="grid g3" id="recentg"></div></section>{sections}<div class="tempty" id="tempty">لا توجد أدوات مطابقة. جرّب كلمة أخرى أو اختر «الكل».<br><a class="btn btn-g" id="treq" href="/tools/request/" style="margin-top:12px">💡 اطلب هذه الأداة</a></div></main>' + JS)
t = f'كل الأدوات المجانية ({total}) — أعمال وتصميم وسيرة ذاتية وذكاء اصطناعي | DIAMOND HUB'
d = f'دليل منظّم لـ {total} أداة مجانية بالعربية: حاسبات مالية وتسويق وتجارة إلكترونية واستيراد وموارد بشرية، محرر تصميم وفيديو، سيرة ذاتية، وأدوات الذكاء الاصطناعي.'
items = [(u, ti) for g in EXTRA for u, ic, ti, de in g[4]][:0]
write('tools/index.html', page('/tools/', t, d, body, breadcrumb([("الرئيسية", "/"), ("الأدوات", "/tools/")]), active='/tools/', css_extra=CSS))
print('tools hub:', total, 'tools,', newc, 'new')
