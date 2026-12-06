/* DIAMOND HUB — مكتبة أنماط تصميم ضخمة وتشطيبات شعار مولّدة */
(function(){
'use strict';
var SD=window.SD,Studio=window.Studio;
if(!SD||!Studio)return setTimeout(arguments.callee,150);
function qsa(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function hsl(h,s,l){h=((h%360)+360)%360;s=Math.max(0,Math.min(1,s));l=Math.max(0,Math.min(1,l));var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}return'#'+[r,g,b].map(function(v){return('0'+Math.round((v+m)*255).toString(16)).slice(-2)}).join('')}
function toast(t){var a=Studio.api;if(a&&a.toast)a.toast(t)}
function category(name){return/(إسلام|هلال|فانوس|قوس|نخلة|زخرف|عربي|فاصل|ورق|زهرة)/i.test(name)?'orn':/(نقطة|شبك|مربع|خط|مثلث|سداس|معين|نجمة|متعرج|دائرة)/i.test(name)?'geo':'soft'}
function addStyles(){if(document.getElementById('sdm-pro-style'))return;var s=document.createElement('style');s.id='sdm-pro-style';s.textContent='.sdm-lib{margin:14px 0;padding:12px;border:1px solid #c4b5fd;border-radius:12px;background:linear-gradient(180deg,#fff,#faf8ff);color:#172033}.sdm-lib summary{cursor:pointer;font:800 15px Cairo,sans-serif;color:#5b21b6;padding:5px}.sdm-tools{display:grid;grid-template-columns:minmax(140px,1fr) auto;gap:8px;align-items:center;margin:10px 0}.sdm-tools input,.sdm-tools select{padding:8px;border:1px solid #cbd5e1;border-radius:8px;font:13px Cairo,sans-serif;min-width:0}.sdm-cats{display:flex;gap:5px;flex-wrap:wrap;margin:8px 0}.sdm-cats button{border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 9px;cursor:pointer;font:12px Cairo,sans-serif}.sdm-cats button.on{background:#6d28d9;color:#fff;border-color:#6d28d9}.sdm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:7px;max-height:320px;overflow:auto;padding:3px}.sdm-card{border:1px solid #e2e8f0;border-radius:9px;background:#fff;padding:5px;cursor:pointer;text-align:center;color:#334155;font:11px Cairo,sans-serif}.sdm-card:hover{border-color:#7c3aed;box-shadow:0 3px 12px #7c3aed22}.sdm-card canvas{width:66px;height:66px;display:block;margin:0 auto 4px;border-radius:6px}.sdm-card i{display:block;height:34px;border-radius:6px;margin-bottom:5px}.sdm-more{display:block;margin:10px auto;border:1px solid #a78bfa;background:#f5f3ff;color:#5b21b6;border-radius:8px;padding:7px 14px;cursor:pointer;font:700 12px Cairo,sans-serif}.sdm-more[hidden]{display:none}.sdm-count{color:#64748b;font-size:11px}.sdm-logo-library{margin:12px 0;padding:12px;border:1px solid #bae6fd;border-radius:12px;background:#f0f9ff}.sdm-logo-library summary{cursor:pointer;font:800 14px Cairo,sans-serif;color:#075985}.sdm-logo-tools{display:grid;grid-template-columns:1fr auto;gap:8px;margin:9px 0}.sdm-logo-tools input,.sdm-logo-tools select{padding:7px;border:1px solid #cbd5e1;border-radius:7px;font:12px Cairo,sans-serif}.sdm-logo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(115px,1fr));gap:6px;max-height:290px;overflow:auto}.sdm-logo-card{display:flex;gap:6px;align-items:center;text-align:right;border:1px solid #dbeafe;border-radius:8px;background:#fff;padding:7px;cursor:pointer;font:11px Cairo,sans-serif;color:#334155}.sdm-logo-card:hover{border-color:#0284c7}.sdm-logo-card i{width:27px;height:27px;border-radius:50%;flex:none;border:1px solid #ffffff;box-shadow:0 1px 5px #0f172a33}.sdm-note{font-size:11px;color:#64748b;margin:7px 0}.sdm-row{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:5px 0}';
document.head.appendChild(s)}
function patternList(){
 var pats=SD.pats||[],grads=SD.grads||[],sizes=[32,48,72,104],out=[];
  for(var pi=0;pi<pats.length;pi++){var pt=pats[pi];for(var gi=0;gi<grads.length;gi++){var g=grads[gi];if(!g||!g[0]||!g[1])continue;for(var si=0;si<sizes.length;si++){var sz=sizes[si];for(var ri=0;ri<2;ri++){var rev=!!ri,bg=rev?g[1]:g[0],fg=rev?g[0]:g[1],name=(pt[1]||pt[0])+' · لوحة '+(gi+1)+' · '+['صغير','متوسط','كبير','عريض'][si]+(rev?' · معكوس':'');out.push({pat:pt[0],label:name,bg:bg,fg:fg,size:sz,cat:category(pt[1]||pt[0]),key:(pt[1]+' '+pt[0]+' '+(gi+1)+' '+sz).toLowerCase()})}}}}
 return out
}
var PATTERNS=null;
function installMaterialPanel(p){
 if(!p||p.querySelector('.sdm-lib'))return;
 var old=p.querySelector('#mt-pg');if(!old)return;
 if(!PATTERNS)PATTERNS=patternList();
 addStyles();
 var d=document.createElement('details');d.className='sdm-lib';
 d.innerHTML='<summary>📚 مكتبة مواد التصميم الاحترافية · '+PATTERNS.length.toLocaleString('ar-SA')+' تركيبة</summary><div class="sdm-tools"><input type="search" data-sdm-search placeholder="ابحث باسم النمط أو المادة…" aria-label="ابحث في مكتبة الأنماط"><span class="sdm-count" data-sdm-count></span></div><div class="sdm-cats"><button type="button" data-sdm-cat="all" class="on">الكل</button><button type="button" data-sdm-cat="geo">هندسي</button><button type="button" data-sdm-cat="orn">زخرفي</button><button type="button" data-sdm-cat="soft">ناعم</button></div><div class="sdm-grid" data-sdm-grid></div><button type="button" class="sdm-more" data-sdm-more>عرض 72 مادة إضافية</button><p class="sdm-note">تُنشأ المعاينات من الأنماط والألوان الموجودة في المحرر، وتُطبّق كخلفية قابلة للتعديل. ابحث أو صفِّ النتائج ثم استخدم المادة بنقرة واحدة.</p>';
 old.parentNode.insertAdjacentElement('afterend',d);
 var grid=d.querySelector('[data-sdm-grid]'),search=d.querySelector('[data-sdm-search]'),count=d.querySelector('[data-sdm-count]'),more=d.querySelector('[data-sdm-more]'),cat='all',page=1,limit=72;
 function render(){var q=search.value.trim().toLowerCase(),a=PATTERNS.filter(function(x){return(cat==='all'||x.cat===cat)&&(!q||x.key.indexOf(q)>=0)}),show=a.slice(0,page*limit);grid.innerHTML='';show.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='sdm-card';b.title=x.label;var c=document.createElement('canvas');c.width=c.height=72;try{SD.drawPattern(c.getContext('2d'),72,72,x.pat,x.fg,x.bg,x.size)}catch(e){}var l=document.createElement('span');l.textContent=x.label;b.appendChild(c);b.appendChild(l);b.onclick=function(){var api=Studio.api;if(!api||!api.setBg)return;api.setBg({t:'pat',c:[x.bg,x.fg,x.pat,x.size]});toast('طُبقت مادة «'+x.label+'» على خلفية التصميم')};grid.appendChild(b)});count.textContent='يظهر '+show.length.toLocaleString('ar-SA')+' من '+a.length.toLocaleString('ar-SA')+' مادة';more.hidden=show.length>=a.length}
 search.oninput=function(){page=1;render()};d.querySelectorAll('[data-sdm-cat]').forEach(function(b){b.onclick=function(){cat=b.dataset.sdmCat;page=1;d.querySelectorAll('[data-sdm-cat]').forEach(function(x){x.classList.toggle('on',x===b)});render()}});
 more.onclick=function(){page++;render()};render()
}
var FINISHES=null;
function logoFinishes(){
 if(FINISHES)return FINISHES;
 var fam=[
  ['ذهب مصقول','metal',90],['فضة كروم','metal',90],['نحاس مشغول','metal',135],['زمرد معدني','metal',135],['ياقوت لامع','metal',135],['زجاج بلوري','glass',135],['نيون مضيء','glow',0],['جرافيت فاخر','dark',90],['مطفأ مخملي','soft',135],['ورق قطني','soft',90],['لؤلؤ قزحي','iridescent',135],['ذهبي وردي','metal',135]
 ],sat=[.5,.65,.8,.95],light=[.38,.5,.62],out=[],hueNames=['أحمر','قرمزي','برتقالي','مرجاني','ذهبي','ليموني','أخضر','زمردي','نعناعي','فيروزي','سماوي','أزرق','نيلي','ملكي','بنفسجي','أرجواني','وردي','توتي','فوشيا','كرزي','مرجاني فاتح','عسلي','ساحلي','ليلكي'];
  for(var fi=0;fi<fam.length;fi++){var f=fam[fi];for(var hi=0;hi<24;hi++){for(var si=0;si<sat.length;si++){for(var li=0;li<light.length;li++){var ss=sat[si],ll=light[li],hue=hi*15,s=hsl(hue,ss,ll),a=hsl(hue,ss,Math.min(.92,ll+.28)),stroke=hsl(hue,Math.min(1,ss+.1),Math.max(.12,ll-.23)),shadow=f[1]==='glow'?'rgba(34,211,238,.72)':'rgba(15,23,42,.24)';out.push({id:'auto_'+fi+'_'+hi+'_'+si+'_'+li,name:f[0]+' · '+hueNames[hi]+' · '+['ناعم','متوازن','كثيف'][li]+' '+(si+1),a:a,b:s,s:stroke,sh:shadow,ang:f[2],family:f[1],key:(f[0]+' '+hueNames[hi]+' '+['ناعم','متوازن','كثيف'][li]).toLowerCase(),sw:f[1]==='glass'?3:2})}}}}
 return(FINISHES=out)
}
function setMat(e,m){var grad={g:[m.a,m.b,m.ang||90]},api=Studio.api;if(e.type==='shape')e.fill=grad;else if(e.type==='text')e.col=grad;else e.col=m.b;if(e.type==='shape'||e.type==='text'){e.stroke=m.s;e.sw=m.sw||2}e.sh={c:m.sh,b:m.family==='glow'?22:10,x:0,y:m.family==='glow'?0:4}}
function installLogoPanel(p){
 var anchor=p&&p.querySelector('.lp-pro .lp-mats');if(!anchor||p.querySelector('.sdm-logo-library'))return;
 addStyles();var all=logoFinishes(),d=document.createElement('details');d.className='sdm-logo-library';
 d.innerHTML='<summary>✨ مكتبة تشطيبات الشعار الاحترافية · '+all.length.toLocaleString('ar-SA')+' خامة لونية</summary><div class="sdm-logo-tools"><input type="search" data-ls placeholder="ابحث عن خامة أو لون…" aria-label="ابحث عن تشطيب شعار"><select data-lc><option value="all">كل الخامات</option><option value="metal">معدن فاخر</option><option value="glass">زجاج</option><option value="glow">نيون</option><option value="soft">مطفأ وورق</option><option value="iridescent">قزحي</option><option value="dark">داكن</option></select></div><div class="sdm-row"><span class="sdm-count" data-lcount></span><button type="button" class="sdm-more" data-lmore>عرض المزيد</button></div><div class="sdm-logo-grid" data-lgrid></div><p class="sdm-note">اختر طبقة في الشعار أولًا، ثم طبّق التشطيب عليها. كل خامة تحفظ تدرجًا وحدًا وظلًا قابلًا للتحرير.</p>';
 anchor.insertAdjacentElement('afterend',d);
 var grid=d.querySelector('[data-lgrid]'),search=d.querySelector('[data-ls]'),select=d.querySelector('[data-lc]'),count=d.querySelector('[data-lcount]'),more=d.querySelector('[data-lmore]'),page=1,limit=72;
 function render(){var q=search.value.trim().toLowerCase(),cat=select.value,a=all.filter(function(x){return(cat==='all'||x.family===cat)&&(!q||x.key.indexOf(q)>=0)}),show=a.slice(0,page*limit);grid.innerHTML='';show.forEach(function(m){var b=document.createElement('button');b.type='button';b.className='sdm-logo-card';b.dataset.finish=m.id;b.innerHTML='<i style="background:linear-gradient(135deg,'+m.a+','+m.b+')"></i><span>'+m.name+'</span>';grid.appendChild(b)});count.textContent='يظهر '+show.length.toLocaleString('ar-SA')+' من '+a.length.toLocaleString('ar-SA')+' خامة';more.hidden=show.length>=a.length}
 search.oninput=function(){page=1;render()};select.onchange=function(){page=1;render()};more.onclick=function(){page++;render()};
 grid.addEventListener('click',function(ev){var b=ev.target.closest('[data-finish]');if(!b)return;var m=all.find(function(x){return x.id===b.dataset.finish}),api=Studio.api,els=api&&api.selEls?api.selEls():[];if(!els.length){toast('اختر عنصرًا من الشعار أولًا');return}els.forEach(function(e){setMat(e,m)});api.push();api.draw();api.props();toast('طُبّقت خامة «'+m.name+'» على '+els.length+' عنصر')});
 render()
}
function wrap(){
 if(!SD.tabFn)return setTimeout(wrap,120);
 var waiting=false;
 if(SD.tabFn.mat&&!SD.tabFn.mat._sdm){var old=SD.tabFn.mat;SD.tabFn.mat=function(p){old(p);installMaterialPanel(p)};SD.tabFn.mat._sdm=true}else if(!SD.tabFn.mat)waiting=true;
 if(SD.tabFn.logo&&!SD.tabFn.logo._sdm){var logo=SD.tabFn.logo;SD.tabFn.logo=function(p){logo(p);installLogoPanel(p)};SD.tabFn.logo._sdm=true}else if(!SD.tabFn.logo)waiting=true;
 if(waiting)setTimeout(wrap,120)
}
addStyles();wrap();
})();