# -*- coding: utf-8 -*-
"""يولّد /business/: أدوات المحاسبة والتسويق والتجارة والإدارة والموارد + مقالاتها."""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lib'))
from portal_common import *
from biz_tools import T, CATS
import biz_tools2  # يضيف أدوات وفئات
import biz_tools3
import biz_tools4
import biz_tools5
import biz_tools6
import biz_tools7
import biz_tools8
import biz_tools9
import biz_tools10
import biz_tools11
import biz_tools12
import biz_tools13
import biz_tools14
import biz_tools15
import biz_tools16
import biz_tools17
import biz_tools18
import biz_tools19
T[:] = [t for t in T if t['slug'] not in ('invoice-generator', 'writing-prompts')]  # دُمجت في /tools/quotation-maker/
from biz_articles import BIZ
from prompt_articles import PROMPT
from extra_articles import CV, AI, ACC
BIZ = BIZ + PROMPT + CV + AI + ACC
from biz_runtime import RT
URLS = []
NOTE = "الأدوات تقديرية للتخطيط والتعلّم، وتعمل في متصفحك دون إرسال بياناتك. للقرارات المالية والنظامية راجع مختصًا مرخصًا."
from tool_guides import guide
BIZ = BIZ + [guide(t, CATS) for t in T]
import glob as _g, importlib as _il, os as _os
_AD = {}
for _f in sorted(_g.glob(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'lib', 'artdeep*.py'))):
    _AD.update(_il.import_module(_os.path.basename(_f)[:-3]).ART)
for _a in BIZ:
    if _a['slug'] in _AD: _a['sections'] = list(_a['sections']) + list(_AD[_a['slug']])

def presets(t):
    """قوالب جاهزة تُولَّد من حقول الأداة: أحجام ونسب وخيارات."""
    fl = t['fields']; out = []
    keep = ('%', 'نسبة', 'مدة', 'شهر', 'سنة', 'سنوات', 'يوم', 'أيام', 'عدد الأ', 'ساعات', 'ساعة', 'معدل', 'درجة', 'تقييم')
    def scaled(m, pm=None):
        d = {}
        for f in fl:
            v = f.get('v')
            if f['t'] == 'n' and v not in ('', None):
                try: x = float(v)
                except: continue
                pct = any(k in f['l'] for k in keep)
                y = x * (pm if (pct and pm) else (1 if pct else m))
                d[f['id']] = int(y) if y == int(y) else round(y, 2)
        return d
    if any(f['t'] == 'n' and f.get('v') not in ('', None) for f in fl):
        out += [("🌱 بداية صغيرة", scaled(0.3)), ("🏪 نشاط متوسط", scaled(1)), ("🏢 نشاط كبير", scaled(4)), ("🏭 توسّع", scaled(10)),
                ("🛡️ متحفظ", scaled(1, 0.8)), ("🚀 متفائل", scaled(1, 1.25))]
    for f in fl:
        if f['t'] == 'select':
            for o in f['o'][:6]:
                d = scaled(1); d[f['id']] = o[0]
                out.append(("🔁 " + o[1][:22], d))
            break
    seen = set(); res = []
    for n, d in out:
        k = json.dumps(d, sort_keys=True)
        if d and k not in seen: seen.add(k); res.append([n, d])
    return res[:12]
from tool_guides import ecom_guide
from ecom_tools import TOOLS as ET
BIZ = BIZ + [ecom_guide(x[0],x[2],x[3]) for x in ET]
CR = '<a href="/">الرئيسية</a> › <a href="/business/">أدوات الأعمال</a>'
def itemlist(items):
    return ld({"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "url": BASE + u} for i, (n, u) in enumerate(items)]})
byslug = {t['slug']: t for t in T}
bycat = {c: [t for t in T if t['cat'] == c] for c in CATS}
arts_for = {}
for a in BIZ:
    arts_for.setdefault(a['tool'][0].rstrip('/').split('/')[-1], []).append(a)

def tcard(t):
    ai = '<span class="badge-ai">AI</span>' if t['ai'] else ''
    return f'<a class="card" href="/business/tools/{t["slug"]}/" data-t="{e(t["title"]+" "+t["desc"])}"><div class="ic">{t["icon"]}</div><h3>{e(t["title"])}{ai}</h3><p>{e(t["desc"])}</p><span class="more">افتح الأداة ←</span></a>'
def acard(a):
    return f'<a class="card" href="/articles/{a["slug"]}/"><span class="tag">{e(a["tag"])}</span><h3>{e(a["title"])}</h3><p>{e(a["desc"])}</p><span class="more">اقرأ ({a["read"]} د) ←</span></a>'
catbar = lambda on='': '<div class="catbar">' + ''.join(f'<a href="/business/{c}/"{" class=on" if c == on else ""}>{v[0]} {v[1]}</a>' for c, v in CATS.items()) + '</div>'

# hub
body = hero("أدوات <span class='g-text'>الأعمال</span>: محاسبة وتسويق وإدارة وموارد بشرية",
  f"{len(T)} أداة تعمل في متصفحك، وبعضها يجهّز لك برومت للذكاء الاصطناعي، و{len(BIZ)} مقالًا تطبيقيًا.", CR, "🧰 مجانًا وبالعربية",
  extra='<div class="search-box"><input id="sq" type="search" placeholder="ابحث في الأدوات: ضريبة، قسط، مقابلة…" aria-label="بحث"></div>' + catbar() +
        f'<div class="stats"><div class="stat"><b>{len(T)}</b><span>أداة</span></div><div class="stat"><b>{len(BIZ)}</b><span>مقالًا</span></div><div class="stat"><b>{len(CATS)}</b><span>مجالات</span></div><div class="stat"><b>100%</b><span>مجاني</span></div></div>')
body += '<main>'
for c, (ic, nm, ds) in CATS.items():
    body += f'<section class="s{" alt" if list(CATS).index(c) % 2 else ""}" id="{c}"><div class="wrap"><div class="center"><h2 class="h2">{ic} {nm}</h2><p class="lead">{ds}</p></div><br><div class="grid g3" data-grid>' + ''.join(tcard(t) for t in bycat[c]) + f'</div><p class="center" style="margin-top:14px"><a class="btn btn-o" href="/business/{c}/">كل أدوات ومقالات {nm}</a></p></div></section>'
body += '<section class="s"><div class="wrap narrow"><div class="note">' + e(NOTE) + '</div></div></section></main>'
body += '<script>const q=document.getElementById("sq");q.oninput=()=>{const w=q.value.trim().toLowerCase();document.querySelectorAll("[data-t]").forEach(a=>{a.style.display=!w||a.dataset.t.toLowerCase().includes(w)?"":"none"})}</script>'
t = "أدوات الأعمال: محاسبة وتسويق وإدارة وموارد بشرية بالذكاء الاصطناعي | DIAMOND HUB"
d = f"{len(T)} أداة مجانية بالعربية: حاسبة ضريبة وقسط ونقطة تعادل، قائمة دخل، تقويم محتوى، OKR، وصف وظيفي، نهاية خدمة، ومجهزات برومت بالذكاء الاصطناعي."
write("business/index.html", page("/business/", t, d, body, breadcrumb([("الرئيسية", "/"), ("أدوات الأعمال", "/business/")]) + ld({"@context": "https://schema.org", "@type": "CollectionPage", "name": "أدوات الأعمال", "url": BASE + "/business/", "description": d, "inLanguage": "ar"}), "/business/"))
URLS.append(("/business/", "0.9"))

# categories
for c, (ic, nm, ds) in CATS.items():
    arts = [a for a in BIZ if any(tt['cat'] == c for tt in [byslug.get(a['tool'][0].rstrip('/').split('/')[-1], {'cat': ''})])]
    b = hero(f"{ic} {nm}", ds, CR + f' › {nm}') + '<main><section class="s"><div class="wrap">' + catbar(c) + '<div class="grid g3">' + ''.join(tcard(t) for t in bycat[c]) + '</div>'
    if arts: b += '<br><h2 class="h2 center">مقالات</h2><br><div class="grid g3">' + ''.join(acard(a) for a in arts) + '</div>'
    b += '<div class="note" style="margin-top:20px">' + e(NOTE) + '</div></div></section></main>'
    write(f"business/{c}/index.html", page(f"/business/{c}/", f"{nm}: أدوات ومقالات مجانية | DIAMOND HUB", ds + f" {len(bycat[c])} أداة.", b, itemlist([(x['title'], f"/business/tools/{x['slug']}/") for x in bycat[c]]) + breadcrumb([("الرئيسية", "/"), ("أدوات الأعمال", "/business/"), (nm, f"/business/{c}/")]), "/business/"))
    URLS.append((f"/business/{c}/", "0.8"))

def_ok=1
# tools
body = hero("كل أدوات الأعمال", f"{len(T)} �