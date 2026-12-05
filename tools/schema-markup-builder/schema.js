(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const fieldBox = $('fields');
  let current = null;
  let fileContents = '';

  const defs = {
    Article: [
      ['headline','عنوان المقالة','text','wide'],['description','وصف مختصر','textarea','wide'],['url','رابط المقالة','url'],['image','رابط الصورة الرئيسية','url'],['author','اسم الكاتب','text'],['publisher','اسم الناشر','text'],['logo','رابط شعار الناشر','url'],['datePublished','تاريخ النشر (ISO)','date'],['dateModified','تاريخ التحديث (ISO)','date']
    ],
    Product: [
      ['name','اسم المنتج','text','wide'],['description','وصف المنتج','textarea','wide'],['url','رابط صفحة المنتج','url'],['image','رابط صورة المنتج','url'],['sku','رمز SKU','text'],['brand','العلامة التجارية','text'],['price','السعر','number'],['priceCurrency','رمز العملة (مثل SAR أو USD)','text'],['availability','التوفر','select',['InStock','OutOfStock','PreOrder','LimitedAvailability']]
    ],
    Organization: [
      ['name','اسم الجهة أو الشركة','text','wide'],['url','الموقع الرسمي','url'],['logo','رابط الشعار','url'],['description','وصف الجهة','textarea','wide'],['email','البريد الإلكتروني','email'],['telephone','رقم الهاتف','tel'],['sameAs','روابط الحسابات الاجتماعية (رابط في كل سطر)','textarea','wide']
    ],
    LocalBusiness: [
      ['name','اسم النشاط','text','wide'],['url','الموقع أو صفحة النشاط','url'],['image','رابط صورة المكان أو الشعار','url'],['telephone','رقم الهاتف','tel'],['priceRange','نطاق السعر (مثل $$)','text'],['streetAddress','الشارع ورقم المبنى','text','wide'],['addressLocality','المدينة','text'],['addressRegion','المنطقة أو المحافظة','text'],['postalCode','الرمز البريدي','text'],['addressCountry','رمز الدولة (مثل SA)','text']
    ],
    BreadcrumbList: [['breadcrumbs','اكتب كل مسار بسطر: الاسم | الرابط','textarea','wide']],
    Service: [['name','اسم الخدمة','text','wide'],['description','وصف الخدمة','textarea','wide'],['serviceType','نوع الخدمة','text'],['url','رابط الخدمة','url'],['provider','اسم مقدم الخدمة','text'],['areaServed','المدن أو المناطق المخدومة','text']],
    JobPosting: [['title','المسمى الوظيفي','text','wide'],['description','وصف الوظيفة (يدعم HTML)','textarea','wide'],['datePosted','تاريخ النشر (ISO)','date'],['validThrough','آخر موعد للتقديم (ISO)','date'],['employmentType','نوع الدوام','select',['FULL_TIME','PART_TIME','CONTRACTOR','TEMPORARY','INTERN']],['hiringOrganization','اسم جهة التوظيف','text'],['jobLocation','المدينة','text'],['addressCountry','رمز الدولة','text']],
    SoftwareApplication: [['name','اسم التطبيق','text','wide'],['description','وصف التطبيق','textarea','wide'],['url','صفحة التطبيق','url'],['applicationCategory','فئة التطبيق','text'],['operatingSystem','نظام التشغيل','text'],['price','السعر (0 للمجاني)','number'],['priceCurrency','رمز العملة','text']]
  };
  const required = {
    Article: ['headline','image','datePublished','author'], Product: ['name','image','offers.price','offers.priceCurrency'], Organization: ['name','url'],
    LocalBusiness: ['name','address.addressLocality','address.addressCountry'], BreadcrumbList: ['itemListElement'], Service: ['name','provider'],
    JobPosting: ['title','description','datePosted','hiringOrganization','jobLocation'], SoftwareApplication: ['name','offers.price','offers.priceCurrency']
  };
  const labels = {headline:'عنوان المقالة',name:'الاسم',image:'الصورة',datePublished:'تاريخ النشر',author:'المؤلف',url:'الرابط',description:'الوصف',offers:'العرض والسعر',price:'السعر',priceCurrency:'العملة', 'address.addressLocality':'المدينة','address.addressCountry':'الدولة',itemListElement:'قائمة المسارات',provider:'مقدم الخدمة',title:'المسمى الوظيفي',hiringOrganization:'جهة التوظيف',jobLocation:'مكان العمل'};

  function field(def) {
    const [id,label,type,extra] = def;
    const wrap = document.createElement('label');
    wrap.className = 'sm-field' + (extra === 'wide' ? ' wide' : '');
    wrap.appendChild(document.createTextNode(label));
    let el;
    if (type === 'select') {
      el = document.createElement('select');
      extra.forEach(v => { const opt = document.createElement('option'); opt.value = v; opt.textContent = v; el.appendChild(opt); });
    } else if (type === 'textarea') {
      el = document.createElement('textarea');
      if (id === 'breadcrumbs') el.placeholder = 'الرئيسية | https://example.com/\nالأدوات | https://example.com/tools/\nاسم الصفحة | https://example.com/tools/example/';
    } else {
      el = document.createElement('input'); el.type = type;
      if (id === 'price') { el.min = '0'; el.step = '0.01'; }
    }
    el.id = 'f-' + id; el.name = id; wrap.appendChild(el); return wrap;
  }
  function renderFields(preset) {
    fieldBox.replaceChildren();
    defs[$('template').value].forEach(d => fieldBox.appendChild(field(d)));
    if (preset) Object.keys(preset).forEach(k => { const el = $('f-' + k); if (el) el.value = preset[k]; });
  }
  $('template').addEventListener('change', () => { renderFields(); current = null; $('createStatus').textContent = ''; });
  renderFields();

  function val(key) { const el = $('f-' + key); return el ? el.value.trim() : ''; }
  function put(obj,key,value) { if (value !== '' && value != null) obj[key] = value; }
  function build() {
    const type = $('template').value;
    const data = {'@context':'https://schema.org','@type':type};
    const keys = Object.keys(Object.fromEntries(defs[type].map(d=>[d[0],true])));
    if (type === 'Article') {
      put(data,'headline',val('headline')); put(data,'description',val('description')); put(data,'url',val('url')); put(data,'image',val('image'));
      put(data,'datePublished',val('datePublished')); put(data,'dateModified',val('dateModified'));
      if (val('author')) data.author={'@type':'Person','name':val('author')};
      if (val('publisher')) { data.publisher={'@type':'Organization','name':val('publisher')}; if(val('logo')) data.publisher.logo={'@type':'ImageObject','url':val('logo')}; }
    } else if (type === 'Product') {
      put(data,'name',val('name')); put(data,'description',val('description')); put(data,'url',val('url')); put(data,'image',val('image')); put(data,'sku',val('sku'));
      if (val('brand')) data.brand={'@type':'Brand','name':val('brand')};
      if (val('price') || val('priceCurrency') || val('availability')) { data.offers={'@type':'Offer'}; put(data.offers,'url',val('url')); put(data.offers,'price',val('price')); put(data.offers,'priceCurrency',val('priceCurrency').toUpperCase()); if(val('availability')) data.offers.availability='https://schema.org/'+val('availability'); }
    } else if (type === 'Organization') {
      ['name','url','logo','description','email','telephone'].forEach(k=>put(data,k,val(k)));
      const same=val('sameAs').split(/\n+/).map(x=>x.trim()).filter(Boolean); if(same.length)data.sameAs=same;
    } else if (type === 'LocalBusiness') {
      ['name','url','image','telephone','priceRange'].forEach(k=>put(data,k,val(k)));
      const address={ '@type':'PostalAddress' };
      ['streetAddress','addressLocality','addressRegion','postalCode','addressCountry'].forEach(k=>put(address,k,val(k)));
      if(Object.keys(address).length>1)data.address=address;
    } else if (type === 'BreadcrumbList') {
      const crumbs=val('breadcrumbs').split(/\n+/).map(x=>x.split('|').map(y=>y.trim())).filter(x=>x[0]&&x[1]);
      data.itemListElement=crumbs.map((x,i)=>({'@type':'ListItem',position:i+1,name:x[0],item:x[1]}));
    } else if (type === 'Service') {
      ['name','description','serviceType','url'].forEach(k=>put(data,k,val(k)));
      if(val('provider')) data.provider={'@type':'Organization','name':val('provider')};
      if(val('areaServed')) data.areaServed=val('areaServed').split(/[,،]+/).map(x=>x.trim()).filter(Boolean);
    } else if (type === 'JobPosting') {
      ['title','description','datePosted','validThrough'].forEach(k=>put(data,k,val(k)));
      if(val('employmentType'))data.employmentType=val('employmentType');
      if(val('hiringOrganization'))data.hiringOrganization={'@type':'Organization','name':val('hiringOrganization')};
      if(val('jobLocation'))data.jobLocation={'@type':'Place','address':{'@type':'PostalAddress','addressLocality':val('jobLocation'),...(val('addressCountry')?{addressCountry:val('addressCountry').toUpperCase()}:{})}};
    } else if (type === 'SoftwareApplication') {
      ['name','description','url','applicationCategory','operatingSystem'].forEach(k=>put(data,k,val(k)));
      if(val('price') || val('priceCurrency'))data.offers={'@type':'Offer','price':val('price')||'0','priceCurrency':val('priceCurrency').toUpperCase()||'USD'};
    }
    return data;
  }
  function toNodes(x) {
    if (Array.isArray(x)) return x.flatMap(toNodes);
    if (!x || typeof x !== 'object') return [];
    let a=[];
    if (x['@type']) a.push(x);
    if (Array.isArray(x['@graph'])) a=a.concat(x['@graph'].flatMap(toNodes));
    return a;
  }
  function isFilled(obj,path) { return path.split('.').reduce((v,k)=>v && v[k],obj) !== undefined && path.split('.').reduce((v,k)=>v && v[k],obj) !== ''; }
  function checkData(data) {
    const notes=[]; const nodes=toNodes(data);
    if (!nodes.length) notes.push({state:'fail',title:'لم يُعثر على عنصر يحمل @type',text:'أضف نوعًا مثل Article أو Product إلى العنصر.'});
    nodes.forEach((node,i)=>{
      const type=Array.isArray(node['@type'])?node['@type'].join(', '):String(node['@type']||'');
      if (!node['@context'] && !data['@context']) notes.push({state:'warn',title:'السياق @context غير ظاهر على العنصر',text:'تحقق من وجود https://schema.org في العنصر أو العنصر الجذر.'});
      const req=required[type]||[];
      req.forEach(key=>{if(!isFilled(node,key))notes.push({state:'warn',title:'حقل موصى بمراجعته: '+(labels[key]||key),text:'قد تتطلب بعض ميزات البحث حقولًا محددة لهذا النوع. راجع توثيق Google والنوع قبل النشر.'});});
      if (node['@context'] && !String(node['@context']).includes('schema.org')) notes.push({state:'warn',title:'تحقق من قيمة @context',text:'القيمة المعتادة لـ Schema.org هي https://schema.org.'});
      ['url','image','logo'].forEach(key=>{const value=node[key];const arr=Array.isArray(value)?value:[value];arr.filter(Boolean).forEach(v=>{const url=typeof v==='string'?v:(v&&v.url)||'';if(url&&!/^https?:\/\//i.test(url))notes.push({state:'warn',title:'رابط غير مطلق في '+key,text:'استخدم رابطًا كاملًا يبدأ بـ https://.'});});});
      const raw=JSON.stringify(node);
      if (/example\.com|your[-_ ]?(name|site|company)|replace me|اسم شركتك/i.test(raw)) notes.push({state:'warn',title:'قد يحتوي الكود على قيمة تجريبية',text:'استبدل أمثلة example.com والحقول المؤقتة ببيانات الصفحة الحقيقية.'});
      if (type==='Product' && node.aggregateRating && !node.review) notes.push({state:'warn',title:'راجع مصدر التقييمات',text:'لا تضف تقييمات إلا إذا كانت حقيقية ومرئية للمستخدمين ومطابقة لسياسات Google.'});
      if (i===0 && !req.length) notes.push({state:'pass',title:'نوع Schema مقروء',text:'لم نطبق قائمة حقول نوعية لهذا النوع؛ راجع توثيق النوع يدويًا.'});
    });
    const ids=nodes.map(n=>n['@id']).filter(Boolean); if(new Set(ids).size!==ids.length) notes.push({state:'fail',title:'قيم @id مكررة',text:'اجعل @id فريدًا لكل عنصر أو أزل القيم المكررة.'});
    if (!notes.some(n=>n.state==='fail'||n.state==='warn')) notes.push({state:'pass',title:'لم تظهر تنبيهات أساسية',text:'هذا فحص أولي للبنية والحقول الشائعة، وليس تحققًا من أهلية نتيجة Google.'});
    return notes;
  }
  function htmlExtract(text) {
    if (!text.includes('<')) return {data:JSON.parse(text),count:1};
    const doc=new DOMParser().parseFromString(text,'text/html');
    const scripts=Array.from(doc.querySelectorAll('script[type="application/ld+json"]'));
    if (!scripts.length) throw new Error('لم نعثر على script من نوع application/ld+json داخل HTML.');
    const parsed=scripts.map((s,i)=>{try{return JSON.parse(s.textContent)}catch(e){throw new Error('تعذر تحليل وسم JSON-LD رقم '+(i+1)+': '+e.message)}});
    return {data:parsed.length===1?parsed[0]:parsed,count:parsed.length};
  }
  function showNotes(items,host) {
    host.replaceChildren();
    items.forEach(n=>{const box=document.createElement('div');box.className='sm-check '+n.state;const b=document.createElement('strong');b.textContent=(n.state==='fail'?'خطأ':n.state==='warn'?'تنبيه':'سليم')+' · '+n.title;const p=document.createElement('div');p.textContent=n.text;box.append(b,p);host.appendChild(box)});
  }
  function setPreview(data) {
    const nodes=toNodes(data);const x=nodes[0]||{};const title=x.name||x.headline||x.title||'عنوان الصفحة أو المنتج';
    $('previewTitle').textContent=title;
    const url=x.url||x.mainEntityOfPage||'https://example.com/page/';$('previewUrl').textContent=typeof url==='string'?url:(url['@id']||'https://example.com/page/');
    $('previewUrl').href=$('previewUrl').textContent;
    $('previewDescription').textContent=x.description||'سيظهر هنا ملخص قصير من البيانات المدخلة.';
    const price=x.offers&&x.offers.price,cur=x.offers&&x.offers.priceCurrency;
    $('previewExtra').textContent=price?'السعر: '+price+' '+(cur||''):x.author&&x.author.name?'الكاتب: '+x.author.name:'';
  }
  function showGenerated(data) {
    current=data;const json=JSON.stringify(data,null,2);$('output').value=json;
    const notes=checkData(data);showNotes(notes,$('validation'));setPreview(data);
    $('createStatus').textContent='تم توليد '+(data['@type']||'Schema')+' بصيغة JSON-LD.';
  }
  $('generate').addEventListener('click',()=>{try{showGenerated(build())}catch(e){$('createStatus').textContent='تعذر إنشاء البيانات؛ راجع الحقول وأعد المحاولة.'}});
  $('sample').addEventListener('click',()=>{
    const t=$('template').value;
    const samples={Article:{headline:'دليل اختيار المنتج المناسب',description:'خطوات عملية تساعدك على مقارنة المنتجات واتخاذ قرار شراء واعٍ.',url:'https://example.com/guides/choose-a-product/',image:'https://example.com/images/guide.jpg',author:'فريق التحرير',publisher:'اسم الموقع',logo:'https://example.com/logo.png',datePublished:'2026-12-01',dateModified:'2026-12-05'},Product:{name:'سماعة لاسلكية نموذجية',description:'سماعة مع عزل ضوضاء وبطارية طويلة.',url:'https://example.com/products/headphones/',image:'https://example.com/images/headphones.jpg',sku:'HD-100',brand:'مثال',price:'199',priceCurrency:'SAR',availability:'InStock'},Organization:{name:'شركة مثال',url:'https://example.com/',logo:'https://example.com/logo.png',description:'خدمات ومنتجات الشركة.',email:'info@example.com',telephone:'+966500000000',sameAs:'https://www.linkedin.com/company/example\nhttps://x.com/example'},LocalBusiness:{name:'مقهى المثال',url:'https://example.com/cafe/',image:'https://example.com/cafe.jpg',telephone:'+966500000000',priceRange:'$$',streetAddress:'شارع المثال 12',addressLocality:'الرياض',addressRegion:'الرياض',postalCode:'12345',addressCountry:'SA'},BreadcrumbList:{breadcrumbs:'الرئيسية | https://example.com/\nالأدلة | https://example.com/guides/\nدليل الاختيار | https://example.com/guides/choose-a-product/'},Service:{name:'خدمة تصميم المواقع',description:'تصميم صفحات متوافقة مع الهاتف والأجهزة المختلفة.',serviceType:'تصميم مواقع',url:'https://example.com/services/web-design/',provider:'شركة مثال',areaServed:'الرياض، جدة'},JobPosting:{title:'مصمم واجهات رقمية',description:'نبحث عن مصمم واجهات للانضمام إلى فريق المنتج.',datePosted:'2026-12-01',validThrough:'2027-01-01',employmentType:'FULL_TIME',hiringOrganization:'شركة مثال',jobLocation:'الرياض',addressCountry:'SA'},SoftwareApplication:{name:'تطبيق مثال',description:'تطبيق لإدارة المهام اليومية.',url:'https://example.com/app/',applicationCategory:'ProductivityApplication',operatingSystem:'Android, iOS',price:'0',priceCurrency:'SAR'}};
    renderFields(samples[t]);$('createStatus').textContent='حُمّل مثال قابل للتعديل. استبدل كل قيمة تجريبية ببياناتك.';
  });

  function tab(which){const create=which==='create';$('createTab').setAttribute('aria-selected',String(create));$('inspectTab').setAttribute('aria-selected',String(!create));$('createPane').classList.toggle('hide',!create);$('inspectPane').classList.toggle('hide',create);}
  $('createTab').addEventListener('click',()=>tab('create'));$('inspectTab').addEventListener('click',()=>tab('inspect'));
  $('inspect').addEventListener('click',()=>{
    const text=fileContents||$('inspectInput').value.trim();if(!text){$('inspectStatus').textContent='الصق JSON-LD أو HTML أو ارفع ملفًا أولًا.';return;}
    try{const result=htmlExtract(text);current=result.data;$('output').value=JSON.stringify(result.data,null,2);const notes=checkData(result.data);showNotes(notes,$('validation'));setPreview(result.data);showNotes([{state:'pass',title:'اكتمل التحليل',text:'عناصر JSON-LD التي عُثر عليها: '+result.count+'.'}],$('report'));$('inspectStatus').textContent='تم التحليل محليًا في متصفحك.';}catch(e){showNotes([{state:'fail',title:'تعذّر تحليل البيانات',text:e.message}],$('validation'));$('inspectStatus').textContent='راجع صيغة JSON أو HTML ثم أعد الفحص.';}
  });
  $('loadGenerated').addEventListener('click',()=>{tab('inspect');$('inspectInput').value=$('output').value;$('inspect').click();});
  $('htmlFile').addEventListener('change',async e=>{fileContents='';const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>2*1024*1024){$('inspectStatus').textContent='الحد الأقصى لحجم الملف 2 ميغابايت.';e.target.value='';return;}try{fileContents=await f.text();$('inspectStatus').textContent='قُرئ الملف محليًا؛ اضغط «افحص البيانات». لم يتم رفعه.';}catch(_){$('inspectStatus').textContent='تعذرت قراءة الملف.';}});
  async function copy(text,msg){try{await navigator.clipboard.writeText(text);$('createStatus').textContent=msg;}catch(_){const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();$('createStatus').textContent=msg;}}
  $('copyJson').addEventListener('click',()=>{if(current)copy(JSON.stringify(current,null,2),'نُسخ JSON-LD.');});
  $('copyScript').addEventListener('click',()=>{if(current)copy('<script type="application/ld+json">\n'+JSON.stringify(current,null,2)+'\n<\/script>','نُسخ وسم script كاملًا.');});
  $('download').addEventListener('click',()=>{if(!current)return;const blob=new Blob([JSON.stringify(current,null,2)],{type:'application/ld+json;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='schema-markup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  showGenerated(build());
})();
