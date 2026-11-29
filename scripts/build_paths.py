# -*- coding: utf-8 -*-
"""صفحة المسارات /paths/: من الهدف إلى الدرس ثم الأداة ثم التصدير. تشغيل: python3 scripts/build_paths.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from portal_common import *
PATHS = [
 ('🎬', 'أصنع قناة فيديو', 'من الفكرة إلى فيديو منشور بمقاس المنصة.', [
  ('/claude/course/', 'تعلّم كتابة الأفكار والسيناريو مع Claude'),
  ('/prompt-studio/', 'ولّد برومبت للسيناريو والعنوان'),
  ('/studio/animation/', 'حوّل السيناريو إلى أنيميشن (قوالب جاهزة)'),
  ('/studio/video/', 'اجمع المشاهد والصور في فيديو'),
  ('/studio/design/', 'صمّم الصورة المصغّرة')]),
 ('🛒', 'أبيع منتجي أونلاين', 'متجر وإعلان وأرقام واضحة.', [
  ('/ecommerce/', 'جهّز متجرك وأدوات التجارة الإلكترونية'),
  ('/tools/ads-roas-profit-calculator/', 'احسب ربح إعلانك قبل الصرف'),
  ('/prompt-studio/', 'اكتب وصف المنتج وإعلانه'),
  ('/studio/design/', 'صمّم بوست وستوري وبطاقة الأسعار'),
  ('/studio/animation/', 'اصنع إعلانًا متحركًا قصيرًا')]),
 ('💼', 'أبحث عن وظيفة', 'سيرة ذاتية قوية وتحضير للمقابلة.', [
  ('/cv/', 'ابنِ سيرتك الذاتية'),
  ('/prompt-studio/', 'حسّن الرسالة التعريفية بالذكاء الاصطناعي'),
  ('/claude/course/', 'تعلّم استخدام Claude في التحضير'),
  ('/studio/design/', 'صمّم بطاقة أعمالك')]),
 ('🏢', 'أدير مشروعي', 'حسابات وأدوات أعمال يومية.', [
  ('/business/', 'أدوات الأعمال'),
  ('/accounting/', 'أدوات المحاسبة'),
  ('/studio/presentation/', 'جهّز عرضًا تقديميًا'),
  ('/studio/design/', 'صمّم هويتك البصرية')]),
]
CSS = '<style>.pg{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px}.pgc{border:1px solid #e2e8f0;border-radius:14px;padding:18px;background:#fff}.pgc h3{margin:6px 0}.pgc ol{padding-inline-start:20px;margin:10px 0 0;line-height:2}.pgc li a{font-weight:700}</style>'
cards = ''.join(f'<div class="pgc"><div style="font-size:32px">{i}</div><h3>{e(t)}</h3><p>{e(d)}</p><ol>' + ''.join(f'<li><a href="{u}">{e(x)}</a></li>' for u, x in s) + '</ol></div>' for i, t, d, s in PATHS)
t = 'مسارات خطوة بخطوة: من هدفك إلى النتيجة | DIAMOND HUB'
d = 'اختر هدفك (قناة فيديو، متجر، وظيفة، مشروع) واتبع مسارًا عربيًا من الدرس إلى الأداة إلى التصدير.'
body = hero('اختر هدفك… ونحن نرتّب الخطوات', 'كل مسار يربط الدرس بالأداة الجاهزة والتصدير، دون تشتّت بين الأقسام.', breadcrumb([("الرئيسية", "/"), ("المسارات", "/paths/")])) + f'<main class="wrap"><section class="sec"><div class="pg">{cards}</div></section></main>'
write('paths/index.html', page('/paths/', t, d, body, active='/paths/', css_extra=CSS))
