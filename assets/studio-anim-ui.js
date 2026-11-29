/* DHAnim UI — محرر الأنيميشن الكامل: شخصيات، عظام، IK، خط زمني، سيناريو، تصدير */
(function(){
'use strict';
var A=window.DHAnim;if(!A)return;
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function cl(v,a,b){return v<a?a:v>b?b:v}
var CSS='.an-app,.an-app *{box-sizing:border-box}.an-app{display:flex;flex-direction:column;height:100%;background:#eef2f7;color:#1e293b;font-family:Cairo,Tajawal,sans-serif;direction:rtl;font-size:13px}'+
'#astudio{height:calc(100vh - var(--nh,66px));height:calc(100dvh - var(--nh,66px));min-height:560px}.an-ov{position:fixed;left:0;right:0;bottom:0;top:var(--nh,66px);z-index:9998;background:#eef2f7}.an-ov[hidden]{display:none}'+
'.an-app button,.an-app select,.an-app input,.an-app textarea{font-family:inherit;font-size:12.5px}.an-app button{cursor:pointer;border:1px solid #cbd5e1;background:#fff;border-radius:8px;padding:5px 9px;color:#1e293b}.an-app button:hover{background:#ede9fe}.an-app button.on{background:#7c3aed;color:#fff;border-color:#7c3aed}'+
'.an-top{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 10px;background:#fff;border-bottom:1px solid #e2e8f0}.an-top .sp{flex:1}.an-top b{color:#7c3aed;font-size:14px}.an-g{display:flex;gap:4px;align-items:center}'+
'.an-main{flex:1;display:flex;min-height:0}.an-left{width:318px;background:#fff;border-inline-end:1px solid #e2e8f0;display:flex;flex-direction:column;min-height:0}.an-tabs{display:flex;gap:3px;padding:6px}.an-tabs button{flex:1;padding:6px 2px;font-size:12px}.an-pane{flex:1;overflow:auto;padding:8px 10px}.an-pane h4{margin:12px 0 5px;color:#64748b;font-size:12px}.an-pane h4:first-child{margin-top:0}'+
'.an-stage{flex:1;display:flex;align-items:center;justify-content:center;background:#1e293b;min-width:0;position:relative;overflow:hidden}.an-stage canvas{max-width:100%;max-height:100%;background:#000;touch-action:none;cursor:crosshair}.an-hint{position:absolute;bottom:6px;inset-inline:0;text-align:center;color:#94a3b8;font-size:11px;pointer-events:none}'+
'.an-right{width:262px;background:#fff;border-inline-start:1px solid #e2e8f0;overflow:auto;padding:8px 10px}.an-right h4{margin:12px 0 5px;color:#64748b;font-size:12px}.an-right h4:first-child{margin-top:0}'+
'.an-sl{display:flex;align-items:center;gap:6px;margin:3px 0}.an-sl label{width:68px;font-size:11.5px;color:#475569}.an-sl input[type=range]{flex:1;min-width:0}.an-sl output{width:38px;text-align:left;font-size:11px;color:#64748b;direction:ltr}'+
'.an-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.an-grid button{padding:6px 3px;font-size:12px;line-height:1.3}.an-grid2{display:grid;grid-template-columns:repeat(2,1fr);gap:5px}.an-row{display:flex;gap:5px;flex-wrap:wrap;margin:4px 0}.an-row>*{flex:1}.an-in{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:5px 8px;background:#fff}textarea.an-in{min-height:190px;line-height:1.6;resize:vertical}'+
'.an-act{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:6px}.an-act button{padding:4px 9px;border-radius:99px}.an-cols{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.an-cols label{font-size:11px;color:#475569;display:flex;flex-direction:column;gap:2px}.an-cols input[type=color]{width:100%;height:28px;padding:0;border:1px solid #cbd5e1;border-radius:6px}'+
'.an-bg{height:44px;border-radius:8px;color:#fff;font-size:11.5px;text-shadow:0 1px 3px #000;border:2px solid transparent!important}.an-bg.on{border-color:#7c3aed!important}'+
'.an-tl{height:196px;display:flex;background:#fff;border-top:1px solid #cbd5e1;direction:ltr}.an-tlh{width:112px;flex:none;border-inline-end:1px solid #e2e8f0;direction:rtl;overflow:hidden}.an-tlh div{height:26px;line-height:26px;padding:0 8px;font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:1px solid #f1f5f9}.an-tlh div.on{background:#ede9fe;font-weight:700}.an-tlh .rl{height:24px}'+
'.an-tls{flex:1;overflow:auto;position:relative}.an-tli{position:relative}.an-rl{height:24px;border-bottom:1px solid #e2e8f0;position:relative;cursor:col-resize;background:#f8fafc}.an-rl i{position:absolute;top:0;height:24px;border-left:1px solid #cbd5e1;font-size:10px;font-style:normal;color:#64748b;padding-left:3px}.an-ln{height:26px;border-bottom:1px solid #f1f5f9;position:relative}.an-ln.on{background:#faf5ff}'+
'.an-k{position:absolute;top:6px;width:13px;height:13px;margin-left:-7px;background:#7c3aed;transform:rotate(45deg);border-radius:2px;cursor:ew-resize;border:1px solid #fff}.an-k.sel{background:#f59e0b;box-shadow:0 0 0 2px #fde68a}.an-k.cam{background:#0ea5e9}.an-cp{position:absolute;top:3px;height:20px;border-radius:5px;background:#10b981;color:#fff;font-size:10.5px;padding:0 5px;line-height:20px;overflow:hidden;white-space:nowrap;cursor:grab;direction:rtl}.an-cp.sel{outline:2px solid #f59e0b}.an-cp.bg{background:#f59e0b}'+
'.an-ph{position:absolute;top:0;bottom:0;width:2px;background:#ef4444;pointer-events:none;z-index:5}.an-ph:before{content:"";position:absolute;top:0;left:-5px;border:6px solid transparent;border-top-color:#ef4444}'+
'.an-box{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:8px;margin:6px 0}.an-note{font-size:11.5px;color:#64748b;line-height:1.6;margin:4px 0}.an-prog{position:absolute;top:10px;left:50%;transform:translateX(-50%);background:#0f172acc;color:#fff;padding:6px 14px;border-radius:99px;font-size:12px;z-index:3}';
var BONE_ORDER=['hip','spine','chest','neck','head','uaL','faL','haL','uaR','faR','haR','thL','shL','ftL','thR','shR','ftR'];
var P=null,S={ai:0,bone:'head',t:0,playing:false,sel:null,tab:'char',pps:80,onion:false,ik:true,exporting:false,loop:true,speak:false,preDur:null},U=[],Rd=[],root=null,cv,cx,raf=0,last=0,ov=null,saveT=0,lastSnap=0,clip=null,spoke=-1;
function load(){try{var s=localStorage.getItem('dh_anim_v2');if(s){var p=JSON.parse(s);if(p&&p.actors&&p.actors.length)return p}}catch(e){}return A.newProject()}
function save(){clearTimeout(saveT);saveT=setTimeout(function(){try{localStorage.setItem('dh_anim_v2',JSON.stringify(P))}catch(e){}},500)}
function snap(){U.push(JSON.stringify(P));if(U.length>60)U.shift();Rd=[]}
function snapSoon(){var n=Date.now();if(n-lastSnap>700)snap();lastSnap=n}
function undo(){if(!U.length)return;Rd.push(JSON.stringify(P));P=JSON.parse(U.pop());S.ai=Math.min(S.ai,P.actors.length-1);all()}
function redo(){if(!Rd.length)return;U.push(JSON.stringify(P));P=JSON.parse(Rd.pop());S.ai=Math.min(S.ai,P.actors.length-1);all()}
function AC(){return P.actors[S.ai]}
function curPose(){return A.clonePose(A.evalKeys(AC().keys,S.t))}
function putPose(p,e){A.setKey(AC(),S.t,p,e);changed()}
function changed(){save();draw();renderTL();renderInsp()}
function all(){syncProject();renderLeft();renderTL();renderInsp();draw()}
function syncProject(){cv.width=P.w;cv.height=P.h;var t=$('#an-time');if(t)t.textContent=S.t.toFixed(1)+' / '+P.dur.toFixed(1)}
function draw(){if(!cx)return;A.draw(cx,P,S.t,{handles:!S.exporting,selA:AC().id,selB:S.bone,onion:S.onion,exporting:S.exporting});var t=$('#an-time');if(t)t.textContent=S.t.toFixed(1)+' / '+P.dur.toFixed(1);var ph=$('.an-ph');if(ph)ph.style.left=(S.t*S.pps)+'px'}
/* ---------- الحلقة والتشغيل ---------- */
function loop(ts){raf=requestAnimationFrame(loop);if(!S.playing){last=ts;return}var dt=Math.min(.1,(ts-last)/1000);last=ts;S.t+=dt;
 if(S.t>=P.dur){if(S.exporting){S.t=P.dur;draw();finishExport();return}if(S.loop)S.t=0;else{S.t=P.dur;S.playing=false;setPlayBtn()}}
 if(S.speak&&'speechSynthesis'in window){P.caps.forEach(function(c,i){if(S.t>=c.t0&&S.t<c.t0+.15&&spoke!==i){spoke=i;try{var u=new SpeechSynthesisUtterance(c.text);u.lang='ar-SA';speechSynthesis.speak(u)}catch(e){}}})}
 draw()}
function setPlayBtn(){var b=$('#an-play');if(b)b.textContent=S.playing?'⏸ إيقاف':'▶ تشغيل'}
function play(){if(S.exporting)return;if(S.t>=P.dur-.05)S.t=0;S.playing=!S.playing;spoke=-1;if(!S.playing&&'speechSynthesis'in window)speechSynthesis.cancel();setPlayBtn()}
function seek(t){S.t=cl(t,0,P.dur);draw();renderInsp()}
/* ---------- بناء الواجهة ---------- */
function build(){
 root.innerHTML='<style>'+CSS+'</style><div class="an-app"><div class="an-top"><b>🎭 صانع الأنيميشن</b>'+
 '<div class="an-g"><button id="an-play">▶ تشغيل</button><button id="an-rew">⏮</button><span id="an-time" style="min-width:70px;text-align:center;direction:ltr">0.0 / 0.0</span><label><input type="checkbox" id="an-loop" checked> تكرار</label></div>'+
 '<div class="an-g"><button id="an-m2" class="on">2D كرتوني</button><button id="an-m3">3D مجسّم</button><select id="an-view" title="زاوية الرؤية"><option value="">زاوية…</option><option value="0,0">أمامية</option><option value="90,0">جانبية</option><option value="-90,0">جانبية معاكسة</option><option value="35,8">ثلاثة أرباع</option><option value="180,0">خلفية</option><option value="0,70">علوية</option></select><select id="an-ar"><option value="1280x720">16:9</option><option value="720x1280">9:16</option><option value="1080x1080">1:1</option><option value="1080x1350">4:5</option><option value="1920x1080">1080p</option></select></div>'+
 '<div class="an-g"><button id="an-onion" title="ظلال الإطارات المجاورة">🧅 ظل</button><button id="an-ik" class="on" title="سحب اليد أو القدم يحرّك الذراع كاملة">🦴 IK</button><button id="an-undo">↶</button><button id="an-redo">↷</button></div><span class="sp"></span>'+
 '<div class="an-g"><button id="an-png">🖼 لقطة PNG</button><button id="an-pngt">PNG شفاف</button><button id="an-json">💾 مشروع</button><button id="an-open">📂 فتح</button><button id="an-new">جديد</button><button id="an-exp" style="background:#16a34a;color:#fff;border-color:#16a34a">⬇️ تصدير الفيديو</button>'+(ov?'<button id="an-close">✕ إغلاق</button>':'')+'</div></div>'+
 '<div class="an-main"><aside class="an-left"><div class="an-tabs"><button data-t="char">👤 الشخصية</button><button data-t="motion">🏃 الحركات</button><button data-t="script">📜 السيناريو</button><button data-t="scene">🎬 المشهد</button></div><div class="an-pane" id="an-pane"></div></aside>'+
 '<section class="an-stage"><canvas id="an-cv" width="1280" height="720"></canvas><div class="an-hint">اسحب المفاصل لتحريكها (IK) • اسحب الخلفية للتدوير/التحريك • عجلة الماوس للتقريب • Space تشغيل • K مفتاح • Ctrl+Z تراجع</div></section><aside class="an-right" id="an-insp"></aside></div>'+
 '<div class="an-tl"><div class="an-tlh" id="an-tlh"></div><div class="an-tls" id="an-tls"></div></div></div><input type="file" id="an-file" accept=".json" hidden>';
 cv=$('#an-cv',root);cx=cv.getContext('2d');
 $$('.an-tabs button',root).forEach(function(b){b.onclick=function(){S.tab=b.dataset.t;renderLeft()}});
 $('#an-play').onclick=play;$('#an-rew').onclick=function(){S.playing=false;setPlayBtn();seek(0)};$('#an-loop').onchange=function(){S.loop=this.checked};
 $('#an-m2').onclick=function(){setMode('2d')};$('#an-m3').onclick=function(){setMode('3d')};
 $('#an-view').onchange=function(){if(!this.value)return;var v=this.value.split(',');snap();setCam({yaw:+v[0],pitch:+v[1]});this.value=''};
 $('#an-ar').onchange=function(){var v=this.value.split('x');snap();P.w=+v[0];P.h=+v[1];all()};
 $('#an-onion').onclick=function(){S.onion=!S.onion;this.classList.toggle('on',S.onion);draw()};$('#an-ik').onclick=function(){S.ik=!S.ik;this.classList.toggle('on',S.ik)};
 $('#an-undo').onclick=undo;$('#an-redo').onclick=redo;$('#an-png').onclick=function(){shot(false)};$('#an-pngt').onclick=function(){shot(true)};
 $('#an-json').onclick=function(){dl(new Blob([JSON.stringify(P)],{type:'application/json'}),'animation-project.json')};
 $('#an-open').onclick=function(){$('#an-file').click()};$('#an-file').onchange=function(e){var f=e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{var p=JSON.parse(r.result);if(p.actors){snap();P=p;S.ai=0;S.t=0;all()}}catch(x){alert('ملف غير صالح')}};r.readAsText(f);this.value=''};
 $('#an-new').onclick=function(){if(confirm('بدء مشروع جديد؟ (يمكنك التراجع بـ Ctrl+Z)')){snap();P=A.newProject();S.ai=0;S.t=0;all()}};
 $('#an-exp').onclick=exportVideo;var cb=$('#an-close');if(cb)cb.onclick=function(){S.playing=false;setPlayBtn();ov.hidden=true};
 bindCanvas();bindKeys();
}
function setMode(m){snap();P.mode=m;if(m==='3d'&&P.cam.yaw===0&&P.cam.pitch===0){P.cam.yaw=28;P.cam.pitch=10}if(m==='2d'&&P.cam.pitch>0&&P.cam.pitch<20){P.cam.pitch=0}$('#an-m2').classList.toggle('on',m==='2d');$('#an-m3').classList.toggle('on',m==='3d');changed()}
function setCam(o){if(P.camKeys.length){var c=A.camAt(P,S.t);Object.assign(c,o);var k=P.camKeys.filter(function(k){return Math.abs(k.t-S.t)<.02})[0];if(k)k.c=Object.assign({},c);else{P.camKeys.push({t:Math.round(S.t*100)/100,c:Object.assign({},c),e:'io'});P.camKeys.sort(function(a,b){return a.t-b.t})}}else Object.assign(P.cam,o);changed()}
function dl(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function shot(tr){var c=document.createElement('canvas');c.width=P.w;c.height=P.h;A.draw(c.getContext('2d'),P,S.t,{transparent:tr});c.toBlob(function(b){dl(b,'frame-'+S.t.toFixed(1)+'.png')})}
/* ---------- تصدير الفيديو ---------- */
var rec=null,chunks=[],mime='';
function exportVideo(){if(!window.MediaRecorder||!cv.captureStream){alert('متصفحك لا يدعم تسجيل الفيديو. استخدم Chrome أو Edge أو Safari حديث.');return}
 var types=['video/mp4;codecs=avc1','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];mime='';types.forEach(function(t){if(!mime&&MediaRecorder.isTypeSupported(t))mime=t});if(!mime){alert('لا يوجد ترميز مدعوم');return}
 S.playing=false;S.exporting=true;S.t=0;chunks=[];var st=cv.captureStream(P.fps);try{rec=new MediaRecorder(st,{mimeType:mime,videoBitsPerSecond:8e6})}catch(e){alert('تعذّر بدء التسجيل');S.exporting=false;return}
 rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};rec.onstop=function(){var ext=/mp4/.test(mime)?'mp4':'webm';dl(new Blob(chunks,{type:mime.split(';')[0]}),'animation.'+ext);S.exporting=false;var p=$('.an-prog');if(p)p.remove();draw()};
 var pg=document.createElement('div');pg.className='an-prog';pg.textContent='⏺ جارٍ تسجيل الفيديو… أبقِ هذه الصفحة مفتوحة';$('.an-stage',root).appendChild(pg);draw();rec.start(250);setTimeout(function(){last=performance.now();S.playing=true;setPlayBtn()},150)}
function finishExport(){S.playing=false;setPlayBtn();setTimeout(function(){try{rec.stop()}catch(e){}},300)}
/* ---------- اللوحة اليسرى ---------- */
function sl(id,lab,min,max,step,val){return'<div class="an-sl"><label>'+lab+'</label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><output>'+(+val).toFixed(step<1?2:0)+'</output></div>'}
function opts(list,sel){return list.map(function(o){return'<option value="'+o[0]+'"'+(o[0]===sel?' selected':'')+'>'+o[1]+'</option>'}).join('')}
function renderLeft(){$$('.an-tabs button',root).forEach(function(b){b.classList.toggle('on',b.dataset.t===S.tab)});var pn=$('#an-pane',root);({char:paneChar,motion:paneMotion,script:paneScript,scene:paneScene})[S.tab](pn);bindRanges(pn)}
function bindRanges(pn){$$('input[type=range]',pn).forEach(function(r){r.addEventListener('input',function(){var o=r.nextElementSibling;if(o)o.textContent=(+r.value).toFixed(+r.step<1?2:0)})})}
function paneChar(pn){var ac=AC(),ch=ac.ch;
 pn.innerHTML='<h4>الشخصيات في المشهد</h4><div class="an-act">'+P.actors.map(function(a,i){return'<button data-a="'+i+'" class="'+(i===S.ai?'on':'')+'">'+esc(a.name)+'</button>'}).join('')+'</div><div class="an-row"><button id="c-add">➕ شخصية</button><button id="c-dup">⧉ تكرار</button><button id="c-del">🗑 حذف</button><button id="c-vis">👁</button></div>'+
 '<input class="an-in" id="c-name" value="'+esc(ac.name)+'" placeholder="اسم الشخصية">'+
 '<h4>🪄 توليد شخصية بوصف نصي</h4><div class="an-row"><input class="an-in" id="c-desc" placeholder="مثال: قطة زرقاء بنظارة وقبعة صفراء"><button id="c-gen" style="flex:none">ولّد</button></div><div class="an-row"><button id="c-rnd">🎲 شخصية عشوائية</button></div>'+
 '<h4>مكتبة شخصيات جاهزة</h4><div class="an-grid">'+A.PRESET_CHARS.map(function(p,i){return'<button data-p="'+i+'">'+esc(p.n)+'</button>'}).join('')+'</div>'+
 '<h4>النوع والملامح</h4><div class="an-grid2"><select id="c-sp">'+opts(A.SPECIES,ch.species)+'</select><select id="c-hair">'+opts(A.HAIRS,ch.hair)+'</select><select id="c-ac">'+opts(A.ACCS,ch.ac)+'</select><select id="c-eyes">'+opts(A.EYES,ch.eyes)+'</select></div>'+
 '<div class="an-row"><label><input type="checkbox" id="c-beard"'+(ch.beard?' checked':'')+'> لحية</label><label><input type="checkbox" id="c-blush"'+(ch.blush!==false?' checked':'')+'> خدود</label><label><input type="checkbox" id="c-brows"'+(ch.brows!==false?' checked':'')+'> حواجب</label></div>'+
 '<h4>الألوان</h4><div class="an-cols">'+[['skin','البشرة'],['hairC','الشعر'],['shirt','القميص'],['pants','البنطال'],['shoes','الحذاء'],['accC','الإكسسوار'],['outline','الحدود']].map(function(c){return'<label>'+c[1]+'<input type="color" data-c="'+c[0]+'" value="'+ch[c[0]]+'"></label>'}).join('')+'</div>'+
 '<h4>القياسات</h4>'+sl('c-h','الطول',.6,1.4,.01,ch.h)+sl('c-g','الامتلاء',.6,1.7,.01,ch.g)+sl('c-hd','حجم الرأس',.7,1.8,.01,ch.hd);
 $$('[data-a]',pn).forEach(function(b){b.onclick=function(){S.ai=+b.dataset.a;S.bone=S.bone;renderLeft();renderTL();renderInsp();draw()}});
 $('#c-add',pn).onclick=function(){snap();var n=P.actors.length,pc=A.PRESET_CHARS[n%A.PRESET_CHARS.length];A.newActor(P,pc.n,pc.c,(n%2?1:-1)*(60+n*30),n%2?-35:35);S.ai=n;all()};
 $('#c-dup',pn).onclick=function(){snap();var n=JSON.parse(JSON.stringify(ac));n.id=P.nid++;n.name+=' 2';n.keys.forEach(function(k){k.pose.p[0]+=80});P.actors.push(n);S.ai=P.actors.length-1;all()};
 $('#c-del',pn).onclick=function(){if(P.actors.length<2){alert('يجب أن يبقى شخصية واحدة على الأقل');return}snap();P.caps=P.caps.filter(function(c){return c.a!==ac.id});P.actors.splice(S.ai,1);S.ai=0;all()};
 $('#c-vis',pn).onclick=function(){snap();ac.vis=ac.vis===false;changed()};
 $('#c-name',pn).oninput=function(){snapSoon();ac.name=this.value;save();renderTL()};
 function applyCh(o){snap();Object.assign(ac.ch,o);renderLeft();changed()}
 $('#c-gen',pn).onclick=function(){var d=$('#c-desc',pn).value;if(!d.trim())return;applyCh(A.charFromText(d))};
 $('#c-desc',pn).onkeydown=function(e){if(e.key==='Enter')$('#c-gen',pn).click()};
 $('#c-rnd',pn).onclick=function(){applyCh(A.randomChar())};
 $$('[data-p]',pn).forEach(function(b){b.onclick=function(){var p=A.PRESET_CHARS[+b.dataset.p];snap();ac.ch=Object.assign(A.defChar(),p.c);ac.name=p.n;renderLeft();changed()}});
 [['c-sp','species'],['c-hair','hair'],['c-ac','ac'],['c-eyes','eyes']].forEach(function(m){$('#'+m[0],pn).onchange=function(){snap();ac.ch[m[1]]=this.value;changed()}});
 [['c-beard','beard'],['c-blush','blush'],['c-brows','brows']].forEach(function(m){$('#'+m[0],pn).onchange=function(){snap();ac.ch[m[1]]=this.checked;changed()}});
 $$('[data-c]',pn).forEach(function(i){i.oninput=function(){snapSoon();ac.ch[i.dataset.c]=i.value;save();draw()}});
 [['c-h','h'],['c-g','g'],['c-hd','hd']].forEach(function(m){$('#'+m[0],pn).oninput=function(){snapSoon();ac.ch[m[1]]=+this.value;save();draw()}})}
function paneMotion(pn){
 pn.innerHTML='<div class="an-note">اختر شخصية ثم ضع المؤشر على الزمن المطلوب واضغط الحركة. تُنشأ المفاتيح تلقائيًا ويمكنك تعديلها بالسحب.</div><div class="an-row"><div class="an-sl" style="flex:1"><label>المدة (ث)</label><input type="range" id="m-dur" min="0.5" max="12" step="0.1" value="'+(S.preDur||0)+'"><output>'+(S.preDur||'تلقائي')+'</output></div></div>'+sl('m-spd','السرعة ×',.4,2.5,.05,S.spd||1)+'<label><input type="checkbox" id="m-ret" checked> العودة لوقفة الاستعداد بعد الحركة</label>'+
 '<h4>مكتبة الحركات ('+A.PRESETS.length+')</h4><div class="an-grid">'+A.PRESETS.map(function(p){return'<button data-m="'+p.id+'">'+p.e+'<br>'+p.n+'</button>'}).join('')+'</div>'+
 '<h4>وضعيات ثابتة</h4><div class="an-grid">'+A.POSES.map(function(p,i){return'<button data-ps="'+i+'">'+p[0]+'</button>'}).join('')+'</div>'+
 '<h4>تعابير الوجه</h4><div class="an-grid">'+A.EXPR.map(function(p,i){return'<button data-ex="'+i+'">'+p[0]+'</button>'}).join('')+'</div>'+
 '<h4>أدوات الوضعية</h4><div class="an-grid2"><button id="m-key">◆ مفتاح هنا (K)</button><button id="m-reset">↺ إعادة ضبط</button><button id="m-mir">⇋ عكس يمين/يسار</button><button id="m-copy">⎘ نسخ</button><button id="m-paste">📋 لصق</button><button id="m-clr">🧹 مسح كل المفاتيح</button></div>';
 $('#m-dur',pn).oninput=function(){S.preDur=+this.value||null;this.nextElementSibling.textContent=this.value};$('#m-spd',pn).oninput=function(){S.spd=+this.value};
 $$('[data-m]',pn).forEach(function(b){b.onclick=function(){snap();var dur=S.preDur||undefined;var d=A.applyPreset(P,AC(),b.dataset.m,S.t,dur,{speed:S.spd||1,ret:$('#m-ret',pn).checked});if(S.t+d>P.dur)P.dur=Math.ceil((S.t+d+.5)*2)/2;syncProject();changed()}});
 $$('[data-ps]',pn).forEach(function(b){b.onclick=function(){snap();var p=A.applyPose(curPose(),A.POSES[+b.dataset.ps]);putPose(p,'io')}});
 $$('[data-ex]',pn).forEach(function(b){b.onclick=function(){snap();var p=curPose();p.f=A.EXPR[+b.dataset.ex][1].slice();putPose(p)}});
 $('#m-key',pn).onclick=function(){snap();putPose(curPose())};
 $('#m-reset',pn).onclick=function(){snap();var b=curPose(),p=A.defPose();p.p=[b.p[0],0,b.p[2]];p.b.hip=[0,(b.b.hip||[0,0,0])[1],0];putPose(p)};
 $('#m-mir',pn).onclick=function(){snap();putPose(A.mirrorPose(curPose()))};$('#m-copy',pn).onclick=function(){clip=curPose()};
 $('#m-paste',pn).onclick=function(){if(!clip)return;snap();var p=A.clonePose(clip),b=curPose();p.p[0]=b.p[0];p.p[2]=b.p[2];putPose(p)};
 $('#m-clr',pn).onclick=function(){if(!confirm('مسح كل مفاتيح هذه الشخصية؟'))return;snap();var p=curPose();AC().keys=[];A.setKey(AC(),0,p);changed()}}
function paneScript(pn){
 pn.innerHTML='<div class="an-note">اكتب فكرتك واختر النوع، وسيولّد المحرر سيناريو كاملًا بمشاهد وحوار وحركات، ثم يحوّله إلى أنيميشن بضغطة.</div><input class="an-in" id="s-topic" placeholder="فكرة القصة، مثال: كنز المدينة الضائع" value="'+esc(S.topic||'')+'"><div class="an-grid2" style="margin-top:5px"><select id="s-genre">'+opts(A.GENRES,S.genre||'comedy')+'</select><select id="s-n"><option value="2">شخصيتان</option><option value="3">3 شخصيات</option></select></div><div class="an-row"><button id="s-gen" style="background:#7c3aed;color:#fff">✨ ولّد السيناريو</button><button id="s-rnd">🎲 فكرة عشوائية</button></div>'+
 '<h4>السيناريو (قابل للتعديل)</h4><textarea class="an-in" id="s-text" spellcheck="false" placeholder="@ غابة 8\nسارة: مرحبًا! (تلوّح)\nأحمد: أهلًا بك. (تمشي)">'+esc(S.script||'')+'</textarea>'+
 '<div class="an-note"><b>الصيغة:</b> سطر <code>@ خلفية ثواني</code> يبدأ مشهدًا (غرفة، غابة، مدينة، فضاء، شاطئ، صحراء، قلعة، مختبر، ثلج، قرية، مطبخ، مسجد، مدينة_مستقبلية…). وسطر <code>الاسم: الحوار (الحركة)</code>. الحركات: تمشي، تركض، تقفز، ترقص، تضحك، تحزن، تفكر، تصفق، تنحني، تشير، تلكم، تركل، تدور، تلوّح، تحتفل، تتسلل، تتفاجأ. اسم <code>الراوي</code> يظهر كترجمة سفلية.</div>'+
 '<label><input type="checkbox" id="s-3d"'+(P.mode==='3d'?' checked':'')+'> كاميرا سينمائية ثلاثية الأبعاد</label><div class="an-row"><button id="s-build" style="background:#16a34a;color:#fff">🎬 حوّل السيناريو إلى فيديو</button></div>';
 var ideas=['كنز المدينة الضائع','رحلة إلى القمر','مطعم الأسرار','سباق الأبطال','حارس الغابة السحرية','اختراع يغيّر العالم','موعد مع المجهول','المدرسة العجيبة'];
 $('#s-topic',pn).oninput=function(){S.topic=this.value};$('#s-genre',pn).onchange=function(){S.genre=this.value};$('#s-text',pn).oninput=function(){S.script=this.value};
 $('#s-rnd',pn).onclick=function(){$('#s-topic',pn).value=S.topic=ideas[Math.floor(Math.random()*ideas.length)];$('#s-gen',pn).click()};
 $('#s-gen',pn).onclick=function(){var t=$('#s-topic',pn).value||'فكرة جديدة';S.script=A.genScript(t,$('#s-genre',pn).value,+$('#s-n',pn).value);$('#s-text',pn).value=S.script};
 $('#s-build',pn).onclick=function(){var tx=$('#s-text',pn).value;if(!tx.trim()){alert('اكتب سيناريو أو اضغط «ولّد السيناريو»');return}snap();var n=A.buildScript(P,tx,{mode3d:$('#s-3d',pn).checked});if(!n){alert('لم أجد مشاهد صالحة');return}if($('#s-3d',pn).checked)P.mode='3d';else P.mode='2d';$('#an-m2').classList.toggle('on',P.mode==='2d');$('#an-m3').classList.toggle('on',P.mode==='3d');S.ai=Math.min(S.ai,P.actors.length-1);S.t=0;all();renderLeft()}}
function paneScene(pn){
 pn.innerHTML='<h4>الخلفيات والمواقع ('+A.BGS.length+')</h4><div class="an-note">تُطبّق الخلفية من لحظة المؤشر (قطع مباشر بين المشاهد).</div><div class="an-grid">'+A.BGS.map(function(b){return'<button class="an-bg" data-bg="'+b[0]+'" style="background:'+b[2]+'">'+b[1]+'</button>'}).join('')+'</div>'+
 '<h4>الكاميرا</h4><div class="an-row"><button id="k-key">◆ مفتاح كاميرا هنا</button><button id="k-clr">مسح مفاتيح الكاميرا</button></div><div class="an-grid2"><select id="k-follow"><option value="">بدون تتبّع</option>'+P.actors.map(function(a){return'<option value="'+a.id+'"'+(P.follow===a.id?' selected':'')+'>تتبّع: '+esc(a.name)+'</option>'}).join('')+'</select><button id="k-shot">لقطة قريبة</button><button id="k-wide">لقطة واسعة</button><button id="k-low">زاوية منخفضة</button></div>'+
 sl('k-zoom','التقريب',.8,6,.05,A.camAt(P,S.t).zoom)+sl('k-yaw','الدوران',-180,180,1,A.camAt(P,S.t).yaw)+sl('k-pitch','الميل',-10,80,1,A.camAt(P,S.t).pitch)+
 '<h4>الحوار والترجمة</h4><div class="an-grid2"><select id="d-who">'+P.actors.map(function(a){return'<option value="'+a.id+'">'+esc(a.name)+'</option>'}).join('')+'<option value="">الراوي (ترجمة)</option></select><input class="an-in" id="d-dur" type="number" min=".5" max="20" step=".5" value="2.5"></div><input class="an-in" id="d-text" placeholder="نص الحوار…" style="margin-top:5px"><div class="an-row"><button id="d-add">💬 أضف عند المؤشر</button></div><label><input type="checkbox" id="d-speak"'+(S.speak?' checked':'')+'> نطق صوتي أثناء المعاينة (غير مُصدَّر)</label>'+
 '<h4>إعدادات المشروع</h4>'+sl('p-dur','المدة (ث)',2,120,1,P.dur)+'<div class="an-row"><label><input type="checkbox" id="p-life"'+(P.life!==false?' checked':'')+'> حياة تلقائية (تنفّس ورمش)</label><label><input type="checkbox" id="p-floor"'+(P.floor!==false?' checked':'')+'> أرضية 3D</label></div><div class="an-grid2"><select id="p-fps"><option value="24">24 إطار</option><option value="30">30 إطار</option><option value="60">60 إطار</option></select></div>';
 $('#p-fps',pn).value=P.fps;
 $$('[data-bg]',pn).forEach(function(b){b.onclick=function(){snap();if(S.t<.05){P.bg=b.dataset.bg;P.bgs=P.bgs.filter(function(x){return x.t>.05})}else{P.bgs=P.bgs.filter(function(x){return Math.abs(x.t-S.t)>.05});P.bgs.push({t:Math.round(S.t*100)/100,id:b.dataset.bg});P.bgs.sort(function(a,b){return a.t-b.t})}changed()}});
 $('#k-key',pn).onclick=function(){snap();var c=A.camAt(P,S.t);P.camKeys=P.camKeys.filter(function(k){return Math.abs(k.t-S.t)>.02});P.camKeys.push({t:Math.round(S.t*100)/100,c:Object.assign({},c),e:'io'});P.camKeys.sort(function(a,b){return a.t-b.t});changed()};
 $('#k-clr',pn).onclick=function(){snap();P.camKeys=[];changed()};
 $('#k-follow',pn).onchange=function(){snap();P.follow=this.value===''?null:+this.value;changed()};
 $('#k-shot',pn).onclick=function(){snap();setCam({zoom:4.2,ty:130})};$('#k-wide',pn).onclick=function(){snap();setCam({zoom:1.4,ty:80})};$('#k-low',pn).onclick=function(){snap();setCam({pitch:-8,ty:60,zoom:2.2})};
 [['k-zoom','zoom'],['k-yaw','yaw'],['k-pitch','pitch']].forEach(function(m){$('#'+m[0],pn).oninput=function(){snapSoon();var o={};o[m[1]]=+this.value;setCamQuiet(o)}});
 $('#d-add',pn).onclick=function(){var t=$('#d-text',pn).value.trim();if(!t)return;snap();var w=$('#d-who',pn).value,d=+$('#d-dur',pn).value||2.5;P.caps.push({t0:Math.round(S.t*100)/100,t1:Math.round((S.t+d)*100)/100,a:w===''?null:+w,text:t});$('#d-text',pn).value='';changed()};
 $('#d-speak',pn).onchange=function(){S.speak=this.checked};
 $('#p-dur',pn).oninput=function(){snapSoon();P.dur=+this.value;S.t=Math.min(S.t,P.dur);save();renderTL();draw()};
 $('#p-life',pn).onchange=function(){P.life=this.checked;changed()};$('#p-floor',pn).onchange=function(){P.floor=this.checked;changed()};$('#p-fps',pn).onchange=function(){P.fps=+this.value;save()}}
function setCamQuiet(o){if(P.camKeys.length){setCam(o);return}Object.assign(P.cam,o);save();draw()}
/* ---------- اللوحة اليمنى ---------- */
function renderInsp(){var ins=$('#an-insp',root);if(!ins)return;var ac=AC(),sk=A.skel(ac.ch),pose=A.evalKeys(ac.keys,S.t),bi=0;sk.forEach(function(b,i){if(b.n===S.bone)bi=i});var b=sk[bi],lim=A.limOf(b),v=pose.b[b.n]||[0,0,0];
 var h='<h4>العظمة المحددة</h4><select class="an-in" id="i-bone">'+sk.map(function(x){return'<option value="'+x.n+'"'+(x.n===S.bone?' selected':'')+'>'+A.boneLabel(x)+'</option>'}).join('')+'</select>'+
  sl('i-rx','انحناء أمامي',lim[0][0],lim[0][1],1,v[0])+sl('i-ry','التفاف',lim[1][0],lim[1][1],1,v[1])+sl('i-rz','ميل جانبي',lim[2][0],lim[2][1],1,v[2])+'<div class="an-row"><button id="i-zero">تصفير العظمة</button></div>'+
  '<h4>موضع الشخصية</h4>'+sl('i-px','يمين/يسار',-600,600,1,pose.p[0])+sl('i-py','ارتفاع',-60,200,1,pose.p[1])+sl('i-pz','عمق',-600,600,1,pose.p[2])+sl('i-hd','الاتجاه',-180,180,1,(pose.b.hip||[0,0,0])[1])+
  '<h4>الوجه</h4>'+sl('i-f0','فتح العينين',0,1.3,.01,pose.f[0])+sl('i-f1','فتح الفم',0,1,.01,pose.f[1])+sl('i-f2','الحاجبان',-1,1,.01,pose.f[2])+sl('i-f3','الابتسامة',-1,1,.01,pose.f[3]);
 var k=S.sel;if(k&&k.type==='key'){var key=ac.keys[k.i];if(key)h+='<h4>المفتاح المحدد</h4><div class="an-box"><div class="an-sl"><label>الزمن</label><input type="number" class="an-in" id="k-t" step=".05" value="'+key.t+'"></div><div class="an-sl"><label>الحركة</label><select class="an-in" id="k-e">'+opts(A.EASES,key.e)+'</select></div><div class="an-row"><button id="k-del">🗑 حذف</button><button id="k-dup">⧉ نسخ للمؤشر</button></div></div>'}
 if(k&&k.type==='cam'&&P.camKeys[k.i]){var ck=P.camKeys[k.i];h+='<h4>مفتاح الكاميرا</h4><div class="an-box"><div class="an-sl"><label>الحركة</label><select class="an-in" id="c-e">'+opts(A.EASES,ck.e)+'</select></div><div class="an-row"><button id="c-upd">تحديث من العرض الحالي</button><button id="c-del2">🗑 حذف</button></div></div>'}
 if(k&&k.type==='cap'&&P.caps[k.i]){var cp=P.caps[k.i];h+='<h4>الحوار المحدد</h4><div class="an-box"><input class="an-in" id="cp-text" value="'+esc(cp.text)+'"><div class="an-grid2" style="margin-top:5px"><input class="an-in" type="number" step=".1" id="cp-t0" value="'+cp.t0+'"><input class="an-in" type="number" step=".1" id="cp-t1" value="'+cp.t1+'"></div><select class="an-in" id="cp-who" style="margin-top:5px">'+P.actors.map(function(a){return'<option value="'+a.id+'"'+(cp.a===a.id?' selected':'')+'>'+esc(a.name)+'</option>'}).join('')+'<option value=""'+(cp.a==null?' selected':'')+'>الراوي</option></select><div class="an-row"><button id="cp-del">🗑 حذف</button></div></div>'}
 if(k&&k.type==='bg'&&P.bgs[k.i]){h+='<h4>الخلفية المحددة</h4><div class="an-box"><select class="an-in" id="bg-sel">'+A.BGS.map(function(b){return'<option value="'+b[0]+'"'+(b[0]===P.bgs[k.i].id?' selected':'')+'>'+b[1]+'</option>'}).join('')+'</select><div class="an-row"><button id="bg-del">🗑 حذف القطع</button></div></div>'}
 ins.innerHTML=h;bindRanges(ins);
 $('#i-bone',ins).onchange=function(){S.bone=this.value;renderInsp();draw()};
 [['i-rx',0],['i-ry',1],['i-rz',2]].forEach(function(m){$('#'+m[0],ins).oninput=function(){snapSoon();var p=curPose();var a=p.b[S.bone]||(p.b[S.bone]=[0,0,0]);a[m[1]]=+this.value;A.setKey(ac,S.t,p);save();draw();renderTL()}});
 $('#i-zero',ins).onclick=function(){snap();var p=curPose();p.b[S.bone]=[0,0,0];putPose(p)};
 [['i-px',0],['i-py',1],['i-pz',2]].forEach(function(m){$('#'+m[0],ins).oninput=function(){snapSoon();var p=curPose();p.p[m[1]]=+this.value;A.setKey(ac,S.t,p);save();draw();renderTL()}});
 $('#i-hd',ins).oninput=function(){snapSoon();var p=curPose();var a=p.b.hip||(p.b.hip=[0,0,0]);a[1]=+this.value;A.setKey(ac,S.t,p);save();draw()};
 [0,1,2,3].forEach(function(i){$('#i-f'+i,ins).oninput=function(){snapSoon();var p=curPose();p.f[i]=+this.value;A.setKey(ac,S.t,p);save();draw();renderTL()}});
 var kt=$('#k-t',ins);if(kt){kt.onchange=function(){snap();var key=ac.keys[S.sel.i];key.t=Math.max(0,Math.round(+this.value*100)/100);ac.keys.sort(function(a,b){return a.t-b.t});S.sel={type:'key',i:ac.keys.indexOf(key)};changed()};$('#k-e',ins).onchange=function(){snap();ac.keys[S.sel.i].e=this.value;changed()};$('#k-del',ins).onclick=delSel;$('#k-dup',ins).onclick=function(){snap();var key=ac.keys[S.sel.i];A.setKey(ac,S.t,key.pose,key.e);changed()}}
 var ce=$('#c-e',ins);if(ce){ce.onchange=function(){snap();P.camKeys[S.sel.i].e=this.value;save()};$('#c-upd',ins).onclick=function(){snap();var c=A.camAt(P,S.t);P.camKeys[S.sel.i].c=Object.assign({},c);changed()};$('#c-del2',ins).onclick=delSel}
 var ct=$('#cp-text',ins);if(ct){var cp2=P.caps[S.sel.i];ct.oninput=function(){snapSoon();cp2.text=this.value;save();draw();renderTL()};$('#cp-t0',ins).onchange=function(){snap();cp2.t0=+this.value;changed()};$('#cp-t1',ins).onchange=function(){snap();cp2.t1=+this.value;changed()};$('#cp-who',ins).onchange=function(){snap();cp2.a=this.value===''?null:+this.value;changed()};$('#cp-del',ins).onclick=delSel}
 var bs=$('#bg-sel',ins);if(bs){bs.onchange=function(){snap();P.bgs[S.sel.i].id=this.value;changed()};$('#bg-del',ins).onclick=delSel}}
function delSel(){var k=S.sel;if(!k)return;snap();var ac=AC();if(k.type==='key'){if(ac.keys.length>1)ac.keys.splice(k.i,1)}else if(k.type==='cam')P.camKeys.splice(k.i,1);else if(k.type==='cap')P.caps.splice(k.i,1);else if(k.type==='bg')P.bgs.splice(k.i,1);S.sel=null;changed()}
/* ---------- الخط الزمني ---------- */
function renderTL(){var h=$('#an-tlh',root),s=$('#an-tls',root);if(!h)return;var pps=S.pps,W=(P.dur+2)*pps,ac=AC();
 var lh='<div class="rl"></div>',ls='<div class="an-tli" style="width:'+W+'px"><div class="an-rl" id="an-rl">';
 var step=pps>=120?.5:pps>=50?1:2;for(var t=0;t<=P.dur+1;t+=step)ls+='<i style="left:'+(t*pps)+'px">'+t+'s</i>';ls+='</div>';
 P.actors.forEach(function(a,i){lh+='<div class="'+(i===S.ai?'on':'')+'" data-la="'+i+'">'+(a.vis===false?'🚫 ':'')+esc(a.name)+'</div>';ls+='<div class="an-ln'+(i===S.ai?' on':'')+'" data-ln="'+i+'">'+a.keys.map(function(k,j){return'<b class="an-k'+(i===S.ai&&S.sel&&S.sel.type==='key'&&S.sel.i===j?' sel':'')+'" data-k="'+i+','+j+'" style="left:'+(k.t*pps)+'px"></b>'}).join('')+'</div>'});
 lh+='<div>🎥 الكاميرا</div>';ls+='<div class="an-ln">'+P.camKeys.map(function(k,j){return'<b class="an-k cam'+(S.sel&&S.sel.type==='cam'&&S.sel.i===j?' sel':'')+'" data-c="'+j+'" style="left:'+(k.t*pps)+'px"></b>'}).join('')+'</div>';
 lh+='<div>💬 الحوار</div>';ls+='<div class="an-ln">'+P.caps.map(function(c,j){return'<span class="an-cp'+(S.sel&&S.sel.type==='cap'&&S.sel.i===j?' sel':'')+'" data-p="'+j+'" style="left:'+(c.t0*pps)+'px;width:'+Math.max(14,(c.t1-c.t0)*pps)+'px">'+esc(c.text)+'</span>'}).join('')+'</div>';
 lh+='<div>🖼 الخلفية</div>';var bgn=function(id){return(A.BGS.filter(function(b){return b[0]===id})[0]||[0,id])[1]};ls+='<div class="an-ln"><span class="an-cp bg" style="left:0;width:'+((P.bgs[0]?P.bgs[0].t:P.dur)*pps)+'px;cursor:default">'+bgn(P.bg)+'</span>'+P.bgs.map(function(b,j){var nx=P.bgs[j+1]?P.bgs[j+1].t:P.dur;return'<span class="an-cp bg'+(S.sel&&S.sel.type==='bg'&&S.sel.i===j?' sel':'')+'" data-b="'+j+'" style="left:'+(b.t*pps)+'px;width:'+Math.max(14,(nx-b.t)*pps)+'px;cursor:pointer">'+bgn(b.id)+'</span>'}).join('')+'</div>';
 ls+='<div class="an-ph" style="left:'+(S.t*pps)+'px"></div></div>';h.innerHTML=lh;var sc=s.scrollLeft;s.innerHTML=ls;s.scrollLeft=sc;
 $$('[data-la]',h).forEach(function(d){d.onclick=function(){S.ai=+d.dataset.la;renderLeft();renderTL();renderInsp();draw()}})}
function tlBind(){var s=$('#an-tls',root);
 function xT(e){var r=$('.an-tli',s).getBoundingClientRect();return(e.clientX-r.left)/S.pps}
 s.addEventListener('pointerdown',function(e){var k=e.target.closest('[data-k]'),c=e.target.closest('[data-c]'),p=e.target.closest('[data-p]'),b=e.target.closest('[data-b]');if(S.playing){S.playing=false;setPlayBtn()}
  if(k){var ij=k.dataset.k.split(',').map(Number);S.ai=ij[0];S.sel={type:'key',i:ij[1]};var key=AC().keys[ij[1]];snap();S.t=key.t;renderLeft();dragItem(e,function(t){key.t=Math.max(0,Math.round(t*20)/20)},function(){AC().keys.sort(function(a,b){return a.t-b.t});S.sel={type:'key',i:AC().keys.indexOf(key)}});return}
  if(c){var j=+c.dataset.c;S.sel={type:'cam',i:j};var ck=P.camKeys[j];snap();S.t=ck.t;dragItem(e,function(t){ck.t=Math.max(0,Math.round(t*20)/20)},function(){P.camKeys.sort(function(a,b){return a.t-b.t});S.sel={type:'cam',i:P.camKeys.indexOf(ck)}});return}
  if(p){var j2=+p.dataset.p;S.sel={type:'cap',i:j2};var cp=P.caps[j2],d=cp.t1-cp.t0,off=xT(e)-cp.t0;snap();dragItem(e,function(t){cp.t0=Math.max(0,Math.round((t-off)*10)/10);cp.t1=Math.round((cp.t0+d)*10)/10},null);return}
  if(b){S.sel={type:'bg',i:+b.dataset.b};changed();return}
  var ln=e.target.closest('[data-ln]');if(ln&&!e.target.closest('.an-rl')){var ai=+ln.dataset.ln;if(ai!==S.ai){S.ai=ai;renderLeft()}}S.sel=null;scrub(e)});
 s.addEventListener('dblclick',function(e){var ln=e.target.closest('[data-ln]');if(!ln)return;S.ai=+ln.dataset.ln;snap();var t=xT(e);S.t=Math.round(t*20)/20;A.setKey(AC(),S.t,curPose());changed()});
 function scrub(e){var mv=function(ev){S.t=cl(xT(ev),0,P.dur);draw();var ph=$('.an-ph',s);if(ph)ph.style.left=S.t*S.pps+'px'};mv(e);var up=function(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);renderTL();renderInsp()};addEventListener('pointermove',mv);addEventListener('pointerup',up)}
 function dragItem(e,fn,done){e.preventDefault();var mv=function(ev){fn(xT(ev));draw();renderTL()};var up=function(){removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(done)done();save();renderTL();renderInsp()};addEventListener('pointermove',mv);addEventListener('pointerup',up);renderTL();renderInsp()}
 s.addEventListener('wheel',function(e){if(e.ctrlKey||e.shiftKey){e.preventDefault();S.pps=cl(S.pps*(e.deltaY<0?1.15:.87),20,300);renderTL()}},{passive:false})}
/* ---------- اللوحة المركزية ---------- */
function bindCanvas(){var drag=null;
 function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]}
 cv.addEventListener('pointerdown',function(e){if(S.exporting)return;if(S.playing){S.playing=false;setPlayBtn()}var p=pos(e),best=null,bd=1e9;A.handles.forEach(function(h){var d=Math.hypot(h.x-p[0],h.y-p[1]);if(d<h.r*1.6*(cv.width/720)&&d<bd){bd=d;best=h}});cv.setPointerCapture(e.pointerId);
  if(best){S.ai=best.ai;var sk=A.skel(AC().ch);S.bone=sk[best.bi].n;snap();drag={type:sk[best.bi].n==='hip'?'move':'ik',bi:best.bi};var pose=curPose(),f=A.fk(sk,pose);drag.w0=f[best.bi].o;drag.p0=pose.p.slice();renderLeft();renderInsp();draw();return}
  drag={type:(e.button===2||e.button===1||e.shiftKey||P.mode!=='3d')?'pan':'orbit',x:p[0],y:p[1]};if(P.mode!=='3d'&&e.button===0&&!e.shiftKey)drag.type='pan';snap()});
 cv.addEventListener('pointermove',function(e){if(!drag)return;var p=pos(e),PR=A.lastProj,ac=AC(),sk=A.skel(ac.ch);
  if(drag.type==='ik'){var pose=curPose(),f=A.fk(sk,pose),z2=PR(f[drag.bi].e)[2];var tg=PR.un(p[0],p[1],z2);if(S.ik)A.ik(sk,pose,drag.bi,tg,7);else{var l=A.limOf(sk[drag.bi]);void l}A.setKey(ac,S.t,pose);save();draw();renderTL();renderInsp()}
  else if(drag.type==='move'){var pose2=curPose(),z=PR(drag.w0)[2],w=PR.un(p[0],p[1],z);pose2.p[0]=drag.p0[0]+(w[0]-drag.w0[0]);pose2.p[1]=Math.max(-60,drag.p0[1]+(w[1]-drag.w0[1]));pose2.p[2]=drag.p0[2]+(w[2]-drag.w0[2]);if(P.mode!=='3d')pose2.p[2]=drag.p0[2];A.setKey(ac,S.t,pose2);save();draw();renderTL();renderInsp()}
  else if(drag.type==='pan'){var dx=p[0]-drag.x,dy=p[1]-drag.y;drag.x=p[0];drag.y=p[1];setCamQuiet({tx:A.camAt(P,S.t).tx-dx/PR.z0,ty:A.camAt(P,S.t).ty+dy/PR.z0})}
  else if(drag.type==='orbit'){var dx2=p[0]-drag.x,dy2=p[1]-drag.y;drag.x=p[0];drag.y=p[1];var c=A.camAt(P,S.t);setCamQuiet({yaw:c.yaw+dx2*.4,pitch:cl(c.pitch+dy2*.3,-10,80)});}});
 cv.addEventListener('pointerup',function(){drag=null;renderTL();renderInsp()});cv.addEventListener('contextmenu',function(e){e.preventDefault()});
 cv.addEventListener('wheel',function(e){e.preventDefault();var c=A.camAt(P,S.t);snapSoon();setCamQuiet({zoom:cl(c.zoom*(e.deltaY<0?1.1:.91),.5,9)})},{passive:false})}
function bindKeys(){addEventListener('keydown',function(e){if(!root||!root.offsetParent&&root.getBoundingClientRect().width===0)return;var tg=e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT'){return}
 if(e.key===' '){e.preventDefault();play()}else if(e.key==='k'||e.key==='K'){snap();putPose(curPose())}else if(e.key==='Delete'||e.key==='Backspace'){delSel()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}else if(e.key==='ArrowLeft'){seek(S.t-1/P.fps)}else if(e.key==='ArrowRight'){seek(S.t+1/P.fps)}else if(e.key==='Home'){seek(0)}})}
/* ---------- التشغيل ---------- */
function init(el,isOv){root=el;P=load();build();tlBind();syncProject();$('#an-m2').classList.toggle('on',P.mode!=='3d');$('#an-m3').classList.toggle('on',P.mode==='3d');renderLeft();renderTL();renderInsp();draw();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function mountOv(){if(!ov){ov=document.createElement('div');ov.className='an-ov';document.body.appendChild(ov);init(ov,true)}else{ov.hidden=false;draw()}setTimeout(function(){draw()},50)}
function launcher(){var tries=0,iv=setInterval(function(){var ex=document.getElementById('v-exp');if(ex||++tries>40){clearInterval(iv);var b=document.createElement('button');b.id='an-launch';b.type='button';b.textContent='🎭 صانع الأنيميشن';b.title='شخصيات كرتونية وهيكل عظمي وسيناريو وفيديو كامل';b.style.cssText='background:linear-gradient(90deg,#db2777,#7c3aed);color:#fff;border:0;border-radius:8px;padding:6px 12px;cursor:pointer;font-weight:700;font-family:inherit';b.onclick=mountOv;if(ex)ex.parentNode.insertBefore(b,ex);else{b.style.cssText+=';position:fixed;bottom:14px;left:14px;z-index:9990';document.body.appendChild(b)}if(location.hash==='#anim')mountOv()}},250)}
function boot(){var el=document.getElementById('astudio');if(el)init(el,false);else if(document.getElementById('vstudio'))launcher()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
window.DHAnimUI={open:mountOv};
})();
