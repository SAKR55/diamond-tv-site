/* أدوات احترافية لمحرر المتاجر وصفحات الهبوط: لوحة أوامر Ctrl+K، مولّد عناوين، مدقق صياغة عربي، معاينة المشاركة، نسخ محفوظة بأسماء، قائمة إطلاق */
(function(){
if(typeof snap!=='function'||typeof load!=='function'||typeof upd!=='function'||typeof g!=='function')return;
function $(s,r){return(r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function E(s){return typeof esc==='function'?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function T(m){if(typeof toast==='function')toast(m)}
function setv(id,v){var e=$('#'+id);if(!e)return;e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
function nz(s){return String(s||'').replace(/[ً-ٟـ]/g,'').replace(/[إأآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase()}
var AR=/[؀-ۿ]/;

var css=document.createElement('style');
css.textContent='.lpp-ov{position:fixed;inset:0;background:rgba(15,23,42,.72);z-index:100000;display:flex;align-items:flex-start;justify-content:center;direction:rtl;padding:5vh 0}.lpp-bx{background:#fff;color:#0f172a;border-radius:16px;width:min(780px,94vw);max-height:90vh;overflow:auto;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.4)}.lpp-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}.lpp-h b{flex:1;font-size:1.05rem}.lpp-x{border:0;background:#f1f5f9;border-radius:8px;width:32px;height:32px;cursor:pointer;font-size:1rem}.lpp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.lpp-tab{border:1px solid #ddd6fe;background:#faf5ff;color:#4c1d95;border-radius:99px;padding:6px 12px;cursor:pointer;font:inherit;font-size:.82rem}.lpp-tab.on{background:#6d28d9;color:#fff;border-color:#6d28d9}.lpp-row{display:flex;gap:8px;align-items:center;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin:6px 0;font-size:.88rem}.lpp-row>span{flex:1}.lpp-b{border:0;background:#6d28d9;color:#fff;border-radius:8px;padding:6px 12px;cursor:pointer;font:inherit;font-size:.8rem}.lpp-b.s{background:#e2e8f0;color:#0f172a}.lpp-in{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #cbd5e1;border-radius:8px;font:inherit}.lpp-ok{color:#047857}.lpp-wn{color:#b45309}.lpp-bd{color:#b91c1c}.lpp-wa{background:#e7ffdb;border-radius:10px;padding:8px;max-width:340px;font-size:.82rem;border:1px solid #cdeabc}.lpp-wa img{width:100%;height:150px;object-fit:cover;border-radius:6px;display:block;margin-bottom:6px;background:#cbd5e1}.lpp-gg{max-width:560px;font-family:Arial,sans-serif;direction:rtl}.lpp-gg .t{color:#1a0dab;font-size:1.1rem;margin:2px 0}.lpp-gg .u{color:#188038;font-size:.78rem}.lpp-gg .d{color:#4d5156;font-size:.85rem}.lpp-pl{list-style:none;margin:8px 0 0;padding:0;max-height:48vh;overflow:auto}.lpp-pl li{padding:9px 10px;border-radius:8px;cursor:pointer;display:flex;gap:8px;font-size:.9rem}.lpp-pl li.on,.lpp-pl li:hover{background:#ede9fe}.lpp-pl small{color:#64748b;margin-inline-start:auto}.lpp-meter{height:6px;background:#e2e8f0;border-radius:9px;overflow:hidden;margin:3px 0 8px}.lpp-meter i{display:block;height:100%;background:#16a34a}';
document.head.appendChild(css);

var ov=null;
function close(){if(ov){ov.remove();ov=null}}
function modal(title,inner){close();ov=document.createElement('div');ov.className='lpp-ov';ov.innerHTML='<div class="lpp-bx" role="dialog" aria-label="'+E(title)+'"><div class="lpp-h"><b>'+E(title)+'</b><button class="lpp-x" type="button" aria-label="إغلاق">✕</button></div>'+inner+'</div>';ov.addEventListener('mousedown',function(e){if(e.target===ov)close()});$('.lpp-x',ov).onclick=close;document.body.appendChild(ov);return $('.lpp-bx',ov)}

/* ---------- 1) مولّد العناوين ---------- */
function headlines(){
  var nm=g('nm')||'منتجك',tg=g('tg'),pr=+g('pr')||0,op=+g('op')||0,cu=g('cu')||'ر.س';
  var disc=op>pr&&pr>0?Math.round((1-pr/op)*100):0,L=[];
  L.push(['نتيجة','احصل على '+nm+' وغيّر طريقة يومك من أول استخدام']);
  L.push(['سؤال','هل تبحث عن '+nm+' يستحق ما تدفعه فعلًا؟']);
  L.push(['حل مشكلة','تعبت من الخيارات الضعيفة؟ '+nm+' هو الحل']);
  L.push(['رقم','٣ أسباب تجعل '+nm+' الخيار الأذكى هذا الأسبوع']);
  L.push(['ندرة','الكمية المتاحة من '+nm+' محدودة — اطلبه قبل النفاد']);
  L.push(['ثقة','جرّبه بثقة: '+nm+' بضمان واستبدال سهل']);
  L.push(['بساطة',nm+' — بسيط، سريع، ويوصل لباب بيتك']);
  L.push(['مقارنة','لماذا يختاره العملاء بدل البدائل الأغلى؟ '+nm]);
  L.push(['فضول','السر الذي يجعل '+nm+' مختلفًا عن أي شيء جربته']);
  L.push(['أمر مباشر','اطلب '+nm+' الآن والدفع عند الاستلام']);
  if(disc>=5){L.push(['خصم','وفّر '+disc+'% على '+nm+' — العرض لفترة محدودة']);L.push(['سعر',nm+' بـ '+pr+' '+cu+' بدل '+op+' '+cu])}
  else if(pr)L.push(['سعر',nm+' بسعر '+pr+' '+cu+' فقط'])
  if(tg)L.push(['وصف مختصر',nm+': '+tg]);
  return L;
}
function tabHeads(box){
  var b=$('#lpp-p',box),L=headlines();
  b.innerHTML='<p style="margin:0 0 6px;font-size:.84rem;color:#475569">عناوين مبنية على اسم المنتج وسعره وخصمه. اضغط للتطبيق على الشعار الفرعي أو عنوان الصفحة (SEO). عدّل ما تشاء بعد التطبيق.</p>'+L.map(function(x,i){return'<div class="lpp-row"><span><b>'+E(x[0])+'</b> — '+E(x[1])+'</span><button class="lpp-b" data-i="'+i+'" data-k="tg">كشعار</button><button class="lpp-b s" data-i="'+i+'" data-k="st">كعنوان SEO</button></div>'}).join('');
  $$('button',b).forEach(function(bt){bt.onclick=function(){setv(bt.dataset.k,L[+bt.dataset.i][1]);T('تم التطبيق')}});
}

/* ---------- 2) مدقق الصياغة العربية ---------- */
var FIELDS=[['nm','اسم المنتج'],['tg','الشعار'],['ds','الوصف'],['ft','المزايا'],['bn','نقاط الشراء'],['rv','الآراء'],['fq','الأسئلة'],['bt','نص الزر'],['st','عنوان SEO'],['sd','وصف SEO']];
function scan(){
  var out=[];
  FIELDS.forEach(function(f){
    var e=$('#'+f[0]);if(!e)return;var v=e.value||'';if(!v)return;
    var isAr=AR.test(v),m;
    if(/ {2,}/.test(v))out.push({f:f,k:'مسافات مكررة',fix:function(s){return s.replace(/([^\s]) {2,}/g,'$1 ')}});
    if(/[ \t]+$/m.test(v))out.push({f:f,k:'مسافة زائدة آخر السطر',fix:function(s){return s.replace(/[ \t]+$/gm,'')}});
    if(isAr&&/[؀-ۿ],/.test(v))out.push({f:f,k:'فاصلة لاتينية (,) بدل «،»',fix:function(s){return s.replace(/([؀-ۿ]),/g,'$1،')}});
    if(isAr&&/[؀-ۿ]\s?\?/.test(v))out.push({f:f,k:'علامة استفهام لاتينية (?) بدل «؟»',fix:function(s){return s.replace(/([؀-ۿ])(\s?)\?/g,'$1$2؟')}});
    if(/\s[،؛؟:!.]/.test(v)&&isAr)out.push({f:f,k:'مسافة قبل علامة الترقيم',fix:function(s){return s.replace(/[ \t]+([،؛؟!.])/g,'$1')}});
    if(/،(?=[^\s\d|،])/.test(v))out.push({f:f,k:'لا مسافة بعد الفاصلة «،»',fix:function(s){return s.replace(/،(?=[^\s\d|،])/g,'، ')}});
    if(/[!؟?]{3,}|\.{4,}/.test(v))out.push({f:f,k:'تكرار مبالغ في علامات التعجب/الاستفهام',fix:function(s){return s.replace(/!{2,}/g,'!').replace(/[؟]{2,}/g,'؟').replace(/\?{2,}/g,'?').replace(/\.{4,}/g,'...')}});
    if((m=v.match(/(^|\s)([؀-ۿ]{2,})\s+\2(?=\s|$|[.،!؟])/)))out.push({f:f,k:'كلمة مكررة: «'+m[2]+'»',fix:function(s){return s.replace(/(^|\s)([؀-ۿ]{2,})\s+\2(?=\s|$|[.،!؟])/g,'$1$2')}});
    var ind=/[٠-٩]/.test(v),wst=/(^|[^A-Za-z\w])\d/.test(v);
    if(ind&&wst)out.push({f:f,k:'خلط بين الأرقام العربية والإنجليزية',fix:function(s){return s.replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))})}});
    if(f[0]==='tg'&&v.length>80)out.push({f:f,k:'الشعار طويل ('+v.length+' حرفًا) — الأفضل أقل من 80'});
    if(f[0]==='st'&&v.length>60)out.push({f:f,k:'عنوان SEO أطول من 60 حرفًا قد يُقص في نتائج البحث'});
    if(f[0]==='sd'&&v.length>160)out.push({f:f,k:'وصف SEO أطول من 160 حرفًا قد يُقص في نتائج البحث'});
    if(f[0]==='ds'&&v.length<60)out.push({f:f,k:'الوصف قصير جدًا — أضف تفاصيل تقنع الزائر'});
    if(/(أفضل|الأفضل|رقم 1|رقم واحد|مضمون 100|يشفي|علاج)/.test(v)&&(f[0]==='tg'||f[0]==='ds'||f[0]==='st'))out.push({f:f,k:'ادعاء مطلق (أفضل/مضمون/علاج) قد يخالف إرشادات الإعلانات — استبدله بميزة قابلة للإثبات'});
  });
  return out;
}
function tabProof(box){
  var b=$('#lpp-p',box);
  function draw(){
    var R=scan();
    if(!R.length){b.innerHTML='<p class="lpp-ok">✔ لم أجد مشاكل صياغة أو ترقيم في النصوص الحالية.</p>';return}
    var fx=R.filter(function(r){return r.fix}).length;
    b.innerHTML='<p style="margin:0 0 6px;font-size:.84rem;color:#475569">'+R.length+' ملاحظة'+(fx?' — '+fx+' منها قابلة للإصلاح بنقرة':'')+'. الإصلاح الآلي لا يغيّر المعنى ولا الفواصل «|» في الحقول المنسّقة.</p>'+(fx?'<button class="lpp-b" id="lpp-all">إصلاح كل ما يمكن آليًا</button>':'')+R.map(function(r,i){return'<div class="lpp-row"><span><b>'+E(r.f[1])+'</b>: '+E(r.k)+'</span>'+(r.fix?'<button class="lpp-b s" data-i="'+i+'">إصلاح</button>':'')+'</div>'}).join('');
    $$('button[data-i]',b).forEach(function(bt){bt.onclick=function(){var r=R[+bt.dataset.i],e=$('#'+r.f[0]);setv(r.f[0],r.fix(e.value));draw()}});
    var all=$('#lpp-all',b);if(all)all.onclick=function(){var n=0;R.forEach(function(r){if(!r.fix)return;var e=$('#'+r.f[0]),nv=r.fix(e.value);if(nv!==e.value){e.value=nv;n++}});FIELDS.forEach(function(f){var e=$('#'+f[0]);if(e)e.dispatchEvent(new Event('input',{bubbles:true}))});T('تم إصلاح '+n+' موضع');draw()};
  }
  draw();
}

/* ---------- 3) معاينة المشاركة ---------- */
function tabShare(box){
  var b=$('#lpp-p',box),title=g('st')||g('nm')||'عنوان الصفحة',desc=g('sd')||g('tg')||'',img=(typeof IMGS!=='undefined'&&IMGS[0])||'';
  var tl=title.length,dl=desc.length;
  function m(len,max){var p=Math.min(100,Math.round(len/max*100));return'<div class="lpp-meter"><i style="width:'+p+'%;background:'+(len>max?'#dc2626':len>max*.85?'#d97706':'#16a34a')+'"></i></div>'}
  b.innerHTML='<p style="margin:0 0 8px;font-size:.84rem;color:#475569">هكذا يظهر رابط صفحتك عند مشاركته وفي نتائج البحث (تقريبي). عدّل «عنوان SEO» و«وصف SEO» من بطاقة SEO.</p><b style="font-size:.85rem">واتساب / سوشيال</b><div class="lpp-wa" style="margin:6px 0 12px">'+(img?'<img alt="" src="'+E(img)+'">':'<div style="height:150px;border-radius:6px;background:#cbd5e1;margin-bottom:6px;display:flex;align-items:center;justify-content:center;color:#64748b">لا توجد صورة — ارفع صورة المنتج</div>')+'<b>'+E(title.slice(0,70))+'</b><div style="color:#475569">'+E(desc.slice(0,110))+'</div><div style="color:#64748b;font-size:.72rem">موقعك.com</div></div><b style="font-size:.85rem">نتيجة قوقل</b><div class="lpp-gg" style="margin:6px 0"><div class="u">example.com › صفحة-المنتج</div><div class="t">'+E(title.slice(0,60))+(tl>60?'…':'')+'</div><div class="d">'+E(desc.slice(0,160))+(dl>160?'…':'')+'</div></div><div style="font-size:.8rem">العنوان: '+tl+'/60'+m(tl,60)+'الوصف: '+dl+'/160'+m(dl,160)+'</div>'+(!img?'<p class="lpp-wn">⚠ الصفحات بلا صورة معاينة تقلّ نقراتها عند المشاركة.</p>':'');
}

/* ---------- 4) نسخ محفوظة بأسماء ---------- */
var VK='lpb-pro-versions';
function vload(){try{return JSON.parse(localStorage.getItem(VK)||'[]')}catch(e){return[]}}
function vsave(a){try{localStorage.setItem(VK,JSON.stringify(a));return true}catch(e){return false}}
function tabVers(box){
  var b=$('#lpp-p',box);
  function draw(){
    var V=vload();
    b.innerHTML='<p style="margin:0 0 6px;font-size:.84rem;color:#475569">احفظ لقطة بالاسم قبل أي تجربة كبيرة، ثم ارجع إليها متى شئت. تُحفظ في متصفحك فقط (أقصى 8 نسخ).</p><div style="display:flex;gap:6px;margin-bottom:8px"><input class="lpp-in" id="lpp-vn" placeholder="اسم النسخة، مثال: قبل تجربة الألوان" maxlength="40"><button class="lpp-b" id="lpp-vs">حفظ لقطة</button></div>'+(V.length?V.map(function(v,i){return'<div class="lpp-row"><span><b>'+E(v.n)+'</b><br><small style="color:#64748b">'+E(v.t)+'</small></span><button class="lpp-b" data-r="'+i+'">استرجاع</button><button class="lpp-b s" data-d="'+i+'">حذف</button></div>'}).join(''):'<p style="color:#64748b">لا توجد نسخ محفوظة بعد.</p>');
    $('#lpp-vs',b).onclick=function(){var n=($('#lpp-vn',b).value||'').trim()||('نسخة '+(V.length+1));var N=[{n:n,t:new Date().toLocaleString('ar-SA'),d:snap()}].concat(V).slice(0,8);while(N.length&&!vsave(N))N.pop();if(N.length&&N[0].n===n){T('تم حفظ اللقطة')}else T('المساحة ممتلئة (الصور كبيرة) — احذف نسخًا قديمة أو اخفض حجم الصور');draw()};
    $$('[data-r]',b).forEach(function(x){x.onclick=function(){var v=V[+x.dataset.r];if(v){load(v.d);T('تم استرجاع «'+v.n+'»')}}});
    $$('[data-d]',b).forEach(function(x){x.onclick=function(){V.splice(+x.dataset.d,1);vsave(V);draw()}});
  }
  draw();
}

/* ---------- 5) قائمة الإطلاق ---------- */
var CKK='lpb-pro-checks';
function tabLaunch(box){
  var b=$('#lpp-p',box),auto=[
    ['رقم واتساب مضاف',!!g('wa')],
    ['سعر المنتج محدد',(+g('pr')||0)>0],
    ['صورة منتج واحدة على الأقل مرفوعة',typeof IMGS!=='undefined'&&IMGS.length>0],
    ['عنوان ووصف SEO معبّآن',!!g('st')&&!!g('sd')],
    ['بكسل تتبّع أو تحليلات مضاف',!!(g('ga4')||g('fbp')||g('ttp')||g('snp')||g('hd'))],
    ['آراء العملاء حقيقية وليست مختلقة (يدوي)',null],
    ['اختبرت الصفحة على جوالك (يدوي)',null],
    ['جرّبت إرسال طلب تجريبي والتأكد من وصوله (يدوي)',null],
    ['سياسة الاسترجاع والشحن موجودة (يدوي)',null],
    ['اختبرت سرعة الصفحة على شبكة جوال (يدوي)',null]
  ],S={};
  try{S=JSON.parse(localStorage.getItem(CKK)||'{}')}catch(e){}
  function draw(){
    var done=0;
    var rows=auto.map(function(a,i){var on=a[1]===null?!!S[i]:a[1];if(on)done++;return'<label class="lpp-row" style="cursor:'+(a[1]===null?'pointer':'default')+'"><input type="checkbox" '+(on?'checked ':'')+(a[1]===null?'':'disabled ')+'data-i="'+i+'"><span>'+E(a[0])+(a[1]===null?'':' <small style="color:#64748b">(تلقائي)</small>')+'</span></label>'}).join('');
    var p=Math.round(done/auto.length*100);
    b.innerHTML='<div style="font-weight:800;margin-bottom:4px">جاهزية الإطلاق: '+p+'%</div><div class="lpp-meter" style="height:10px"><i style="width:'+p+'%"></i></div>'+rows;
    $$('input[data-i]:not([disabled])',b).forEach(function(c){c.onchange=function(){S[c.dataset.i]=c.checked;try{localStorage.setItem(CKK,JSON.stringify(S))}catch(e){}draw()}});
  }
  draw();
}

/* ---------- النافذة الرئيسية ---------- */
var TABS=[['h','✍️ عناوين',tabHeads],['p','🔤 مدقق الصياغة',tabProof],['s','📲 معاينة المشاركة',tabShare],['v','🕘 نسخ محفوظة',tabVers],['l','🚀 قائمة الإطلاق',tabLaunch]];
function openPro(which){
  var box=modal('🧰 أدوات احترافية','<div class="lpp-tabs">'+TABS.map(function(t){return'<button class="lpp-tab" type="button" data-t="'+t[0]+'">'+t[1]+'</button>'}).join('')+'</div><div id="lpp-p"></div>');
  function go(k){$$('.lpp-tab',box).forEach(function(x){x.classList.toggle('on',x.dataset.t===k)});TABS.filter(function(t){return t[0]===k})[0][2](box)}
  $$('.lpp-tab',box).forEach(function(x){x.onclick=function(){go(x.dataset.t)}});
  go(which||'h');
}

/* ---------- لوحة الأوامر Ctrl+K ---------- */
var KWM=[[/SEO/i,'سيو تحسين محركات البحث قوقل جوجل عنوان وصف بكسل تتبع'],[/الطلب/,'سعر واتساب زر شراء نموذج طلب عرض خصم عداد'],[/التصميم/,'الوان خط قالب ثيم مظهر'],[/الصور/,'شعار لوجو صورة رفع'],[/آراء/,'تقييم اسئلة شائعة faq تعليقات'],[/المنتج \/ المتجر/,'اسم سعر وصف عملة منتج'],[/البنرات/,'اعلان سوشيال سلايدر بنر'],[/متقدمة|احترافية/,'ab اختبار متغيرات تتبع utm'],[/المزايا/,'مميزات فوائد نقاط']];
function KW(t){return KWM.filter(function(m){return m[0].test(t)}).map(function(m){return m[1]}).join(' ')}
function cmds(){
  var L=[];
  $$('#ed details.card > summary').forEach(function(s){var t=(s.textContent||'').trim();if(t)L.push({t:'افتح: '+t,k:'قسم',kw:KW(t),run:function(){var d=s.parentNode;d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}})});
  var A=[['تراجع','undo'],['إعادة','redo'],['حفظ المشروع','svp'],['استرجاع مشروع','ldp'],['تصدير JSON','exj'],['مشروع جديد','newp'],['تصميم عشوائي','rnd']];
  A.forEach(function(a){if($('#'+a[1]))L.push({t:a[0],k:'إجراء',run:function(){$('#'+a[1]).click()}})});
  if($('#mode'))L.push({t:'تبديل: صفحة هبوط ↔ متجر مصغّر',k:'إجراء',run:function(){var m=$('#mode');m.value=m.value==='store'?'page':'store';m.dispatchEvent(new Event('change',{bubbles:true}))}});
  TABS.forEach(function(t){L.push({t:t[1].replace(/^\S+\s/,''),k:'أدوات احترافية',run:function(){openPro(t[0])}})});
  return L;
}
function palette(){
  var C=cmds(),box=modal('لوحة الأوامر','<input class="lpp-in" id="lpp-q" placeholder="اكتب ما تريد: سعر، واتساب، SEO، تراجع…" autocomplete="off"><ul class="lpp-pl" id="lpp-l"></ul>'),q=$('#lpp-q',box),ul=$('#lpp-l',box),sel=0,cur=C;
  function draw(){var s=nz(q.value.trim());cur=s?C.filter(function(c){return nz(c.t+' '+c.k+' '+(c.kw||'')).indexOf(s)>-1}):C;if(sel>=cur.length)sel=0;ul.innerHTML=cur.slice(0,40).map(function(c,i){return'<li class="'+(i===sel?'on':'')+'" data-i="'+i+'"><span>'+E(c.t)+'</span><small>'+E(c.k)+'</small></li>'}).join('')||'<li>لا نتائج</li>';$$('li[data-i]',ul).forEach(function(li){li.onclick=function(){run(cur[+li.dataset.i])}})}
  function run(c){if(!c)return;close();setTimeout(function(){c.run()},30)}
  q.oninput=function(){sel=0;draw()};
  q.onkeydown=function(e){if(e.key==='ArrowDown'){sel=Math.min(sel+1,Math.min(cur.length,40)-1);draw();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(sel-1,0);draw();e.preventDefault()}else if(e.key==='Enter'){run(cur[sel]);e.preventDefault()}};
  draw();q.focus();
}
document.addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();ov?close():palette()}
  else if(e.key==='Escape'&&ov)close();
});

/* ---------- الأزرار في الشريط ---------- */
var host=$('#exj')&&$('#exj').parentNode;
if(host&&!$('#lpp-open')){
  var b1=document.createElement('button');b1.id='lpp-open';b1.type='button';b1.className='btn alt';b1.textContent='🧰 أدوات احترافية';b1.title='عناوين، مدقق صياغة، معاينة مشاركة، نسخ محفوظة، قائمة إطلاق';b1.onclick=function(){openPro('h')};
  var b2=document.createElement('button');b2.id='lpp-cmd';b2.type='button';b2.className='btn alt';b2.textContent='⌘ أوامر (Ctrl+K)';b2.onclick=palette;
  host.appendChild(b1);host.appendChild(b2);
}
})();
