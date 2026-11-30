# -*- coding: utf-8 -*-
"""تمريرة SEO إضافية (آمنة التكرار): lastmod حقيقي في sitemap، noindex لصفحات الإضافات الداخلية،
BreadcrumbList للصفحات الناقصة، og:image احتياطي، وأوصاف فريدة. تعمل في آخر build_all.sh."""
import os, re, json, hashlib, subprocess, datetime, html as H
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));B='https://diamond-tv.shop'
TODAY=datetime.date.today().isoformat()
SKIP=('/.git','/scripts','/node_modules','/assets','/security')
def url_of(p):
    u='/'+os.path.relpath(p,ROOT).replace(os.sep,'/')
    return u[:-10] if u.endswith('index.html') else u
pages={}
for d,ds,fs in os.walk(ROOT):
    if any(x in d.replace(ROOT,'') for x in SKIP): continue
    for f in fs:
        if f.endswith('.html'):
            p=os.path.join(d,f); pages[url_of(p)]=p
def rd(p): return open(p,encoding='utf-8',errors='ignore').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
changed={'noindex':0,'bc':0,'og':0,'desc':0}
data={u:rd(p) for u,p in pages.items()}
def noidx(h): return bool(re.search(r'<meta[^>]+name="robots"[^>]+noindex',h))
# 1) noindex لصفحات الإضافات الداخلية
for u in list(pages):
    if re.search(r'^/(voice-extension/(popup|offscreen|recorder)|tools/store-scanner-extension/ext/popup)\.html$',u) and not noidx(data[u]):
        h=data[u]; h=re.sub(r'<head>','<head><meta name="robots" content="noindex,nofollow">',h,count=1) if '<head>' in h else '<meta name="robots" content="noindex,nofollow">'+h
        data[u]=h; wr(pages[u],h); changed['noindex']+=1
def inj(h,sn):
    return h.replace('</head>',sn+'</head>',1) if '</head>' in h else h.replace('</title>','</title>'+sn,1)
def h1(h):
    m=re.search(r'<h1[^>]*>(.*?)</h1>',h,re.S)
    t=re.sub(r'<[^>]+>','',m.group(1)) if m else ''
    if not t:
        m=re.search(r'<title>(.*?)</title>',h,re.S); t=re.sub(r'\s*[|–-]\s*DIAMOND HUB.*$','',H.unescape(m.group(1)).strip()) if m else ''
    return H.unescape(t).strip()
# 2) BreadcrumbList + og:image
for u,h in list(data.items()):
    if noidx(h) or u=='/404.html' or u.startswith('/google') or 'rel="canonical"' not in h: continue
    o=h
    if 'BreadcrumbList' not in h and u!='/' :
        segs=[s for s in u.strip('/').split('/') if s and not s.endswith('.html')] if u.endswith('/') else [s for s in u.strip('/').split('/')]
        items=[('الرئيسية',B+'/')]
        acc=''
        parts=u.strip('/').split('/')
        for i,s in enumerate(parts[:-1]):
            acc+='/'+s; pu=acc+'/'
            if pu in data and not noidx(data[pu]): items.append((h1(data[pu])[:80] or s,B+pu))
        items.append((h1(h)[:90] or parts[-1],B+u))
        if len(items)>=2:
            ld={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":l} for i,(n,l) in enumerate(items)]}
            h=inj(h,'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False,separators=(',',':'))+'</script>'); changed['bc']+=1
    if 'og:image' not in h:
        h=inj(h,'<meta property="og:image" content="'+B+'/og.png"><meta name="twitter:image" content="'+B+'/og.png">'); changed['og']+=1
    if h!=o: data[u]=h; wr(pages[u],h)
# 3) أوصاف فريدة/كافية
def getd(h):
    m=re.search(r'name="description" content="([^"]*)"',h); return m.group(1) if m else None
groups={}
for u,h in data.items():
    if noidx(h): continue
    d=getd(h)
    if d: groups.setdefault(d,[]).append(u)
def setd(u,nd):
    h=data[u]; nd=H.escape(nd,quote=True)
    h=re.sub(r'(name="description" content=")[^"]*"',lambda x:x.group(1)+nd+'"',h,count=1)
    h=re.sub(r'(property="og:description" content=")[^"]*"',lambda x:x.group(1)+nd+'"',h,count=1)
    h=re.sub(r'(name="twitter:description" content=")[^"]*"',lambda x:x.group(1)+nd+'"',h,count=1)
    data[u]=h; wr(pages[u],h); changed['desc']+=1
for d,us in groups.items():
    if len(us)>1:
        for u in sorted(us)[1:]:
            t=h1(data[u])
            if t and t not in H.unescape(d): setd(u,(H.unescape(d).rstrip('.؟ ')+' — '+t)[:165])
for u,h in list(data.items()):
    if noidx(h): continue
    d=getd(h)
    if d is not None and 0<len(d)<70:
        t=h1(h)
        if t and t not in d: setd(u,(H.unescape(d).rstrip('. ')+' — '+t+' على DIAMOND HUB.')[:165])
# 4) sitemap lastmod حقيقي: يتغير فقط عند تغيّر محتوى الصفحة (مع تجاهل ?v= لكسر الكاش)
LJ=os.path.join(ROOT,'scripts','lastmod.json')
hist=json.load(open(LJ)) if os.path.exists(LJ) else {}
base={}
if not hist:
    try:
        out=subprocess.run(['git','log','--name-only','--format=@%cs'],cwd=ROOT,capture_output=True,text=True,timeout=120).stdout
        cur=None;commits=[]
        for ln in out.splitlines():
            if ln.startswith('@'): cur=[ln[1:],[]];commits.append(cur)
            elif ln.strip() and cur: cur[1].append(ln.strip())
        for dte,fs in commits:
            if len(fs)>300: continue
            for f in fs:
                if f not in base: base[f]=dte
    except Exception: pass
def norm(h): return re.sub(r'\?v=\d+','',h)
sm=open(os.path.join(ROOT,'sitemap.xml'),encoding='utf-8').read()
def fix(m):
    u=m.group(1)
    if u not in data: return m.group(0)
    hs=hashlib.md5(norm(data[u]).encode('utf-8')).hexdigest()[:12]
    e=hist.get(u)
    if e is None:
        f=pages[u][len(ROOT)+1:]; dte=base.get(f) or '2026-11-26'; hist[u]=[hs,dte]
    elif e[0]!=hs: hist[u]=[hs,TODAY]
    return '<loc>'+B+u+'</loc><lastmod>'+hist[u][1]+'</lastmod>'
sm2=re.sub(r'<loc>'+re.escape(B)+r'([^<]*)</loc><lastmod>[^<]*</lastmod>',fix,sm)
open(os.path.join(ROOT,'sitemap.xml'),'w',encoding='utf-8').write(sm2)
json.dump(hist,open(LJ,'w'),ensure_ascii=False,sort_keys=True)
print('seo_extra',changed,'lastmod entries',len(hist))
