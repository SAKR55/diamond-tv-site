# -*- coding: utf-8 -*-
"""دمج مولّد الفاتورة المكرر في /tools/quotation-maker/: تحويل + تحديث الروابط + إزالته من الخريطة. آمن للتكرار."""
import os, re, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OLD, NEW = '/business/tools/invoice-generator/', '/tools/quotation-maker/'
TT, DD = 'مولّد عرض سعر وفاتورة (مع شعارك) مجانًا', 'أنشئ عرض سعر أو فاتورة ضريبية أو مبدئية أو أمر شراء بشعارك وختمك وتوقيعك، بنود وخصم وضريبة 15% وباركود ZATCA، ثم اطبعه PDF أو أرسله واتساب. مجاني بالعربية ويعمل في متصفحك.'
# 1) إعادة تسمية الأداة الرئيسية
f = os.path.join(R, 'tools/quotation-maker/index.html'); h = open(f, encoding='utf-8').read()
h = re.sub(r'<title>.*?</title>', f'<title>{TT} | DIAMOND HUB</title>', h, 1, re.S)
h = re.sub(r'(name="description" content=")[^"]*', lambda m: m.group(1) + DD, h, 1)
h = re.sub(r'(property="og:title" content=")[^"]*', lambda m: m.group(1) + TT, h, 1)
h = re.sub(r'(property="og:description" content=")[^"]*', lambda m: m.group(1) + DD, h, 1)
h = re.sub(r'(name="twitter:title" content=")[^"]*', lambda m: m.group(1) + TT, h, 1)
h = re.sub(r'(name="twitter:description" content=")[^"]*', lambda m: m.group(1) + DD, h, 1)
h = re.sub(r'<h1([^>]*)>.*?</h1>', lambda m: f'<h1{m.group(1)}>مولّد عرض سعر وفاتورة (مع شعارك)</h1>', h, 1, re.S)
open(f, 'w', encoding='utf-8').write(h)
# 2) الروابط
n = 0
for ext in ('html', 'json', 'txt'):
    for p in glob.glob(os.path.join(R, '**', '*.' + ext), recursive=True):
        if '/.git/' in p or p.endswith('business/tools/invoice-generator/index.html'): continue
        try: s = open(p, encoding='utf-8').read()
        except Exception: continue
        if OLD in s or 'https://diamond-tv.shop' + OLD in s:
            open(p, 'w', encoding='utf-8').write(s.replace(OLD, NEW)); n += 1
# 3) الخريطة
sm = os.path.join(R, 'sitemap.xml'); s = open(sm, encoding='utf-8').read()
s = re.sub(r'\s*<url><loc>https://diamond-tv\.shop' + re.escape(OLD) + r'</loc>.*?</url>', '', s)
open(sm, 'w', encoding='utf-8').write(s)
# 4) صفحة التحويل
os.makedirs(os.path.join(R, 'business/tools/invoice-generator'), exist_ok=True)
open(os.path.join(R, 'business/tools/invoice-generator/index.html'), 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>{TT}</title><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://diamond-tv.shop{NEW}"><meta http-equiv="refresh" content="0;url={NEW}"><script>location.replace("{NEW}"+location.search+location.hash)</script></head><body><p><a href="{NEW}">انتقلت الأداة إلى هذه الصفحة</a></p></body></html>')
print('merge_invoice: links updated in', n, 'files')
