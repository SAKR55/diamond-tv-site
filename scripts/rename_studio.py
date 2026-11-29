# -*- coding: utf-8 -*-
"""توحيد اسم «محرر التصميم» إلى «استيديو التصميم» في كل الصفحات (آمن للتكرار)."""
import os, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); n = 0
for ext in ('html', 'json', 'txt', 'xml'):
    for p in glob.glob(os.path.join(R, '**', '*.' + ext), recursive=True):
        if '/.git/' in p: continue
        try: s = open(p, encoding='utf-8').read()
        except Exception: continue
        if 'محرر التصميم' in s: open(p, 'w', encoding='utf-8').write(s.replace('محرر التصميم', 'استيديو التصميم')); n += 1
print('rename_studio:', n)
