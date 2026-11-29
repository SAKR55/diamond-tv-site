# -*- coding: utf-8 -*-
"""SEO شامل (idempotent): HowTo للأدوات من أدلتها، schema/محتوى لصفحات الاستوديو، Course للأكاديمية،
hreflang للصفحات الإنجليزية، تحميل كسول للصور، فهرس HTML للموقع، llms.txt وrobots. يُشغَّل بعد البناء."""
import os,re,glob,json,html,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));BASE='https://diamond-tv.shop'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
def rd(p): return open(p,encoding='utf-8',errors='ignore').read()
def wr(p,s): open(p,'w',encoding='utf-8').write(s)
def esc(s): return html.escape(s,quote=True)
def inject_ld(s,obj,mark):
    if 'data-seomax="%s"'%mark in s: return s
    tag='<script type="application/ld+json" data-seomax="%s">%s</script>'%(mark,json.dumps(obj,ensure_ascii=False,separators=(',',':')))
    return s.replace('</head>',tag+'</head>',1)
def title_of(s):
    m=re.search(r'<h1[^>]*>(.*?)</h1>',s,re.S);return re.sub(r'<[^>]+>','',m.group(1)).strip() if m else ''
cnt={}
def bump(k): cnt[k]=cnt.get(k,0)+1
# ---------- 1) HowTo للأدوات من دليل الأداة ----------
for f in glob.glob(R+'/tools/*/index.html'):
    s=rd(f)
    if '"HowTo"' in s or 'noindex' in s: continue
    fields=[];kp=[]
    m=re.search(r'href="(/articles/guide-[^"]+)"',s)
    if m and os.path.exists(R+m.group(1)+'index.html'):
        a=rd(R+m.group(1)+'index.html');fields=re.findall(r'«([^»]{2,40})»: القيمة الافتراضية',a)[:6]
        km=re.search(r'مؤشرات رئيسية مثل: (.*?)\.',a);kp=[x.split(':')[0].strip() for x in km.group(1).split('،')] if km else []
    nm=title_of(s) or re.search(r'<title>(.*?)</title>',s).group(1)
    nm=re.sub(r'\s+',' ',nm)
    steps=['افتح أداة «%s» من هذه الصفحة — لا تحتاج تسجيلًا ولا تثبيتًا.'%nm]+(['أدخل «%s» بقيمتك الفعلية.'%x for x in fields] if fields else ['أدخل بياناتك في حقول النموذج (القيم الافتراضية للتجربة قابلة للتعديل).'])
    steps.append('اقرأ النتائج التي تظهر فورًا'+(' (%s).'%'، '.join(kp[:4]) if kp else '.'))
    steps.append('انسخ النتيجة أو اطبعها أو احفظها PDF، وعدّل الأرقام للمقارنة.')
    ld={"@context":"https://schema.org","@type":"HowTo","name":"كيف تستخدم %s"%nm,"description":"خطوات استخدام %s مجانًا بالعربية."%nm,"totalTime":"PT2M","tool":[{"@type":"HowToTool","name":"متصفح الإنترنت"}],"step":[{"@type":"HowToStep","position":i+1,"name":t.split('—')[0].strip(),"text":t} for i,t in enumerate(steps)]}
    wr(f,inject_ld(s,ld,'howto'));bump('howto')
# ---------- 2) الاستوديو: محتوى + schema ----------
ST={
'/studio/':('استوديو التصميم','DesignApplication',['محرر تصميم عربي بخطوط وقوالب وأشكال','قوالب عروض تقديمية وبورتفوليو (500 لكل منهما)','استوديو فيديو بانتقالات وموسيقى وترجمة','أدوات صور: ضغط وتحويل وإزالة خلفية وعلامة مائية','تصدير PNG وJPG وPDF وPPTX وGIF وMP4'],['اختر الأداة من الأعلى: محرر، عروض، بورتفوليو، فيديو أو صور.','ابدأ من قالب جاهز أو من لوحة فارغة بالمقاس الذي تريده.','عدّل النصوص والصور والألوان بالسحب والإفلات من لوحة الخصائص.','صدّر عملك بالصيغة المناسبة وشاركه.'],None),
'/studio/design/':('محرر التصميم','DesignApplication',['1700+ قالب منشورات وستوري وشعارات','خطوط عربية وطبقات ومحاذاة ذكية','أشكال وأيقونات ورسوم بيانية ومجسمات','تحديد بمستطيل وتكبير مجموعة عناصر','تصدير PNG وPDF وGIF وفيديو'],['افتح المحرر واختر مقاسًا أو قالبًا.','أضف النصوص والصور والأشكال من اللوحة الجانبية.','اسحب العناصر وغيّر أحجامها وألوانها.','نزّل التصميم بالصيغة المطلوبة.'],None),
'/studio/video/':('استوديو الفيديو','MultimediaApplication',['صور إلى فيديو بانتقالات وحركة كاميرا','نصوص متحركة وموسيقى وتعليق صوتي','قص وسرعة وفلاتر وترجمة','تصدير WebM وMP4 دون رفع ملفات','صانع أنيميشن بشخصيات كرتونية وهيكل عظمي وسيناريو'],['أضف صورك أو مقاطعك.','اختر الانتقالات والموسيقى والنصوص.','عاين الفيديو ثم صدّره.'],None),
'/studio/animation/':('صانع الأنيميشن','MultimediaApplication',['شخصيات كرتونية 2D وثلاثية الأبعاد بهيكل عظمي كامل','تحريك IK وFK وخط زمني بمفاتيح وتسهيلات','44 حركة ومشية جاهزة و35 خلفية كرتونية بمعالم عالمية (برج إيفل، الأهرامات، برج خليفة…) وأشجار','مولّد سيناريو عربي وتحويله إلى فيديو','مؤثرات صوتية وموسيقى وتسجيل صوتك بالميكروفون ومزامنة الشفاه','أصوات شخصيات تنطق الحوار وتُدمج في الفيديو وفمٌ متزامن، وستايل واقعي وهيكل عظمي ودببة وباندا وأبطال خارقون','شخصية من صورتك (وجهك على الشخصية) و12 قالب مشهد جاهز وكاميرا سينمائية تلقائية وحركة طبيعية متتابعة','44 خلفية بينها غروب الشاطئ وقرية الثلج والفضاء والقلعة','25 إكسسوارًا (قبعات ونظارات وقرون وهالة) وأدوات زمن (عكس وتسريع وتكرار) وتصدير ترجمة SRT','24 مؤثرًا بصريًا وانتقالًا سينمائيًا وإضافة صور خلفية مخصصة وتصدير MP4 بصوت دون رفع ملفات'],['ولّد شخصية أو اختر من المكتبة.','حرّكها بالسحب أو بمكتبة الحركات.','ولّد سيناريو أو أضف حوارًا وخلفيات.','صدّر الفيديو.'],None),
'/studio/photos/':('أدوات الصور','MultimediaApplication',['ضغط وتحويل JPG PNG WebP','تغيير الحجم دفعة واحدة وعلامة مائية','صور إلى PDF وكولاج وأيقونات','قص بأشكال واستخراج الألوان'],['اختر الأداة المطلوبة.','أضف صورك — تُعالج داخل متصفحك.','نزّل النتيجة مباشرة.'],None),
'/studio/presentation/':('صانع العروض التقديمية','BusinessApplication',['500 قالب عرض (25 تصميمًا × 20 لوحة ألوان)','ثيم شامل: ألوان وخطوط الكل بنقرة','وضع العرض بملء الشاشة مع ملاحظات وليزر ومؤقت','تصدير PPTX قابل للتعديل وPDF وصور'],['اختر قالبًا من المعرض.','عدّل النصوص والصور والرسوم بالسحب والتحرير.','غيّر الثيم كله من لوحة الثيم.','شغّل العرض أو صدّره PPTX/PDF.'],None),
'/studio/portfolio/':('صانع البورتفوليو','BusinessApplication',['500 قالب بورتفوليو لكل المهن','نبذة ومهارات وخدمات وخبرات ومعرض وآراء','تحكم كامل بكل عنصر وثيم شامل','تصدير PDF وPPTX وموقع HTML'],['اختر قالب بورتفوليو.','أضف صورك وأعمالك وعدّل النصوص.','صدّر PDF أو موقع HTML وشاركه.'],None)}
for u,(nm,cat,feats,steps,_) in ST.items():
    f=R+u+'index.html'
    if not os.path.exists(f): continue
    s=rd(f)
    app={"@context":"https://schema.org","@type":"SoftwareApplication","name":nm,"url":BASE+u,"applicationCategory":cat,"operatingSystem":"Web","inLanguage":"ar","isAccessibleForFree":True,"offers":{"@type":"Offer","price":"0","priceCurrency":"USD"},"featureList":feats,"publisher":{"@type":"Organization","name":"DIAMOND HUB","url":BASE}}
    s=inject_ld(s,app,'app')
    how={"@context":"https://schema.org","@type":"HowTo","name":"كيف تستخدم "+nm,"step":[{"@type":"HowToStep","position":i+1,"text":t} for i,t in enumerate(steps)]}
    s=inject_ld(s,how,'howto')
    if u=='/studio/' and 'data-seomax-c' not in s:
        blk='<section class="sec" data-seomax-c="1"><div class="wrap"><h2>كل ما تحتاجه للتصميم في مكان واحد</h2><p>استوديو التصميم من DIAMOND HUB منصة عربية مجانية تعمل من المتصفح: <a href="/studio/design/">محرر تصميم</a> بآلاف القوالب، <a href="/studio/presentation/">صانع عروض تقديمية</a> و<a href="/studio/portfolio/">صانع بورتفوليو</a> بـ500 قالب لكل منهما، <a href="/studio/video/">استوديو فيديو</a>، و<a href="/studio/photos/">أدوات الصور</a>. ملفاتك لا تُرفع لأي خادم.</p><h3>مميزات الاستوديو</h3><ul>'+''.join('<li>%s</li>'%esc(x) for x in feats)+'</ul><h3>كيف تبدأ؟</h3><ol>'+''.join('<li>%s</li>'%esc(x) for x in steps)+'</ol><h3>لمن هذه الأدوات؟</h3><p>أصحاب المتاجر وصنّاع المحتوى والمصممون المستقلون والطلاب والموظفون الذين يحتاجون منشورات وعروضًا وسيرًا وبورتفوليو احترافية بسرعة وبدون برامج معقدة. جرّب أيضًا <a href="/cv/builder/">منشئ السيرة الذاتية</a> و<a href="/tools/quotation-maker/">عرض السعر</a> و<a href="/tools/landing-page-builder/">مصمم المتاجر والصفحات</a>.</p></div></section>'
        s=s.replace('<footer class="pf"',blk+'<footer class="pf"',1)
    wr(f,s);bump('studio')
# ---------- 3) الأكاديمية: Course/LearningResource ----------
for f in glob.glob(R+'/claude/**/index.html',recursive=True):
    s=rd(f)
    if 'data-seomax="lr"' in s or 'noindex' in s: continue
    t=title_of(s)
    if not t: continue
    d=re.search(r'<meta name="description" content="(.*?)"',s);d=html.unescape(d.group(1)) if d else t
    url=BASE+'/'+os.path.relpath(f,R).replace('index.html','')
    typ='Course' if f.endswith('claude/course/index.html') else 'LearningResource'
    ld={"@context":"https://schema.org","@type":typ,"name":t,"description":d,"url":url,"inLanguage":"ar","isAccessibleForFree":True,"provider":{"@type":"Organization","name":"DIAMOND HUB","url":BASE}}
    if typ=='Course': ld["hasCourseInstance"]={"@type":"CourseInstance","courseMode":"online","courseWorkload":"PT10H"}
    else: ld["learningResourceType"]="Lesson";ld["educationalLevel"]="Beginner"
    wr(f,inject_ld(s,ld,'lr'));bump('claude')
# ---------- 4) hreflang للإنجليزية ↔ العربية ----------
ar_dirs=['tools','business/tools','ecommerce/tools','']
for ef in glob.glob(R+'/en/*/index.html'):
    slug=ef.split('/')[-2];ar=None
    for d in ar_dirs:
        p=R+('/'+d if d else '')+'/'+slug+'/index.html'
        if os.path.exists(p) and p!=ef: ar=(d+'/' if d else '')+slug+'/';break
    if not ar: continue
    ea=BASE+'/en/'+slug+'/';aa=BASE+'/'+ar;tags='<link rel="alternate" hreflang="en" href="%s"><link rel="alternate" hreflang="ar" href="%s"><link rel="alternate" hreflang="x-default" href="%s">'%(ea,aa,aa)
    for p in (ef,R+'/'+ar+'index.html'):
        s=rd(p)
        if 'hreflang="en"' in s: continue
        wr(p,s.replace('</head>',tags+'</head>',1));bump('hreflang')
# ---------- 5) صور: تحميل كسول + alt ----------
for f in glob.glob(R+'/**/*.html',recursive=True):
    if any(x in f for x in ('/scripts/','/.git/')): continue
    s=rd(f)
    if '<img' not in s: continue
    seen=[0]
    def fix(m):
        t=m.group(0);seen[0]+=1
        if ' alt=' not in t: t=t[:-1]+' alt="">' if not t.endswith('/>') else t[:-2]+' alt=""/>'
        if seen[0]>1 and 'loading=' not in t: t=t.replace('<img','<img loading="lazy" decoding="async"',1)
        return t
    n=re.sub(r'<img\b[^>]*>',fix,s)
    if n!=s: wr(f,n);bump('img')
# ---------- 6) فهرس HTML للموقع ----------
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
try:
    from portal_common import page,write,breadcrumb,hero
    groups={}
    for f in sorted(glob.glob(R+'/**/index.html',recursive=True)):
        rel=os.path.relpath(f,R)
        if rel.startswith(('scripts','admin','account','supabase','apk','distributor','mugharrid','site-index')) or rel=='index.html': continue
        s=rd(f)
        if re.search(r'name="robots"[^>]*noindex',s): continue
        t=re.search(r'<title>(.*?)</title>',s,re.S)
        if not t: continue
        t=html.unescape(t.group(1)).replace(' | DIAMOND HUB','').strip();top=rel.split('/')[0]
        groups.setdefault(top,[]).append(('/'+rel.replace('index.html',''),t))
    NAMES={'tools':'الأدوات المجانية','business':'أدوات الأعمال','articles':'المقالات','library':'المكتبة','accounting':'مرجع المحاسب','claude':'أكاديمية Claude','studio':'استوديو التصميم','ecommerce':'التجارة الإلكترونية','cv':'السيرة الذاتية','jobs':'الأدوات حسب الوظيفة','en':'English tools','prompt-studio':'استوديو البرومت','import':'الاستيراد'}
    body='<main class="wrap"><section class="sec"><p>فهرس كامل لكل صفحات DIAMOND HUB مرتّبة حسب القسم — %d صفحة.</p>'%sum(len(v) for v in groups.values())
    for k in sorted(groups,key=lambda x:-len(groups[x])):
        body+='<details %s><summary style="font-weight:800;font-size:1.1rem;cursor:pointer;margin:10px 0">%s (%d)</summary><ul style="columns:2;column-gap:28px;line-height:2">%s</ul></details>'%('open' if len(groups[k])<40 else '',esc(NAMES.get(k,k)),len(groups[k]),''.join('<li><a href="%s">%s</a></li>'%(u,esc(t)) for u,t in groups[k]))
    body+='</section></main>'
    write('site-index/index.html',page('/site-index/','فهرس الموقع الكامل — كل أدوات ومقالات DIAMOND HUB','فهرس كامل لكل صفحات DIAMOND HUB: أدوات مجانية، أدوات أعمال، مقالات، مكتبة، أكاديمية Claude واستوديو التصميم.',hero('فهرس الموقع الكامل','كل صفحة في DIAMOND HUB في مكان واحد.','<a href="/">الرئيسية</a> › فهرس الموقع')+body,extra_ld=breadcrumb([("الرئيسية","/"),("فهرس الموقع","/site-index/")]),active=''));bump('index')
except Exception as e: print('site-index failed',e)
# ---------- 9) أوصاف مكررة + og:image ناقص ----------
for f in glob.glob(R+'/library/*/full/index.html'):
    s=rd(f);m=re.search(r'<meta name="description" content="(.*?)"',s)
    if m and not m.group(1).startswith('النص الكامل'):
        nd=('النص الكامل: '+m.group(1))[:158].rsplit(' ',1)[0]
        s=s.replace(m.group(0),'<meta name="description" content="%s"'%nd,1)
        s=re.sub(r'(property="og:description" content=")[^"]*"',lambda x:x.group(1)+nd+'"',s,1);s=re.sub(r'(name="twitter:description" content=")[^"]*"',lambda x:x.group(1)+nd+'"',s,1);wr(f,s);bump('dd')
for f in glob.glob(R+'/**/index.html',recursive=True):
    if '/scripts/' in f: continue
    s=rd(f)
    if 'og:image' not in s and '<title>' in s and 'noindex' not in s[:4000]:
        wr(f,s.replace('</head>','<meta property="og:image" content="%s/assets/og.png"><meta name="twitter:card" content="summary_large_image"></head>'%BASE,1));bump('og')
# ---------- 10) مقالات ذات صلة لكل مقال + أوصاف قصيرة ----------
STOP=set('هذا هذه التي الذي على من في إلى عن مع أو كيف ماذا لماذا دليل شرح مجانا مجانًا بالعربية الموقع أداة أدوات خطوات عملية الذكاء الاصطناعي'.split())
def toks(t): return set(w for w in re.findall(r'[\u0600-\u06FFa-zA-Z0-9]{3,}',t) if w not in STOP)
art={}
for f in glob.glob(R+'/articles/*/index.html'):
    s=rd(f)
    if re.search(r'name="robots"[^>]*noindex',s): continue
    slug=f.split('/')[-2];t=title_of(s);m=re.search(r'name="description" content="(.*?)"',s)
    art[slug]=dict(f=f,t=t,d=html.unescape(m.group(1)) if m else '',tk=toks(t+' '+(m.group(1) if m else '')),inl=0)
for a in art.values():
    for x in re.findall(r'href="/articles/([^"/]+)/"',rd(a['f'])):
        if x in art and x!=a['f'].split('/')[-2]: art[x]['inl']+=1
for slug,a in art.items():
    s=rd(a['f'])
    if len(a['d'])<70:
        m=re.search(r'<article.*?<p>(.*?)</p>',s,re.S) or re.search(r'<p>(.{80,}?)</p>',s,re.S)
        if m:
            nd=re.sub(r'<[^>]+>','',m.group(1)).strip()
            nd=(nd[:155].rsplit(' ',1)[0]+'…') if len(nd)>158 else nd
            if len(nd)>=70:
                o=re.search(r'name="description" content="(.*?)"',s)
                if o: s=s.replace(o.group(0),'name="description" content="%s"'%esc(nd),1);wr(a['f'],s);bump('desc')
    if 'data-rel2' in s or '</article></main>' not in s: continue
    sc=[]
    for o,b in art.items():
        if o==slug: continue
        j=len(a['tk']&b['tk'])/(len(a['tk']|b['tk']) or 1)
        sc.append((j-0.012*b['inl'],o))
    sc.sort(reverse=True);pick=[o for _,o in sc[:5]]
    for o in pick: art[o]['inl']+=1
    blk='<section data-rel2="1" style="margin-top:28px"><h2 class="h2">اقرأ أيضًا</h2><ul style="line-height:2">'+''.join('<li><a href="/articles/%s/">%s</a></li>'%(o,esc(art[o]['t'])) for o in pick)+'</ul><p><a href="/articles/">كل المقالات</a> · <a href="/tools/">الأدوات المجانية</a> · <a href="/site-index/">فهرس الموقع</a></p></section>'
    wr(a['f'],s.replace('</article></main>',blk+'</article></main>',1));bump('rel2')
# ---------- 11) معايير المحاسبة: روابط أشقاء + صفحات الإنجليزية من مركز الأدوات ----------
std=sorted(glob.glob(R+'/accounting/standards/*/index.html'))
info=[]
for f in std:
    s=rd(f);info.append((f,'/'+os.path.relpath(f,R).replace('index.html',''),title_of(s)))
for i,(f,u,t) in enumerate(info):
    s=rd(f)
    if 'data-rel3' in s or '<footer class="pf"' not in s: continue
    pick=[info[(i+k)%len(info)] for k in (1,2,3,-1,-2,7) if info[(i+k)%len(info)][1]!=u][:6]
    blk='<section class="sec" data-rel3="1"><div class="wrap"><h2>معايير ذات صلة</h2><ul style="columns:2;line-height:2">'+''.join('<li><a href="%s">%s</a></li>'%(x[1],esc(x[2])) for x in pick)+'</ul><p><a href="/accounting/">مرجع المحاسب</a> · <a href="/business/finance/">أدوات المحاسبة والمالية</a></p></div></section>'
    wr(f,s.replace('<footer class="pf"',blk+'<footer class="pf"',1));bump('rel3')
tf=R+'/tools/index.html'
if os.path.exists(tf):
    s=rd(tf)
    if 'data-en="1"' not in s and '<footer class="pf"' in s:
        en=[]
        for f in sorted(glob.glob(R+'/en/*/index.html')):
            t=re.search(r'<title>(.*?)</title>',rd(f),re.S);en.append(('/en/'+f.split('/')[-2]+'/',html.unescape(t.group(1)).split('|')[0].strip() if t else f.split('/')[-2]))
        blk='<section class="sec" data-en="1"><div class="wrap" dir="ltr" style="text-align:left"><h2>Free tools in English</h2><ul style="columns:2;line-height:2">'+''.join('<li><a hreflang="en" href="%s">%s</a></li>'%(u,esc(t)) for u,t in en)+'</ul></div></section>'
        wr(tf,s.replace('<footer class="pf"',blk+'<footer class="pf"',1));bump('en')
# ---------- 7) llms.txt + robots ----------
L=R+'/llms.txt';s=rd(L)
if 'استوديو التصميم' not in s:
    s+='\n## استوديو التصميم\n- [المركز](https://diamond-tv.shop/studio/): محرر تصميم وفيديو وصور وعروض وبورتفوليو\n- [محرر التصميم](https://diamond-tv.shop/studio/design/) · [العروض التقديمية: 500 قالب](https://diamond-tv.shop/studio/presentation/) · [البورتفوليو: 500 قالب](https://diamond-tv.shop/studio/portfolio/)\n- [فهرس الموقع الكامل](https://diamond-tv.shop/site-index/)\n';wr(L,s)
Rb=R+'/robots.txt';s=rd(Rb)
if 'GPTBot' not in s:
    s=s.rstrip()+'\n\nUser-agent: GPTBot\nAllow: /\nUser-agent: ClaudeBot\nAllow: /\nUser-agent: PerplexityBot\nAllow: /\nUser-agent: Google-Extended\nAllow: /\n';wr(Rb,s)
# ---------- 8) رابط الفهرس في التذييل (من portal_common) ----------
print('seo_max',cnt)
