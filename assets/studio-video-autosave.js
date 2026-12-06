/* Studio Video: local recovery + reusable brand kit. Media stays in this browser. */
(function(){
'use strict';
var V=null, dbp=null, timer=0, saving=false, dirty=false, brand={enabled:false,color:'#7c3aed',accent:'#06b6d4',font:'Cairo',position:'br',scale:.14,opacity:.9},brandImg=null,brandUrl='',brandBlob=null,lastSave=0;
var DB='dh-video-local-workspace', STORE='records', DRAFT='draft-v1', KIT='brand-v1';
function $(s,r){return(r||document).querySelector(s)}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function openDB(){if(dbp)return dbp;dbp=new Promise(function(resolve,reject){if(!window.indexedDB){reject(Error('IndexedDB غير متاح'));return}var q=indexedDB.open(DB,1);q.onupgradeneeded=function(){if(!q.result.objectStoreNames.contains(STORE))q.result.createObjectStore(STORE,{keyPath:'id'})};q.onsuccess=function(){resolve(q.result)};q.onerror=function(){reject(q.error||Error('تعذر فتح قاعدة الحفظ'))}});return dbp}
function get(id){return openDB().then(function(d){return new Promise(function(resolve,reject){var q=d.transaction(STORE,'readonly').objectStore(STORE).get(id);q.onsuccess=function(){resolve(q.result||null)};q.onerror=function(){reject(q.error)}})})}
function put(o){return openDB().then(function(d){return new Promise(function(resolve,reject){var q=d.transaction(STORE,'readwrite').objectStore(STORE).put(o);q.onsuccess=function(){resolve()};q.onerror=function(){reject(q.error||Error('تعذر حفظ المشروع'))}})})}
function del(id){return openDB().then(function(d){return new Promise(function(resolve,reject){var q=d.transaction(STORE,'readwrite').objectStore(STORE).delete(id);q.onsuccess=function(){resolve()};q.onerror=function(){reject(q.error)}})})}
var wavCache=typeof WeakMap==='function'?new WeakMap():null;
function toWav(b){if(!b)return Promise.resolve(null);if(wavCache&&wavCache.has(b))return Promise.resolve(wavCache.get(b));return new Promise(function(resolve){try{var ch=b.numberOfChannels,sr=b.sampleRate,n=b.length,bytes=n*ch*2,buf=new ArrayBuffer(44+bytes),v=new DataView(buf),p=0;function str(x){for(var i=0;i<x.length;i++)v.setUint8(p++,x.charCodeAt(i))}str('RIFF');v.setUint32(p,36+bytes,true);p+=4;str('WAVE');str('fmt ');v.setUint32(p,16,true);p+=4;v.setUint16(p,1,true);p+=2;v.setUint16(p,ch,true);p+=2;v.setUint32(p,sr,true);p+=4;v.setUint32(p,sr*ch*2,true);p+=4;v.setUint16(p,ch*2,true);p+=2;v.setUint16(p,16,true);p+=2;str('data');v.setUint32(p,bytes,true);p+=4;var channels=[];for(var c=0;c<ch;c++)channels.push(b.getChannelData(c));for(var i=0;i<n;i++)for(var c2=0;c2<ch;c2++){var x=Math.max(-1,Math.min(1,channels[c2][i]));v.setInt16(p,x<0?x*32768:x*32767,true);p+=2}var blob=new Blob([buf],{type:'audio/wav'});if(wavCache)wavCache.set(b,blob);resolve(blob)}catch(e){resolve(null)}})}
function fromWav(b){if(!b)return Promise.resolve(null);var C=window.AudioContext||window.webkitAudioContext;if(!C)return Promise.resolve(null);var a=new C();return b.arrayBuffer().then(function(x){return new Promise(function(resolve){a.decodeAudioData(x.slice(0),function(y){a.close();resolve(y)},function(){a.close();resolve(null)})})})}
function status(t,kind){var e=$('#vauto-status');if(e){e.textContent=t;e.dataset.kind=kind||'ok'}}
function dateText(t){try{return new Date(t).toLocaleString('ar-SA',{dateStyle:'short',timeStyle:'short'})}catch(e){return new Date(t).toLocaleString()}}
function makeBar(){
 if($('#vauto-bar'))return;
 var s=document.createElement('section');s.id='vauto-bar';s.dir='rtl';
 s.innerHTML='<div class="vauto-head"><div><b>💾 مساحة العمل المحلية</b><small id="vauto-status" aria-live="polite">الحفظ التلقائي يبدأ بعد أول تعديل</small></div><div class="vauto-actions"><button type="button" id="vauto-save">حفظ الآن</button><button type="button" id="vauto-restore" hidden>استعادة آخر نسخة</button><button type="button" id="vauto-clear">حذف النسخة</button></div></div><details id="vauto-brand"><summary>🏷 هوية العلامة التجارية — شعار وألوان وخط موحّد</summary><div class="vauto-brand-grid"><label class="vauto-logo">الشعار (PNG / JPG / WebP)<input type="file" id="vauto-logo" accept="image/png,image/jpeg,image/webp"></label><img id="vauto-preview" alt="معاينة شعار العلامة" hidden><label>اللون الرئيسي<input type="color" id="vauto-color" value="#7c3aed"></label><label>اللون المساعد<input type="color" id="vauto-accent" value="#06b6d4"></label><label>الخط الموحد<select id="vauto-font"></select></label><label>موضع الشعار<select id="vauto-pos"><option value="br">أسفل يمين</option><option value="bl">أسفل يسار</option><option value="tr">أعلى يمين</option><option value="tl">أعلى يسار</option></select></label><label>حجم الشعار<input type="range" id="vauto-scale" min=".06" max=".3" step=".01" value=".14"></label><label>شفافية الشعار<input type="range" id="vauto-opacity" min=".2" max="1" step=".05" value=".9"></label><label class="vauto-toggle"><input type="checkbox" id="vauto-enabled"> إظهار الشعار على كل المشاهد وعند التصدير</label><div class="vauto-brand-actions"><button type="button" id="vauto-brand-save">حفظ الهوية على هذا الجهاز</button><button type="button" id="vauto-apply">تطبيق اللون والخط على نصوص جميع المشاهد</button></div><p class="vauto-note">الملفات والمشاريع محفوظة في هذا المتصفح على جهازك، ولا تُرفع إلى خادم. احفظ نسخة JSON إضافية من قسم «المشروع والتصدير» للنقل بين الأجهزة.</p></div></details><details id="vauto-captions"><summary>💬 توليد ترجمات من النص وتوزيعها على المشاهد</summary><div class="vauto-brand-grid"><label style="grid-column:1/-1">ألصق نص التعليق أو الحوار؛ اكتب سطرًا لكل مشهد عند الحاجة<textarea id="vauto-caption-text" rows="5" placeholder="المشهد الأول: جملة البداية\nالمشهد الثاني: الفكرة الرئيسية\nالمشهد الأخير: دعوة للإجراء" style="width:100%;box-sizing:border-box;background:#111827;color:#e2e8f0;border:1px solid #475569;border-radius:7px;padding:8px;font:inherit"></textarea></label><div class="vauto-brand-actions"><button type="button" id="vauto-caption-apply">وزّع النص على المشاهد</button><button type="button" id="vauto-caption-clear">مسح ترجمات المشاهد</button></div><p class="vauto-note">تُقسّم الجمل على المشاهد بحسب مدتها، وتُصدّر لاحقًا بصيغة SRT أو VTT من أدوات الميزات العالمية.</p></div></details>';
 var st=document.createElement('style');st.textContent='#vauto-bar{margin:10px 12px 0;background:#0b1220;border:1px solid #334155;border-radius:12px;color:#e2e8f0;font:14px Cairo,Arial,sans-serif;overflow:hidden}#vauto-bar .vauto-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;flex-wrap:wrap}#vauto-bar .vauto-head>div:first-child{display:grid;gap:2px}#vauto-bar small{font-size:11px;color:#94a3b8}#vauto-bar small[data-kind=err]{color:#fca5a5}#vauto-bar small[data-kind=ok]{color:#86efac}#vauto-bar button{cursor:pointer;border:1px solid #475569;border-radius:7px;background:#1f2937;color:#fff;padding:6px 10px;font:inherit;font-size:12px}#vauto-bar button:hover{border-color:#a78bfa}#vauto-bar summary{cursor:pointer;border-top:1px solid #263449;padding:9px 14px;color:#c4b5fd;font-weight:700}#vauto-bar .vauto-brand-grid{padding:10px 14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;align-items:center}#vauto-bar .vauto-brand-grid>label{display:grid;gap:5px;color:#cbd5e1;font-size:12px}#vauto-bar input[type=color],#vauto-bar select,#vauto-bar input[type=file]{max-width:100%;background:#111827;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:5px}#vauto-bar input[type=color]{width:100%;height:32px;padding:2px}#vauto-bar .vauto-actions,#vauto-bar .vauto-brand-actions{display:flex;gap:6px;flex-wrap:wrap}#vauto-bar .vauto-logo{grid-column:span 2}#vauto-preview{max-width:84px;max-height:54px;object-fit:contain;background:#111827;border-radius:6px;padding:3px}#vauto-bar .vauto-toggle{display:flex;align-items:center;gap:8px}#vauto-bar .vauto-brand-actions{grid-column:1/-1}#vauto-bar .vauto-note{grid-column:1/-1;margin:0;color:#94a3b8;font-size:11px}#vauto-bar[hidden]{display:none}@media(max-width:600px){#vauto-bar .vauto-head{align-items:flex-start}#vauto-bar .vauto-actions{width:100%}#vauto-bar .vauto-logo{grid-column:1/-1}}';document.head.appendChild(st);
 var root=$('#vstudio'),top=root&&$('.st-top',root);if(top&&top.parentNode)top.parentNode.insertBefore(s,top.nextSibling);else root&&root.insertBefore(s,root.firstChild);
 var fonts=V&&V.SD&&V.SD.fonts||[];$('#vauto-font').innerHTML=fonts.map(function(f){var n=typeof f==='string'?f:f[0];return'<option value="'+esc(n)+'">'+esc(n)+'</option>'}).join('');
 $('#vauto-save').onclick=function(){dirty=true;saveDraft(true)};
 $('#vauto-restore').onclick=function(){restoreDraft(true)};
 $('#vauto-clear').onclick=function(){if(!confirm('حذف نسخة الاسترداد المحلية؟ لن تُحذف المشاهد المفتوحة الآن.'))return;del(DRAFT).then(function(){status('حُذفت النسخة المحلية.','ok');$('#vauto-restore').hidden=true}).catch(function(){status('تعذر حذف النسخة.','err')})};
 $('#vauto-brand-save').onclick=saveBrand;
 $('#vauto-apply').onclick=applyBrand;
 $('#vauto-logo').onchange=function(){var f=this.files&&this.files[0];if(!f)return;if(f.size>8*1024*1024){status('حجم الشعار أكبر من 8 ميغابايت.','err');this.value='';return}if(!/^image\/(png|jpeg|webp)$/.test(f.type)){status('اختر PNG أو JPG أو WebP.','err');this.value='';return}brandBlob=f;showLogo(f);brand.enabled=true;$('#vauto-enabled').checked=true;queueBrand()};
 ['vauto-color','vauto-accent','vauto-font','vauto-pos','vauto-scale','vauto-opacity','vauto-enabled'].forEach(function(id){var e=$('#'+id);e.addEventListener('change',queueBrand);e.addEventListener('input',function(){if(id==='vauto-scale'||id==='vauto-opacity'){brand[id==='vauto-scale'?'scale':'opacity']=+e.value;queueBrand()}})});
}
function collectBrand(){return{enabled:$('#vauto-enabled').checked,color:$('#vauto-color').value,accent:$('#vauto-accent').value,font:$('#vauto-font').value||'Cairo',position:$('#vauto-pos').value,scale:+$('#vauto-scale').value,opacity:+$('#vauto-opacity').value}}
function fillBrand(){if(!$('#vauto-brand'))return;$('#vauto-enabled').checked=!!brand.enabled;$('#vauto-color').value=brand.color||'#7c3aed';$('#vauto-accent').value=brand.accent||'#06b6d4';$('#vauto-font').value=brand.font||'Cairo';$('#vauto-pos').value=brand.position||'br';$('#vauto-scale').value=brand.scale||.14;$('#vauto-opacity').value=brand.opacity||.9}
function showLogo(b){if(brandUrl)URL.revokeObjectURL(brandUrl);brandUrl=URL.createObjectURL(b);var im=new Image();im.onload=function(){brandImg=im;var p=$('#vauto-preview');if(p){p.src=brandUrl;p.hidden=false}if(V)V.frame()};im.src=brandUrl}
function queueBrand(){brand=collectBrand();clearTimeout(queueBrand.t);queueBrand.t=setTimeout(saveBrand,700);if(V)V.frame()}
function saveBrand(){brand=collectBrand();return put({id:KIT,settings:brand,logo:brandBlob||null,updated:Date.now()}).then(function(){status('حُفظت الهوية على هذا الجهاز.','ok');V&&V.frame()}).catch(function(){status('تعذر حفظ الهوية محليًا.','err')})}
function loadBrand(){return get(KIT).then(function(r){if(!r)return;if(r.settings)brand=Object.assign(brand,r.settings);brandBlob=r.logo||null;fillBrand();if(brandBlob)showLogo(brandBlob);if(V)V.frame()}).catch(function(){})}
function applyBrand(){brand=collectBrand();var n=0;V.S.forEach(function(s){if(s.t){s.col=brand.color;s.ff=brand.font;n++}if(s.st){s.stcol=brand.color;s.ff=brand.font;n++}if(Array.isArray(s.els))s.els.forEach(function(e){if(e.col)e.col=brand.color;if(e.ff)e.ff=brand.font})});V.sync();status('طُبّقت الهوية على نصوص '+n+' عنصرًا.','ok')}
function installLogo(){
 if(!window.VSX||!window.VSX.over||installLogo.done)return;
 var old=window.VSX.over;window.VSX.over=function(c,s,tm,t){old(c,s,tm,t);if(!brand.enabled||!brandImg||!brandImg.complete||!brandImg.naturalWidth)return;var w=V.W*brand.scale,h=w*brandImg.naturalHeight/brandImg.naturalWidth;if(h>V.H*.24){var k=V.H*.24/h;w*=k;h*=k}var m=Math.max(14,V.W*.035),x=brand.position==='bl'||brand.position==='tl'?m:V.W-m-w,y=brand.position==='tr'||brand.position==='tl'?m:V.H-m-h;c.save();c.globalAlpha=Math.max(.2,Math.min(1,brand.opacity));c.drawImage(brandImg,x,y,w,h);c.restore()};installLogo.done=true
}
function schedule(){if(!V||saving)return;dirty=true;clearTimeout(timer);timer=setTimeout(function(){saveDraft(false)},1600)}
function pack(){
 var scenes=V.S.map(function(s){var c=JSON.parse(JSON.stringify(Object.assign({},s,{vid:s.vid?Object.assign({},s.vid,{url:'',file:null}):null})));return{scene:c,media:s.vid&&s.vid.file?s.vid.file:null}});
 return Promise.all([toWav(V.audioBuf),toWav(V.voiceBuf)]).then(function(a){return{id:DRAFT,version:1,updated:Date.now(),ar:V.ar,tr:V.TR,cur:V.cur,S:scenes,G:V.G,audio:a[0],voice:a[1],vol:V.vol||.8,wm:V.wm||'',fps:V.fps||30,bitrate:V.bitrate||6000000}})
}
function saveDraft(force){
 if(!V||saving||(!dirty&&!force))return; saving=true;status('جارٍ حفظ نسخة العمل محليًا…');
 pack().then(put).then(function(){dirty=false;lastSave=Date.now();$('#vauto-restore').hidden=false;status('حُفظت نسخة الاسترداد '+dateText(lastSave),'ok')}).catch(function(e){status((e&&e.name==='QuotaExceededError'?'مساحة الحفظ المحلي ممتلئة؛ صدّر JSON يدويًا.':'تعذر الحفظ المحلي؛ صدّر JSON يدويًا.'),'err')}).finally(function(){saving=false})
}
function restoreDraft(force){
 get(DRAFT).then(function(r){if(!r||!r.S||!r.S.length){status('لا توجد نسخة استرداد.','err');return}
 if(force&&!confirm('استعادة النسخة المحلية ستستبدل المشاهد المفتوحة الآن. هل تريد المتابعة؟'))return;
 V.S=r.S.map(function(x){var s=x.scene;if(s.vid&&x.media){s.vid.file=x.media;s.vid.url=URL.createObjectURL(x.media)}return s});
 V.G=r.G||V.G;V.TR=r.tr||.7;V.setAR(typeof r.ar==='number'?r.ar:0);V.audioBuf=awaitBuffer(r.audio);V.voiceBuf=awaitBuffer(r.voice);V.vol=r.vol||.8;V.wm=r.wm||'';V.fps=r.fps||30;V.bitrate=r.bitrate||6000000;V.cur=Math.max(0,Math.min((r.cur||0),V.S.length-1));
 Promise.all([V.audioBuf,V.voiceBuf]).then(function(a){V.audioBuf=a[0];V.voiceBuf=a[1];var wm=$('#v-wm'),vol=$('#v-vol'),fps=$('#v-fps'),br=$('#v-br'),ar=$('#v-ar');if(wm)wm.value=V.wm;if(vol)vol.value=V.vol;if(fps)fps.value=V.fps;if(br)br.value=V.bitrate;if(ar)ar.value=V.ar;V.sync();V.seek(V.start(V.cur));dirty=false;status('استُعيدت آخر نسخة ('+dateText(r.updated)+').','ok')})
 }).catch(function(){status('تعذر فتح نسخة الاسترداد.','err')})
}
function awaitBuffer(b){return b?fromWav(b):Promise.resolve(null)}
function bindCaptions(){
 var input=$('#vauto-caption-text'),apply=$('#vauto-caption-apply'),clear=$('#vauto-caption-clear');if(!input||!apply)return;
 apply.onclick=function(){
  var raw=input.value.trim();if(!raw){status('أضف نص الترجمة أولًا.','err');return}
  var scenes=V.S;if(!scenes.length){status('أضف مشاهد أولًا.','err');return}
  if(scenes.some(function(s){return !!s.cap})&&!confirm('سيتم استبدال الترجمات الحالية بالمشاهد. هل تريد المتابعة؟'))return;
  var lines=raw.split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean),groups=[];
  if(lines.length===scenes.length)groups=lines;
  else{
   var units=[];lines.forEach(function(line){var a=line.match(/[^.!?؟،؛]+[.!?؟،؛]?/g)||[line];a.forEach(function(x){if(x.trim())units.push(x.trim())})});
   if(units.length===1&&scenes.length>1){var words=units[0].split(/\s+/),total=scenes.reduce(function(a,s){return a+(+s.dur||1)},0),at=0;scenes.forEach(function(s,i){var target=Math.round(words.length*(+s.dur||1)/total),end=i===scenes.length-1?words.length:Math.min(words.length,at+Math.max(1,target));groups.push(words.slice(at,end).join(' '));at=end});if(at<words.length)groups[groups.length-1]+=' '+words.slice(at).join(' ')}
   else{groups=Array.from({length:scenes.length},function(){return''});var total=units.length;units.forEach(function(u,i){var ratio=(i+.5)/total,elapsed=0,target=0;for(var j=0;j<scenes.length;j++){elapsed+=(+scenes[j].dur||1);if(ratio<=elapsed/scenes.reduce(function(a,s){return a+(+s.dur||1)},0)){target=j;break}target=j}groups[target]=(groups[target]?' ':'')+u})}
  }
  scenes.forEach(function(s,i){s.cap=groups[i]||''});V.sync();status('أُضيفت الترجمة إلى '+scenes.filter(function(s){return !!s.cap}).length+' مشهدًا.','ok')
 };
 clear.onclick=function(){if(!confirm('مسح الترجمة السفلية من جميع المشاهد؟'))return;V.S.forEach(function(s){s.cap='' });V.sync();input.value='';status('مُسحت ترجمات المشاهد.','ok')};
}
function boot(){
 V=window.VS;if(!V||!$('#vstudio'))return;
 makeBar();bindCaptions();installLogo();loadBrand();
 get(DRAFT).then(function(r){if(r){$('#vauto-restore').hidden=false;status('توجد نسخة من '+dateText(r.updated)+' — استعدها عند الحاجة.','ok')}}).catch(function(){status('الحفظ المحلي غير متاح في هذا المتصفح.','err')});
 var r=$('#vstudio');['input','change','click','pointerup'].forEach(function(t){r.addEventListener(t,function(e){if(e.target&&e.target.closest&&e.target.closest('#vauto-bar'))return;if(e.target&&e.target.id==='v-seek')return;schedule()},true)});
 var old=V.sync;V.sync=function(){var r=old.apply(this,arguments);schedule();return r};
 document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&dirty)saveDraft(false)});
 window.addEventListener('pagehide',function(){if(dirty)saveDraft(false)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();