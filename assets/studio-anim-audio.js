/* DHAnim Audio — مؤثرات صوتية مولَّدة، موسيقى، تسجيل/استيراد أصوات وتركيبها، مزامنة الشفاه، ودمج الصوت في التصدير */
(function(){
'use strict';var A=window.DHAnim;if(!A)return;
var AU=A.AU={ctx:null,master:null,src:[],buf:{},env:{}};
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function ctxGet(){if(!AU.ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AU.ctx=new C()}if(AU.ctx.state==='suspended')AU.ctx.resume();return AU.ctx}
var NB=null;function nb(c){if(!NB||NB.sampleRate!==c.sampleRate){NB=c.createBuffer(1,c.sampleRate*2,c.sampleRate);var d=NB.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}return NB}
function G(c,out,v,w,dur,att){var g=c.createGain();g.gain.setValueAtTime(.0001,w);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v),w+(att||.005));g.gain.exponentialRampToValueAtTime(.0001,w+Math.max(.02,dur));g.connect(out);return g}
function osc(c,out,type,f0,f1,w,dur,v,att){var o=c.createOscillator(),g=G(c,out,v,w,dur,att);o.type=type;o.frequency.setValueAtTime(f0,w);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,w+dur);o.connect(g);o.start(w);o.stop(w+dur+.05);AU.src.push(o)}
function nz(c,out,ft,f0,f1,w,dur,v,q,att){var s=c.createBufferSource();s.buffer=nb(c);s.loop=true;var f=c.createBiquadFilter();f.type=ft;f.frequency.setValueAtTime(f0,w);if(f1)f.frequency.exponentialRampToValueAtTime(f1,w+dur);if(q)f.Q.value=q;var g=G(c,out,v,w,dur,att);s.connect(f);f.connect(g);s.start(w,Math.random());s.stop(w+dur+.05);AU.src.push(s)}
var SF={
step:function(c,o,w,v){nz(c,o,'lowpass',500,200,w,.09,.5*v);osc(c,o,'sine',90,50,w,.08,.3*v)},
jump:function(c,o,w,v){osc(c,o,'sine',220,700,w,.28,.35*v)},
boing:function(c,o,w,v){osc(c,o,'sine',180,520,w,.12,.4*v);osc(c,o,'sine',520,160,w+.12,.35,.4*v)},
hit:function(c,o,w,v){nz(c,o,'lowpass',2500,200,w,.18,.7*v);osc(c,o,'sine',140,40,w,.22,.7*v)},
whoosh:function(c,o,w,v){nz(c,o,'bandpass',300,2600,w,.45,.5*v,1.2,.12)},
pop:function(c,o,w,v){osc(c,o,'sine',900,220,w,.07,.6*v)},
ding:function(c,o,w,v){osc(c,o,'sine',1320,1320,w,1.1,.35*v);osc(c,o,'sine',2640,2640,w,.6,.12*v)},
bell:function(c,o,w,v){osc(c,o,'sine',523,523,w,1.6,.35*v);osc(c,o,'sine',1046,1046,w,1,.15*v);osc(c,o,'sine',1568,1568,w,.7,.08*v)},
coin:function(c,o,w,v){osc(c,o,'square',988,988,w,.08,.18*v);osc(c,o,'square',1319,1319,w+.08,.4,.18*v)},
laser:function(c,o,w,v){osc(c,o,'sawtooth',1600,160,w,.3,.25*v)},
explosion:function(c,o,w,v){nz(c,o,'lowpass',2500,60,w,1.4,.9*v);osc(c,o,'sine',70,25,w,1.2,.8*v)},
magic:function(c,o,w,v){[523,659,784,1046,1319,1568].forEach(function(f,i){osc(c,o,'sine',f,f,w+i*.07,.35,.2*v)})},
sad:function(c,o,w,v){[311,294,277].forEach(function(f,i){osc(c,o,'sawtooth',f,f*.97,w+i*.38,.4,.2*v)});osc(c,o,'sawtooth',262,200,w+1.15,.9,.22*v)},
applause:function(c,o,w,v){for(var i=0;i<46;i++)nz(c,o,'bandpass',1500+rnd(i)*3000,null,w+rnd(i+9)*2.2,.06+rnd(i+3)*.05,.35*v,.8)},
drumroll:function(c,o,w,v){for(var i=0;i<40;i++)nz(c,o,'bandpass',200,null,w+i*.04,.05,(.1+i*.012)*v,1);nz(c,o,'highpass',4000,2000,w+1.6,1.2,.4*v)},
knock:function(c,o,w,v){for(var i=0;i<3;i++){osc(c,o,'sine',170,110,w+i*.22,.1,.7*v);nz(c,o,'lowpass',800,300,w+i*.22,.05,.4*v)}},
camera:function(c,o,w,v){nz(c,o,'highpass',2500,null,w,.03,.7*v);nz(c,o,'highpass',1800,null,w+.07,.05,.6*v)},
alarm:function(c,o,w,v){for(var i=0;i<6;i++)osc(c,o,'square',i%2?600:880,i%2?600:880,w+i*.18,.16,.15*v)},
heartbeat:function(c,o,w,v){[0,.32].forEach(function(d){osc(c,o,'sine',70,45,w+d,.18,.8*v)});[1,1.32].forEach(function(d){osc(c,o,'sine',70,45,w+d,.18,.8*v)})},
splash:function(c,o,w,v){nz(c,o,'lowpass',3000,300,w,.6,.6*v)},
giggle:function(c,o,w,v){for(var i=0;i<6;i++)osc(c,o,'sine',650+i*30,900+i*20,w+i*.11,.09,.3*v)},
ouch:function(c,o,w,v){osc(c,o,'sawtooth',700,300,w,.3,.25*v)},
wow:function(c,o,w,v){osc(c,o,'sine',400,900,w,.25,.3*v);osc(c,o,'sine',900,600,w+.25,.35,.3*v)},
phone:function(c,o,w,v){for(var i=0;i<4;i++){osc(c,o,'sine',1400,1400,w+i*.35,.12,.18*v);osc(c,o,'sine',1100,1100,w+i*.35+.14,.12,.18*v)}},
creak:function(c,o,w,v){osc(c,o,'sawtooth',90,230,w,1,.12*v,.2)},
thunder:function(c,o,w,v){nz(c,o,'lowpass',500,40,w,2.5,.9*v,null,.05)},
rain:function(c,o,w,v){nz(c,o,'bandpass',3500,3000,w,3,.18*v,.6,.5)},
wind:function(c,o,w,v){nz(c,o,'bandpass',300,700,w,3,.25*v,1.5,.8)},
birds:function(c,o,w,v){for(var i=0;i<6;i++){var f=2200+rnd(i)*1500;osc(c,o,'sine',f,f*1.4,w+i*.35,.12,.14*v);osc(c,o,'sine',f*1.3,f,w+i*.35+.13,.1,.14*v)}},
crowd:function(c,o,w,v){nz(c,o,'bandpass',600,900,w,2.5,.3*v,.5,.4)},
swoosh:function(c,o,w,v){nz(c,o,'highpass',800,4000,w,.25,.35*v,null,.08)},
kick:function(c,o,w,v){osc(c,o,'sine',140,40,w,.25,.9*v)},
cheer:function(c,o,w,v){SF.applause(c,o,w,v);osc(c,o,'sawtooth',500,700,w,.4,.08*v)},
shine:function(c,o,w,v){[2093,2637,3136].forEach(function(f,i){osc(c,o,'sine',f,f,w+i*.06,.5,.12*v)})},
click:function(c,o,w,v){nz(c,o,'highpass',3000,null,w,.02,.6*v)}
};
A.SFX=[['step','خطوة','👣'],['jump','قفزة','🦘'],['boing','نطّة','🌀'],['hit','لكمة','🥊'],['whoosh','ووش','💨'],['swoosh','سويش','🌬️'],['pop','فقاعة','🫧'],['ding','دينغ','🔔'],['bell','جرس','🛎️'],['coin','عملة','🪙'],['laser','ليزر','🔫'],['explosion','انفجار','💥'],['magic','سحر','🪄'],['shine','بريق','✨'],['sad','حزن (ترومبون)','😢'],['applause','تصفيق','👏'],['cheer','هتاف','🎉'],['drumroll','طبول','🥁'],['kick','طبلة','🪘'],['knock','طرق باب','🚪'],['camera','كاميرا','📷'],['click','نقرة','🖱️'],['alarm','إنذار','🚨'],['heartbeat','نبض القلب','💓'],['splash','رذاذ ماء','💦'],['giggle','ضحكة','🤭'],['ouch','آخ','😖'],['wow','واو','😲'],['phone','رنين هاتف','📞'],['creak','صرير باب','🏚️'],['thunder','رعد','⛈️'],['rain','مطر','🌧️'],['wind','رياح','🍃'],['birds','عصافير','🐦'],['crowd','جمهور','👥']];
/* ---------- الموسيقى ---------- */
var MS={happy:{n:'مرحة',bpm:124,root:60,sc:[0,2,4,5,7,9,11],prog:[0,5,3,4],dr:1,mel:.75,wave:'triangle'},adventure:{n:'مغامرة',bpm:140,root:57,sc:[0,2,3,5,7,8,10],prog:[0,5,3,6],dr:2,mel:.8,wave:'sawtooth',vol:.6},calm:{n:'هادئة',bpm:76,root:60,sc:[0,2,4,7,9],prog:[0,3,4,0],dr:0,mel:.45,wave:'sine'},suspense:{n:'تشويق',bpm:92,root:52,sc:[0,1,3,5,7,8,10],prog:[0,0,5,6],dr:3,mel:.3,wave:'sawtooth',vol:.5},epic:{n:'ملحمية',bpm:100,root:50,sc:[0,2,3,5,7,8,10],prog:[0,5,6,4],dr:2,mel:.6,wave:'sawtooth',vol:.6},funky:{n:'فانك',bpm:108,root:55,sc:[0,2,3,5,7,9,10],prog:[0,0,3,4],dr:2,mel:.7,wave:'square',vol:.45},arabic:{n:'شرقية',bpm:100,root:57,sc:[0,1,4,5,7,8,10],prog:[0,0,5,0],dr:4,mel:.8,wave:'triangle'},bit8:{n:'ألعاب 8-بت',bpm:150,root:64,sc:[0,2,4,7,9],prog:[0,3,4,2],dr:1,mel:.9,wave:'square',vol:.4},kids:{n:'أطفال',bpm:112,root:67,sc:[0,2,4,7,9],prog:[0,3,0,4],dr:1,mel:.8,wave:'sine'},romantic:{n:'رومانسية',bpm:70,root:57,sc:[0,2,4,5,7,9,11],prog:[0,5,3,4],dr:0,mel:.5,wave:'sine'},sci:{n:'خيال علمي',bpm:110,root:55,sc:[0,2,3,5,7,8,10],prog:[0,6,5,6],dr:1,mel:.5,wave:'sawtooth',vol:.4}};
A.MUSIC=Object.keys(MS).map(function(k){return[k,MS[k].n]});
function mf(n){return 440*Math.pow(2,(n-69)/12)}
function music(c,out,id,dur,w0,vol){var m=MS[id];if(!m)return;vol=vol*(m.vol||1);var beat=60/m.bpm,steps=Math.floor(dur/beat*2),seed=id.length*17,deg=2;
 for(var i=0;i<steps;i++){var tt=w0+i*beat/2,bar=Math.floor(i/8),ch=m.prog[bar%m.prog.length],sc=m.sc,len=sc.length,half=i%2;
  var note=function(d,oct){var k=((d%len)+len)%len,o=Math.floor(d/len);return m.root+sc[k]+12*(o+oct)};
  if(!half&&i%4===0)osc(c,out,m.wave==='square'?'square':'triangle',mf(note(ch,-1)),null,tt,beat*1.7,.45*vol,.01);
  if(!half){var ar=[0,2,4,2][(i/2)%4|0];osc(c,out,m.wave,mf(note(ch+ar,0)),null,tt,beat*.9,.16*vol,.01)}
  if(rnd(i*3+seed)<m.mel*(half?.5:.8)){deg+=[-2,-1,-1,0,1,1,2][Math.floor(rnd(i+seed*7)*7)];deg=Math.max(0,Math.min(len*2,deg));osc(c,out,m.wave==='sawtooth'?'triangle':m.wave,mf(note(deg,1)),null,tt,beat*.8,.2*vol,.01)}
  if(m.dr){if(!half&&(i%8===0||i%8===4||(m.dr===2&&i%8===6)))SF.kick(c,out,tt,.7*vol);if(!half&&(i%8===2||i%8===6))nz(c,out,'bandpass',1800,null,tt,.12,.3*vol,.7);if(m.dr!==3)nz(c,out,'highpass',7000,null,tt,.04,.1*vol);if(m.dr===4&&i%8===3)nz(c,out,'bandpass',900,null,tt,.08,.25*vol,2)}}}
/* ---------- المحرك ---------- */
var RATE={none:1,child:1.3,giant:.75,chipmunk:1.7,robot:1,echo:1,deep:.88};
A.VOICEFX=[['none','طبيعي'],['child','طفل'],['chipmunk','سنجاب'],['giant','عملاق'],['deep','عميق'],['robot','روبوت'],['echo','صدى'],['reverb','صدى قاعة (ريفيرب)'],['cave','كهف'],['phone','هاتف'],['radio','راديو قديم'],['mega','مكبّر صوت'],['underwater','تحت الماء'],['wobble','اهتزاز متغيّر'],['alien','فضائي'],['flanger','فلانجر متحرك'],['whisperfx','همس']];
/* ---- سلسلة مؤثرات صوتية قابلة للتغيير ---- */
var CHX=['reverb','cave','phone','radio','mega','underwater','wobble','alien','flanger','whisperfx'];
function irb(c,sec,dec){var n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);for(var ch=0;ch<2;ch++){var d=b.getChannelData(ch);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,dec)}return b}
function dist(c,k){var w=c.createWaveShaper(),n=256,cv=new Float32Array(n);for(var i=0;i<n;i++){var x=i*2/n-1;cv[i]=(1+k)*x/(1+k*Math.abs(x))}w.curve=cv;return w}
function lfo(c,f,w,dur,tgt,amt){var o=c.createOscillator(),g=c.createGain();o.frequency.value=f;g.gain.value=amt;o.connect(g);g.connect(tgt);o.start(w);o.stop(w+dur+1.5);AU.src.push(o);return o}
function fxChain(c,out,id,amt,w,dur){amt=amt==null?.6:amt;var inp=c.createGain(),dry=c.createGain();dry.gain.value=1;inp.connect(dry);dry.connect(out);var wet=c.createGain();wet.gain.value=amt;wet.connect(out);
 if(id==='echo'){var d=c.createDelay(1);d.delayTime.value=.24;var fb=c.createGain();fb.gain.value=.15+amt*.4;inp.connect(d);d.connect(fb);fb.connect(d);d.connect(wet)}
 else if(id==='reverb'||id==='cave'){var cv=c.createConvolver();cv.buffer=irb(c,id==='cave'?3.4:1.6,id==='cave'?2:2.6);var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=id==='cave'?2200:6000;inp.connect(cv);cv.connect(lp);lp.connect(wet);wet.gain.value=amt*1.3}
 else if(id==='phone'||id==='radio'||id==='mega'){dry.gain.value=1-amt;var hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=id==='phone'?520:350;var lp2=c.createBiquadFilter();lp2.type='lowpass';lp2.frequency.value=id==='phone'?2800:id==='radio'?3400:2200;inp.connect(hp);var last=hp;if(id!=='phone'){var ds=dist(c,id==='mega'?30:9);hp.connect(ds);last=ds}last.connect(lp2);lp2.connect(wet);wet.gain.value=amt*1.5}
 else if(id==='underwater'){dry.gain.value=1-amt*.8;var lp3=c.createBiquadFilter();lp3.type='lowpass';lp3.frequency.value=520;var dl=c.createDelay(.1);dl.delayTime.value=.02;lfo(c,3.2,w,dur,dl.delayTime,.006);inp.connect(lp3);lp3.connect(dl);dl.connect(wet);wet.gain.value=amt*1.6}
 else if(id==='robot'||id==='alien'){dry.gain.value=1-amt;var rg=c.createGain();rg.gain.value=0;lfo(c,id==='alien'?320:62,w,dur,rg.gain,1);inp.connect(rg);rg.connect(wet);wet.gain.value=amt*1.4}
 else if(id==='wobble'||id==='flanger'){dry.gain.value=.55;var dl2=c.createDelay(.1);dl2.delayTime.value=id==='flanger'?.004:.012;lfo(c,id==='flanger'?.35:5.5,w,dur,dl2.delayTime,id==='flanger'?.003:.006*Math.max(.3,amt));var fb2=c.createGain();fb2.gain.value=id==='flanger'?.55:.1;inp.connect(dl2);dl2.connect(fb2);fb2.connect(dl2);dl2.connect(wet);wet.gain.value=.9}
 else if(id==='whisperfx'){dry.gain.value=1-amt;var nz=c.createBiquadFilter();nz.type='highpass';nz.frequency.value=2500;var ds2=dist(c,40);inp.connect(ds2);ds2.connect(nz);nz.connect(wet);wet.gain.value=amt*.9}
 return inp}
function playClip(c,out,cl,w,off){var b=AU.buf[cl.id];if(!b)return;var s=c.createBufferSource();s.buffer=b;s.playbackRate.value=RATE[cl.fx]||1;var g=c.createGain();g.gain.value=cl.vol==null?1:cl.vol;var chain=s;
 if(cl.fx==='robot'){var rg=c.createGain();rg.gain.value=0;var lo=c.createOscillator();lo.frequency.value=55;lo.connect(rg.gain);lo.start(w);AU.src.push(lo);s.connect(rg);chain=rg}
 else if(cl.fx==='echo'){var d=c.createDelay(1);d.delayTime.value=.22;var fb=c.createGain();fb.gain.value=.38;d.connect(fb);fb.connect(d);s.connect(d);d.connect(g);chain=s}
 if(CHX.indexOf(cl.fx)>=0){var dd=(b.duration/(RATE[cl.fx]||1));var ci=fxChain(c,out,cl.fx,cl.fxa,w,dd);chain.connect(g);g.connect(ci)}else{chain.connect(g);g.connect(out)}s.start(w,off||0);AU.src.push(s)}
/* ---- أصوات الشخصيات (نطق مركّب للحوار) ---- */
A.VOICES=[['auto','تلقائي حسب الشخصية'],['man','رجل'],['woman','امرأة'],['child','طفل'],['old','عجوز'],['deep','ضخم/عملاق'],['squeak','صوت رفيع كرتوني'],['robot','روبوت'],['monster','وحش'],['off','بدون صوت']];
var VF={a:[800,1200],e:[500,1900],i:[320,2300],o:[500,900],u:[330,800]};
function vcfg(ac,P){var v=ac.voice||{},id=v.id||'auto',ch=ac.ch||{};if(id==='auto'){var sp=ch.species,h=ch.h||1;id=sp==='robot'?'robot':sp==='alien'?'squeak':(sp==='cat'||sp==='bunny')?'squeak':(sp==='bear'||sp==='dog'||sp==='panda')?'deep':h<.8?'child':(ch.hair==='long'||ch.hair==='ponytail'||ch.hair==='bun')&&ch.g<1?'woman':(ch.beard&&ch.hairC&&ch.hairC>'#aaaaaa')?'old':'man'}
 var base={man:118,woman:215,child:320,old:105,deep:70,squeak:430,robot:140,monster:55}[id]||130;return{id:id,f:base*(v.pitch||1),spd:v.spd||1}}
function syl(txt){var out=[],i,ch;for(i=0;i<txt.length;i++){ch=txt.charAt(i);if(/\s/.test(ch)){out.push({gap:.5});continue}if(/[.,!?؟،:;]/.test(ch)){out.push({gap:1.1});continue}out.push({c:ch.charCodeAt(0),i:i})}
 var r=[],k=0;out.forEach(function(o){if(o.gap){r.push(o);k=0}else{k++;if(k%2===1)r.push(o)}});return r}
var VC=new WeakMap();
A.voiceSched=function(P,cp){var ac=P.actors.filter(function(a){return a.id===cp.a})[0];if(!ac)return null;var v=vcfg(ac,P);if(v.id==='off')return null;var sy=syl(cp.text||''),span=(cp.t1-cp.t0)*.92,tot=0;sy.forEach(function(o){tot+=o.gap?o.gap*.5:1});if(!tot)return null;var step=Math.min(.2,span/tot)/v.spd,t=cp.t0+.04,ev=[];sy.forEach(function(o){if(o.gap){t+=step*o.gap*.5;return}ev.push({t:t,d:step*.9,c:o.c});t+=step});var vf=cp.vfx&&cp.vfx!=='inherit'?cp.vfx:((ac.voice||{}).fx||'none'),va=cp.vfa!=null?cp.vfa:((ac.voice||{}).fa==null?.6:ac.voice.fa);return{v:v,ev:ev,fx:vf,fa:va,dur:span}};
function speak(c,out,sc,w0,t0){if(sc.fx&&sc.fx!=='none'){var rt=RATE[sc.fx];if(rt&&rt!==1)sc.v=Object.assign({},sc.v,{f:sc.v.f*rt});out=fxChain(c,out,sc.fx,sc.fa,w0,sc.dur+(sc.ev.length?sc.ev[sc.ev.length-1].t:0))}sc.ev.forEach(function(e){var w=w0+e.t-t0;if(w<w0-.2)return;var v=sc.v,vow='aeiou'.charAt(e.c%5),fm=VF[vow],contour=1+.16*Math.sin(e.c*1.7)+.05*Math.sin(e.t*9),f=v.f*contour;var o=c.createOscillator(),g=c.createGain();o.type=v.id==='robot'?'square':v.id==='monster'?'sawtooth':'sawtooth';o.frequency.setValueAtTime(f*1.05,w);o.frequency.linearRampToValueAtTime(f*.96,w+e.d);
  var f1=c.createBiquadFilter(),f2=c.createBiquadFilter();f1.type=f2.type='bandpass';var sh=v.id==='deep'||v.id==='monster'?.8:v.id==='child'||v.id==='squeak'?1.25:1;f1.frequency.value=fm[0]*sh;f2.frequency.value=fm[1]*sh;f1.Q.value=f2.Q.value=v.id==='robot'?9:5;var g1=c.createGain(),g2=c.createGain();g1.gain.value=1.1;g2.gain.value=.55;o.connect(f1);o.connect(f2);f1.connect(g1);f2.connect(g2);g1.connect(g);g2.connect(g);g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(.55,w+.015);g.gain.setValueAtTime(.5,w+Math.max(.02,e.d-.04));g.gain.linearRampToValueAtTime(0,w+e.d);g.connect(out);o.start(w);o.stop(w+e.d+.02);AU.src.push(o)})}
A.voiceMouth=function(P,ac,t){if(P.voiceOn===false)return null;var cs=P.caps;for(var i=0;i<cs.length;i++){var cp=cs[i];if(cp.a!==ac.id||t<cp.t0||t>=cp.t1)continue;var key=cp.text+'|'+cp.t0+'|'+cp.t1+'|'+cp.a+'|'+JSON.stringify(ac.voice||0)+(ac.ch.species||'')+(ac.ch.h||1),ce=VC.get(cp);if(!ce||ce.k!==key){ce={k:key,s:A.voiceSched(P,cp)};VC.set(cp,ce)}var sc=ce.s;if(!sc)return null;var best=0;sc.ev.forEach(function(e){var k=t-e.t;if(k>=0&&k<e.d){var x=Math.sin(Math.PI*k/e.d);best=Math.max(best,.25+.65*x*(.6+.4*Math.abs(Math.sin(e.c))))}});return best}return null};
A.audioStart=function(P,t0,rec){var c=ctxGet();if(!c)return null;A.audioStop();var m=c.createGain();m.gain.value=P.vol==null?1:P.vol;m.connect(c.destination);AU.master=m;var dest=null;if(rec){dest=c.createMediaStreamDestination();m.connect(dest)}
 var now=c.currentTime+.1;(P.sfx||[]).forEach(function(ev){if(ev.t>=t0-.001&&SF[ev.id])SF[ev.id](c,m,now+ev.t-t0,ev.v==null?1:ev.v)});
 if(P.voiceOn!==false)(P.caps||[]).forEach(function(cp){if(cp.a==null||cp.a===-1||cp.t1<t0)return;var sc=A.voiceSched(P,cp);if(sc)speak(c,m,sc,now,t0)});
 if(P.music&&P.music.id)music(c,m,P.music.id,Math.max(1,P.dur-t0),now,P.music.vol==null?.35:P.music.vol);
 (P.clips||[]).forEach(function(cl){var b=AU.buf[cl.id];if(!b)return;var r=RATE[cl.fx]||1,end=cl.t+b.duration/r;if(end<t0)return;playClip(c,m,cl,now+Math.max(0,cl.t-t0),Math.max(0,(t0-cl.t)*r))});
 return dest?dest.stream:null};
A.audioStop=function(){AU.src.forEach(function(s){try{s.stop()}catch(e){}});AU.src=[];if(AU.master){try{AU.master.disconnect()}catch(e){}AU.master=null}};
A.sfxPreview=function(id){var c=ctxGet();if(!c||!SF[id])return;var g=c.createGain();g.gain.value=.9;g.connect(c.destination);SF[id](c,g,c.currentTime+.02,1)};
A.musicPreview=function(id,vol){var c=ctxGet();if(!c)return;A.audioStop();var m=c.createGain();m.gain.value=1;m.connect(c.destination);AU.master=m;music(c,m,id,10,c.currentTime+.05,vol==null?.35:vol)};
/* تسجيل واستيراد */
function envOf(b){var d=b.getChannelData(0),step=Math.floor(b.sampleRate*.04),e=[],mx=.0001;for(var i=0;i<d.length;i+=step){var s=0,n=0;for(var j=i;j<Math.min(d.length,i+step);j+=4){s+=d[j]*d[j];n++}var r=Math.sqrt(s/Math.max(1,n));e.push(r);if(r>mx)mx=r}return e.map(function(v){return Math.min(1,v/mx*1.1)})}
A.addClip=function(P,blob,name,t,cb){var c=ctxGet();if(!c){cb&&cb(null);return}var fr=new FileReader();fr.onload=function(){var src=fr.result,id='c'+(P.nid++);fetch(src).then(function(r){return r.arrayBuffer()}).then(function(ab){return new Promise(function(res,rej){c.decodeAudioData(ab,res,rej)})}).then(function(buf){AU.buf[id]=buf;AU.env[id]=envOf(buf);var cl={id:id,name:name||'صوت',t:Math.round(t*100)/100,vol:1,fx:'none',a:null,src:src};(P.clips||(P.clips=[])).push(cl);cb&&cb(cl)}).catch(function(){cb&&cb(null)})};fr.readAsDataURL(blob)};
A.restoreClips=function(P,cb){var c=ctxGet();if(!c){cb&&cb();return}var list=(P.clips||[]).filter(function(x){return x.src&&!AU.buf[x.id]}),n=list.length;if(!n){cb&&cb();return}list.forEach(function(cl){fetch(cl.src).then(function(r){return r.arrayBuffer()}).then(function(ab){return new Promise(function(res,rej){c.decodeAudioData(ab,res,rej)})}).then(function(b){AU.buf[cl.id]=b;AU.env[cl.id]=envOf(b)}).catch(function(){}).then(function(){if(--n===0&&cb)cb()})})};
A.clipDur=function(cl){var b=AU.buf[cl.id];return b?b.duration/(RATE[cl.fx]||1):2};
A.clipMouth=function(P,ac,t){var cs=P.clips;if(!cs)return null;for(var i=0;i<cs.length;i++){var cl=cs[i];if(cl.a!==ac.id)continue;var e=AU.env[cl.id];if(!e)continue;var r=RATE[cl.fx]||1,k=(t-cl.t)*r;if(k>=0&&k<AU.buf[cl.id].duration){return Math.min(1,e[Math.floor(k/.04)]*1.15||0)}}return null};
/* أصوات تلقائية من الحركات */
A.autoSfx=function(P,id,t0,dur,sp){var L=P.sfx||(P.sfx=[]);P.sfx=L=L.filter(function(e){return !(e.auto&&e.t>=t0-.001&&e.t<t0+dur)});sp=sp||1;
 function add(t,i,v){L.push({t:Math.round(t*100)/100,id:i,v:v==null?1:v,auto:1})}
 var cyc={walk:1.1,run:.62,march:.9,wlk_happy:.95,wlk_tired:1.5,wlk_old:1.8,wlk_model:1.1,wlk_robot:1,wlk_limp:1.5,wlk_tiptoe:1.3,sneak:1.4,swim:1.2};
 if(cyc[id]){var half=cyc[id]/2/sp,k=0;for(var t=t0+half*.5;t<t0+dur;t+=half,k++)add(t,id==='swim'?'splash':'step',id==='wlk_tiptoe'||id==='sneak'?.3:id==='run'?.9:.6)}
 else if(id==='jump'||id==='cheer'||id==='celebrate'){add(t0+.25*dur,'jump',.8);if(id==='celebrate'||id==='cheer')add(t0,'applause',.6)}
 else if(id==='punch'||id==='kick'){add(t0+.42*dur,'hit')}
 else if(id==='clap'){for(var t2=t0;t2<t0+dur;t2+=.5/sp)add(t2,'click',.9)}
 else if(id==='flip'||id==='spin'){add(t0+.2*dur,'whoosh')}
 else if(id==='laugh'){add(t0,'giggle')}
 else if(id==='fall'){add(t0,'whoosh',.6);add(t0+.8*dur,'hit')}
 else if(id==='sad'||id==='cry'){add(t0,'sad',.5)}
 else if(id==='scared'){add(t0,'wow',.7)}
 else if(id==='sit'){add(t0+.5*dur,'pop',.5)}};
})();
