# -*- coding: utf-8 -*-
"""يرسل روابط الموقع إلى IndexNow (Bing/Yandex وغيرها). تشغيل: python3 scripts/indexnow.py [عدد]"""
import re, sys, json, urllib.request
KEY = "0b1dc7086abd4a0d69e75d6b4acf89f2"; H = "diamond-tv.shop"
urls = re.findall(r'<loc>(.*?)</loc>', open('sitemap.xml', encoding='utf-8').read())[:int(sys.argv[1]) if len(sys.argv) > 1 else 10000]
req = urllib.request.Request('https://api.indexnow.org/indexnow', json.dumps({"host": H, "key": KEY, "keyLocation": f"https://{H}/{KEY}.txt", "urlList": urls}).encode(), {'Content-Type': 'application/json; charset=utf-8'})
print(urllib.request.urlopen(req, timeout=30).status, len(urls))
