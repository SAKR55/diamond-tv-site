# -*- coding: utf-8 -*-
"""أدوات محذوفة/مدمجة: تحويل صفحاتها وأدلتها إلى البديل وتحديث الروابط وإزالتها من الخريطة (آمن للتكرار)."""
import os, re, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAIRS = [('/business/tools/sales-message-prompts/', '/business/tools/sales-script-generator/'), ('/articles/guide-sales-message-prompts/', '/business/tools/sales-script-generator/'), ('/business/tools/work-email-templates/', '/tools/business-email-writer/'), ('/articles/guide-work-email-templates/', '/tools/business-email-writer/'), ('/business/tools/writing-prompts/', '/tools/business-email-writer/'), ('/articles/guide-writing-prompts/', '/tools/business-email-writer/')]
for OLD, NEW in PAIRS:
    for ext in ('html', 'json', 'txt'):
        for p in glob.glob(os.path.join(R, '**', '*.' + ext), recursive=True):
            if '/.git/' in p or p.endswith(OLD.strip('/') + '/index.html'): continue
            try: s = open(p, encoding='utf-8').read()
            except Exception: continue
            if OLD in s: open(p, 'w', encoding='utf-8').write(s.replace(OLD, NEW))
    sm = os.path.join(R, 'sitemap.xml'); s = open(sm, encoding='utf-8').read()
    open(sm, 'w', encoding='utf-8').write(re.sub(r'\s*<url><loc>https://diamond-tv\.shop' + re.escape(OLD) + r'</loc>.*?</url>', '', s))
    d = os.path.join(R, OLD.strip('/')); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>انتقلت الأداة</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://diamond-tv.shop{NEW}"><meta http-equiv="refresh" content="0;url={NEW}"><script>location.replace("{NEW}"+location.search+location.hash)</script></head><body><p><a href="{NEW}">انتقلت الأداة إلى هذه الصفحة</a></p></body></html>')
print('merge_removed done')
