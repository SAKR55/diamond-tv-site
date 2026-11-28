# -*- coding: utf-8 -*-
"""يضيف مخطط WebApplication لصفحات الأدوات التي ينقصها (idempotent)."""
import os, re, json, html
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
n = 0
for base, lang in (('tools', 'ar'), ('en', 'en')):
    d = os.path.join(R, base)
    for s in sorted(os.listdir(d)):
        f = os.path.join(d, s, 'index.html')
        if not os.path.isfile(f) or s in ('everyday',): continue
        h = open(f, encoding='utf-8').read()
        if re.search(r'WebApplication|SoftwareApplication', h) or 'rel="canonical"' not in h: continue
        t = re.search(r'<title>(.*?)</title>', h, re.S); ds = re.search(r'name="description" content="(.*?)"', h)
        u = re.search(r'rel="canonical" href="(.*?)"', h)
        if not (t and ds and u): continue
        ld = {"@context": "https://schema.org", "@type": "WebApplication", "name": html.unescape(t.group(1).split('|')[0].strip()), "description": html.unescape(ds.group(1)),
              "url": u.group(1), "applicationCategory": "UtilitiesApplication", "operatingSystem": "Any", "browserRequirements": "Requires JavaScript",
              "inLanguage": lang, "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "SAR"},
              "publisher": {"@type": "Organization", "name": "DIAMOND HUB", "url": "https://diamond-tv.shop/"}}
        tag = '<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
        h = h.replace('</head>', tag + '</head>', 1)
        open(f, 'w', encoding='utf-8').write(h); n += 1
print('seo_apps injected', n)
