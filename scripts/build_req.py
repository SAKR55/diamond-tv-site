# -*- coding: utf-8 -*-
"""اطلب أداة /tools/request/: مطابقة فورية مع الأدوات الموجودة + تقدير التوفير + طلب جاهز للإرسال. تشغيل: python3 scripts/build_req.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portal_common import *

U = '/tools/request/'
FAQ = [("هل يُرسل طلبي تلقائيًا؟", "لا. الصفحة تعمل في متصفحك فقط، ولا يصلنا شيء إلا إذا ضغطت بنفسك زر واتساب أو البريد. مسودتك تُحفظ على جهازك وحده."),
       ("كيف أعرف أن الأداة موجودة أصلًا؟", "أثناء كتابتك تقارن الصفحة وصفك بكل أدوات الموقع (أكثر من 320 أداة) وتعرض الأقرب فورًا مع نسبة التطابق، فقد توفّر على نفسك الانتظار."),
       ("ما نسبة التوفير المستخدمة في الحساب؟", "افتراضي 80% من وقت المهمة، وتستطيع تغييرها بالمنزلق. هي تقدير يساعدك على ترتيب الأولوية وليست وعدًا بمدة تنفيذ."),
       ("هل أضمن تنفيذ طلبي؟", "لا نعد بتنفيذ كل طلب، لكن الطلبات الواضحة التي تتكرر وتوفّر وقتًا كثيرًا هي الأولى بالدراسة."),
       ("ماذا أفعل إن أردت الأداة الآن؟", "انسخ «تعليمات البناء بالذكاء الاصطناعي» في القسم الرابع والصقها في Claude أو ChatGPT، فيبنيان لك أداة في ملف واحد تعمل على جهازك."),
       ("هل يمكنني مشاركة طلبي مع زميل؟", "نعم، زر «نسخ رابط الطلب» ينشئ رابطًا يحمل كل تفاصيل طلبك ليفتحه زميلك ويعدّله.")]

CSS = '''<style>
.rq{max-width:860px;margin:0 auto;padding:6px 0 30px}.rq-card{background:#fff;border:1px solid #e5eaf5;border-radius:18px;padding:20px;margin:16px 0;box-shadow:0 6px 20px rgba(30,41,90,.05)}
.rq-card h2{margin:0 0 12px;font-size:1.2rem}.rq label.l{display:block;font-weight:700;margin:12px 0 5px}.rq textarea,.rq input[type=text],.rq input[type=number],.rq select{width:100%;box-sizing:border-box;padding:11px;border:1.5px solid #ddd6f7;border-radius:12px;font:inherit;background:#fff}
.rq textarea:focus,.rq input:focus,.rq select:focus{outline:none;border-color:#7c3aed;box-shadow:0 0 0 4px #7c3aed22}.rq-ta{position:relative}.rq-mic{position:absolute;inset-inline-start:8px;bottom:8px;border:0;background:#f1edff;border-radius:50%;width:38px;height:38px;font-size:18px;cursor:pointer}.rq-mic.on{background:#dc2626;animation:rqp 1s infinite}@keyframes rqp{50%{opacity:.5}}
.rq-chips,#rq-ex{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;align-items:center}.rq-mut{color:#6b6490;font-size:.88rem}.rq-ex{border:1px dashed #c4b5fd;background:#faf9ff;border-radius:999px;padding:6px 12px;font:inherit;font-size:.85rem;cursor:pointer;color:#4c1d95}.rq-ex:hover{background:#f1edff}
.rq-chip{display:inline-flex}.rq-chip input{position:absolute;opacity:0}.rq-chip span{border:1.5px solid #ddd6f7;border-radius:999px;padding:7px 13px;cursor:pointer;font-size:.9rem;background:#fff}.rq-chip input:checked+span{background:#7c3aed;color:#fff;border-color:#7c3aed}.rq-chip input:focus-visible+span{outline:3px solid #7c3aed55}
.rq-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.rq-mh{font-weight:800;margin:14px 0 8px}.rq-none{background:#faf9ff;border-radius:12px;padding:12px;color:#6b6490;margin-top:12px}
.rq-m{display:block;border:1px solid #e5eaf5;border-radius:14px;padding:12px 14px;margin-bottom:8px;text-decoration:none;color:inherit;background:#fcfbff}.rq-m:hover{border-color:#7c3aed;background:#f7f4ff}.rq-mt{display:block;font-weight:800}.rq-md{display:block;color:#6b6490;font-size:.85rem;margin:2px 0 7px}
.rq-bar{display:block;height:6px;background:#eee9fb;border-radius:9px;overflow:hidden}.rq-bar i{display:block;height:100%;border-radius:9px;background:#a78bfa}.rq-bar.hi i{background:#10b981}.rq-bar.md i{background:#f59e0b}
#rq-save{background:linear-gradient(135deg,#f5f3ff,#fdf2f8);border-radius:14px;padding:13px;margin-top:14px;line-height:1.8}.rq-pr{display:inline-block;border-radius:999px;padding:2px 11px;font-size:.8rem;font-weight:800;color:#fff;background:#6b7280}.rq-pr.hi{background:#10b981}.rq-pr.md{background:#f59e0b}
.rq pre,#rq-spec,#rq-prompt{font-family:inherit;line-height:1.8;background:#faf9ff}.rq-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.rq-btns button{border:0;border-radius:12px;padding:11px 16px;font:inherit;font-weight:800;cursor:pointer;background:#7c3aed;color:#fff}.rq-btns button.o{background:#fff;color:#4c1d95;border:1.5px solid #c4b5fd}.rq-btns button.w{background:#16a34a}.rq-btns button:disabled{opacity:.4;cursor:not-allowed}
.rq-h{display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid #eee9fb;padding:9px 0;font-size:.92rem}.rq-h button{border:1px solid #ddd6f7;background:#fff;border-radius:8px;padding:4px 10px;font:inherit;font-size:.8rem;margin-inline-start:4px;cursor:pointer}
#rq-toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%) translateY(20px);background:#1c1830;color:#fff;padding:11px 20px;border-radius:12px;opacity:0;transition:.25s;pointer-events:none;z-index:99}#rq-toast.on{opacity:1;transform:translateX(-50%)}
.rq-note{font-size:.85rem;color:#6b6490;margin-top:10px}.rq input[type=range]{width:100%;padding:0}
</style>'''

SEL = lambda opts: ''.join(f'<option value="{v}">{t}</option>' for v, t in opts)
body = hero('💡 اطلب أداة توفّر وقتك', 'صف ما تفعله يدويًا كل مرة. سنعرض لك فورًا ما لدينا من أدوات قريبة، ثم نحوّل وصفك إلى طلب جاهز بحساب للوقت الذي ستوفّره.',
            crumbs='<a href="/">الرئيسية</a> › <a href="/tools/">الأدوات</a> › اطلب أداة', eyebrow='الأدوات')
body += f'''<main class="rq wrap">
<section class="rq-card" id="s1"><h2>1) ما الذي تفعله يدويًا ويأخذ وقتك؟</h2>
<div class="rq-ta"><textarea id="rq-task" rows="4" maxlength="600" placeholder="مثال: أنسخ أسماء العملاء من Excel وأرسل لكل واحد رسالة واتساب، وأقضي في ذلك 40 دقيقة كل أسبوع" aria-label="وصف المهمة"></textarea><button type="button" id="rq-mic" class="rq-mic" aria-label="إملاء صوتي" title="تحدّث بدل الكتابة">🎙️</button></div>
<div id="rq-ex"></div><div id="rq-match" aria-live="polite"></div></section>
<section class="rq-card" id="s2"><h2>2) تفاصيل تسرّع التنفيذ <span class="rq-mut" style="font-weight:400;font-size:.85rem">(نقترحها تلقائيًا مما كتبته، عدّلها إن شئت)</span></h2>
<label class="l">ماذا لديك كمدخلات؟</label><div class="rq-chips" id="rq-in"></div>
<label class="l">ماذا تريد أن تحصل عليه؟</label><div class="rq-chips" id="rq-out"></div>
<div class="rq-g"><div><label class="l" for="rq-freq">كم مرة تكررها؟</label><select id="rq-freq">{SEL([('many','عدة مرات في اليوم'),('day','يوميًا'),('week','أسبوعيًا'),('month','شهريًا'),('once','مرة واحدة')])}</select></div>
<div><label class="l" for="rq-min">دقائق المهمة في كل مرة</label><input id="rq-min" type="number" min="1" max="1440" inputmode="numeric" placeholder="مثال: 30"></div>
<div><label class="l" for="rq-ppl">كم شخصًا يكررها؟</label><input id="rq-ppl" type="number" min="1" max="500" value="1" inputmode="numeric"></div></div>
<label class="l" for="rq-pct">نسبة التوفير المتوقعة من الأداة: <b id="rq-pctv">80%</b></label><input id="rq-pct" type="range" min="20" max="95" step="5" value="80">
<div id="rq-save" aria-live="polite"></div>
<div class="rq-g"><div><label class="l" for="rq-field">مجال عملك</label><select id="rq-field">{SEL([('','—'),('تجارة إلكترونية','تجارة إلكترونية'),('محاسبة ومالية','محاسبة ومالية'),('موارد بشرية','موارد بشرية'),('تسويق ومحتوى','تسويق ومحتوى'),('تعليم','تعليم'),('مقاولات وصيانة','مقاولات وصيانة'),('مطاعم وضيافة','مطاعم وضيافة'),('شخصي','شخصي'),('أخرى','أخرى')])}</select></div>
<div><label class="l" for="rq-urg">مدى الاستعجال</label><select id="rq-urg">{SEL([('','—'),('هذا الأسبوع','هذا الأسبوع'),('هذا الشهر','هذا الشهر'),('بلا موعد محدد','بلا موعد محدد')])}</select></div></div>
<label class="l" for="rq-sample">مثال على مدخل ومخرج (اختياري لكنه يرفع جودة الطلب)</label><textarea id="rq-sample" rows="3" placeholder="مثال: المدخل: «أحمد — 0555…»، المخرج: «مرحبًا أحمد، طلبك جاهز»"></textarea>
<label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="rq-priv"> ملفاتي حساسة، أريد أداة تعمل على جهازي دون رفع</label>
<div class="rq-g"><div><label class="l" for="rq-name">اسمك (اختياري)</label><input id="rq-name" type="text" maxlength="60" autocomplete="name"></div><div><label class="l" for="rq-contact">جوالك أو بريدك (اختياري)</label><input id="rq-contact" type="text" maxlength="80" dir="ltr" autocomplete="off"></div></div></section>
<section class="rq-card" id="s3"><h2>3) طلبك جاهز</h2><textarea id="rq-spec" rows="10" readonly aria-label="نص الطلب"></textarea>
<div class="rq-btns"><button type="button" class="rq-act w" id="rq-wa">📲 أرسل عبر واتساب</button><button type="button" class="rq-act" id="rq-mail">✉️ أرسل بالبريد</button><button type="button" class="rq-act o" id="rq-cp">📋 نسخ الطلب</button><button type="button" class="rq-act o" id="rq-lk">🔗 نسخ رابط الطلب</button><button type="button" class="rq-act o" id="rq-sh">↗ مشاركة</button></div>
<p class="rq-note">لا يُرسل شيء تلقائيًا: يصلنا طلبك فقط حين تضغط زر واتساب أو البريد وترسل الرسالة بنفسك. يمكنك أيضًا الضغط Ctrl+Enter في خانة المهمة للانتقال للتفاصيل.</p></section>
<section class="rq-card" id="s4"><h2>4) لا تنتظر: ابنِها الآن بالذكاء الاصطناعي</h2><p class="rq-mut" style="margin-top:0">نحوّل طلبك إلى تعليمات جاهزة. الصقها في Claude أو ChatGPT فيبنيان لك أداة في ملف HTML واحد تعمل على جهازك.</p>
<textarea id="rq-prompt" rows="9" readonly aria-label="تعليمات البناء"></textarea><div class="rq-btns"><button type="button" id="rq-cpai">📋 نسخ التعليمات</button><button type="button" class="o" onclick="window.open('https://claude.ai/new','_blank','noopener')">فتح Claude</button><button type="button" class="o" onclick="window.open('https://chatgpt.com/','_blank','noopener')">فتح ChatGPT</button></div></section>
<section class="rq-card"><h2>🗂 طلباتي على هذا الجهاز</h2><div id="rq-hist"></div></section>
<section class="rq-card"><h2>أسئلة شائعة</h2>{faq_html(FAQ)}</section></main><div id="rq-toast" role="status"></div><script src="/assets/tsearch.js" defer></script><script src="/assets/req.js" defer></script>'''
t = 'اطلب أداة مجانية توفّر وقتك: مطابقة فورية وطلب جاهز | DIAMOND HUB'
d = 'صف المهمة التي تأخذ وقتك فنعرض لك الأدوات الجاهزة الأقرب من أكثر من 320 أداة، ونحسب التوفير المتوقع، ونجهّز طلبًا يُرسل بواتساب أو بريد، وتعليمات لبناء الأداة بنفسك.'
write(U.strip('/') + '/index.html', page(U, t, d, body, breadcrumb([("الرئيسية", "/"), ("الأدوات", "/tools/"), ("اطلب أداة", U)]) + faq_ld(FAQ), active='/tools/', css_extra=CSS))
print('request page built')
