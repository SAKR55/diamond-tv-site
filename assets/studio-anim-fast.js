/* DHAnim FAST — تصدير سريع (أسرع من الزمن الحقيقي) إلى MP4: يرسم الإطارات تباعًا ويشفّرها بـ WebCodecs ويكتب الصوت من مقاطع الصوت والمؤثرات دون تسجيل حيّ ودون مشاركة تبويب */
(function(){
'use strict';var A=window.DHAnim||(window.DHAnim={});
/* ===== كاتب MP4 مبسّط (H.264 + AAC) ===== */
function cat(list){var n=0,i;list.forEach(function(x){n+=x.length});var o=new Uint8Array(n),p=0;list.forEach(function(x){o.set(x,p);p+=x.length});return o}
function u32(n){return new Uint8Array([(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255])}
function u16(n){return new Uint8Array([(n>>8)&255,n&255])}
function u8(n){return new Uint8Array([n&255])}
function str(s){var o=new Uint8Array(s.length);for(var i=0;i<s.length;i++)o[i]=s.charCodeAt(i);return o}
function zeros(n){return new Uint8Array(n)}
function box(t){var parts=[].slice.call(arguments,1),b=cat(parts);return cat([u32(8+b.length),str(t),b])}
function fbox(t,ver,flags){var parts=[].slice.call(arguments,3),b=cat(parts);return cat([u32(12+b.length),str(t),u8(ver),u8(flags>>16),u8(flags>>8),u8(flags),b])}
var MAT=cat([u32(0x10000),u32(0),u32(0),u32(0),u32(0x10000),u32(0),u32(0),u32(0),u32(0x40000000)]);
function desc(tag,body){return cat([u8(tag),u8(body.length),body])}
function trak(o){/* o: id,type('vide'|'soun'),timescale,dur(in timescale),w,h,sampleEntry,sizes,delta,keys,offsets */
 var isV=o.type==='vide',n=o.sizes.length;
 var stts=fbox('stts',0,0,u32(1),u32(n),u32(o.delta)),stsc=fbox('stsc',0,0,u32(1),u32(1),u32(1),u32(1)),stsz=fbox('stsz',0,0,u32(0),u32(n),cat(o.sizes.map(u32))),stco=fbox('stco',0,0,u32(n),cat(o.offsets.map(u32)));
 var stbl=box('stbl',fbox('stsd',0,0,u32(1),o.sampleEntry),stts,isV?fbox('stss',0,0,u32(o.keys.length),cat(o.keys.map(function(k){return u32(k+1)}))):new Uint8Array(0),stsc,stsz,stco);
 var minf=box('minf',isV?fbox('vmhd',0,1,zeros(8)):fbox('smhd',0,0,zeros(4)),box('dinf',fbox('dref',0,0,u32(1),fbox('url ',0,1))),stbl);
 var mdia=box('mdia',fbox('mdhd',0,0,u32(0),u32(0),u32(o.timescale),u32(o.dur),u16(0x55c4),u16(0)),fbox('hdlr',0,0,u32(0),str(o.type),zeros(12),str(isV?'VideoHandler\0':'SoundHandler\0')),minf);
 var tkhd=fbox('tkhd',0,3,u32(0),u32(0),u32(o.id),u32(0),u32(o.durMs),zeros(8),u16(0),u16(0),u16(isV?0:0x100),u16(0),MAT,u32((o.w||0)<<16),u32((o.h||0)<<16));
 return box('trak',tkhd,mdia)}
function avc1(w,h,avcC){return box('avc1',zeros(6),u16(1),zeros(16),u16(w),u16(h),u32(0x480000),u32(0x480000),u32(0),u16(1),zeros(32),u16(0x18),u16(0xffff),box('avcC',avcC))}
function mp4a(sr,ch,asc){var dsi=desc(5,asc),dcd=desc(4,cat([u8(0x40),u8(0x15),zeros(3),u32(0),u32(0),dsi])),es=desc(3,cat([u16(1),u8(0),dcd,desc(6,u8(2))]));return box('mp4a',zeros(6),u16(1),zeros(8),u16(ch),u16(16),u16(0),u16(0),u32(sr<<16),fbox('esds',0,0,es))}
A.mp4Mux=function(v,a){/* v:{w,h,fps,avcC,samples:[{d:Uint8Array,key}]}  a:{sr,ch,asc,samples:[Uint8Array]} (اختياري) */
 var ftyp=box('ftyp',str('isom'),u32(512),str('isom'),str('iso2'),str('avc1'),str('mp41'));
 var vs=v.samples.map(function(s){return s.d.length}),as=a?a.samples.map(function(s){return s.length}):[];
 var durMs=Math.round(v.samples.length/v.fps*1000);
 function moov(base){var off=base,vo=[],ao=[],i;for(i=0;i<vs.length;i++){vo.push(off);off+=vs[i]}for(i=0;i<as.length;i++){ao.push(off);off+=as[i]}
  var tr=[trak({id:1,type:'vide',timescale:v.fps*1000,dur:v.samples.length*1000,durMs:durMs,w:v.w,h:v.h,sampleEntry:avc1(v.w,v.h,v.avcC),sizes:vs,delta:1000,keys:v.samples.map(function(s,i){return s.key?i:-1}).filter(function(i){return i>=0}),offsets:vo})];
  if(a)tr.push(trak({id:2,type:'soun',timescale:a.sr,dur:as.length*1024,durMs:Math.round(as.length*1024/a.sr*1000),sampleEntry:mp4a(a.sr,a.ch,a.asc),sizes:as,delta:1024,keys:[],offsets:ao}));
  return box.apply(null,['moov',fbox('mvhd',0,0,u32(0),u32(0),u32(1000),u32(durMs),u32(0x10000),u16(0x100),zeros(10),MAT,zeros(24),u32(a?3:2))].concat(tr))}
 var m0=moov(0),m1=moov(ftyp.length+m0.length+8),mdat=[u32(8+vs.reduce(function(x,y){return x+y},0)+as.reduce(function(x,y){return x+y},0)),str('mdat')];
 var parts=[ftyp,m1].concat(mdat);v.samples.forEach(function(s){parts.push(s.d)});if(a)a.samples.forEach(function(s){parts.push(s)});
 return new Blob(parts,{type:'video/mp4'})};

/* ===== الدعم والتصدير ===== */
A.fastSupported=function(){return Promise.resolve().then(function(){if(typeof VideoEncoder==='undefined'||typeof AudioEncoder==='undefined'||typeof OfflineAudioContext==='undefined')return false;
 return Promise.all([VideoEncoder.isConfigSupported({codec:'avc1.640028',width:1280,height:720,bitrate:4e6,framerate:30}),AudioEncoder.isConfigSupported({codec:'mp4a.40.2',sampleRate:44100,numberOfChannels:2,bitrate:128000})]).then(function(r){return!!(r[0]&&r[0].supported&&r[1]&&r[1].supported)})}).catch(function(){return false})};
function even(n){return n%2?n+1:n}
function renderAudio(P){var sr=44100,dur=P.dur+.1,oc=new OfflineAudioContext(2,Math.ceil(dur*sr),sr),old=A.AU.ctx;A.AU.ctx=oc;A.AU.off=true;
 try{A.audioStart(P,0,false,{noVoice:!!P.fastNoVoice})}catch(e){}
 A.AU.ctx=old;A.AU.off=false;
 return oc.startRendering().then(function(b){try{A.audioStop()}catch(e){}return b}).catch(function(){try{A.audioStop()}catch(e){}return null})}
A.fastExport=function(P,o){o=o||{};var SZ=o.size||null,W=even(SZ?SZ[0]:P.w),H=even(SZ?SZ[1]:P.h),SW=P.w,SH=P.h,fps=o.fps||(P.engAr?24:(P.fps||30)),N=Math.max(1,Math.round(P.dur*fps)),bits=o.bits||8e6,prog=o.onProgress||function(){},cancelled=false;
 var cv=document.createElement('canvas');cv.width=W;cv.height=H;var cx=cv.getContext('2d'),sv=null,sx=null;if(SZ){sv=document.createElement('canvas');sv.width=SW;sv.height=SH;sx=sv.getContext('2d')}
 var vsamples=[],avcC=null,verr=null,aerr=null,asamples=[],asc=null;
 var ve=new VideoEncoder({output:function(ch,meta){var d=new Uint8Array(ch.byteLength);ch.copyTo(d);if(meta&&meta.decoderConfig&&meta.decoderConfig.description&&!avcC)avcC=new Uint8Array(meta.decoderConfig.description.buffer||meta.decoderConfig.description);vsamples.push({d:d,key:ch.type==='key'})},error:function(e){verr=e}});
 var vcfg={codec:W*H>1280*720*1.5?'avc1.640033':'avc1.640028',width:W,height:H,bitrate:bits,framerate:fps,avc:{format:'avc'},latencyMode:'realtime'};
 var ae=new AudioEncoder({output:function(ch,meta){var d=new Uint8Array(ch.byteLength);ch.copyTo(d);if(meta&&meta.decoderConfig&&meta.decoderConfig.description&&!asc)asc=new Uint8Array(meta.decoderConfig.description.buffer||meta.decoderConfig.description);asamples.push(d)},error:function(e){aerr=e}});
 var useA=!o.noAudio;if(useA)ae.configure({codec:'mp4a.40.2',sampleRate:44100,numberOfChannels:2,bitrate:160000});
 prog(0,'تجهيز الصوت…');
 return VideoEncoder.isConfigSupported(Object.assign({hardwareAcceleration:'prefer-hardware'},vcfg)).then(function(r){return r&&r.supported?Object.assign({hardwareAcceleration:'prefer-hardware'},vcfg):vcfg}).catch(function(){return vcfg}).then(function(cf){ve.configure(cf)}).then(function(){return new Promise(function(r){A.restoreClips?A.restoreClips(P,r):r()}).then(function(){return renderAudio(P)})}).then(function(buf){
  if(buf&&useA){var off=Math.round(.1*44100),len=Math.min(buf.length-off,Math.ceil(P.dur*44100)),L=buf.getChannelData(0).subarray(off,off+len),R=(buf.numberOfChannels>1?buf.getChannelData(1):buf.getChannelData(0)).subarray(off,off+len),step=44100;
   for(var p=0;p<len;p+=step){var n=Math.min(step,len-p),pl=new Float32Array(n*2);pl.set(L.subarray(p,p+n),0);pl.set(R.subarray(p,p+n),n);ae.encode(new AudioData({format:'f32-planar',sampleRate:44100,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(p/44100*1e6),data:pl}))}}
  return useA?ae.flush():0}).then(function(){
  var i=0;
  return new Promise(function(res,rej){(function step(){if(cancelled||verr){rej(verr||new Error('cancelled'));return}
   var t0=performance.now();
   while(i<N&&performance.now()-t0<45){if(ve.encodeQueueSize>12)break;try{if(SZ){A.draw(sx,P,i/fps,{exporting:true});var cov=Math.max(W/SW,H/SH),con=Math.min(W/SW,H/SH);if(o.mode==='contain'){cx.save();cx.filter='none';cx.drawImage(sv,(W-SW*cov)/2,(H-SH*cov)/2,SW*cov,SH*cov);cx.fillStyle='rgba(8,8,20,.55)';cx.fillRect(0,0,W,H);cx.restore();cx.drawImage(sv,(W-SW*con)/2,(H-SH*con)/2,SW*con,SH*con)}else cx.drawImage(sv,(W-SW*cov)/2,(H-SH*cov)/2,SW*cov,SH*cov)}else A.draw(cx,P,i/fps,{exporting:true})}catch(e){}var fr=new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(fr,{keyFrame:i%(fps*2)===0});fr.close();i++}
   prog(i/N,'رسم وتشفير الإطارات '+Math.round(i/N*100)+'%');
   if(i>=N)res();else setTimeout(step,ve.encodeQueueSize>12?8:0)})()})}).then(function(){return ve.flush()}).then(function(){
  if(verr||!avcC||!vsamples.length)throw verr||new Error('no video');
  var a=asc&&asamples.length?{sr:44100,ch:2,asc:asc,samples:asamples}:null;
  prog(1,'تجميع الملف…');return A.mp4Mux({w:W,h:H,fps:fps,avcC:avcC,samples:vsamples},a)})};
A.fastDownload=function(P,name,o){o=o||{};var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.78);z-index:100020;display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Cairo,sans-serif';
 ov.innerHTML='<div style="background:#fff;border-radius:16px;padding:22px 26px;width:min(420px,92vw);text-align:center"><div style="font-weight:800;font-size:17px;margin-bottom:8px">⬇ جاري تجهيز الفيديو للتنزيل…</div><div id="fx-m" style="color:#475569;font-size:13px;margin-bottom:10px">تجهيز الصوت…</div><div style="height:10px;background:#e2e8f0;border-radius:6px;overflow:hidden;direction:ltr"><div id="fx-b" style="height:100%;width:0;background:linear-gradient(90deg,#7c3aed,#db2777);transition:width .2s"></div></div><button id="fx-c" style="margin-top:12px;padding:6px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer">إلغاء</button></div>';document.body.appendChild(ov);
 var cancelled=false;ov.querySelector('#fx-c').onclick=function(){cancelled=true;ov.remove()};
 var oo=Object.assign({},o,{onProgress:function(f,m){if(cancelled)return;ov.querySelector('#fx-b').style.width=Math.round(f*100)+'%';ov.querySelector('#fx-m').textContent=m}});
 return A.fastExport(P,oo).then(function(blob){if(cancelled)return;ov.remove();var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(name||'video')+'.mp4';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href)},4000);return blob}).catch(function(e){ov.remove();throw e})};

A.SOCIAL=[['hd','⚡ سريع (موصى به) أفقي 16:9 — 720p',1280,720],['youtube','يوتيوب / فيسبوك / X أفقي 16:9',1920,1080],['shorts','ريلز / تيك توك / شورتس / ستوري 9:16',1080,1920],['ig45','إنستغرام / فيسبوك منشور 4:5',1080,1350],['sq','مربع 1:1 (إنستغرام / لينكدإن)',1080,1080],['v720','عمودي 9:16 خفيف 720p',720,1280],['orig','حجم المشروع الأصلي',0,0]];
A.socialPick=function(P,cb){var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.78);z-index:100020;display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Cairo,sans-serif';
 ov.innerHTML='<div style="background:#fff;border-radius:16px;padding:20px 22px;width:min(440px,94vw)"><div style="font-weight:800;font-size:17px;margin-bottom:10px">⬇ اختر مقاس التنزيل</div><div id="sp-l"></div><div style="margin:10px 0 4px;font-size:13px;color:#475569">عند اختلاف النسبة عن مشروعك:</div><label style="margin-inline-end:12px"><input type="radio" name="sp-m" value="cover" checked> ملء الإطار (قص الأطراف)</label><label><input type="radio" name="sp-m" value="contain"> احتواء كامل (خلفية ضبابية)</label><div style="margin-top:12px;display:flex;gap:8px"><button id="sp-x" style="flex:1;padding:8px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer">إلغاء</button></div></div>';
 document.body.appendChild(ov);var L=ov.querySelector('#sp-l');
 A.SOCIAL.forEach(function(s){var b=document.createElement('button');b.textContent='⬇ '+s[1]+(s[2]?' — '+s[2]+'×'+s[3]:' — '+P.w+'×'+P.h);b.style.cssText='display:block;width:100%;text-align:right;margin:5px 0;padding:10px 12px;border-radius:10px;border:1px solid #ddd6fe;background:#f5f3ff;font:inherit;font-weight:700;cursor:pointer';b.onclick=function(){var m=ov.querySelector('input[name=sp-m]:checked').value;ov.remove();cb(s[2]?{size:[s[2],s[3]],mode:m,tag:s[0]}:{tag:'orig'})};L.appendChild(b)});
 ov.querySelector('#sp-x').onclick=function(){ov.remove()}};

/* مشفّر عام: o={canvas,w,h,fps,dur,bits,draw(t),audio:AudioBuffer|null,onProgress,isCancelled} */
A.fastEncode=function(o){var W=even(o.w),H=even(o.h),fps=o.fps||30,N=Math.max(1,Math.round(o.dur*fps)),prog=o.onProgress||function(){},cv=o.canvas,vsamples=[],avcC=null,verr=null,asamples=[],asc=null,aerr=null;
 var ve=new VideoEncoder({output:function(ch,meta){var d=new Uint8Array(ch.byteLength);ch.copyTo(d);if(meta&&meta.decoderConfig&&meta.decoderConfig.description&&!avcC)avcC=new Uint8Array(meta.decoderConfig.description.buffer||meta.decoderConfig.description);vsamples.push({d:d,key:ch.type==='key'})},error:function(e){verr=e}});
 var vcfg={codec:W*H>1280*720*1.5?'avc1.640033':'avc1.640028',width:W,height:H,bitrate:o.bits||8e6,framerate:fps,avc:{format:'avc'},latencyMode:'realtime'};
 var ae=new AudioEncoder({output:function(ch,meta){var d=new Uint8Array(ch.byteLength);ch.copyTo(d);if(meta&&meta.decoderConfig&&meta.decoderConfig.description&&!asc)asc=new Uint8Array(meta.decoderConfig.description.buffer||meta.decoderConfig.description);asamples.push(d)},error:function(e){aerr=e}});
 var buf=o.audio,useA=!!buf;if(useA)ae.configure({codec:'mp4a.40.2',sampleRate:44100,numberOfChannels:2,bitrate:160000});
 prog(0,'تجهيز المشفّر…');
 return VideoEncoder.isConfigSupported(Object.assign({hardwareAcceleration:'prefer-hardware'},vcfg)).then(function(r){return r&&r.supported?Object.assign({hardwareAcceleration:'prefer-hardware'},vcfg):vcfg}).catch(function(){return vcfg}).then(function(cf){ve.configure(cf)}).then(function(){
  if(useA){var sr=buf.sampleRate,len=Math.min(buf.length,Math.ceil(o.dur*sr)),L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L;
   if(sr!==44100)useA=false;else{for(var p=0;p<len;p+=44100){var n=Math.min(44100,len-p),pl=new Float32Array(n*2);pl.set(L.subarray(p,p+n),0);pl.set(R.subarray(p,p+n),n);ae.encode(new AudioData({format:'f32-planar',sampleRate:44100,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(p/44100*1e6),data:pl}))}return ae.flush()}}}).then(function(){
  var i=0;return new Promise(function(res,rej){(function step(){if((o.isCancelled&&o.isCancelled())||verr){rej(verr||new Error('cancelled'));return}
   var t0=performance.now();(function fl(){if(i>=N){prog(1,'تشفير الإطارات 100%');res();return}if(performance.now()-t0>45||ve.encodeQueueSize>12){prog(i/N,'رسم وتشفير الإطارات '+Math.round(i/N*100)+'%');setTimeout(step,ve.encodeQueueSize>12?8:0);return}
    var r;try{r=o.draw(i/fps)}catch(e){}Promise.resolve(r).catch(function(){}).then(function(){var fr=new VideoFrame(cv,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});ve.encode(fr,{keyFrame:i%(fps*2)===0});fr.close();i++;fl()})})()})()})}).then(function(){return ve.flush()}).then(function(){
  if(verr||!avcC||!vsamples.length)throw verr||new Error('no video');var a=useA&&asc&&asamples.length?{sr:44100,ch:2,asc:asc,samples:asamples}:null;prog(1,'تجميع الملف…');return A.mp4Mux({w:W,h:H,fps:fps,avcC:avcC,samples:vsamples},a)})};
A.fastModal=function(title){var ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;background:rgba(15,23,42,.78);z-index:100020;display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Cairo,sans-serif';
 ov.innerHTML='<div style="background:#fff;border-radius:16px;padding:22px 26px;width:min(420px,92vw);text-align:center"><div style="font-weight:800;font-size:17px;margin-bottom:8px">'+title+'</div><div id="fx-m" style="color:#475569;font-size:13px;margin-bottom:10px"></div><div style="height:10px;background:#e2e8f0;border-radius:6px;overflow:hidden;direction:ltr"><div id="fx-b" style="height:100%;width:0;background:linear-gradient(90deg,#7c3aed,#db2777)"></div></div><button id="fx-c" style="margin-top:12px;padding:6px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer">إلغاء</button></div>';document.body.appendChild(ov);
 var st={cancelled:false,close:function(){ov.remove()},set:function(f,m){ov.querySelector('#fx-b').style.width=Math.round(f*100)+'%';ov.querySelector('#fx-m').textContent=m}};ov.querySelector('#fx-c').onclick=function(){st.cancelled=true;ov.remove()};return st};
})();
