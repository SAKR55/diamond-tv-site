# -*- coding: utf-8 -*-
"""Build a substantive search landing guide for the professional email writer."""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
from portal_common import BASE, breadcrumb, faq_ld, ld, page, write  # noqa: E402

TOOL = "/tools/business-email-writer/"
ARTICLE = "/articles/how-to-write-professional-email/"
TITLE = "كيف تكتب إيميلًا احترافيًا؟ دليل وقوالب بريد رسمي"
DESC = "تعلم صياغة بريد إلكتروني رسمي واحترافي بالعربية والإنجليزية، مع نماذج لطلب اجتماع وعرض سعر ومتابعة وتوظيف وتذكير بالدفع وأمثلة قابلة للتعديل."
FAQ = [
    ("كيف أكتب إيميلًا رسميًا من البداية؟", "اكتب عنوانًا محددًا، وابدأ بتحية مناسبة، ثم اذكر سبب الرسالة والطلب بوضوح، واختم بخطوة تالية وتوقيعك."),
    ("ما عنوان البريد المناسب لطلب اجتماع؟", "استخدم عنوانًا مباشرًا مثل: طلب اجتماع لمناقشة [الموضوع]، واذكر المدة أو الموعد المقترح في متن الرسالة."),
    ("كيف أكتب إيميل متابعة بعد إرسال عرض سعر؟", "ذكّر المستلم بالعرض وتاريخه، واسأل إن كان يحتاج إلى توضيح أو تعديل، وحدد موعدًا مناسبًا للرد من دون ضغط."),
    ("هل يمكن كتابة رسالة عمل باللغة الإنجليزية؟", "نعم. اختر الإنجليزية في أداة كاتب الإيميل، وحدد نوع الرسالة والنبرة، ثم راجع أسماء الأشخاص والمواعيد قبل إرسال المسودة."),
    ("هل ترسل أداة كتابة البريد الرسالة تلقائيًا؟", "لا. الأداة تنشئ مسودة داخل المتصفح؛ راجعها بنفسك ثم انسخها أو افتحها في تطبيق البريد."),
]

body = '''
<main><article class="s"><div class="wrap narrow prose">
<p>كتابة بريد إلكتروني احترافي لا تحتاج إلى عبارات معقدة. الرسالة الجيدة توضّح سبب التواصل، والمعلومة التي يحتاجها القارئ، والخطوة المطلوبة منه. يساعد هذا الدليل في كتابة إيميل رسمي بالعربية أو الإنجليزية، سواء كنت تتواصل مع عميل أو جهة عمل أو مورد.</p>
<p><a class="btn btn-g" href="/tools/business-email-writer/">✉️ افتح أداة كتابة الإيميل المهني</a></p>
<h2>قالب مختصر لصياغة بريد رسمي</h2>
<ol><li><strong>عنوان الرسالة:</strong> سمِّ الموضوع والطلب، مثل «طلب اجتماع لمناقشة عرض التعاون».</li><li><strong>التحية:</strong> استخدم اسم المستلم إن كان معروفًا، واختر تحية تناسب درجة الرسمية.</li><li><strong>سبب الرسالة:</strong> ابدأ بجملة تشرح لماذا تكتب الآن.</li><li><strong>التفاصيل الضرورية:</strong> أضف السياق أو رقم الطلب أو الموعد، من دون معلومات جانبية.</li><li><strong>الطلب والخطوة التالية:</strong> حدّد المطلوب والموعد المقترح إن كان مهمًا.</li><li><strong>الخاتمة والتوقيع:</strong> اختم بشكر مهذب ثم اكتب اسمك ومسمّاك ووسيلة التواصل اللازمة.</li></ol>
<h2>نماذج إيميلات للعمل يمكنك تعديلها</h2>
<h3>نموذج طلب اجتماع</h3><p><strong>الموضوع:</strong> طلب اجتماع لمناقشة [الموضوع]</p><p>السلام عليكم أستاذ/ة [الاسم]، أود ترتيب اجتماع قصير لمناقشة [الموضوع]. هل يناسبكم [اليوم والوقت]؟ يسعدني اقتراح موعد آخر. شكرًا لوقتكم، [اسمك].</p>
<h3>إيميل متابعة بعد عرض سعر</h3><p><strong>الموضوع:</strong> متابعة عرض السعر الخاص بـ[الخدمة]</p><p>مرحبًا [الاسم]، أتابع معكم بخصوص عرض السعر المرسل بتاريخ [التاريخ]. هل تحتاجون إلى أي توضيح أو تعديل؟ يسعدني الرد على استفساراتكم. مع التحية، [اسمك].</p>
<h3>نموذج بريد إلكتروني للتقديم على وظيفة</h3><p><strong>الموضوع:</strong> التقدم لوظيفة [المسمى الوظيفي] — [اسمك]</p><p>السادة فريق التوظيف، أتقدم لشغل وظيفة [المسمى] لدى [الشركة]. أرفقت سيرتي الذاتية للاطلاع، ويسعدني مناقشة خبرتي وكيف يمكنني دعم فريقكم. شكرًا لوقتكم، [اسمك]، [رقم التواصل].</p>
<h3>رسالة تذكير بسداد فاتورة</h3><p><strong>الموضوع:</strong> تذكير مهذب بفاتورة [رقم الفاتورة]</p><p>مرحبًا [الاسم]، نود تذكيركم بأن الفاتورة [الرقم] بمبلغ [المبلغ] تستحق في [التاريخ]. إذا تم السداد بالفعل، يرجى تجاهل الرسالة وإرسال إشعار التحويل عند التيسر. شكرًا لتعاونكم.</p>
<h3>صياغة بريد اعتذار مهني</h3><p><strong>الموضوع:</strong> اعتذار وتحديث بخصوص [الموضوع]</p><p>مرحبًا [الاسم]، نعتذر عن [الخطأ أو التأخير] ونقدّر أثره عليكم. اتخذنا [الإجراء]، ونتوقع إتمام [الخطوة] في [التاريخ]. شكرًا لتفهمكم، ونرحب بأي استفسار.</p>
<h2>كتابة الإيميل بالإنجليزية</h2><p>لصياغة رسالة عمل باللغة الإنجليزية، حافظ على بنية واضحة: <em>Subject</em> موجز، تحية مثل <em>Dear [Name]</em>، سبب الرسالة، طلب مباشر مهذب، ثم خاتمة مثل <em>Best regards</em>. راجع أسماء الأشخاص والجهات والتواريخ، ولا تترجم التعابير العربية حرفيًا إذا كانت الصياغة الإنجليزية الطبيعية مختلفة.</p>
<h2>اختيار نبرة البريد الإلكتروني</h2><ul><li><strong>رسمية:</strong> للجهات الرسمية، العملاء الجدد، التوظيف والعقود.</li><li><strong>ودية مهنية:</strong> للتواصل المعتاد مع زملاء أو عملاء تعرفهم.</li><li><strong>حازمة ومهذبة:</strong> للتذكير بموعد أو مستحق أو متابعة تحتاج إلى رد واضح.</li></ul>
<h2>أخطاء شائعة في كتابة رسائل العمل</h2><ul><li>عنوان عام لا يوضح الموضوع.</li><li>إخفاء المطلوب داخل فقرة طويلة.</li><li>نسيان المرفقات أو التاريخ أو رقم الفاتورة.</li><li>إرسال المسودة قبل مراجعة الأسماء والنبرة والإملاء.</li><li>استخدام استعجال أو لهجة حادة عندما تكفي عبارة مباشرة ومحترمة.</li></ul>
<h2>استخدم أداة كتابة الإيميل</h2><p>إذا كنت تبحث عن كاتب إيميل رسمي، أو مولّد بريد احترافي، أو نموذج رسالة عمل جاهز، اختر نوع الرسالة واللغة والنبرة والطول في الأداة. يمكنك إنشاء طلب اجتماع، عرض سعر، متابعة، تذكير دفع، رسالة توظيف، استقالة، اعتذار، رد على شكوى أو أنواع أخرى، ثم مراجعة النص قبل استخدامه. تُنشأ المسودة محليًا ولا تُرسل تلقائيًا.</p>
<p><a class="btn btn-g" href="/tools/business-email-writer/">ابدأ كتابة بريد إلكتروني احترافي ←</a></p>
<h2>أسئلة شائعة</h2>'''+''.join(f'<h3>{q}</h3><p>{a}</p>' for q, a in FAQ)+'''</div></article></main>'''
article_schema = ld({
    "@context": "https://schema.org", "@type": "Article", "headline": TITLE,
    "description": DESC, "inLanguage": "ar", "datePublished": "2026-11-30",
    "dateModified": "2026-11-30", "mainEntityOfPage": BASE + ARTICLE,
    "author": {"@type": "Organization", "name": "DIAMOND HUB"},
    "publisher": {"@type": "Organization", "name": "DIAMOND HUB"},
})
write("articles/how-to-write-professional-email/index.html", page(
    ARTICLE, TITLE + " | DIAMOND HUB", DESC,
    '<header class="phero"><div class="wrap narrow center"><div class="crumbs"><a href="/">الرئيسية</a> › <a href="/articles/">المقالات</a></div><span class="pill">دليل عملي · البريد المهني</span><h1>'+TITLE+'</h1><p class="lead">'+DESC+'</p></div></header>' + body,
    article_schema + faq_ld(FAQ) + breadcrumb([("الرئيسية", "/"), ("المقالات", "/articles/"), (TITLE, ARTICLE)]),
    active="/articles/", og_type="article"))

# Add the article as a visible, crawlable link on the tool page and describe its exact functions.
tool_path = ROOT / "tools" / "business-email-writer" / "index.html"
source = tool_path.read_text(encoding="utf-8")
block = ('<div data-email-guide="1"><h2>دليل كتابة البريد الإلكتروني الرسمي والمهني</h2>'
         '<p>قوالب ونماذج لطلب اجتماع، وعرض سعر، ومتابعة عميل، وطلب وظيفة، وتذكير بفاتورة، ورسالة اعتذار بالعربية والإنجليزية.</p>'
         '<a href="/articles/how-to-write-professional-email/">اقرأ دليل صياغة الإيميل مع أمثلة جاهزة ←</a></div>')
if 'data-email-guide="1"' in source:
    source = re.sub(r'<div data-email-guide="1">.*?</div>', block, source, count=1, flags=re.S)
else:
    source = source.replace('<h2>أسئلة شائعة</h2>', block + '<h2>أسئلة شائعة</h2>', 1)
if '<title>' in source:
    source = re.sub(r'<title>.*?</title>', '<title>كتابة إيميل احترافي بالعربية والإنجليزية | DIAMOND HUB</title>', source, count=1, flags=re.S)
new_desc = 'أداة صياغة بريد إلكتروني احترافي بالعربية والإنجليزية. اكتب إيميلًا رسميًا لطلب اجتماع أو عرض سعر أو متابعة أو توظيف أو تذكير بفاتورة، ثم انسخ المسودة.'
source = re.sub(r'(<meta name="description" content=")[^"]*(">)', lambda m: m.group(1) + new_desc + m.group(2), source, count=1)
source = re.sub(r'(<meta property="og:title" content=")[^"]*(">)', r'\1كتابة إيميل احترافي بالعربية والإنجليزية | DIAMOND HUB\2', source, count=1)
source = re.sub(r'(<meta name="twitter:title" content=")[^"]*(">)', r'\1كتابة إيميل احترافي بالعربية والإنجليزية | DIAMOND HUB\2', source, count=1)
source = re.sub(r'(<meta property="og:description" content=")[^"]*(">)', lambda m: m.group(1) + new_desc + m.group(2), source, count=1)
source = re.sub(r'(<meta name="twitter:description" content=")[^"]*(">)', lambda m: m.group(1) + new_desc + m.group(2), source, count=1)
tool_app = {
    "@context": "https://schema.org", "@type": "WebApplication",
    "name": "كاتب الإيميل المهني بالعربية والإنجليزية",
    "alternateName": ["أداة كتابة بريد إلكتروني احترافي", "مولد الإيميلات الرسمية", "Professional email writer"],
    "url": BASE + TOOL, "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web", "inLanguage": ["ar", "en"],
    "isAccessibleForFree": True,
    "featureList": ["صياغة بريد رسمي بالعربية والإنجليزية", "طلب اجتماع", "عرض سعر", "متابعة رسالة", "تذكير بفاتورة", "طلب توظيف", "اعتذار ورد على شكوى", "اختيار النبرة والطول", "نسخ المسودة أو فتحها في البريد"],
    "description": new_desc,
}
tag = ld(tool_app)
if '"alternateName"' in source:
    source = re.sub(r'<script type="application/ld\+json">\{"@context": "https://schema.org", "@type": "WebApplication".*?</script>', tag, source, count=1, flags=re.S)
else:
    source = source.replace('</head>', tag + '</head>', 1)
tool_path.write_text(source, encoding="utf-8")
print("Built email writing guide and refreshed tool SEO.")
