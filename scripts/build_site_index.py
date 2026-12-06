# -*- coding: utf-8 -*-
"""Build a searchable Arabic HTML index from the site's public sitemap."""
import html
import json
import re
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://diamond-tv.shop"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
sys.path.insert(0, str(ROOT / "scripts"))
from portal_common import breadcrumb, e, hero, ld, page, write  # noqa: E402

GROUP_NAMES = {
    "ROOT": "الرئيسية والأقسام العامة",
    "tools": "الأدوات المجانية",
    "business": "أدوات الأعمال",
    "ecommerce": "التجارة الإلكترونية",
    "accounting": "المحاسبة والمعايير",
    "articles": "المقالات والأدلة",
    "library": "المكتبة والكتب التعليمية",
    "claude": "أكاديمية Claude",
    "mugharrid": "تعلم الإنجليزية ومغرّد",
    "prompt-studio": "مختبر ChatGPT والبرومتات",
    "cv": "السيرة الذاتية والتوظيف",
    "jobs": "الأدوات حسب الوظيفة",
    "studio": "استوديو التصميم والإبداع",
    "import": "الاستيراد والتجارة الدولية",
    "en": "الأدوات الإنجليزية",
    "OTHER": "أقسام وخدمات أخرى",
}
GROUP_ORDER = list(GROUP_NAMES)
HUBS = {
    "tools": ("كل الأدوات المجانية", "/tools/"),
    "business": ("أدوات الأعمال", "/business/"),
    "ecommerce": ("مركز التجارة الإلكترونية", "/ecommerce/"),
    "accounting": ("مرجع المحاسب", "/accounting/"),
    "articles": ("مركز المقالات", "/articles/"),
    "library": ("المكتبة", "/library/"),
    "claude": ("أكاديمية Claude", "/claude/"),
    "mugharrid": ("مغرّد لتعلم الإنجليزية", "/mugharrid/"),
    "prompt-studio": ("مختبر ChatGPT", "/prompt-studio/"),
    "cv": ("مركز السيرة الذاتية", "/cv/"),
    "jobs": ("الأدوات حسب الوظيفة", "/jobs/"),
    "studio": ("استوديو التصميم", "/studio/"),
    "import": ("مركز الاستيراد", "/import/"),
    "en": ("English tools", "/en/"),
}


def clean_text(value):
    value = re.sub(r"<(script|style)\b.*?</\1>", " ", value, flags=re.I | re.S)
    value = re.sub(r"<[^>]+>", " ", value)
    return re.sub(r"\s+", " ", html.unescape(value)).strip()


def local_page(url):
    path = url[len(BASE):]
    rel = path.lstrip("/")
    if rel.endswith(".html"):
        candidate = ROOT / rel
    else:
        candidate = ROOT / rel / "index.html" if rel else ROOT / "index.html"
        if not candidate.exists() and rel:
            candidate = ROOT / (rel + ".html")
    return candidate if candidate.is_file() else None


def group_for(path):
    if path == "/":
        return "ROOT"
    first = path.strip("/").split("/", 1)[0].split(".", 1)[0]
    return first if first in GROUP_NAMES else "OTHER"


def title_for(source):
    text = source.read_text(encoding="utf-8", errors="ignore")
    h1 = re.search(r"<h1\b[^>]*>(.*?)</h1>", text, re.I | re.S)
    title = clean_text(h1.group(1)) if h1 else ""
    if not title:
        found = re.search(r"<title\b[^>]*>(.*?)</title>", text, re.I | re.S)
        title = clean_text(found.group(1)) if found else "صفحة من DIAMOND HUB"
    title = re.sub(r"\s*[|—-]\s*DIAMOND\s+(?:HUB|TV)\s*$", "", title, flags=re.I).strip()
    return title or "صفحة من DIAMOND HUB"


tree = ET.parse(ROOT / "sitemap.xml")
entries = []
for loc in tree.getroot().findall(f"{{{NS}}}url/{{{NS}}}loc"):
    url = (loc.text or "").strip()
    if not url.startswith(BASE + "/") and url != BASE:
        continue
    source = local_page(url)
    if not source:
        continue
    path = url[len(BASE):] or "/"
    entries.append({"url": path, "title": title_for(source), "group": group_for(path)})

# Keep the interactive site search complete whenever the public sitemap grows.
# Preserve curated titles/descriptions already in the index; fill only missing URLs.
search_path = ROOT / "search-index.json"
try:
    search_items = json.loads(search_path.read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError):
    search_items = []
search_by_url = {item.get("u"): item for item in search_items if item.get("u")}
for item in entries:
    if item["url"] in search_by_url:
        continue
    source = local_page(BASE + item["url"])
    source_text = source.read_text(encoding="utf-8", errors="ignore") if source else ""
    match = re.search(r'<meta\\s+name=["\\']description["\\']\\s+content=["\\'](.*?)["\\']', source_text, re.I | re.S)
    description = clean_text(match.group(1)) if match else item["title"]
    search_by_url[item["url"]] = {"t": item["title"], "u": item["url"], "d": description}
search_path.write_text(json.dumps(list(search_by_url.values()), ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

groups = defaultdict(list)
for item in entries:
    groups[item["group"]].append(item)
for items in groups.values():
    items.sort(key=lambda item: (item["title"].casefold(), item["url"]))

cards = []
for key in sorted(groups, key=lambda value: GROUP_ORDER.index(value) if value in GROUP_ORDER else len(GROUP_ORDER)):
    items = groups[key]
    label = GROUP_NAMES.get(key, GROUP_NAMES["OTHER"])
    hub = HUBS.get(key)
    hub_link = f' · <a href="{hub[1]}">{e(hub[0])}</a>' if hub else ""
    links = "".join(
        f'<li data-page-entry data-search="{e((item["title"] + " " + item["url"]).casefold())}">'
        f'<a href="{e(item["url"])}">{e(item["title"])}</a></li>'
        for item in items
    )
    cards.append(
        f'<details class="site-index-group" data-index-group {"open" if len(items) < 24 else ""}>'
        f'<summary><span>{e(label)}</span><span class="index-count">{len(items)} صفحة</span></summary>'
        f'<p class="group-hub">{len(items)} صفحة في هذا القسم{hub_link}</p>'
        f'<ul class="site-index-list">{links}</ul></details>'
    )

description = "فهرس صفحات DIAMOND HUB العام: تصفّح أو ابحث في الأدوات والمقالات والمكتبة وأقسام الأعمال والتعلّم والتصميم."
list_items = [
    {"@type": "ListItem", "position": i + 1, "name": GROUP_NAMES.get(k, GROUP_NAMES["OTHER"]),
     "url": BASE + HUBS[k][1] if k in HUBS else BASE + "/site-index/"}
    for i, k in enumerate(groups)
]
collection = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": "فهرس صفحات DIAMOND HUB",
    "description": description,
    "url": BASE + "/site-index/",
    "inLanguage": "ar",
    "numberOfItems": len(entries),
    "isPartOf": {"@type": "WebSite", "name": "DIAMOND HUB", "url": BASE},
    "mainEntity": {"@type": "ItemList", "numberOfItems": len(list_items), "itemListElement": list_items},
}
body = (
    '<main class="wrap site-index-main"><section class="sec">'
    '<p class="index-intro">يجمع هذا الفهرس الصفحات العامة الموجودة في خريطة الموقع، مرتبة حسب القسم. استخدم البحث للوصول إلى أداة أو مقال بالاسم.</p>'
    '<div class="index-search"><label for="site-index-search">ابحث في صفحات الموقع</label>'
    '<input id="site-index-search" type="search" autocomplete="off" placeholder="مثال: حاسبة ضريبة، استيراد، Claude" aria-describedby="site-index-status">'
    f'<p id="site-index-status" aria-live="polite">{len(entries)} صفحة متاحة في الفهرس.</p></div>'
    '<div class="index-actions"><button type="button" id="index-expand">فتح الأقسام</button>'
    '<button type="button" id="index-collapse">طي الأقسام</button>'
    '<a href="/sitemap.xml">خريطة XML لمحركات البحث</a></div>'
    f'<div class="site-index-groups">{"".join(cards)}</div>'
    '<noscript><p>الفهرس كامل ظاهر أدناه؛ البحث التفاعلي يحتاج إلى تفعيل JavaScript.</p></noscript>'
    '</section></main>'
    '<style>.site-index-main{max-width:1120px}.site-index-main .sec{padding-top:26px}.index-intro{font-size:1.05rem;line-height:1.9;color:#4b5563}.index-search{display:grid;gap:8px;max-width:760px;margin:24px 0 12px}.index-search label{font-weight:800}.index-search input{width:100%;min-height:50px;padding:12px 15px;border:1px solid #cbd5e1;border-radius:14px;font:inherit;background:#fff;color:#111827}.index-search input:focus{outline:3px solid #c4b5fd;border-color:#7c3aed}.index-search p{margin:0;color:#64748b}.index-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0 22px}.index-actions button,.index-actions a{font:inherit;font-weight:700;border:1px solid #ddd6fe;border-radius:10px;background:#f5f3ff;color:#4c1d95;padding:9px 14px;text-decoration:none;cursor:pointer}.site-index-groups{display:grid;g