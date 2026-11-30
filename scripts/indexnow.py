# -*- coding: utf-8 -*-
"""يرسل روابط الموقع إلى IndexNow (Bing/Yandex وغيرها). تشغيل: python3 scripts/indexnow.py [عدد] أو python3 scripts/indexnow.py --recent 3  (الصفحات المتغيرة آخر 3 أيام فقط)"""
import re, sys, json, urllib.request
KEY = "0b1dc7086abd4a0d69e75d6b4acf89f2"; H = "diamond-tv.shop"
import datetime
_sm = open('sitemap.xml', encoding='utf-8').read()
if len(sys.argv) > 2 and sys.argv[1] == '--recent':
    cut = (datetime.date.today() - datetime.timedelta(days=int(sys.argv[2]))).isoformat()
    urls = [u for u, d in re.findall(r'<loc>(.*?)</loc><lastmod>(.*?)</lastmod>', _sm) if d >= cut]
else:
    urls = re.findall(r'<loc>(.*?)</loc>', _sm)[:int(sys.argv[1]) if len(sys.argv) > 1 else 10000]
req = urllib.request.Request('https://api.indexnow.org/indexnow', json.dumps({"host": H, "key": KEY, "keyLocation": f"https://{H}/{KEY}.txt", "urlList": urls}).encode(), {'Content-Type': 'application/json; charset=utf-8'})
print(urllib.request.urlopen(req, timeout=30).status, len(urls))
