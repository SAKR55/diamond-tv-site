# -*- coding: utf-8 -*-
"""تقوية أمان الصفحات الثابتة (آمن للتكرار): referrer، CSP خفيف، rel=noopener، noindex للإدارة، security.txt."""
import re, glob, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.chdir(ROOT)
CSP='<meta http-equiv="Content-Security-Policy" content="object-src \'none\'; base-uri \'self\'; upgrade-insecure-requests">'
REF='<meta name="referrer" content="strict-origin-when-cross-origin">'
ADMIN=('admin/','mugharrid-app/admin/','distributor/','account/')
def fix_a(m):
    t=m.group(0)
    if 'target="_blank"' not in t: return t
    if 'rel="' in t:
        def r(x):
            v=x.group(1)
            for w in ('noopener','noreferrer'):
                if w not in v.split(): v+=' '+w
            return 'rel="'+v+'"'
        return re.sub(r'rel="([^"]*)"',r,t,1)
    return t[:-1]+' rel="noopener noreferrer">'
n=0
for f in glob.glob('**/*.html',recursive=True):
    if f.startswith(('node_modules','.git')):continue
    try:s=open(f,encoding='utf-8').read()
    except:continue
    o=s
    if '</head>' in s:
        add=''
        if 'Content-Security-Policy' not in s:add+=CSP
        if 'name="referrer"' not in s:add+=REF
        if add:s=s.replace('</head>',add+'</head>',1)
        if f.startswith(ADMIN) and 'frame-bust' not in s:s=s.replace('</head>','<script>/*frame-bust*/if(top!==self){try{top.location=self.location}catch(e){document.documentElement.style.display="none"}}</script></head>',1)
        if f.startswith(ADMIN) and 'noindex' not in s:s=s.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>',1)
    s=re.sub(r'<a\s[^>]*>',fix_a,s)
    if s!=o:open(f,'w',encoding='utf-8').write(s);n+=1
os.makedirs('.well-known',exist_ok=True)
open('.well-known/security.txt','w').write('Contact: https://diamond-tv.shop/\nPreferred-Languages: ar, en\nExpires: 2027-12-31T00:00:00.000Z\nCanonical: https://diamond-tv.shop/.well-known/security.txt\n')
print('security pass: files changed',n)
