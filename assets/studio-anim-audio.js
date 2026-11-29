/* DHAnim Audio — مؤثرات صوتية مولَّدة، موسيقى، تسجيل/استيراد أصوات وتركيبها، مزامنة الشفاه، ودمج الصوت في التصدير */
(function(){
'use strict';var A=window.DHAnim;if(!A)return;
var AU=A.AU={ctx:null,master:null,src:[],buf:{},env:{}};
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function ctxGet(){if(AU.off)return AU.ctx;if(!AU.ctx){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AU.ctx=new C()}if(AU.ctx.state==='suspended')AU.ctx.resume();return AU.ctx}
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
/* ===== أصوات بشرية وضحك وحيوانات وكرتون (تركيب صوتي بالفورمانت) ===== */
var VF2={a:[800,1250,2600],e:[500,1900,2600],i:[320,2300,3000],o:[500,900,2500],u:[330,800,2400],ae:[700,1700,2500]};
function voc(c,o,w,dur,f0,f1,vow,v,type,vf,vd){var os=c.createOscillator();os.type=type||'sawtooth';os.frequency.setValueAtTime(f0,w);os.frequency.linearRampToValueAtTime(f1||f0,w+dur);var vib=c.createOscillator(),vg=c.createGain();vib.frequency.value=vf||5.5;vg.gain.value=f0*(vd==null?.015:vd);vib.connect(vg);vg.connect(os.frequency);vib.start(w);vib.stop(w+dur+.1);var fm=VF2[vow]||VF2.a,g=c.createGain();g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(v,w+Math.min(.03,dur*.3));g.gain.setValueAtTime(v,w+dur*.7);g.gain.linearRampToValueAtTime(0,w+dur);fm.forEach(function(fr,i){var b=c.createBiquadFilter();b.type='bandpass';b.frequency.value=fr;b.Q.value=7;var gg=c.createGain();gg.gain.value=[1.2,.8,.4][i];os.connect(b);b.connect(gg);gg.connect(g)});g.connect(o);os.start(w);os.stop(w+dur+.05);AU.src.push(os,vib)}
function rep(n,gap,fn){for(var i=0;i<n;i++)fn(i,i*gap)}
function crowdV(c,o,w,n,dur,f,vow,v,spread){for(var i=0;i<n;i++){var s=w+rnd(i+3)*(spread||.3),ff=f*(.75+rnd(i)*.6);voc(c,o,s,dur*(.7+rnd(i+8)*.5),ff,ff*(.9+rnd(i+2)*.2),vow,v,'sawtooth')}}
var NEWSF={
haha:function(c,o,w,v){rep(4,.2,function(i,d){voc(c,o,w+d,.14,300-i*14,250-i*12,'a',.35*v);nz(c,o,'highpass',3000,null,w+d,.05,.12*v)})},
belly:function(c,o,w,v){rep(6,.25,function(i,d){voc(c,o,w+d,.2,170-i*6,140-i*5,'o',.45*v)});nz(c,o,'lowpass',500,200,w,1.5,.1*v)},
evil:function(c,o,w,v){voc(c,o,w,.55,150,120,'u',.45*v,'sawtooth',5,.03);rep(4,.3,function(i,d){voc(c,o,w+.65+d,.22,135-i*8,110-i*8,'a',.4*v,'sawtooth',6,.03)})},
cackle:function(c,o,w,v){rep(9,.11,function(i,d){voc(c,o,w+d,.08,(520+(i%2)*120)+i*10,(560+(i%2)*80),'e',.3*v,'sawtooth',9)})},
chuckle:function(c,o,w,v){rep(3,.22,function(i,d){voc(c,o,w+d,.15,200-i*10,170,'o',.28*v)})},
snicker:function(c,o,w,v){rep(6,.09,function(i,d){voc(c,o,w+d,.05,420+(i%2)*40,400,'i',.22*v)});nz(c,o,'bandpass',1800,null,w,.5,.08*v,2)},
babylaugh:function(c,o,w,v){rep(5,.16,function(i,d){voc(c,o,w+d,.12,560+i*15,520,'a',.3*v,'sawtooth',8)})},
laughtrack:function(c,o,w,v){crowdV(c,o,w,28,.18,260,'a',.07*v,.5);rep(12,.12,function(i,d){crowdV(c,o,w+.6+d,8,.12,280,'a',.05*v,.1)});nz(c,o,'bandpass',900,700,w,2,.05*v,.5,.3)},
scream:function(c,o,w,v){voc(c,o,w,.9,760,1050,'a',.4*v,'sawtooth',9,.02);nz(c,o,'highpass',2500,null,w,.9,.1*v)},
scream2:function(c,o,w,v){voc(c,o,w,1,420,560,'a',.45*v,'sawtooth',8,.025);nz(c,o,'bandpass',2000,null,w,1,.1*v,1)},
gasp:function(c,o,w,v){nz(c,o,'bandpass',1200,2800,w,.32,.5*v,1.5,.2);voc(c,o,w+.3,.12,300,250,'a',.15*v)},
sigh:function(c,o,w,v){nz(c,o,'lowpass',1800,300,w,.9,.3*v,null,.2);voc(c,o,w+.1,.8,230,150,'o',.18*v,'sawtooth',3)},
yawn:function(c,o,w,v){voc(c,o,w,.9,230,300,'a',.25*v,'sawtooth',3);voc(c,o,w+.9,.7,300,150,'o',.22*v,'sawtooth',3);nz(c,o,'lowpass',1500,400,w,1.6,.12*v,null,.3)},
sneeze:function(c,o,w,v){nz(c,o,'bandpass',900,2600,w,.28,.45*v,1.5,.2);nz(c,o,'bandpass',2200,1500,w+.32,.14,.9*v,.8);voc(c,o,w+.32,.14,380,280,'ae',.3*v)},
cough:function(c,o,w,v){rep(2,.2,function(i,d){nz(c,o,'bandpass',800,500,w+d,.09,.7*v,1.2);voc(c,o,w+d,.1,170,130,'o',.3*v)})},
snore:function(c,o,w,v){rep(3,1.1,function(i,d){nz(c,o,'lowpass',250,500,w+d,.55,.35*v,null,.25);voc(c,o,w+d+.55,.5,70,55,'o',.22*v,'sawtooth',30,.1)})},
burp:function(c,o,w,v){voc(c,o,w,.4,95,55,'o',.5*v,'sawtooth',28,.12)},
hiccup:function(c,o,w,v){rep(2,.5,function(i,d){osc(c,o,'sine',520,230,w+d,.09,.45*v);nz(c,o,'highpass',2000,null,w+d,.03,.3*v)})},
kiss:function(c,o,w,v){nz(c,o,'bandpass',2400,4200,w,.07,.5*v,2);osc(c,o,'sine',850,1500,w+.04,.07,.5*v)},
sob:function(c,o,w,v){rep(5,.22,function(i,d){voc(c,o,w+d,.17,320-i*10,260,'o',.3*v,'sawtooth',9)});nz(c,o,'lowpass',1200,400,w,1.2,.08*v)},
babycry:function(c,o,w,v){rep(3,.55,function(i,d){voc(c,o,w+d,.45,520,640,'a',.4*v,'sawtooth',7,.03)})},
whimper:function(c,o,w,v){rep(3,.3,function(i,d){voc(c,o,w+d,.22,460,380,'u',.25*v,'sawtooth',8)})},
groan:function(c,o,w,v){voc(c,o,w,1,130,85,'o',.4*v,'sawtooth',4,.02)},
grunt:function(c,o,w,v){voc(c,o,w,.16,115,95,'o',.5*v);nz(c,o,'lowpass',800,300,w,.12,.2*v)},
hmm:function(c,o,w,v){voc(c,o,w,.55,160,215,'u',.3*v,'sawtooth',5)},
uhoh:function(c,o,w,v){voc(c,o,w,.18,310,300,'a',.35*v);voc(c,o,w+.25,.35,230,215,'o',.35*v)},
oops:function(c,o,w,v){voc(c,o,w,.2,350,430,'u',.35*v);voc(c,o,w+.22,.35,320,190,'o',.35*v)},
yay:function(c,o,w,v){voc(c,o,w,.55,360,620,'e',.4*v,'sawtooth',7)},
boo:function(c,o,w,v){crowdV(c,o,w,14,.9,140,'u',.08*v,.4)},
aww:function(c,o,w,v){voc(c,o,w,.55,430,400,'a',.3*v);voc(c,o,w+.5,.4,380,330,'u',.25*v)},
ooh:function(c,o,w,v){voc(c,o,w,.6,330,460,'u',.3*v,'sawtooth',6)},
crowdooh:function(c,o,w,v){crowdV(c,o,w,16,.9,300,'u',.06*v,.4)},
crowdaw:function(c,o,w,v){crowdV(c,o,w,16,1,280,'a',.06*v,.4)},
whistle:function(c,o,w,v){osc(c,o,'sine',1800,2300,w,.35,.3*v,.04)},
wolfwhistle:function(c,o,w,v){osc(c,o,'sine',800,2400,w,.35,.3*v,.03);osc(c,o,'sine',2400,900,w+.4,.35,.3*v,.03)},
raspberry:function(c,o,w,v){for(var i=0;i<16;i++)nz(c,o,'bandpass',600+rnd(i)*500,null,w+i*.022,.02,.5*v,1)},
clap:function(c,o,w,v){nz(c,o,'bandpass',1500,1200,w,.08,.8*v,.8);nz(c,o,'highpass',3500,null,w,.04,.4*v)},
snap:function(c,o,w,v){nz(c,o,'highpass',3500,null,w,.03,.8*v);osc(c,o,'sine',2400,1800,w,.03,.2*v)},
sniff:function(c,o,w,v){rep(2,.18,function(i,d){nz(c,o,'bandpass',2500,3500,w+d,.12,.3*v,2)})},
gulp:function(c,o,w,v){osc(c,o,'sine',230,110,w,.12,.5*v);nz(c,o,'lowpass',700,200,w,.1,.2*v)},
slurp:function(c,o,w,v){nz(c,o,'bandpass',900,3200,w,.5,.35*v,3,.1)},
yum:function(c,o,w,v){voc(c,o,w,.3,200,290,'u',.3*v);voc(c,o,w+.3,.25,290,220,'ae',.25*v)},
growl:function(c,o,w,v){voc(c,o,w,.9,70,52,'o',.5*v,'sawtooth',35,.12);nz(c,o,'lowpass',500,200,w,.9,.15*v)},
roar:function(c,o,w,v){voc(c,o,w,1.3,120,70,'a',.5*v,'sawtooth',28,.1);nz(c,o,'bandpass',1200,500,w,1.3,.25*v,.7,.1)},
meow:function(c,o,w,v){voc(c,o,w,.22,600,950,'e',.35*v,'sawtooth',7);voc(c,o,w+.22,.35,950,520,'a',.35*v,'sawtooth',7)},
woof:function(c,o,w,v){rep(2,.28,function(i,d){voc(c,o,w+d,.13,260,150,'o',.5*v,'sawtooth',3,0);nz(c,o,'bandpass',900,400,w+d,.1,.25*v)})},
moo:function(c,o,w,v){voc(c,o,w,1.3,115,90,'o',.45*v,'sawtooth',4,.02);voc(c,o,w+.1,1.2,230,180,'u',.15*v,'sawtooth',4)},
quack:function(c,o,w,v){rep(2,.22,function(i,d){voc(c,o,w+d,.14,560,330,'ae',.4*v,'sawtooth',16,.05)})},
rooster:function(c,o,w,v){voc(c,o,w,.22,520,900,'e',.35*v);voc(c,o,w+.25,.35,800,760,'e',.35*v);voc(c,o,w+.62,.5,720,380,'o',.35*v,'sawtooth',9)},
horse:function(c,o,w,v){voc(c,o,w,.35,700,1250,'e',.35*v,'sawtooth',13,.04);voc(c,o,w+.35,.6,1100,450,'a',.35*v,'sawtooth',14,.04)},
pig:function(c,o,w,v){rep(2,.2,function(i,d){voc(c,o,w+d,.15,260,200,'o',.4*v,'sawtooth',3);nz(c,o,'bandpass',1500,null,w+d,.12,.12*v,3)})},
sheep:function(c,o,w,v){voc(c,o,w,.9,360,330,'a',.35*v,'sawtooth',28,.06)},
wolf:function(c,o,w,v){voc(c,o,w,1.8,380,820,'o',.35*v,'sawtooth',5,.02);voc(c,o,w+1.8,.9,820,600,'o',.3*v,'sawtooth',5,.02)},
monkey:function(c,o,w,v){rep(7,.1,function(i,d){voc(c,o,w+d,.07,(i%2?850:620)+i*10,700,'u',.3*v)})},
frog:function(c,o,w,v){rep(3,.24,function(i,d){osc(c,o,'square',160,120,w+d,.12,.18*v);nz(c,o,'bandpass',500,null,w+d,.12,.12*v)})},
owl:function(c,o,w,v){osc(c,o,'sine',400,340,w,.35,.35*v,.05);osc(c,o,'sine',420,330,w+.5,.5,.35*v,.05)},
bee:function(c,o,w,v){var o1=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o1.type='sawtooth';o1.frequency.value=210;l.frequency.value=14;lg.gain.value=25;l.connect(lg);lg.connect(o1.frequency);var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=600;g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(.2*v,w+.2);g.gain.setValueAtTime(.2*v,w+1.3);g.gain.linearRampToValueAtTime(0,w+1.6);o1.connect(f);f.connect(g);g.connect(o);o1.start(w);l.start(w);o1.stop(w+1.7);l.stop(w+1.7);AU.src.push(o1,l)},
purr:function(c,o,w,v){for(var i=0;i<40;i++)nz(c,o,'lowpass',400,null,w+i*.04,.03,.2*v)},
slidewhistle:function(c,o,w,v){osc(c,o,'sine',400,2000,w,.6,.3*v,.03)},
slidedown:function(c,o,w,v){osc(c,o,'sine',2000,300,w,.7,.3*v,.03)},
bonk:function(c,o,w,v){osc(c,o,'sine',620,190,w,.12,.7*v);nz(c,o,'lowpass',1800,300,w,.06,.4*v)},
wahwah:function(c,o,w,v){[[0,.4,311,300],[.45,.4,294,285],[.9,.4,277,270],[1.35,1.1,262,200]].forEach(function(n){voc(c,o,w+n[0],n[1],n[2],n[3],'a',.25*v,'sawtooth',n[1]>1?6:0,n[1]>1?.04:0)})},
rimshot:function(c,o,w,v){osc(c,o,'sine',150,60,w,.15,.8*v);nz(c,o,'bandpass',1800,null,w+.2,.1,.7*v,.7);nz(c,o,'highpass',6000,4000,w+.4,.5,.4*v)},
scratch:function(c,o,w,v){nz(c,o,'bandpass',500,3000,w,.35,.7*v,2);osc(c,o,'sawtooth',900,200,w,.3,.2*v)},
zip:function(c,o,w,v){rep(3,.14,function(i,d){osc(c,o,'sine',300,1800,w+d,.12,.25*v)});nz(c,o,'highpass',1500,4000,w,.45,.15*v)},
slip:function(c,o,w,v){osc(c,o,'sine',1600,250,w,.5,.3*v);osc(c,o,'sine',140,50,w+.55,.25,.8*v)},
honk:function(c,o,w,v){osc(c,o,'sawtooth',440,430,w,.3,.3*v);osc(c,o,'sawtooth',466,460,w,.3,.3*v)},
squeak:function(c,o,w,v){osc(c,o,'sine',1800,2500,w,.08,.35*v);osc(c,o,'sine',2400,1900,w+.09,.08,.3*v)},
airhorn:function(c,o,w,v){[466,622,740].forEach(function(f){osc(c,o,'sawtooth',f,f,w,.9,.2*v,.02)})},
doorbell:function(c,o,w,v){osc(c,o,'sine',659,659,w,.9,.4*v);osc(c,o,'sine',523,523,w+.5,1.3,.4*v)},
carhorn:function(c,o,w,v){osc(c,o,'square',400,400,w,.5,.16*v);osc(c,o,'square',500,500,w,.5,.16*v)},
engine:function(c,o,w,v){osc(c,o,'sawtooth',55,120,w,1.4,.2*v,.2);nz(c,o,'lowpass',500,900,w,1.4,.12*v,null,.2)},
ambulance:function(c,o,w,v){rep(4,.5,function(i,d){osc(c,o,'sine',i%2?770:960,i%2?770:960,w+d,.48,.22*v,.02)})},
cuckoo:function(c,o,w,v){rep(2,.4,function(i,d){osc(c,o,'sine',i?780:980,i?700:780,w+d,.25,.35*v,.02)})},
ticktock:function(c,o,w,v){rep(6,.5,function(i,d){nz(c,o,'bandpass',i%2?1400:1900,null,w+d,.03,.6*v,3)})},
typewriter:function(c,o,w,v){rep(14,.09,function(i,d){nz(c,o,'bandpass',2000+rnd(i)*1500,null,w+d,.025,.5*v,2)});osc(c,o,'sine',2200,2200,w+1.4,.4,.15*v)},
cashreg:function(c,o,w,v){nz(c,o,'highpass',2500,null,w,.06,.5*v);osc(c,o,'sine',1760,1760,w+.12,.8,.3*v);osc(c,o,'sine',2637,2637,w+.12,.5,.15*v)},
zap:function(c,o,w,v){osc(c,o,'sawtooth',2200,90,w,.18,.3*v);nz(c,o,'highpass',3000,null,w,.1,.2*v)},
powerup:function(c,o,w,v){[392,523,659,784,1047].forEach(function(f,i){osc(c,o,'square',f,f,w+i*.07,.1,.16*v)})},
powerdown:function(c,o,w,v){[1047,784,659,523,392].forEach(function(f,i){osc(c,o,'square',f,f,w+i*.09,.12,.16*v)})},
gameover:function(c,o,w,v){[392,370,349,330].forEach(function(f,i){osc(c,o,'square',f,f,w+i*.22,.22,.16*v)});osc(c,o,'square',262,140,w+.95,.7,.16*v)},
levelup:function(c,o,w,v){[523,659,784,1047,784,1047,1319].forEach(function(f,i){osc(c,o,'square',f,f,w+i*.09,.1,.16*v)})},
beep:function(c,o,w,v){rep(3,.18,function(i,d){osc(c,o,'sine',1400,1400,w+d,.1,.25*v)})},
teleport:function(c,o,w,v){osc(c,o,'sine',200,3000,w,.7,.25*v,.05);osc(c,o,'triangle',3000,300,w+.5,.5,.2*v);nz(c,o,'bandpass',2000,4000,w,.8,.1*v,3)},
ghost:function(c,o,w,v){voc(c,o,w,1.3,390,300,'u',.35*v,'sawtooth',4,.06)},
organ:function(c,o,w,v){[130,164,196].forEach(function(f){osc(c,o,'sawtooth',f,f,w,1.6,.08*v,.1)})}
};
for(var nk in NEWSF)SF[nk]=NEWSF[nk];
A.SFX=A.SFX.map(function(x){var m={step:'حركة وتأثيرات',jump:'حركة وتأثيرات',boing:'كرتون وكوميدي',hit:'حركة وتأثيرات',whoosh:'حركة وتأثيرات',swoosh:'حركة وتأثيرات',pop:'حركة وتأثيرات',ding:'تنبيهات ومدينة',bell:'تنبيهات ومدينة',coin:'ألعاب وخيال علمي',laser:'ألعاب وخيال علمي',explosion:'حركة وتأثيرات',magic:'ألعاب وخيال علمي',shine:'ألعاب وخيال علمي',sad:'كرتون وكوميدي',applause:'جمهور',cheer:'جمهور',drumroll:'كرتون وكوميدي',kick:'حركة وتأثيرات',knock:'تنبيهات ومدينة',camera:'تنبيهات ومدينة',click:'تنبيهات ومدينة',alarm:'تنبيهات ومدينة',heartbeat:'أجواء',splash:'حركة وتأثيرات',giggle:'ضحك',ouch:'أصوات بشرية',wow:'أصوات بشرية',phone:'تنبيهات ومدينة',creak:'أجواء',thunder:'أجواء',rain:'أجواء',wind:'أجواء',birds:'حيوانات',crowd:'جمهور'};x[3]=m[x[0]]||'أخرى';return x});
var N2=[['haha','ها ها ها','😂','ضحك'],['belly','ضحكة من القلب','🤣','ضحك'],['evil','ضحكة شريرة','😈','ضحك'],['cackle','قهقهة ساحرة','🧙','ضحك'],['chuckle','ضحكة خفيفة','😄','ضحك'],['snicker','ضحكة مكتومة','🤭','ضحك'],['babylaugh','ضحكة طفل','👶','ضحك'],['laughtrack','ضحك جمهور','🎭','ضحك'],
['scream','صراخ','😱','أصوات بشرية'],['scream2','صراخ رجل','😨','أصوات بشرية'],['gasp','شهقة','😮','أصوات بشرية'],['sigh','تنهيدة','😮‍💨','أصوات بشرية'],['yawn','تثاؤب','🥱','أصوات بشرية'],['sneeze','عطسة','🤧','أصوات بشرية'],['cough','سعال','😷','أصوات بشرية'],['snore','شخير','😴','أصوات بشرية'],['burp','تجشؤ','🫢','أصوات بشرية'],['hiccup','فواق','🫠','أصوات بشرية'],['kiss','قبلة','😘','أصوات بشرية'],['sob','نشيج بكاء','😭','أصوات بشرية'],['babycry','بكاء طفل','🍼','أصوات بشرية'],['whimper','أنين خفيف','🥺','أصوات بشرية'],['groan','أنّة','😩','أصوات بشرية'],['grunt','همهمة جهد','💪','أصوات بشرية'],['hmm','همم','🤔','أصوات بشرية'],['uhoh','أوه أوه','😬','أصوات بشرية'],['oops','أوبس','🙈','أصوات بشرية'],['yay','يا هوو','🥳','أصوات بشرية'],['aww','آووو لطيف','🥰','أصوات بشرية'],['ooh','أوووه','😯','أصوات بشرية'],['whistle','صفير','😗','أصوات بشرية'],['wolfwhistle','صفير إعجاب','😏','أصوات بشرية'],['raspberry','نفخة لسان','😝','أصوات بشرية'],['clap','تصفيقة','👏','أصوات بشرية'],['snap','طقطقة أصابع','🫰','أصوات بشرية'],['sniff','شمّ','👃','أصوات بشرية'],['gulp','بلعة','😰','أصوات بشرية'],['slurp','شفطة','🥤','أصوات بشرية'],['yum','ممم لذيذ','😋','أصوات بشرية'],['growl','زمجرة','😠','أصوات بشرية'],
['boo','استهجان جمهور','👎','جمهور'],['crowdooh','جمهور: أووه','😲','جمهور'],['crowdaw','جمهور: آآآو','🥹','جمهور'],
['meow','مواء','🐱','حيوانات'],['woof','نباح','🐶','حيوانات'],['moo','خوار بقرة','🐮','حيوانات'],['quack','بطة','🦆','حيوانات'],['rooster','ديك','🐓','حيوانات'],['roar','زئير أسد','🦁','حيوانات'],['horse','صهيل حصان','🐴','حيوانات'],['pig','خنزير','🐷','حيوانات'],['sheep','ماء خروف','🐑','حيوانات'],['wolf','عواء ذئب','🐺','حيوانات'],['monkey','قرد','🐵','حيوانات'],['frog','ضفدع','🐸','حيوانات'],['owl','بومة','🦉','حيوانات'],['bee','نحلة','🐝','حيوانات'],['purr','خرخرة قطة','😺','حيوانات'],
['slidewhistle','صافرة انزلاق ↑','🎺','كرتون وكوميدي'],['slidedown','صافرة انزلاق ↓','🎷','كرتون وكوميدي'],['bonk','طَرطَقة على الرأس','🔨','كرتون وكوميدي'],['wahwah','فشل (واه واه)','🎻','كرتون وكوميدي'],['rimshot','نكتة (با-دم-تش)','🥁','كرتون وكوميدي'],['scratch','خدش أسطوانة','💿','كرتون وكوميدي'],['zip','ركض كرتوني','🏃','كرتون وكوميدي'],['slip','انزلاق وسقوط','🍌','كرتون وكوميدي'],['honk','بوق مهرّج','🤡','كرتون وكوميدي'],['squeak','صرير لعبة','🧸','كرتون وكوميدي'],
['airhorn','بوق هواء','📢','تنبيهات ومدينة'],['doorbell','جرس الباب','🚪','تنبيهات ومدينة'],['carhorn','منبّه سيارة','🚗','تنبيهات ومدينة'],['engine','محرك سيارة','🏎️','تنبيهات ومدينة'],['ambulance','سيارة إسعاف','🚑','تنبيهات ومدينة'],['cuckoo','ساعة الوقواق','🕰️','تنبيهات ومدينة'],['ticktock','تكتكة ساعة','⏱️','تنبيهات ومدينة'],['typewriter','آلة كاتبة','⌨️','تنبيهات ومدينة'],['cashreg','صندوق نقد','💰','تنبيهات ومدينة'],
['zap','صعقة كهرباء','⚡','ألعاب وخيال علمي'],['powerup','تقوية (ألعاب)','🍄','ألعاب وخيال علمي'],['powerdown','إضعاف','🔻','ألعاب وخيال علمي'],['gameover','انتهت اللعبة','👾','ألعاب وخيال علمي'],['levelup','مستوى جديد','🏆','ألعاب وخيال علمي'],['beep','بيب روبوت','🤖','ألعاب وخيال علمي'],['teleport','انتقال آني','🌀','ألعاب وخيال علمي'],['ghost','شبح (أووو)','👻','أجواء'],['organ','أرغن مخيف','🎹','أجواء']];
A.SFX=N2.concat(A.SFX);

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
function playClip(c,out,cl,w,off){var b=AU.buf[cl.id];if(!b)return;var s=c.createBufferSource();s.buffer=b;s.playbackRate.value=(RATE[cl.fx]||1)*(cl.pr||1);var g=c.createGain();g.gain.value=cl.vol==null?1:cl.vol;var chain=s;
 if(cl.fx==='robot'){var rg=c.createGain();rg.gain.value=0;var lo=c.createOscillator();lo.frequency.value=55;lo.connect(rg.gain);lo.start(w);AU.src.push(lo);s.connect(rg);chain=rg}
 else if(cl.fx==='echo'){var d=c.createDelay(1);d.delayTime.value=.22;var fb=c.createGain();fb.gain.value=.38;d.connect(fb);fb.connect(d);s.connect(d);d.connect(g);chain=s}
 if(CHX.indexOf(cl.fx)>=0){var dd=(b.duration/((RATE[cl.fx]||1)*(cl.pr||1)));var ci=fxChain(c,out,cl.fx,cl.fxa,w,dd);chain.connect(g);g.connect(ci)}else{chain.connect(g);g.connect(out)}s.start(w,off||0);AU.src.push(s)}
/* ---- أصوات الشخصيات (نطق مركّب للحوار) ---- */
A.VOICES=[['auto','تلقائي حسب الشخصية'],['man','رجل'],['woman','امرأة'],['child','طفل'],['old','عجوز'],['deep','ضخم/عملاق'],['squeak','صوت رفيع كرتوني'],['robot','روبوت'],['monster','وحش'],['off','بدون صوت']];
/* لهجات عربية: sp سرعة، pt حدّة، cv عمق تموّج النغمة، cp إيقاع التموّج، q رفع آخر السؤال، fl هبوط آخر الجملة، sh إزاحة الرنين، st قِصَر المقاطع، vb اهتزاز */
A.ACCENTS=[['none','بدون لهجة (عادي)','ar-SA',{}],
['fusha','الفصحى (نشرة أخبار)','ar-SA',{sp:.93,pt:1,cv:.05,cp:.6,q:.15,fl:.1,sh:1,st:1,vb:.6}],
['najdi','سعودي نجدي','ar-SA',{sp:1,pt:.98,cv:.09,cp:1,q:.2,fl:.14,sh:.95,st:1,vb:1}],
['hijazi','سعودي حجازي','ar-SA',{sp:1.08,pt:1.03,cv:.15,cp:1.3,q:.3,fl:.1,sh:1.03,st:.95,vb:1.2}],
['gulf','خليجي (كويتي/إماراتي)','ar-AE',{sp:1,pt:.97,cv:.1,cp:1,q:.22,fl:.15,sh:.93,st:1.05,vb:1}],
['egypt','مصري (قاهري)','ar-EG',{sp:1.1,pt:1.05,cv:.22,cp:1.6,q:.4,fl:.08,sh:1.05,st:.9,vb:1.5}],
['levant','شامي (سوري/لبناني)','ar-JO',{sp:1.04,pt:1.06,cv:.2,cp:1.4,q:.35,fl:.1,sh:1.06,st:.92,vb:1.3}],
['palestine','فلسطيني/أردني','ar-JO',{sp:1.02,pt:1.02,cv:.15,cp:1.2,q:.3,fl:.12,sh:1.02,st:.95,vb:1.1}],
['iraq','عراقي','ar-IQ',{sp:.92,pt:.92,cv:.14,cp:.9,q:.25,fl:.18,sh:.9,st:1.1,vb:1}],
['maghreb','مغربي/جزائري','ar-MA',{sp:1.22,pt:1.03,cv:.07,cp:1.9,q:.12,fl:.05,sh:1.04,st:.78,vb:.8}],
['sudan','سوداني','ar-SD',{sp:.88,pt:.93,cv:.18,cp:.7,q:.3,fl:.2,sh:.92,st:1.15,vb:1.4}],
['yemen','يمني','ar-YE',{sp:.98,pt:.96,cv:.12,cp:1,q:.22,fl:.14,sh:.94,st:1,vb:1}]];
A.TONES=[['normal','عادية',{}],
['news','إخبارية رسمية',{sp:.95,pt:1,cv:.55,st:1,fl:1.2}],
['excited','حماسية',{sp:1.18,pt:1.15,cv:1.8,st:.9,fl:.5}],
['calm','هادئة حنونة',{sp:.85,pt:.93,cv:.6,st:1.15,fl:1.2,vb:1.4}],
['angry','غاضبة',{sp:1.1,pt:.9,cv:1.6,st:.75,fl:.5,sh:.92}],
['sad','حزينة',{sp:.8,pt:.9,cv:.7,st:1.2,fl:2,vb:2}],
['whisper','همس',{sp:.95,pt:1,cv:.5,st:1,fl:1,wh:1}],
['preacher','خطابية',{sp:.92,pt:1,cv:1.7,st:1.1,fl:1.5,vb:1.3}],
['story','حكواتي/راوي',{sp:.9,pt:.97,cv:1.5,st:1.08,fl:1.4,vb:1.6}],
['sarcastic','ساخرة',{sp:.95,pt:1.02,cv:2,st:1.05,fl:.4}],
['playful','طفولية مرحة',{sp:1.15,pt:1.2,cv:2.2,st:.8,fl:.4,vb:1.8}],
['fear','خائفة مرتجفة',{sp:1.15,pt:1.12,cv:1,st:.9,fl:.6,vb:3.5}]];
A.ACC_SAMPLES={fusha:'السلام عليكم ورحمة الله، يسرّنا أن نرحّب بكم في هذه الحلقة الجديدة.',najdi:'هلا والله فيك، شلونك اليوم؟ وش عندك من أخبار؟',hijazi:'يا هلا يا غالي، إيش أخبارك؟ تعال نشرب شاهي!',gulf:'شخبارك؟ وشلونك؟ والله من زمان ما شفناك!',egypt:'إزيّك يا صاحبي؟ عامل إيه النهارده؟ تعالى نقعد شوية!',levant:'كيفك يا زلمة؟ شو الأخبار؟ تعا نشرب فنجان قهوة!',palestine:'كيف حالك يا صاحبي؟ شو في وشو ما في؟',iraq:'شلونك حبيبي؟ شكو ماكو؟ والله اشتقتلك!',maghreb:'لاباس عليك؟ كيداير؟ أجي نشربو أتاي!',sudan:'كيفنك يا زول؟ ياتو أخبارك؟ والله مشتاقين ليك!',yemen:'كيف حالك يا غالي؟ إيش الأخبار عندك؟',none:'مرحبًا بكم، هذا هو صوتي في الفيلم الجديد!'};
A.accOf=accOf;function accOf(v){var A1=A.ACCENTS.filter(function(x){return x[0]===(v.acc||'none')})[0]||A.ACCENTS[0],T1=A.TONES.filter(function(x){return x[0]===(v.tone||'normal')})[0]||A.TONES[0],a=A1[3],t=T1[2];return{sp:(a.sp||1)*(t.sp||1),pt:(a.pt||1)*(t.pt||1),cv:(a.cv||.1)*(t.cv||1),cp:a.cp||1,q:a.q||.2,fl:(a.fl||.1)*(t.fl||1),sh:(a.sh||1)*(t.sh||1),st:(a.st||1)*(t.st||1),vb:(a.vb||1)*(t.vb||1),wh:t.wh||0}}
var VF={a:[800,1200],e:[500,1900],i:[320,2300],o:[500,900],u:[330,800]};
function vcfg(ac,P){var v=ac.voice||{},id=v.id||'auto',ch=ac.ch||{};if(id==='auto'){var sp=ch.species,h=ch.h||1;id=sp==='robot'?'robot':sp==='alien'?'squeak':(sp==='cat'||sp==='bunny')?'squeak':(sp==='bear'||sp==='dog'||sp==='panda')?'deep':h<.8?'child':(ch.hair==='long'||ch.hair==='ponytail'||ch.hair==='bun')&&ch.g<1?'woman':(ch.beard&&ch.hairC&&ch.hairC>'#aaaaaa')?'old':'man'}
 var base={man:118,woman:215,child:320,old:105,deep:70,squeak:430,robot:140,monster:55}[id]||130;var ax=accOf(v);return{id:id,f:base*(v.pitch||1)*ax.pt,spd:(v.spd||1)*ax.sp,ax:ax}}
/* ===== مُركّب كلام عربي بالفونيمات (مصدر صوتي + فورمانتات + احتكاكات وانفجارات) ===== */
var CONS={'ب':['s',700,1],'ت':['s',3800,0],'ث':['f',4600,0,.5],'ج':['a',3200,1],'ح':['ph',1800,0],'خ':['f',2300,0,.8],'د':['s',3200,1],'ذ':['f',4300,1,.5],'ر':['r',0,1],'ز':['f',6200,1,.8],'س':['f',7000,0,1],'ش':['f',3600,0,1.1],'ص':['f',5600,0,1,1],'ض':['s',2600,1,1,1],'ط':['s',2200,0,1,1],'ظ':['f',4000,1,.7,1],'ع':['ph',900,1],'غ':['f',1700,1,.8],'ف':['f',4800,0,.45],'ق':['s',900,0],'ك':['s',2000,0],'ل':['l',0,1],'م':['n',250,1],'ن':['n',300,1],'ه':['h',1500,0],'و':['w',0,1],'ي':['y',0,1],'ء':['g',0,0],'أ':['g',0,0],'إ':['g',0,0],'ؤ':['g',0,0],'ئ':['g',0,0],'پ':['s',700,0],'چ':['a',3200,0],'گ':['s',1800,1],'ڤ':['f',4800,1,.5]};
var DIA={'\u064E':'a','\u064F':'u','\u0650':'i'};
function ar2ph(txt){var out=[],i=0,n=txt.length,wordStart=true,defaultToggle=0;
 function vw(v,lg){out.push({k:'v',vw:v,lg:lg})}
 while(i<n){var ch=txt.charAt(i);
  if(/\s/.test(ch)){out.push({gap:.5});wordStart=true;i++;continue}
  if(/[.,!?؟،:;؛]/.test(ch)){out.push({gap:1.1,q:/[?؟]/.test(ch)});wordStart=true;i++;continue}
  if(ch==='\u0640'||/[\u064B-\u065F\u0670]/.test(ch)&&!DIA[ch]){i++;continue}
  if(ch==='آ'){out.push({k:'g'});vw('a',1);i++;wordStart=false;continue}
  if(ch==='ا'||ch==='ى'){if(wordStart)out.push({k:'g'});vw('a',!wordStart);i++;wordStart=false;continue}
  if(ch==='ة'){vw('a',0);out.push({k:'h',cf:1500,w:.5});i++;continue}
  var c=CONS[ch];
  if(!c){if(/[a-zA-Z0-9]/.test(ch)){vw('a',0)}i++;continue}
  var j=i+1,shad=0,vow=null,tan=null;
  while(j<n&&/[\u064B-\u0652\u0670]/.test(txt.charAt(j))){var d=txt.charAt(j);if(d==='\u0651')shad=1;else if(DIA[d])vow=DIA[d];else if(d==='\u064B')tan='a';else if(d==='\u064C')tan='u';else if(d==='\u064D')tan='i';j++}
  var nx=txt.charAt(j),isW=(ch==='و'||ch==='ي');
  /* و ي كحرفي مدّ بعد حركة جنسهما */
  if(isW&&!wordStart&&out.length&&out[out.length-1].k==='v'&&!out[out.length-1].lg&&((ch==='و'&&out[out.length-1].vw==='u')||(ch==='ي'&&out[out.length-1].vw==='i'))){out[out.length-1].lg=1;i=j;continue}
  var ph={k:c[0],cf:c[1],vc:c[2],w:c[3]||1,em:c[4]||0,shad:shad};out.push(ph);
  var end=!nx||/[\s.,!?؟،:;؛]/.test(nx);
  if(vow){vw(vow,(nx==='ا'&&vow==='a')||(nx==='و'&&vow==='u')||(nx==='ي'&&vow==='i')?1:0)}
  else if(tan){vw(tan,0);out.push({k:'n',cf:300,vc:1,w:.7})}
  else if(nx==='ا'){}
  else if(nx==='و'&&!/[\u064E\u064F\u0650]/.test(txt.charAt(j+1)||'')){vw('u',1);j++}
  else if(nx==='ي'&&!/[\u064E\u064F\u0650]/.test(txt.charAt(j+1)||'')){vw('i',1);j++}
  else if(!end){defaultToggle^=1;vw(defaultToggle?'a':'a',0);out[out.length-1].sh=defaultToggle?0:1}
  wordStart=false;i=j}
 return out}
function syl(txt){return ar2ph(txt)}

var VC=new WeakMap();
A.voiceSched=function(P,cp){if(cp.uid&&(P.clips||[]).some(function(k){return k.for===cp.uid}))return null;var ac=P.actors.filter(function(a){return a.id===cp.a})[0];if(!ac)return null;var v=vcfg(ac,P);if(v.id==='off')return null;var sy=syl(cp.text||''),span=(cp.t1-cp.t0)*.94,tot=0;function wt(o){if(o.gap)return o.gap*.6;if(o.k==='v')return o.lg?1.9:(o.sh?.55:1);if(o.k==='s')return .28*(o.shad?1.5:1);if(o.k==='g')return .25;return .45*(o.w||1)*(o.shad?1.6:1)}sy.forEach(function(o){tot+=wt(o)});if(!tot)return null;var step=Math.min(.13,span/tot)/v.spd,t=cp.t0+.04,ev=[],stc=v.ax.st;sy.forEach(function(o){if(o.gap){t+=step*o.gap*.6;if(ev.length)ev[ev.length-1].end=o.q?2:1;return}var w=wt(o);ev.push(Object.assign({t:t,d:Math.max(.025,step*w*.95*Math.min(1.1,stc)),c:(o.cf||0)+(o.vw?o.vw.charCodeAt(0):0)+ev.length},o));t+=step*w});if(ev.length&&!ev[ev.length-1].end)ev[ev.length-1].end=1;var n=ev.length;ev.forEach(function(e,i){e.pr=i/Math.max(1,n-1)});var vf=cp.vfx&&cp.vfx!=='inherit'?cp.vfx:((ac.voice||{}).fx||'none'),va=cp.vfa!=null?cp.vfa:((ac.voice||{}).fa==null?.6:ac.voice.fa);return{v:v,ev:ev,fx:vf,fa:va,dur:span}};
var PWc=null;function glot(c){if(PWc&&PWc.c===c)return PWc.w;var N=40,re=new Float32Array(N),im=new Float32Array(N);for(var k=1;k<N;k++){im[k]=1/Math.pow(k,1.55)*(k%2?1:.85)}PWc={c:c,w:c.createPeriodicWave(re,im)};return PWc.w}
var FV={a:[780,1250,2700],i:[330,2250,3000],u:[360,850,2400]};
function speak(c,out,sc,w0,t0){if(sc.fx&&sc.fx!=='none'){var rt=RATE[sc.fx];if(rt&&rt!==1)sc.v=Object.assign({},sc.v,{f:sc.v.f*rt});out=fxChain(c,out,sc.fx,sc.fa,w0,sc.dur+(sc.ev.length?sc.ev[sc.ev.length-1].t:0))}
 var v=sc.v,ax=v.ax||{cv:.1,cp:1,q:.2,fl:.1,sh:1,vb:1,wh:0},sh=(v.id==='deep'||v.id==='monster'?.82:v.id==='child'||v.id==='squeak'?1.28:v.id==='woman'?1.13:1)*ax.sh,PW=glot(c),prevF=null;
 function noiseBurst(w,d,fc,q,gain){var s=c.createBufferSource();s.buffer=nb(c);s.loop=true;var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=fc;f.Q.value=q;var g=c.createGain();g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(gain,w+Math.min(.008,d*.3));g.gain.setValueAtTime(gain,w+d*.6);g.gain.linearRampToValueAtTime(0,w+d);s.connect(f);f.connect(g);g.connect(out);s.start(w);s.stop(w+d+.02);AU.src.push(s)}
 function voiced(w,d,f0,f1,form,amp,breath,vib){var o=c.createOscillator();o.setPeriodicWave(PW);var jit=[];for(var q=0;q<10;q++)jit.push(f0*(1+(Math.random()-.5)*.018));jit[9]=f1;try{o.frequency.setValueCurveAtTime(new Float32Array(jit),w,Math.max(.02,d))}catch(e){o.frequency.setValueAtTime(f0,w);o.frequency.linearRampToValueAtTime(f1,w+d)}
  var g=c.createGain();g.gain.setValueAtTime(0,w);g.gain.linearRampToValueAtTime(amp,w+Math.min(.02,d*.25));g.gain.setValueAtTime(amp,w+d*.72);g.gain.linearRampToValueAtTime(0,w+d);
  form.forEach(function(fr,i){var b=c.createBiquadFilter();b.type='bandpass';b.frequency.setValueAtTime(fr[0],w);b.frequency.linearRampToValueAtTime(fr[1],w+Math.min(d,.08));b.Q.value=[6,9,12][i]||12;var gg=c.createGain();gg.gain.value=[1.6,1,.5][i]||.3;o.connect(b);b.connect(gg);gg.connect(g)});
  if(breath){var s=c.createBufferSource();s.buffer=nb(c);s.loop=true;var bf=c.createBiquadFilter();bf.type='bandpass';bf.frequency.value=2600;bf.Q.value=.8;var bg=c.createGain();bg.gain.value=breath;s.connect(bf);bf.connect(bg);bg.connect(g);s.start(w);s.stop(w+d+.02);AU.src.push(s)}
  g.connect(out);o.start(w);o.stop(w+d+.03);AU.src.push(o)}
 sc.ev.forEach(function(e,idx){var w=w0+e.t-t0;if(w<w0-.2)return;var pr=e.pr||0,decl=1-.12*pr,contour=1+ax.cv*.6*Math.sin(e.t*5.5*ax.cp+idx*.9)+.03*ax.vb*Math.sin(e.t*9*ax.vb),stress=(idx%5===0)?1.06:1,endM=e.end===2?1+ax.q:e.end===1?1-ax.fl:1,f=v.f*decl*contour*stress,f1=f*(e.end?endM:1)*.97,k=e.k;
  var emp=e.em?.82:1;
  if(k==='v'){var fv=FV[e.vw]||FV.a,sf=sh*(e.lg?1:.97),form=[[(prevF?prevF[0]:fv[0])*sf,fv[0]*sf*emp**(e.vw==='a'?0:0)],[(prevF?prevF[1]:fv[1])*sf,fv[1]*sf*(e.em?.9:1)],[(prevF?prevF[2]:fv[2])*sf,fv[2]*sf]];if(v.id==='robot'){}voiced(w,e.d,f,f1,form,.5,ax.wh?.5:.05,0);prevF=fv}
  else if(k==='s'){noiseBurst(w,Math.min(.03,e.d),e.cf,1.8,.35);if(e.vc)voiced(w,Math.min(e.d*.8,.05),f*.95,f*.95,[[260,260],[900,900],[2200,2200]],.18,0,0);prevF=e.cf>2500?[400,2000,2800]:e.cf<1000?[400,900,2400]:null}
  else if(k==='a'){noiseBurst(w,Math.min(.05,e.d),e.cf,2.5,.28);if(e.vc)voiced(w,e.d*.7,f,f,[[260,260],[1900,1900],[2900,2900]],.2,0,0)}
  else if(k==='f'){noiseBurst(w,e.d,e.cf*sh*(v.id==='woman'||v.id==='child'?1.1:1),e.cf>5000?3:1.6,.28*(e.w||1)+(e.em?.05:0));if(e.vc)voiced(w,e.d,f,f,[[260,260],[1400,1400],[2600,2600]],.14,0,0);prevF=e.em?[450,1000,2400]:null}
  else if(k==='h'){noiseBurst(w,e.d,e.cf,.7,.22)}
  else if(k==='ph'){voiced(w,e.d,f*.9,f*.85,[[e.cf>1000?650:700,650],[e.cf>1000?1200:1050,1100],[2500,2500]],.4,.15,0);prevF=[650,1100,2500]}
  else if(k==='n'){voiced(w,e.d,f,f,[[250,250],[1250,1100],[2500,2500]],.32,0,0);prevF=[300,1200,2500]}
  else if(k==='l'){voiced(w,e.d,f,f,[[340,340],[1000,1000],[2400,2400]],.4,0,0);prevF=[360,1200,2500]}
  else if(k==='r'){for(var q=0;q<3;q++)voiced(w+q*e.d/3,e.d/4,f,f,[[420,420],[1300,1300],[2400,2400]],.32,0,0);prevF=[450,1300,2500]}
  else if(k==='w'){voiced(w,e.d,f,f,[[330,360],[700,850],[2300,2400]],.4,0,0);prevF=FV.u}
  else if(k==='y'){voiced(w,e.d,f,f,[[300,330],[2200,2250],[3000,3000]],.4,0,0);prevF=FV.i}
  else if(k==='g'){/* وقفة حنجرية */prevF=null}
 })}
A.voiceMouth=function(P,ac,t){if(P.voiceOn===false)return null;var cs=P.caps;for(var i=0;i<cs.length;i++){var cp=cs[i];if(cp.a!==ac.id||t<cp.t0||t>=cp.t1)continue;var key=cp.text+'|'+cp.t0+'|'+cp.t1+'|'+cp.a+'|'+JSON.stringify(ac.voice||0)+(ac.ch.species||'')+(ac.ch.h||1),ce=VC.get(cp);if(!ce||ce.k!==key){ce={k:key,s:A.voiceSched(P,cp)};VC.set(cp,ce)}var sc=ce.s;if(!sc)return null;var best=0;sc.ev.forEach(function(e){var k=t-e.t;if(k>=0&&k<e.d){var x=Math.sin(Math.PI*k/e.d),op=e.k==='v'?(e.vw==='a'?.95:e.vw==='i'?.5:.45):(e.k==='s'||e.k==='n'||e.k==='w')?.08:(e.k==='f'||e.k==='h')?.25:.35;best=Math.max(best,.1+op*x*.85)}});return best}return null};
A.audioStart=function(P,t0,rec,opt){var c=ctxGet();if(!c)return null;A.audioStop();var m=c.createGain();m.gain.value=P.vol==null?1:P.vol;m.connect(c.destination);AU.master=m;var dest=null;if(rec){dest=c.createMediaStreamDestination();m.connect(dest)}
 var now=c.currentTime+.1;(P.sfx||[]).forEach(function(ev){if(ev.t>=t0-.001&&SF[ev.id])SF[ev.id](c,m,now+ev.t-t0,ev.v==null?1:ev.v)});
 if(P.voiceOn!==false&&!(opt&&opt.noVoice))(P.caps||[]).forEach(function(cp){if(cp.a==null||cp.a===-1||cp.t1<t0)return;var sc=A.voiceSched(P,cp);if(sc)speak(c,m,sc,now,t0)});
 if(P.music&&P.music.id)music(c,m,P.music.id,Math.max(1,P.dur-t0),now,P.music.vol==null?.35:P.music.vol);
 (P.clips||[]).forEach(function(cl){var b=AU.buf[cl.id];if(!b)return;var r=(RATE[cl.fx]||1)*(cl.pr||1),end=cl.t+b.duration/r;if(end<t0)return;playClip(c,m,cl,now+Math.max(0,cl.t-t0),Math.max(0,(t0-cl.t)*r))});
 return dest?dest.stream:null};
A.audioStop=function(){AU.src.forEach(function(s){try{s.stop()}catch(e){}});AU.src=[];if(AU.master){try{AU.master.disconnect()}catch(e){}AU.master=null}};
A.sfxPreview=function(id){var c=ctxGet();if(!c||!SF[id])return;var g=c.createGain();g.gain.value=.9;g.connect(c.destination);SF[id](c,g,c.currentTime+.02,1)};
A.musicPreview=function(id,vol){var c=ctxGet();if(!c)return;A.audioStop();var m=c.createGain();m.gain.value=1;m.connect(c.destination);AU.master=m;music(c,m,id,10,c.currentTime+.05,vol==null?.35:vol)};
/* تسجيل واستيراد */
function envOf(b){var d=b.getChannelData(0),step=Math.floor(b.sampleRate*.04),e=[],mx=.0001;for(var i=0;i<d.length;i+=step){var s=0,n=0;for(var j=i;j<Math.min(d.length,i+step);j+=4){s+=d[j]*d[j];n++}var r=Math.sqrt(s/Math.max(1,n));e.push(r);if(r>mx)mx=r}return e.map(function(v){return Math.min(1,v/mx*1.1)})}
A.addClip=function(P,blob,name,t,cb){var c=ctxGet();if(!c){cb&&cb(null);return}var fr=new FileReader();fr.onload=function(){var src=fr.result,id='c'+(P.nid++);fetch(src).then(function(r){return r.arrayBuffer()}).then(function(ab){return new Promise(function(res,rej){c.decodeAudioData(ab,res,rej)})}).then(function(buf){AU.buf[id]=buf;AU.env[id]=envOf(buf);var cl={id:id,name:name||'صوت',t:Math.round(t*100)/100,vol:1,fx:'none',a:null,src:src};(P.clips||(P.clips=[])).push(cl);cb&&cb(cl)}).catch(function(){cb&&cb(null)})};fr.readAsDataURL(blob)};
A.restoreClips=function(P,cb){var c=ctxGet();if(!c){cb&&cb();return}var list=(P.clips||[]).filter(function(x){return x.src&&!AU.buf[x.id]}),n=list.length;if(!n){cb&&cb();return}list.forEach(function(cl){fetch(cl.src).then(function(r){return r.arrayBuffer()}).then(function(ab){return new Promise(function(res,rej){c.decodeAudioData(ab,res,rej)})}).then(function(b){AU.buf[cl.id]=b;AU.env[cl.id]=envOf(b)}).catch(function(){}).then(function(){if(--n===0&&cb)cb()})})};
A.clipDur=function(cl){var b=AU.buf[cl.id];return b?b.duration/((RATE[cl.fx]||1)*(cl.pr||1)):2};
A.clipMouth=function(P,ac,t){var cs=P.clips;if(!cs)return null;for(var i=0;i<cs.length;i++){var cl=cs[i];if(cl.a!==ac.id)continue;var e=AU.env[cl.id];if(!e)continue;var r=(RATE[cl.fx]||1)*(cl.pr||1),k=(t-cl.t)*r;if(k>=0&&k<AU.buf[cl.id].duration){return Math.min(1,e[Math.floor(k/.04)]*1.15||0)}}return null};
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
