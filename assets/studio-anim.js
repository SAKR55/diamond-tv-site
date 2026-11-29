/* DHAnim core — هيكل عظمي ثلاثي الأبعاد + رسم 2D/3D + مكتبة حركات + مولّد شخصيات وسيناريو */
(function(){
'use strict';
var D=Math.PI/180,A=window.DHAnim={};
var Z3=[0,0,0];
function cl(v,a,b){return v<a?a:v>b?b:v}
function lerp(a,b,u){return a+(b-a)*u}
function sm(u){u=cl(u,0,1);return u*u*(3-2*u)}
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function rx(a){a*=D;var c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,c,-s,0,s,c]}
function ry(a){a*=D;var c=Math.cos(a),s=Math.sin(a);return[c,0,s,0,1,0,-s,0,c]}
function rz(a){a*=D;var c=Math.cos(a),s=Math.sin(a);return[c,-s,0,s,c,0,0,0,1]}
function mm(a,b){var r=new Array(9);for(var i=0;i<3;i++)for(var j=0;j<3;j++)r[i*3+j]=a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j];return r}
function mv(m,v){return[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
function ad(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
var CC={};
function h2r(h){h=String(h||'#888').replace('#','');if(h.length==3)h=h.replace(/(.)/g,'$1$1');var n=parseInt(h,16)||0;return[n>>16&255,n>>8&255,n&255]}
function shade(h,a){var k=h+'|'+a;if(CC[k])return CC[k];var c=h2r(h).map(function(v){return Math.round(a<0?v*(1+a):v+(255-v)*a)});return CC[k]='rgb('+c.join(',')+')'}
A.shade=shade;

/* ---------- الشخصية ---------- */
A.defChar=function(){return{species:'human',skin:'#f1c27d',hairC:'#3b2a20',shirt:'#7c3aed',pants:'#1e3a8a',shoes:'#111827',accC:'#f59e0b',hair:'short',ac:'none',beard:false,h:1,g:1,hd:1,eyes:'round',blush:true,brows:true,outline:'#1e1b2e'}};
A.SPECIES=[['human','إنسان'],['cat','قطة'],['bunny','أرنب'],['robot','روبوت'],['alien','فضائي'],['bear','دب'],['panda','باندا'],['dog','كلب'],['skeleton','هيكل عظمي']];
A.HAIRS=[['short','قصير'],['long','طويل'],['spiky','شائك'],['afro','مجعّد'],['ponytail','ذيل حصان'],['bun','كعكة'],['bald','أصلع']];
A.ACCS=[['none','بدون'],['glasses','نظارة'],['sunglasses','نظارة شمسية'],['cap','قبعة'],['crown','تاج'],['headphones','سماعات'],['mask','قناع بطل'],['wizard','قبعة ساحر'],['santa','قبعة بابا نويل'],['tophat','قبعة عالية'],['helmet','خوذة'],['bow','فيونكة'],['halo','هالة'],['horns','قرون'],['party','قبعة حفلة'],['chef','قبعة طاهٍ'],['grad','قبعة تخرّج'],['cowboy','قبعة كاوبوي'],['antenna','هوائي'],['flower','وردة'],['eyepatch','عصابة عين'],['mustache','شارب'],['clown','أنف مهرّج']];
A.EYES=[['round','دائرية'],['big','كبيرة'],['dot','نقطتان'],['sleepy','ناعسة'],['cute','لامعة']];
A.PRESET_CHARS=[
{n:'🧑 واقعي (رجل)',c:{real:true,hair:'short',hairC:'#2b1d14',skin:'#e0ac69',shirt:'#334155',pants:'#1f2937',shoes:'#111827',eyes:'round',blush:false,h:1.04,g:1.05,eyeC:'#5b3a1e'}},
{n:'👩 واقعية (امرأة)',c:{real:true,hair:'long',hairC:'#4a2c17',skin:'#f1c9a0',shirt:'#9f1239',pants:'#1e293b',shoes:'#451a03',eyes:'round',blush:false,h:.97,g:.9,lash:true,eyeC:'#1e5f74'}},
{n:'👴 واقعي (جد)',c:{real:true,hair:'bald',hairC:'#d1d5db',beard:true,skin:'#d9a37a',shirt:'#78716c',pants:'#44403c',shoes:'#292524',eyes:'round',blush:false,ac:'glasses',accC:'#374151',h:.96}},
{n:'👩‍🦱 واقعية (مجعّد)',c:{real:true,hair:'afro',hairC:'#1c1917',skin:'#8d5524',shirt:'#0f766e',pants:'#1f2937',shoes:'#111827',eyes:'round',blush:false,lash:true,g:.92}},
{n:'💀 هيكل عظمي',c:{species:'skeleton',skin:'#f1f5f9',shirt:'#f1f5f9',pants:'#f1f5f9',shoes:'#cbd5e1',eyes:'dot',blush:false}},
{n:'🥷 نينجا',c:{hair:'bald',ac:'mask',accC:'#111827',shirt:'#1f2937',pants:'#111827',shoes:'#111827',skin:'#f1c27d'}},
{n:'🏴‍☠️ قرصان',c:{hair:'short',hairC:'#292524',ac:'eyepatch',beard:true,shirt:'#b91c1c',pants:'#1f2937',shoes:'#451a03',g:1.1,skin:'#d9a066'}},
{n:'👨‍🚀 رائد فضاء',c:{hair:'bald',ac:'helmet',accC:'#e2e8f0',shirt:'#f8fafc',pants:'#e2e8f0',shoes:'#64748b'}},
{n:'🧙 ساحر',c:{hair:'bald',ac:'wizard',accC:'#4c1d95',beard:true,hairC:'#e5e7eb',shirt:'#6d28d9',pants:'#4c1d95',shoes:'#1e1b4b',h:.97}},
{n:'👸 أميرة',c:{hair:'long',hairC:'#f59e0b',ac:'crown',accC:'#facc15',shirt:'#f472b6',pants:'#f9a8d4',shoes:'#be185d',g:.92,eyes:'cute',skin:'#ffdbac'}},
{n:'👨‍🍳 طاهٍ',c:{hair:'short',ac:'chef',accC:'#ffffff',shirt:'#ffffff',pants:'#1f2937',shoes:'#111827',g:1.12}},
{n:'🤠 كاوبوي',c:{hair:'short',ac:'cowboy',accC:'#92400e',shirt:'#fbbf24',pants:'#1d4ed8',shoes:'#78350f',skin:'#d9a066'}},
{n:'🦸 بطل خارق',c:{hair:'short',hairC:'#111827',ac:'mask',accC:'#dc2626',shirt:'#2563eb',pants:'#dc2626',shoes:'#dc2626',cape:true,capeC:'#dc2626',g:1.12,h:1.04,skin:'#f5cba7'}},
{n:'🦸‍♀️ بطلة خارقة',c:{hair:'ponytail',hairC:'#7c2d12',ac:'mask',accC:'#facc15',shirt:'#7c3aed',pants:'#7c3aed',shoes:'#facc15',cape:true,capeC:'#facc15',g:.93,eyes:'cute'}},
{n:'🐻 دبدوب',c:{species:'bear',skin:'#a16207',earC:'#854d0e',shirt:'#ef4444',pants:'#2563eb',shoes:'#451a03',eyes:'cute',h:.85,g:1.15}},
{n:'🐼 باندا',c:{species:'panda',skin:'#f8fafc',earC:'#111827',shirt:'#16a34a',pants:'#111827',shoes:'#111827',eyes:'cute',h:.85,g:1.2}},
{n:'🐶 كلبوب',c:{species:'dog',skin:'#d6a86f',earC:'#78350f',shirt:'#0ea5e9',pants:'#1e3a8a',shoes:'#7c2d12',eyes:'cute',h:.88}},
{n:'🧒 طفل تشيبي',c:{hair:'spiky',hairC:'#292524',shirt:'#f97316',pants:'#1d4ed8',shoes:'#fff',h:.68,hd:1.25,g:1.05,eyes:'big'}},
{n:'👧 بنت تشيبي',c:{hair:'bun',hairC:'#7c2d12',shirt:'#ec4899',pants:'#7c3aed',shoes:'#fff',h:.68,hd:1.25,g:1,eyes:'cute',lash:true}},
{n:'🤖 روبوت لطيف',c:{species:'robot',skin:'#e2e8f0',shirt:'#38bdf8',pants:'#94a3b8',accC:'#22d3ee',h:.8,hd:1.15,eyes:'big'}},

{n:'سارة',c:{hair:'long',hairC:'#5b3a29',shirt:'#ec4899',pants:'#4338ca',shoes:'#be185d',g:.93}},
{n:'أحمد',c:{hair:'short',hairC:'#1f2937',shirt:'#2563eb',pants:'#374151',ac:'glasses',accC:'#111827'}},
{n:'ليلى',c:{hair:'ponytail',hairC:'#7c2d12',shirt:'#dc2626',pants:'#1e293b',skin:'#e0ac69',g:.93}},
{n:'عمر',c:{hair:'short',hairC:'#111827',shirt:'#16a34a',pants:'#92400e',ac:'cap',accC:'#facc15',skin:'#c68642'}},
{n:'روبو',c:{species:'robot',skin:'#94a3b8',shirt:'#06b6d4',pants:'#475569',shoes:'#1e293b',accC:'#f43f5e',eyes:'big'}},
{n:'ميمي',c:{species:'cat',skin:'#f59e0b',shirt:'#8b5cf6',pants:'#8b5cf6',shoes:'#92400e',eyes:'cute',hd:1.15,h:.82}},
{n:'بنّي',c:{species:'bunny',skin:'#f8fafc',shirt:'#22c55e',pants:'#0ea5e9',shoes:'#f472b6',eyes:'cute',hd:1.1,h:.82}},
{n:'زيزو',c:{species:'alien',skin:'#4ade80',shirt:'#a855f7',pants:'#0f172a',shoes:'#22d3ee',accC:'#f472b6',eyes:'big',h:.9}},
{n:'الجد',c:{hair:'bald',hairC:'#e5e7eb',beard:true,shirt:'#78350f',pants:'#44403c',ac:'glasses',skin:'#e8b88a',h:.94,g:1.1}},
{n:'نور',c:{hair:'spiky',hairC:'#f59e0b',shirt:'#facc15',pants:'#1d4ed8',h:.72,hd:1.28,eyes:'cute'}},
{n:'المحقق',c:{hair:'short',hairC:'#292524',shirt:'#57534e',pants:'#292524',ac:'cap',accC:'#78350f',beard:true,g:1.08,skin:'#d9a066'}},
{n:'الملك',c:{hair:'afro',hairC:'#9ca3af',beard:true,shirt:'#7e22ce',pants:'#facc15',ac:'crown',accC:'#facc15',g:1.3,h:1.03}},
{n:'البطلة',c:{hair:'long',hairC:'#111827',shirt:'#0ea5e9',pants:'#1e3a8a',ac:'mask',accC:'#dc2626',shoes:'#dc2626',skin:'#f5cba7',g:.95,h:1.05}},
{n:'سامي',c:{hair:'afro',hairC:'#1c1917',shirt:'#f97316',pants:'#065f46',skin:'#8d5524',ac:'headphones',accC:'#111827'}}
];
var PAL={skin:['#f1c27d','#e0ac69','#c68642','#8d5524','#f5cba7','#ffdbac','#e8b88a'],hair:['#111827','#3b2a20','#7c2d12','#f59e0b','#9ca3af','#dc2626','#7c3aed'],cl:['#7c3aed','#2563eb','#16a34a','#dc2626','#f97316','#ec4899','#0ea5e9','#facc15','#14b8a6','#64748b']};
function pick(a,s){return a[Math.floor(rnd(s)*a.length)%a.length]}
function hseed(str){var h=7;for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))%100003;return h}
A.randomChar=function(seed){var s=typeof seed==='string'?hseed(seed):(seed||Math.floor(Math.random()*9999)),c=A.defChar();
 c.species=rnd(s+1)<.78?'human':pick(['cat','bunny','robot','alien','bear','panda','dog'],s+2);
 c.skin=c.species==='human'?pick(PAL.skin,s+3):c.species==='robot'?'#94a3b8':pick(['#f59e0b','#f8fafc','#4ade80','#a78bfa','#fb923c','#94a3b8'],s+3);
 c.hairC=pick(PAL.hair,s+4);c.hair=pick(['short','long','spiky','afro','ponytail','bun','bald','short'],s+5);c.shirt=pick(PAL.cl,s+6);c.pants=pick(['#1e3a8a','#374151','#1e293b','#92400e','#065f46','#4338ca'],s+7);c.shoes=pick(['#111827','#dc2626','#f8fafc','#92400e'],s+8);c.accC=pick(PAL.cl,s+9);
 c.ac=pick(['none','none','glasses','cap','crown','headphones','sunglasses'],s+10);c.beard=c.species==='human'&&rnd(s+11)<.18;c.h=.8+rnd(s+12)*.35;c.g=.85+rnd(s+13)*.45;c.hd=.95+rnd(s+14)*.35;c.eyes=pick(['round','big','dot','cute','sleepy'],s+15);return c};
var COLW={'أحمر':'#dc2626','احمر':'#dc2626','حمراء':'#dc2626','red':'#dc2626','أزرق':'#2563eb','ازرق':'#2563eb','زرقاء':'#2563eb','blue':'#2563eb','أخضر':'#16a34a','اخضر':'#16a34a','خضراء':'#16a34a','green':'#16a34a','أصفر':'#facc15','اصفر':'#facc15','صفراء':'#facc15','yellow':'#facc15','وردي':'#ec4899','وردية':'#ec4899','pink':'#ec4899','بنفسجي':'#7c3aed','بنفسجية':'#7c3aed','purple':'#7c3aed','برتقالي':'#f97316','برتقالية':'#f97316','orange':'#f97316','أسود':'#111827','اسود':'#111827','سوداء':'#111827','black':'#111827','أبيض':'#f8fafc','ابيض':'#f8fafc','بيضاء':'#f8fafc','white':'#f8fafc','رمادي':'#9ca3af','رمادية':'#9ca3af','gray':'#9ca3af','بني':'#78350f','بنية':'#78350f','brown':'#78350f','ذهبي':'#f59e0b','ذهبية':'#f59e0b','أشقر':'#f5c242','اشقر':'#f5c242','شقراء':'#f5c242','سماوي':'#06b6d4','تركوازي':'#14b8a6','فضي':'#cbd5e1'};
var ITEMW={'قميص':'shirt','تيشرت':'shirt','كنزة':'shirt','فستان':'shirt','ثوب':'shirt','shirt':'shirt','بنطلون':'pants','بنطال':'pants','سروال':'pants','pants':'pants','حذاء':'shoes','جزمة':'shoes','shoes':'shoes','شعر':'hairC','hair':'hairC','بشرة':'skin','جلد':'skin','فرو':'skin','skin':'skin','قبعة':'accC','تاج':'accC','نظارة':'accC','نظارات':'accC','سماعات':'accC','قناع':'accC'};
function norm(w){w=w.replace(/[،,.!؟?]/g,'').toLowerCase();w=w.replace(/^(بال|وال|ال)/,'');if(w.length>3)w=w.replace(/^[بوف]/,'');return w}
A.charFromText=function(txt){var c=A.defChar(),T=String(txt||'').split(/\s+/).filter(Boolean).map(norm),all=T.join(' ');
 function has(r){return r.test(all)}
 if(has(/باندا|panda/))c.species='panda';else if(has(/دب|bear/))c.species='bear';else if(has(/كلب|dog/))c.species='dog';else if(has(/قط|cat/))c.species='cat';else if(has(/أرنب|ارنب|bunny|rabbit/))c.species='bunny';else if(has(/روبوت|آلي|robot/))c.species='robot';else if(has(/فضائ|مخلوق|alien|كائن/))c.species='alien';
 if(c.species==='bear'){c.skin='#a16207';c.earC='#854d0e';c.eyes='cute'}if(c.species==='panda'){c.skin='#f8fafc';c.earC='#111827';c.eyes='cute'}if(c.species==='dog'){c.skin='#d6a86f';c.earC='#78350f';c.eyes='cute'}if(c.species==='cat'){c.skin='#f59e0b';c.eyes='cute'}if(c.species==='bunny'){c.skin='#f8fafc';c.eyes='cute'}if(c.species==='robot'){c.skin='#94a3b8';c.eyes='big'}if(c.species==='alien'){c.skin='#4ade80';c.eyes='big'}
 if(has(/بنت|فتاة|امرأة|سيدة|girl|woman|أنثى/)){c.hair='long';c.g=.93}
 if(has(/طفل|صغير|child|kid|ولد صغير/)){c.h=.74;c.hd=1.28;c.eyes='cute'}
 if(has(/جد|عجوز|كبير|old/)){c.beard=true;c.hairC='#d1d5db';c.h=.95}
 if(has(/سمين|ضخم|عريض|fat|big/))c.g=1.4;if(has(/نحيف|رفيع|thin/))c.g=.78;if(has(/طويل القامة|طويل جد|tall/))c.h=1.18;if(has(/قصير القامة|قزم|short man/))c.h=.85;
 if(has(/نظارة شمس|sunglass/))c.ac='sunglasses';else if(has(/نظار|glasses/))c.ac='glasses';if(has(/قبع|cap|hat/))c.ac='cap';if(has(/تاج|crown|ملك/))c.ac='crown';if(has(/سماع|headphone/))c.ac='headphones';if(has(/قناع|بطل|hero/))c.ac='mask';
 if(has(/لحي|ذقن|beard/))c.beard=true;if(has(/شعر طويل|long hair/))c.hair='long';if(has(/شعر قصير/))c.hair='short';if(has(/أصلع|اصلع|bald/))c.hair='bald';if(has(/مجعد|أفرو|افرو|afro/))c.hair='afro';if(has(/ذيل حصان|ponytail/))c.hair='ponytail';if(has(/شائك|منتصب|spiky/))c.hair='spiky';if(has(/عيون كبيرة|عينان كبيرتان/))c.eyes='big';
 T.forEach(function(w,i){var col=COLW[w];if(!col)return;var it=ITEMW[T[i-1]]||ITEMW[T[i+1]]||ITEMW[T[i-2]];if(it)c[it]=col;else if(i===0||/لون/.test(T[i-1]||''))c.shirt=col});
 if(!/[شبق]/.test('')){}
 return c};

/* ---------- الهيكل العظمي ---------- */
var LIM={spine:[[-35,75],[-60,60],[-40,40]],chest:[[-35,60],[-60,60],[-35,35]],neck:[[-45,50],[-70,70],[-35,35]],head:[[-50,55],[-85,85],[-40,40]],ua:[[-180,180],[-90,90],[-45,180]],fa:[[0,150],[-90,90],[-45,45]],ha:[[-70,70],[-60,60],[-60,60]],th:[[-100,130],[-60,60],[-40,90]],sh:[[-150,0],[-10,10],[-8,8]],ft:[[-55,55],[-30,30],[-25,25]],hip:[[-360,360],[-360,360],[-360,360]],ear:[[-40,40],[-40,40],[-60,60]],tail:[[-70,70],[-50,50],[-70,70]],ant:[[-40,40],[-40,40],[-40,40]]};
A.limOf=function(b){var l=LIM[b.base]||[[-180,180],[-180,180],[-180,180]];if(b.side<0)return[l[0],[-l[1][1],-l[1][0]],[-l[2][1],-l[2][0]]];return l};
var NAMES={hip:'الحوض',spine:'أسفل الجذع',chest:'الصدر',neck:'الرقبة',head:'الرأس',ua:'العضد',fa:'الساعد',ha:'الكف',th:'الفخذ',sh:'الساق',ft:'القدم',ear:'الأذن',tail:'الذيل',ant:'الهوائي'};
A.boneLabel=function(b){return(NAMES[b.base]||b.n)+(/\d$/.test(b.n)?' '+b.n.slice(-1):'')+(b.side>0?' (يسار)':b.side<0?' (يمين)':'')};
function buildSkel(ch){
 var sp=ch.species||'human',h=ch.h||1,g=ch.g||1,hd=ch.hd||1;if(sp==='alien')hd*=1.3;if(sp==='robot')g*=1.05;
 hd*=ch.real?.86:1.2;if(sp==='skeleton')g*=.78;if(ch.real)g*=.94;var hr=17*hd,B=[],ix={};
 function add(n,par,at,rest,len,r,c,x){if(n!=='head'&&n!=='hip'&&!/^(ear|ant|tail)/.test(n))r*=1.12;var rm=mm(rz(rest[2]),mm(ry(rest[1]),rx(rest[0])));var b={n:n,pi:par?ix[par]:-1,at:at||[0,0,0],rm:rm,len:len,r:r,c:c,side:/L$/.test(n)?1:/R$/.test(n)?-1:0,base:n.replace(/[LR]$/,'').replace(/\d$/,'')};if(x)for(var k in x)b[k]=x[k];ix[n]=B.length;B.push(b)}
 add('hip',null,null,[0,0,0],.01,12*g,'pants');
 add('spine','hip',[0,0,0],[0,0,0],26*h,13*g,'shirt');
 add('chest','spine',[1,0,0],[0,0,0],28*h,16*g,'shirt');
 add('neck','chest',[1,0,0],[0,0,0],7*h,4.6,'skin');
 add('head','neck',[1,0,0],[0,0,0],2*hr,hr,'skin');
 [1,-1].forEach(function(s){var S=s>0?'L':'R';
  add('ua'+S,'chest',[.86,s*(17.5*g+2),0],[0,0,180+s*8],27*h,5.6*g,'shirt');
  add('fa'+S,'ua'+S,[1,0,0],[0,0,0],25*h,4.6*g,'skin');
  add('ha'+S,'fa'+S,[1,0,0],[0,0,0],9*h,4.4,'skin',{hand:true});
  add('th'+S,'hip',[0,s*9*g,0],[0,0,180+s*3],42*h,8*g,'pants');
  add('sh'+S,'th'+S,[1,0,0],[0,0,0],40*h,6.3*g,'pants');
  add('ft'+S,'sh'+S,[1,0,0],[90,0,0],20*h,5.9,'shoes');
  if(sp==='bear'||sp==='panda')add('ear'+S,'head',[.85,s*.7*hr,0],[0,0,-s*30],.5*hr,.46*hr,'earC',{ear:3});
  if(sp==='dog')add('ear'+S,'head',[.8,s*.85*hr,0],[0,0,s*165],1.1*hr,.36*hr,'earC',{ear:3});
  if(sp==='cat')add('ear'+S,'head',[.9,s*.55*hr,0],[0,0,-s*18],.85*hr,.3*hr,'skin',{ear:1});
  if(sp==='bunny')add('ear'+S,'head',[.9,s*.45*hr,0],[0,0,-s*10],1.6*hr,.22*hr,'skin',{ear:2});
  if(sp==='alien')add('ant'+S,'head',[.95,s*.3*hr,0],[0,0,-s*14],22,1.6,'skin',{ball:4.5});
 });
 if(sp==='cat'){add('tail1','hip',[0,0,-10],[-100,0,0],18,3.8,'skin');add('tail2','tail1',[1,0,0],[40,0,0],18,3.4,'skin');add('tail3','tail2',[1,0,0],[40,0,0],16,3,'skin')}
 if(sp==='bunny')add('tail1','hip',[0,0,-11],[-100,0,0],4,7,'skin');
 if(sp==='robot')add('ant','head',[1,0,0],[0,0,0],12,1.8,'acc',{ball:4.2});
 B.hr=hr;B.baseY=5.6+82*h*Math.cos(3*D);B.sp=sp;return B}
var SK={};
A.skel=function(ch){var k=[ch.species,ch.h,ch.g,ch.hd,ch.real?1:0].join('|');return SK[k]||(SK[k]=buildSkel(ch))};
A.fk=function(sk,pose){var out=new Array(sk.length);
 for(var i=0;i<sk.length;i++){var b=sk[i],pr=pose.b[b.n]||Z3,Rl=mm(rz(pr[2]),mm(ry(pr[1]),rx(pr[0]))),R,o;
  if(b.pi<0){R=mm(b.rm,Rl);o=[pose.p[0],sk.baseY+pose.p[1],pose.p[2]]}
  else{var pb=out[b.pi],pl=sk[b.pi].len;o=ad(pb.o,mv(pb.R,[b.at[1],b.at[0]*pl,b.at[2]]));R=mm(pb.R,mm(b.rm,Rl))}
  out[i]={R:R,o:o,e:ad(o,mv(R,[0,b.len,0]))}}
 return out};

/* ---------- الوضعيات والمفاتيح ---------- */
A.defPose=function(){return{p:[0,0,0],b:{},f:[1,0,0,.35]}};
function clonePose(p){var b={};for(var k in p.b)b[k]=p.b[k].slice();return{p:p.p.slice(),b:b,f:p.f.slice()}}A.clonePose=clonePose;
var EASE={lin:function(u){return u},io:sm,'in':function(u){return u*u*u},out:function(u){return 1-Math.pow(1-u,3)},back:function(u){var s=1.70158;u=u-1;return u*u*((s+1)*u+s)+1},bounce:function(u){var n=7.5625,d=2.75;if(u<1/d)return n*u*u;if(u<2/d){u-=1.5/d;return n*u*u+.75}if(u<2.5/d){u-=2.25/d;return n*u*u+.9375}u-=2.625/d;return n*u*u+.984375},elastic:function(u){return u===0||u===1?u:Math.pow(2,-10*u)*Math.sin((u*10-.75)*(2*Math.PI/3))+1},hold:function(u){return u>=1?1:0}};
A.EASES=[['io','سلس'],['lin','خطي'],['in','بطيء ثم سريع'],['out','سريع ثم بطيء'],['back','ارتداد'],['bounce','ارتداد كرة'],['elastic','مطّاطي'],['hold','ثابت (قطع)'],['bez','منحنى مخصص (Bezier)']];
A.ease=EASE;function bezFn(z){var x1=z[0],y1=z[1],x2=z[2],y2=z[3];function X(t){var m=1-t;return 3*m*m*t*x1+3*m*t*t*x2+t*t*t}function Y(t){var m=1-t;return 3*m*m*t*y1+3*m*t*t*y2+t*t*t}return function(u){if(u<=0)return 0;if(u>=1)return 1;var lo=0,hi=1,t=u;for(var i=0;i<22;i++){t=(lo+hi)/2;var xv=X(t);if(xv<u)lo=t;else hi=t}return Y(t)}}function easeOf(k){return k.e==='bez'&&k.bz?bezFn(k.bz):(EASE[k.e]||sm)}A.bezFn=bezFn;
function lerpPose(a,b,u){var r={p:[],b:{},f:[]},i,k;for(i=0;i<3;i++)r.p[i]=lerp(a.p[i],b.p[i],u);for(i=0;i<4;i++)r.f[i]=lerp(a.f[i],b.f[i],u);var ks={};for(k in a.b)ks[k]=1;for(k in b.b)ks[k]=1;for(k in ks){var x=a.b[k]||Z3,y=b.b[k]||Z3;r.b[k]=[lerp(x[0],y[0],u),lerp(x[1],y[1],u),lerp(x[2],y[2],u)]}return r}
A.lerpPose=lerpPose;
A.evalKeys=function(keys,t){var n=keys.length;if(!n)return A.defPose();if(t<=keys[0].t)return keys[0].pose;if(t>=keys[n-1].t)return keys[n-1].pose;for(var i=0;i<n-1;i++){var a=keys[i],b=keys[i+1];if(t>=a.t&&t<b.t){var u=(t-a.t)/(b.t-a.t);if(A.smooth!==false&&a.e==='io'&&n>2&&b.t-a.t>.12){var k0=keys[Math.max(0,i-1)],k3=keys[Math.min(n-1,i+2)];return hermPose(k0,a,b,k3,u)}return lerpPose(a.pose,b.pose,easeOf(a)(u))}}return keys[n-1].pose};
function herm(p0,p1,p2,p3,t0,t1,t2,t3,u){var dt=t2-t1,m1=(p2-p0)/Math.max(.001,t2-t0)*dt*.5,m2=(p3-p1)/Math.max(.001,t3-t1)*dt*.5,u2=u*u,u3=u2*u;var v=(2*u3-3*u2+1)*p1+(u3-2*u2+u)*m1+(-2*u3+3*u2)*p2+(u3-u2)*m2;var lo=Math.min(p1,p2),hi=Math.max(p1,p2),r=hi-lo,pad=r*.18+1.5;return v<lo-pad?lo-pad:v>hi+pad?hi+pad:v}
function hermPose(k0,a,b,k3,u){var base=lerpPose(a.pose,b.pose,sm(u)),i,k;for(i=0;i<3;i++)base.p[i]=herm(k0.pose.p[i],a.pose.p[i],b.pose.p[i],k3.pose.p[i],k0.t,a.t,b.t,k3.t,u);var ks={};for(k in a.pose.b)ks[k]=1;for(k in b.pose.b)ks[k]=1;for(k in ks){var x=a.pose.b[k]||Z3,y=b.pose.b[k]||Z3,w=k0.pose.b[k]||Z3,z=k3.pose.b[k]||Z3;base.b[k]=[herm(w[0],x[0],y[0],z[0],k0.t,a.t,b.t,k3.t,u),herm(w[1],x[1],y[1],z[1],k0.t,a.t,b.t,k3.t,u),herm(w[2],x[2],y[2],z[2],k0.t,a.t,b.t,k3.t,u)]}return base}
A.setKey=function(ac,t,pose,e){t=Math.round(t*100)/100;for(var i=0;i<ac.keys.length;i++)if(Math.abs(ac.keys[i].t-t)<.012){ac.keys[i].pose=clonePose(pose);if(e)ac.keys[i].e=e;return ac.keys[i]}
 var k={t:t,pose:clonePose(pose),e:e||'io'};ac.keys.push(k);ac.keys.sort(function(a,b){return a.t-b.t});return k};
A.mirrorPose=function(p){var r=A.defPose();r.p=[-p.p[0],p.p[1],p.p[2]];r.f=p.f.slice();for(var k in p.b){var v=p.b[k],nk=/L$/.test(k)?k.replace(/L$/,'R'):/R$/.test(k)?k.replace(/R$/,'L'):k;r.b[nk]=[v[0],-v[1],-v[2]]}return r};
function inCap(P,ac,t){return P.caps.some(function(c){return c.a===ac.id&&t>=c.t0&&t<c.t1})}
A.livePose=function(P,ac,t){var p=clonePose(A.evalKeys(ac.keys,t));
 function add(n,v){var b=p.b[n]||(p.b[n]=[0,0,0]);b[0]+=v[0];b[1]+=v[1];b[2]+=v[2]}
 if(P.life!==false){var a=t*2*Math.PI/3.4+ac.id;add('spine',[1.2*Math.sin(a),0,0]);add('chest',[.8*Math.sin(a+.3),0,0]);add('uaL',[0,0,1.2*Math.sin(a)]);add('uaR',[0,0,-1.2*Math.sin(a)]);add('head',[1.2*Math.sin(a*.5),1.6*Math.sin(a*.37),0]);
  for(var i=1;i<4;i++){add('tail'+i,[0,0,8*Math.sin(t*3+i*.7+ac.id)])}add('earL',[0,0,2*Math.sin(t*2.1+ac.id)]);add('earR',[0,0,-2*Math.sin(t*2.1+ac.id)]);add('ant',[3*Math.sin(t*2.3),0,3*Math.sin(t*1.7)]);add('antL',[0,0,3*Math.sin(t*2.3)]);add('antR',[0,0,-3*Math.sin(t*2.3)]);
  var bt=(t+ac.id*.7)%3.3;if(bt<.14)p.f[0]*=Math.abs(bt-.07)/.07;
  if(A.natural!==false&&ac.keys.length>1){var q=A.evalKeys(ac.keys,Math.max(0,t-.13)),q2=A.evalKeys(ac.keys,t+.25),mv2=0;['spine','chest','head','thL','thR','uaL','uaR'].forEach(function(n){var x=p.b[n]||[0,0,0],y=q2.b[n]||[0,0,0];mv2+=Math.abs(x[0]-y[0])+Math.abs(x[2]-y[2])});var idle=Math.max(0,1-mv2/18);
   /* حركة متتابعة: الرأس والرقبة والذراعان تتأخر قليلًا عن الجذع (follow-through) */
   ['neck','head'].forEach(function(n){var x=p.b[n],y=q.b[n];if(x&&y){for(var i=0;i<3;i++)x[i]=x[i]*.68+y[i]*.32}});
   ['foaL','foaR','handL','handR'].forEach(function(n){var x=p.b[n],y=q.b[n];if(x&&y){for(var i=0;i<3;i++)x[i]=x[i]*.75+y[i]*.25}});
   /* وقفة حية: نقل الوزن وميلان الحوض وتنفس وتحريك العينين */
   if(idle>.2){var w=Math.sin(t*.9+ac.id*1.7)*idle;add('hip',[0,0,1.6*w]);add('spine',[0,0,-1.1*w]);add('chest',[0,0,-.8*w]);add('head',[0,0,.9*w]);p.p[0]+=1.4*w;add('thL',[1.2*Math.max(0,w),0,0]);add('thR',[1.2*Math.max(0,-w),0,0]);add('chest',[1.3*Math.sin(t*1.9+ac.id),0,0]);add('foaL',[3*idle*(.5+.5*Math.sin(t*.8+1)),0,0]);add('foaR',[3*idle*(.5+.5*Math.sin(t*.8+2)),0,0]);var hd=Math.sin(t*.45+ac.id*2.3);if(hd>.85)add('head',[0,(hd-.85)*60,0])}
   /* ثقل الهبوط: الجسم يهبط قليلًا مع كل خطوة ويميل الرأس عكس الخطوة */
   if(idle<.5){var ph=(q2.b.thL?q2.b.thL[0]:0)-(q2.b.thR?q2.b.thR[0]:0);add('head',[0,0,-ph*.02]);add('chest',[0,ph*.05,0])}}
  }
 if(A.clipMouth){var cm=A.clipMouth(P,ac,t);if(cm!=null){p.f[1]=Math.max(p.f[1],cm);p.b.head=(p.b.head||[0,0,0]);p.b.head[0]+=cm*3}}
 if(inCap(P,ac,t)){var vm=A.voiceMouth?A.voiceMouth(P,ac,t):null;p.f[1]=Math.max(p.f[1],vm!=null?vm:.12+.62*Math.abs(Math.sin(t*13+ac.id*2)));add('head',[2*Math.sin(t*5),3*Math.sin(t*2.2),0])}
 return p};

/* ---------- كاميرا ---------- */
A.camAt=function(P,t){var c=Object.assign({tz:0},P.cam),ks=P.camKeys;
 if(ks&&ks.length){var n=ks.length,f=['yaw','pitch','zoom','tx','ty','tz'];if(t<=ks[0].t)c=Object.assign({tz:0},ks[0].c);else if(t>=ks[n-1].t)c=Object.assign({tz:0},ks[n-1].c);else for(var i=0;i<n-1;i++){var a=ks[i],b=ks[i+1];if(t>=a.t&&t<b.t){var u=easeOf(a)((t-a.t)/(b.t-a.t));c={};f.forEach(function(k){c[k]=lerp(a.c[k]||0,b.c[k]||0,u)});break}}}
 if(P.follow!=null){var ac=P.actors.filter(function(a){return a.id===P.follow})[0];if(ac){var p=A.evalKeys(ac.keys,t).p;c.tx=p[0];c.tz=p[2]}}
 return c};
function mkProj(c,W,H,mode){var cy=Math.cos(c.yaw*D),sy=Math.sin(c.yaw*D),cp=Math.cos(c.pitch*D),sp=Math.sin(c.pitch*D),F=2600,z0=c.zoom*H/720,ortho=mode!=='3d',tz=c.tz||0;
 function P(v){var x=v[0]-c.tx,y=v[1]-c.ty,z=v[2]-tz,x1=x*cy+z*sy,z1=-x*sy+z*cy,y2=y*cp-z1*sp,z2=y*sp+z1*cp,k=ortho?1:F/(F-z2);return[W/2+x1*z0*k,H/2-y2*z0*k,z2,z0*k]}
 P.view=function(v){var x1=v[0]*cy+v[2]*sy,z1=-v[0]*sy+v[2]*cy;return[x1,v[1]*cp-z1*sp,v[1]*sp+z1*cp]};
 P.un=function(sx,sy2,z2){var k=ortho?1:F/(F-z2),x1=(sx-W/2)/(z0*k),y2=(H/2-sy2)/(z0*k),y=y2*cp+z2*sp,z1=-y2*sp+z2*cp;return[x1*cy-z1*sy+c.tx,y+c.ty,x1*sy+z1*cy+tz]};
 P.c=c;P.z0=z0;P.ortho=ortho;return P}
A.mkProj=mkProj;

/* ---------- الخلفيات ---------- */
A.BGS=[['sky','سماء وحقل','#4ade80'],['room','غرفة معيشة','#b45309'],['night','ليل وقمر','#14532d'],['city','مدينة وقت الغروب','#475569'],['forest','غابة','#166534'],['desert','صحراء','#fbbf24'],['beach','شاطئ','#fde68a'],['space','فضاء وكوكب','#475569'],['studio','استوديو','#e2e8f0'],['snow','ثلج وجبال','#e0f2fe'],['classroom','فصل دراسي','#a16207'],['lab','مختبر علمي','#94a3b8'],['castle','قلعة','#6b7280'],['underwater','تحت الماء','#0e7490'],['village','قرية عربية','#d6a85f'],['kitchen','مطبخ','#e5e7eb'],['mosque','ساحة ومئذنة','#e7d3a7'],['cyber','مدينة مستقبلية','#1e1b4b']];
function bgdraw(c,id,W,H,hz,t,sx){
 var g;function skyG(a,b){g=c.createLinearGradient(0,0,0,Math.max(hz,1));g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,Math.max(hz,0)+1)}
 function gnd(a,b){g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,hz,W,H-hz+1)}
 function circ(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function cloud(x,y,s){c.fillStyle='rgba(255,255,255,.92)';[[0,0,30],[28,-8,24],[-28,-4,22],[50,4,18]].forEach(function(o){c.beginPath();c.arc(x+o[0]*s,y+o[1]*s,o[2]*s,0,7);c.fill()})}
 function stars(n,a){for(var i=0;i<n;i++){c.fillStyle='rgba(255,255,255,'+(a*(.4+.6*Math.abs(Math.sin(t*2+i))))+')';c.fillRect(rnd(i)*W,rnd(i+99)*Math.max(hz,H*.6),1.5+rnd(i+5)*2,1.5+rnd(i+5)*2)}}
 function tri(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x,y-h);c.lineTo(x+w/2,y);c.fill()}
 var u=H/720;
 if(id.charAt(1)===':'&&A.userBg&&A.userBg(c,id,W,H,sx))return;
 if(A.engBg&&A.engBg(c,id,W,H,hz,t,sx,u))return;
 switch(id){
 case'sky':skyG('#38bdf8','#e0f2fe');circ(W*.82,H*.16,50*u,'#fde047');for(var i=0;i<4;i++)cloud(((t*18+i*340+sx*.3)%(W+300))-120,H*(.1+.07*i%.3),u*1.1);c.fillStyle='#86efac';c.beginPath();c.ellipse(W*.2,hz,W*.5,90*u,0,Math.PI,0,true);c.fill();c.fillStyle='#4ade80';c.beginPath();c.ellipse(W*.8,hz,W*.45,70*u,0,Math.PI,0,true);c.fill();gnd('#4ade80','#16a34a');break;
 case'room':rect(0,0,W,hz,'#fde68a');rect(0,hz-18*u,W,18*u,'#b45309');rect(W*.62,H*.1,W*.22,H*.3,'#7dd3fc');c.strokeStyle='#92400e';c.lineWidth=8*u;c.strokeRect(W*.62,H*.1,W*.22,H*.3);c.beginPath();c.moveTo(W*.73,H*.1);c.lineTo(W*.73,H*.4);c.moveTo(W*.62,H*.25);c.lineTo(W*.84,H*.25);c.stroke();rect(W*.1,H*.12,W*.14,H*.2,'#f9a8d4');c.strokeStyle='#78350f';c.strokeRect(W*.1,H*.12,W*.14,H*.2);gnd('#b45309','#78350f');rect(W*.04,hz-90*u,W*.16,90*u,'#7c2d12');rect(W*.06,hz-130*u,W*.12,40*u,'#a16207');break;
 case'night':skyG('#0f172a','#1e3a8a');stars(70,1);circ(W*.78,H*.18,44*u,'#fef9c3');circ(W*.78+14*u,H*.18-8*u,38*u,'#0f172a55');tri(W*.2,hz,W*.4,H*.3,'#1e293b');tri(W*.55,hz,W*.5,H*.38,'#0f172a');gnd('#14532d','#052e16');break;
 case'city':skyG('#fb923c','#fde68a');circ(W*.5,hz-20*u,70*u,'#fef08a');for(var i=0;i<14;i++){var bw=W/9,bx=i*bw*.75-30+sx*.2,bh=H*(.18+rnd(i)*.32);rect(bx,hz-bh,bw*.7,bh,i%2?'#334155':'#1e293b');for(var r=0;r<bh/(26*u);r++)for(var k=0;k<3;k++)if(rnd(i*31+r*7+k)>.45)rect(bx+8*u+k*bw*.2,hz-bh+10*u+r*26*u,bw*.1,12*u,'#fde047')}gnd('#475569','#1e293b');c.setLineDash([40*u,30*u]);c.strokeStyle='#e2e8f0';c.lineWidth=4*u;c.beginPath();c.moveTo(0,hz+(H-hz)*.55);c.lineTo(W,hz+(H-hz)*.55);c.stroke();c.setLineDash([]);break;
 case'forest':skyG('#a7f3d0','#ecfccb');for(var i=0;i<10;i++){var x=((i*W/7)+sx*.35)%(W+200)-60,s=.8+rnd(i)*.7;rect(x-8*u*s,hz-120*u*s,16*u*s,120*u*s,'#78350f');circ(x,hz-150*u*s,70*u*s,i%2?'#15803d':'#166534');circ(x-40*u*s,hz-110*u*s,50*u*s,'#16a34a');circ(x+40*u*s,hz-110*u*s,50*u*s,'#16a34a')}gnd('#16a34a','#14532d');break;
 case'desert':skyG('#fdba74','#fef3c7');circ(W*.7,H*.2,60*u,'#fde047');c.fillStyle='#fbbf24';c.beginPath();c.ellipse(W*.3,hz,W*.5,80*u,0,Math.PI,0,true);c.fill();c.fillStyle='#f59e0b';c.beginPath();c.ellipse(W*.85,hz,W*.4,60*u,0,Math.PI,0,true);c.fill();gnd('#fbbf24','#d97706');rect(W*.12,hz-70*u,14*u,70*u,'#15803d');rect(W*.12-22*u,hz-52*u,22*u,10*u,'#15803d');rect(W*.12-22*u,hz-64*u,10*u,16*u,'#15803d');break;
 case'beach':skyG('#38bdf8','#bae6fd');circ(W*.2,H*.15,48*u,'#fde047');cloud(((t*14+sx*.3)%(W+300))-100,H*.12,u);rect(0,hz-60*u,W,60*u,'#0ea5e9');c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=3*u;for(var i=0;i<8;i++){c.beginPath();c.arc(((i*W/6+t*30)%(W+100))-30,hz-30*u+(i%3)*14*u,18*u,Math.PI*1.1,Math.PI*1.9);c.stroke()}gnd('#fde68a','#fcd34d');rect(W*.82,hz-130*u,10*u,130*u,'#92400e');for(var k=0;k<5;k++){c.fillStyle='#16a34a';c.beginPath();c.ellipse(W*.82+5*u+(k-2)*28*u,hz-130*u+Math.abs(k-2)*10*u,36*u,8*u,(k-2)*.5,0,7);c.fill()}break;
 case'space':g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#020617');g.addColorStop(1,'#312e81');c.fillStyle=g;c.fillRect(0,0,W,H);stars(120,1);circ(W*.75,H*.25,90*u,'#f97316');circ(W*.75-20*u,H*.25-15*u,22*u,'#fdba74');c.strokeStyle='#fde68a88';c.lineWidth=6*u;c.beginPath();c.ellipse(W*.75,H*.25,140*u,26*u,-.3,0,7);c.stroke();circ(W*.18,H*.2,28*u,'#60a5fa');gnd('#475569','#1e293b');circ(W*.3,hz+40*u,28*u,'#33415588');circ(W*.7,hz+70*u,40*u,'#33415588');break;
 case'studio':skyG('#cbd5e1','#f1f5f9');gnd('#f1f5f9','#cbd5e1');break;
 case'snow':skyG('#93c5fd','#eff6ff');tri(W*.25,hz,W*.7,H*.5,'#cbd5e1');tri(W*.25,hz-H*.5+H*.12,W*.2,H*.12,'#fff');tri(W*.7,hz,W*.6,H*.4,'#94a3b8');tri(W*.7,hz-H*.4+H*.1,W*.17,H*.1,'#fff');for(var i=0;i<70;i++)circ((rnd(i)*W+Math.sin(t+i)*20)%W,((rnd(i+9)*H+t*60*(.5+rnd(i)))%H),1.5+rnd(i+3)*3,'rgba(255,255,255,.9)');gnd('#f8fafc','#cbd5e1');break;
 case'classroom':rect(0,0,W,hz,'#fef3c7');rect(W*.18,H*.1,W*.5,H*.34,'#14532d');c.strokeStyle='#92400e';c.lineWidth=8*u;c.strokeRect(W*.18,H*.1,W*.5,H*.34);c.fillStyle='#fff';c.font='700 '+(34*u)+'px Cairo,sans-serif';c.direction='rtl';c.textAlign='center';c.fillText('2 + 2 = 4',W*.43,H*.28);rect(W*.76,H*.12,W*.15,H*.3,'#7dd3fc');gnd('#a16207','#713f12');for(var i=0;i<3;i++){var dx=W*(.14+i*.3);rect(dx,hz+10*u,W*.2,12*u,'#b45309');rect(dx+8*u,hz+22*u,8*u,36*u,'#78350f');rect(dx+W*.2-16*u,hz+22*u,8*u,36*u,'#78350f')}break;
 case'lab':rect(0,0,W,hz,'#e2e8f0');rect(0,hz-30*u,W,30*u,'#cbd5e1');gnd('#94a3b8','#475569');rect(W*.05,hz-110*u,W*.35,110*u,'#475569');for(var i=0;i<4;i++){var bx=W*.08+i*W*.08;rect(bx,hz-170*u,22*u,60*u,['#22c55e','#ef4444','#3b82f6','#a855f7'][i]);rect(bx+6*u,hz-190*u,10*u,20*u,'#e2e8f0')}rect(W*.6,H*.15,W*.3,H*.28,'#0f172a');c.strokeStyle='#22d3ee';c.lineWidth=3*u;c.beginPath();for(var x=0;x<W*.3;x+=8){var y=H*.29+Math.sin(x*.07+t*3)*28*u;x?c.lineTo(W*.6+x,y):c.moveTo(W*.6,y)}c.stroke();break;
 case'castle':skyG('#7dd3fc','#fef9c3');cloud(((t*10)%(W+300))-100,H*.12,u);rect(W*.2,hz-H*.38,W*.6,H*.38,'#9ca3af');for(var i=0;i<9;i++)rect(W*.2+i*W*.6/9,hz-H*.38-18*u,W*.6/18,18*u,'#9ca3af');[W*.2,W*.8-W*.1].forEach(function(x){rect(x,hz-H*.55,W*.1,H*.55,'#6b7280');tri(x+W*.05,hz-H*.55,W*.13,H*.14,'#dc2626')});rect(W*.45,hz-H*.2,W*.1,H*.2,'#44403c');circ(W*.5,hz-H*.2,W*.05,'#44403c');gnd('#4ade80','#166534');break;
 case'underwater':g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#38bdf8');g.addColorStop(1,'#0c4a6e');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.12)';for(var i=0;i<4;i++){c.beginPath();c.moveTo(W*(.1+i*.25),0);c.lineTo(W*(.2+i*.25),0);c.lineTo(W*(.35+i*.25),hz);c.lineTo(W*(.1+i*.25),hz);c.fill()}for(var i=0;i<30;i++)circ(rnd(i)*W,(H-((t*40*(.5+rnd(i))+rnd(i+4)*H)%H)),3+rnd(i+2)*7,'rgba(255,255,255,.35)');gnd('#fde68a','#a16207');for(var i=0;i<9;i++){c.strokeStyle=['#f43f5e','#22c55e','#f59e0b'][i%3];c.lineWidth=6*u;c.beginPath();var bx=W*(.05+i*.11);c.moveTo(bx,hz+10*u);c.quadraticCurveTo(bx+Math.sin(t*2+i)*14*u,hz-40*u,bx+Math.sin(t*2+i)*24*u,hz-80*u);c.stroke()}break;
 case'village':skyG('#7dd3fc','#fef3c7');circ(W*.85,H*.15,42*u,'#fde047');for(var i=0;i<5;i++){var hx=W*(.04+i*.2),hw=W*.15,hh=H*(.16+rnd(i)*.08);rect(hx,hz-hh,hw,hh,'#e7c98f');rect(hx,hz-hh,hw,10*u,'#c08a4a');rect(hx+hw*.38,hz-hh*.55,hw*.24,hh*.55,'#7c2d12');c.fillStyle='#7c2d12';c.beginPath();c.arc(hx+hw*.5,hz-hh*.55,hw*.12,Math.PI,0);c.fill();rect(hx+hw*.1,hz-hh*.8,hw*.18,hh*.2,'#38bdf8')}c.fillStyle='#16a34a';for(var i=0;i<3;i++){rect(W*(.1+i*.35),hz-100*u,8*u,100*u,'#78350f');circ(W*(.1+i*.35)+4*u,hz-110*u,34*u,'#15803d')}gnd('#d6a85f','#a16207');break;
 case'kitchen':rect(0,0,W,hz,'#f1f5f9');for(var x=0;x<W;x+=60*u)for(var y=0;y<hz;y+=60*u)if(((x/(60*u)|0)+(y/(60*u)|0))%2)rect(x,y,60*u,60*u,'#e2e8f0');rect(0,hz-110*u,W*.45,110*u,'#a16207');rect(0,hz-120*u,W*.45,14*u,'#e5e7eb');rect(W*.55,H*.12,W*.3,H*.12,'#a16207');rect(W*.55,H*.12,W*.3,8*u,'#78350f');circ(W*.7,hz-50*u,28*u,'#94a3b8');rect(W*.62,hz-70*u,W*.16,70*u,'#cbd5e1');gnd('#fef3c7','#d6d3d1');break;
 case'mosque':skyG('#fcd34d','#fff7ed');circ(W*.8,H*.2,40*u,'#fff');var cx0=W*.45;rect(cx0-W*.14,hz-H*.22,W*.28,H*.22,'#e7d3a7');c.fillStyle='#14b8a6';c.beginPath();c.arc(cx0,hz-H*.22,W*.11,Math.PI,0);c.fill();rect(cx0-2*u,hz-H*.22-W*.11-30*u,4*u,30*u,'#fbbf24');[cx0-W*.22,cx0+W*.22].forEach(function(x){rect(x-12*u,hz-H*.45,24*u,H*.45,'#d6b985');tri(x,hz-H*.45,36*u,60*u,'#14b8a6');circ(x,hz-H*.45-66*u,6*u,'#fbbf24')});c.fillStyle='#78350f';c.beginPath();c.arc(cx0,hz,W*.04,Math.PI,0);c.fill();gnd('#e7d3a7','#a8895a');break;
 case'cyber':g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#0f0a2e');g.addColorStop(1,'#7e22ce');c.fillStyle=g;c.fillRect(0,0,W,hz+1);stars(40,.8);for(var i=0;i<12;i++){var bw=W/12,bh=H*(.2+rnd(i)*.4),bx=i*bw+sx*.2;rect(bx,hz-bh,bw*.8,bh,'#1e1b4b');for(var r=0;r<bh/(24*u);r++)if(rnd(i*13+r)>.4)rect(bx+8*u,hz-bh+8*u+r*24*u,bw*.6,6*u,['#22d3ee','#f472b6','#a3e635'][(i+r)%3])}gnd('#1e1b4b','#020617');c.strokeStyle='#22d3ee66';c.lineWidth=2*u;for(var i=-10;i<=10;i++){c.beginPath();c.moveTo(W/2+i*20*u,hz);c.lineTo(W/2+i*140*u,H);c.stroke()}for(var j=1;j<7;j++){c.beginPath();c.moveTo(0,hz+Math.pow(j/7,2)*(H-hz));c.lineTo(W,hz+Math.pow(j/7,2)*(H-hz));c.stroke()}break;
 default:if(A.BG_EXT&&A.BG_EXT[id])A.BG_EXT[id](c,W,H,hz,t,sx,u,{skyG:skyG,gnd:gnd,circ:circ,rect:rect,cloud:cloud,stars:stars,tri:tri});else{skyG('#cbd5e1','#f1f5f9');gnd('#f1f5f9','#cbd5e1')}}
 if(A.bgPost)A.bgPost(c,id,W,H,hz,t,u);
}
/* ---------- الرسم ---------- */
A.handles=[];A.lastProj=null;
function wrapText(c,text,maxw){var words=String(text).split(/\s+/),lines=[],cur='';words.forEach(function(w){var tt=cur?cur+' '+w:w;if(c.measureText(tt).width>maxw&&cur){lines.push(cur);cur=w}else cur=tt});lines.push(cur);return lines}
function bubble(c,x,y,text,fs,W,col){c.save();c.font='700 '+fs+'px Tajawal,Cairo,sans-serif';c.direction=/[\u0590-\u08FF]/.test(text)?'rtl':'ltr';c.textAlign='center';c.textBaseline='middle';var lines=wrapText(c,text,W*(W<c.canvas.height*1.1?.55:.3)),lw=0;lines.forEach(function(l){lw=Math.max(lw,c.measureText(l).width)});
 var bw=lw+fs*1.4,bh=lines.length*fs*1.35+fs*.9,bx=cl(x-bw/2,8,W-bw-8),by=Math.max(8,y-bh-fs*.8);
 c.fillStyle='#fff';c.strokeStyle=col||'#0f172a';c.lineWidth=Math.max(2,fs*.1);c.beginPath();if(c.roundRect)c.roundRect(bx,by,bw,bh,fs*.6);else c.rect(bx,by,bw,bh);c.fill();c.stroke();
 var tx=cl(x,bx+fs,bx+bw-fs);c.beginPath();c.moveTo(tx-fs*.4,by+bh-1);c.lineTo(x,Math.max(y,by+bh+fs*.3));c.lineTo(tx+fs*.4,by+bh-1);c.fillStyle='#fff';c.fill();c.beginPath();c.moveTo(tx-fs*.4,by+bh);c.lineTo(x,Math.max(y,by+bh+fs*.3));c.lineTo(tx+fs*.4,by+bh);c.stroke();
 c.fillStyle='#0f172a';lines.forEach(function(l,i){c.fillText(l,bx+bw/2,by+fs*.45+(i+.5)*fs*1.35)});c.restore()}
function colOf(ch,k){return k==='hair'?ch.hairC:k==='acc'?ch.accC:k==='earC'?(ch.earC||ch.skin):ch[k]||'#888'}
A.draw=function(c,P,t,o){o=o||{};var W=P.w,H=P.h,mode=P.mode,flat=mode!=='3d',u=H/720,cam=A.camAt(P,t),PR=mkProj(cam,W,H,mode);A.lastProj=PR;A.handles=[];
 A._cur=P;c.save();c.clearRect(0,0,W,H);c.lineJoin='round';var sh=A.shake?A.shake(P,t):null;if(sh)c.translate(sh[0],sh[1]);
 var hz;if(flat)hz=PR([cam.tx,0,cam.tz||0])[1];else{hz=PR([cam.tx,0,-9000])[1];hz=Math.min(Math.max(hz,H*.3),H*.62)}
 var bgid=P.bg;(P.bgs||[]).forEach(function(b){if(t>=b.t)bgid=b.id});
 if(!o.transparent){bgdraw(c,bgid,W,H,hz,t,-cam.tx*PR.z0);
  if(!flat&&P.floor!==false){var gc=(A.BGS.filter(function(b){return b[0]===bgid})[0]||[0,0,'#94a3b8'])[2],fc=[[-3500,-9000],[3500,-9000],[3500,1200],[-3500,1200]].map(function(q){return PR([q[0],0,q[1]])});var fg=c.createLinearGradient(0,hz,0,H);fg.addColorStop(0,'rgba(0,0,0,0)');fg.addColorStop(1,'rgba(0,0,0,.22)');c.fillStyle=gc;c.fillRect(0,hz,W,H-hz);c.fillStyle=fg;c.fillRect(0,hz,W,H-hz);c.save();c.beginPath();c.rect(0,hz,W,H-hz);c.clip();
   if(P.grid!==false){c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=1;c.beginPath();for(var g=-800;g<=800;g+=100){var a=PR([g,0,-700]),b=PR([g,0,500]);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}for(var z=-700;z<=500;z+=100){var a2=PR([-800,0,z]),b2=PR([800,0,z]);c.moveTo(a2[0],a2[1]);c.lineTo(b2[0],b2[1])}c.stroke()}c.restore()}}
 var items=[],heads={},seq=0;
 function drawAct(ac,ai,alpha,tt){var ch=ac.ch,sk=A.skel(ch),pose=A.livePose(P,ac,tt),f=A.fk(sk,pose),hr=sk.hr,sp=sk.sp,flatc=flat,ol=Math.max(1.4,2.2*u),olc=ch.outline||'#1e1b2e';
  var hp=PR([pose.p[0],0,pose.p[2]]);if(alpha>=1){var s=Math.max(.35,1-pose.p[1]/160);c.fillStyle='rgba(0,0,0,'+(.26*s)+')';c.beginPath();c.ellipse(hp[0],hp[1],34*hp[3]*s,(flat?8:13)*hp[3]*s,0,0,7);c.fill()}
  function sph(p,r,col,sh){if(flatc){var R0=r*p[3];c.fillStyle=col;c.strokeStyle=olc;c.lineWidth=ol;c.beginPath();c.arc(p[0],p[1],R0,0,7);c.fill();if(R0>7){var sg=c.createRadialGradient(p[0]-.3*R0,p[1]-.35*R0,R0*.1,p[0],p[1],R0);sg.addColorStop(0,'rgba(255,255,255,.28)');sg.addColorStop(.55,'rgba(255,255,255,0)');sg.addColorStop(1,'rgba(0,0,0,.2)');c.fillStyle=sg;c.fill()}c.stroke()}else{var R=r*p[3],g=c.createRadialGradient(p[0]-.35*R,p[1]-.4*R,R*.1,p[0],p[1],R);g.addColorStop(0,shade(col,.55));g.addColorStop(.4,col);g.addColorStop(1,shade(col,-.55));c.fillStyle=g;c.beginPath();c.arc(p[0],p[1],R,0,7);c.fill()}}
  function cap(pa,pb,r,col){var rr=r*(pa[3]+pb[3])/2;if(flatc){c.lineCap='round';c.strokeStyle=olc;c.lineWidth=2*rr+ol*2;c.beginPath();c.moveTo(pa[0],pa[1]);c.lineTo(pb[0],pb[1]);c.stroke();c.strokeStyle=col;c.lineWidth=2*rr;c.stroke();if(rr>5){c.strokeStyle='rgba(255,255,255,.2)';c.lineWidth=rr*.55;c.beginPath();c.moveTo(pa[0]-rr*.3,pa[1]-rr*.3);c.lineTo(pb[0]-rr*.3,pb[1]-rr*.3);c.stroke();c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=rr*.5;c.beginPath();c.moveTo(pa[0]+rr*.55,pa[1]+rr*.4);c.lineTo(pb[0]+rr*.55,pb[1]+rr*.4);c.stroke()}}
   else{var dx=pb[0]-pa[0],dy=pb[1]-pa[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;if(nx*-.6+ny*-.8<0){nx=-nx;ny=-ny}var mx=(pa[0]+pb[0])/2,my=(pa[1]+pb[1])/2,g=c.createLinearGradient(mx+nx*rr,my+ny*rr,mx-nx*rr,my-ny*rr);g.addColorStop(0,shade(col,.45));g.addColorStop(.4,col);g.addColorStop(1,shade(col,-.5));c.lineCap='round';c.strokeStyle=g;c.lineWidth=2*rr;c.beginPath();c.moveTo(pa[0],pa[1]);c.lineTo(pb[0],pb[1]);c.stroke();if(rr>4){c.strokeStyle='rgba(255,246,225,.30)';c.lineWidth=rr*.32;c.beginPath();c.moveTo(pa[0]+nx*rr*.55,pa[1]+ny*rr*.55);c.lineTo(pb[0]+nx*rr*.55,pb[1]+ny*rr*.55);c.stroke();c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=rr*.2;c.beginPath();c.moveTo(pa[0]+nx*rr*.2,pa[1]+ny*rr*.2);c.lineTo(pb[0]+nx*rr*.2,pb[1]+ny*rr*.2);c.stroke()}}}
  function capT(pa,pb,r,col,tp){var ra=r*pa[3],rb=r*tp*pb[3],dx=pb[0]-pa[0],dy=pb[1]-pa[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;function poly(){c.beginPath();c.moveTo(pa[0]+nx*ra,pa[1]+ny*ra);c.lineTo(pb[0]+nx*rb,pb[1]+ny*rb);c.lineTo(pb[0]-nx*rb,pb[1]-ny*rb);c.lineTo(pa[0]-nx*ra,pa[1]-ny*ra);c.closePath()}
   var fillS=col;if(!flatc){var mx=(pa[0]+pb[0])/2,my=(pa[1]+pb[1])/2,rr=(ra+rb)/2,gg=c.createLinearGradient(mx-nx*rr,my-ny*rr,mx+nx*rr,my+ny*rr);gg.addColorStop(0,shade(col,-.4));gg.addColorStop(.55,col);gg.addColorStop(1,shade(col,.35));fillS=gg}
   if(flatc){c.strokeStyle=olc;c.lineWidth=2*ol;c.lineJoin='round';poly();c.stroke();c.beginPath();c.arc(pa[0],pa[1],ra,0,7);c.stroke();c.beginPath();c.arc(pb[0],pb[1],rb,0,7);c.stroke()}
   c.fillStyle=flatc?col:fillS;poly();c.fill();c.fillStyle=col;c.beginPath();c.arc(pa[0],pa[1],ra,0,7);c.fill();c.beginPath();c.arc(pb[0],pb[1],rb,0,7);c.fill();
   if(flatc&&ra>5){c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=ra*.5;c.beginPath();c.moveTo(pa[0]+nx*ra*.4,pa[1]+ny*ra*.4);c.lineTo(pb[0]+nx*rb*.4,pb[1]+ny*rb*.4);c.stroke()}}
  function push(z,fn){items.push({z:z,s:seq++,fn:fn})}
  function w3(i,x,y,z){return ad(f[i].o,mv(f[i].R,[x,y,z]))}
  var hi=0;sk.forEach(function(b,i){if(b.n==='head')hi=i});
  var hc=ad(f[hi].o,mv(f[hi].R,[0,hr,0])),HR=f[hi].R;heads[ac.id]=PR([hc[0],hc[1]+hr*1.25,hc[2]]);
  function hl(x,y,z){return ad(hc,mv(HR,[x*hr,y*hr,z*hr]))}
  sk.forEach(function(b,i){var col=colOf(ch,b.c),pa=PR(f[i].o),pb=PR(f[i].e),mid=(pa[2]+pb[2])/2;if(ch.dress&&/^(th|sh)[LR]$/.test(b.n))col=ch.legC||colOf(ch,'skin');
   if(b.n==='hip'){push(pa[2],function(){sph(pa,b.r,col)});return}
   if(b.n==='head'){var pc=PR(hc);push(pc[2],function(){sph(pc,hr,colOf(ch,'skin'));(A.faceHook&&A.faceHook(c,PR,hc,HR,hr,pose,ch,sp,flat,u,ol,olc))||faceDraw(c,PR,hc,HR,hr,pose,ch,sp,flat,u,ol,olc)});return}
   if(b.ear){var pe=PR(f[i].e);push(mid-.5,function(){cap(pa,pb,b.r,col);if(flat)cap(PR(ad(f[i].o,mv(f[i].R,[0,b.len*.12,.05*hr]))),PR(ad(f[i].o,mv(f[i].R,[0,b.len*.85,.05*hr]))),b.r*.45,'#f9a8d4')})}
   else if(ch.real&&/^(ua|fa|th|sh)[LR]$/.test(b.n)){push(mid,function(){capT(pa,pb,b.r,col,b.n[0]==='f'||b.n[0]==='s'?.7:.82)})}
   else if(sp==='skeleton'&&/^(ua|fa|th|sh|sp|ch|ne)/.test(b.n)){push(mid,function(){capT(pa,pb,b.r*.55,'#f1f5f9',1)})}
   else push(mid,function(){cap(pa,pb,b.r,col);if(b.ball)sph(pb,b.ball,colOf(ch,'acc'))});
   if(b.hand)push(pb[2]+.1,function(){sph(pb,b.r*1.2,col)});
   if(b.n==='uaL'||b.n==='uaR')push(pa[2]+.1,function(){sph(pa,b.r*1.05,col)});
  });
  /* شعر وإكسسوارات */
  var hcol=ch.hairC,hs=ch.hair||'short',acc=ch.ac||'none',ac2=ch.accC,animal=sp==='cat'||sp==='bunny'||sp==='robot'||sp==='alien'||sp==='bear'||sp==='panda'||sp==='dog'||sp==='skeleton';
  function hsph(x,y,z,r,col,bias){var p=PR(hl(x,y,z));push(p[2]+(bias||0),function(){sph(p,r*hr,col)})}
  function hcap(x1,y1,z1,x2,y2,z2,r,col,bias){var a=PR(hl(x1,y1,z1)),b=PR(hl(x2,y2,z2));push((a[2]+b[2])/2+(bias||0),function(){cap(a,b,r*hr,col)})}
  if(sp==='human'&&!ch.photo){hsph(-1,-.02,.05,.21,colOf(ch,'skin'),-1.5);hsph(1,-.02,.05,.21,colOf(ch,'skin'),-1.5)}
  if(sp==='skeleton'){var rci=0;sk.forEach(function(b,i){if(b.n==='chest')rci=i});var rc=f[rci];for(var rb2=0;rb2<5;rb2++){var ry2=3+rb2*5,wd=(14-Math.abs(rb2-1.5)*1.6)*(ch.g||1),ra2=PR(ad(rc.o,mv(rc.R,[-wd,ry2,5]))),rb3=PR(ad(rc.o,mv(rc.R,[wd,ry2,5])));(function(a,b2){push((a[2]+b2[2])/2+.5,function(){c.strokeStyle='#f8fafc';c.lineWidth=Math.max(2,3.4*a[3]);c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo((a[0]+b2[0])/2,(a[1]+b2[1])/2+4*a[3],b2[0],b2[1]);c.stroke();c.strokeStyle='#94a3b8';c.lineWidth=Math.max(1,1.2*a[3]);c.stroke()})})(ra2,rb3)}}
  if(ch.cape){var ci=0;sk.forEach(function(b,i){if(b.n==='chest')ci=i});var cs=f[ci],cg2=ch.g||1,ch2=ch.h||1,base=ad(cs.o,mv(cs.R,[0,sk[ci].len*.9,0])),sw=Math.sin(tt*4)*7+Math.sin(tt*2.3)*4,bk=function(x,y,zz){return ad(base,ad(mv(cs.R,[x,0,zz]),[0,y,0]))},cp=[bk(-17*cg2,0,-8),bk(17*cg2,0,-8),bk(26*cg2,-88*ch2,-24+sw),bk(-26*cg2,-88*ch2,-24+sw)].map(function(q){return PR(q)});push(Math.min(cp[0][2],cp[1][2])-4,function(){c.beginPath();cp.forEach(function(q,i){i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();c.fillStyle=ch.capeC||'#dc2626';c.fill();c.strokeStyle=olc;c.lineWidth=ol;c.lineJoin='round';c.stroke()})}
  var hpi=0;sk.forEach(function(b,i){if(b.n==='hip')hpi=i});if(sp==='human'||sp==='robot'){var cg=ch.g||1,hb0=PR(ad(f[hpi].o,mv(f[hpi].R,[-11.5*cg,9,0]))),hb1=PR(ad(f[hpi].o,mv(f[hpi].R,[11.5*cg,9,0]))),hbc=PR(ad(f[hpi].o,mv(f[hpi].R,[0,9,12.5*cg])));push((hb0[2]+hb1[2])/2-.2,function(){cap(hb0,hb1,3.3*hb0[3]/hb0[3],'#1f2937')});push(hbc[2]+.3,function(){sph(hbc,3.6,'#facc15')})}
  if(ch.dress&&sp==='human'){(function(){var tl=0,trr=0,cgd=ch.g||1,hH=f[hpi];sk.forEach(function(b,i){if(b.n==='thL')tl=i;if(b.n==='thR')trr=i});
   var wl=PR(ad(hH.o,mv(hH.R,[-11*cgd,7,1]))),wr=PR(ad(hH.o,mv(hH.R,[11*cgd,7,1])));
   function hem(i){var a0=f[i].o,b0=f[i].e;return PR([a0[0]+(b0[0]-a0[0])*.74,a0[1]+(b0[1]-a0[1])*.74,a0[2]+(b0[2]-a0[2])*.74])}
   var h1=hem(tl),h2=hem(trr);if(h1[0]>h2[0]){var tq=h1;h1=h2;h2=tq}if(wl[0]>wr[0]){var tw=wl;wl=wr;wr=tw}
   var fl=15*cgd*(h1[3]+h2[3])/2,mx=(h1[0]+h2[0])/2,my=Math.max(h1[1],h2[1])+3*h1[3];
   var zz=(wl[2]+wr[2])/2+.7,dc=ch.dress;
   push(zz,function(){c.save();var g=c.createLinearGradient(0,wl[1],0,my);g.addColorStop(0,shade(dc,.25));g.addColorStop(1,shade(dc,-.18));c.fillStyle=g;c.strokeStyle=olc;c.lineWidth=flat?ol:0;c.lineJoin='round';c.beginPath();c.moveTo(wl[0]-3*wl[3],wl[1]);c.lineTo(h1[0]-fl,h1[1]+2*h1[3]);c.quadraticCurveTo(mx,my+7*h1[3],h2[0]+fl,h2[1]+2*h2[3]);c.lineTo(wr[0]+3*wr[3],wr[1]);c.closePath();c.fill();if(flat)c.stroke();
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=Math.max(2,3.2*h1[3]);c.beginPath();c.moveTo(h1[0]-fl*.98,h1[1]+4*h1[3]);c.quadraticCurveTo(mx,my+9*h1[3],h2[0]+fl*.98,h2[1]+4*h2[3]);c.stroke();
    c.strokeStyle='rgba(0,0,0,.12)';c.lineWidth=Math.max(1,1.6*h1[3]);for(var q=1;q<6;q++){var xt=wl[0]+(wr[0]-wl[0])*q/6,xb=h1[0]-fl+(h2[0]-h1[0]+2*fl)*q/6;c.beginPath();c.moveTo(xt,wl[1]+3*wl[3]);c.lineTo(xb,my);c.stroke()}
    c.fillStyle=shade(dc,-.35);c.fillRect(Math.min(wl[0],wr[0])-2*wl[3],wl[1]-1.5*wl[3],Math.abs(wr[0]-wl[0])+4*wl[3],5*wl[3]);c.restore()})})()}
  function fringe(base,wave){var lo=[],hi=[],n=14;for(var i=0;i<=n;i++){var x=-1+2*i/n,x2=x*.99,ye=Math.min(.985,base+wave*Math.sin(i*1.9+1.3)+Math.abs(x)*.12),zz=Math.sqrt(Math.max(.0004,1-x2*x2-ye*ye))*1.015;lo.push(PR(hl(x2,ye,zz)));var yt=Math.sqrt(Math.max(.0004,1-x2*x2))*1.03;hi.push(PR(hl(x2,yt,-.06)))}var pz=lo[7][2]+.6;push(pz,function(){c.beginPath();lo.forEach(function(q,i){i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});for(var j=hi.length-1;j>=0;j--)c.lineTo(hi[j][0],hi[j][1]);c.closePath();c.fillStyle=hcol;c.fill();if(flatc){c.strokeStyle=olc;c.lineWidth=ol;c.lineJoin='round';c.stroke()}else{var gr=c.createLinearGradient(0,hi[7][1],0,lo[7][1]);gr.addColorStop(0,shade(hcol,.3));gr.addColorStop(1,shade(hcol,-.35));c.fillStyle=gr;c.fill()}})}
  if(!animal&&hs!=='bald'){
   if(hs==='afro')hsph(0,.35,-.1,1.38,hcol,-3);else{hsph(0,.22,-.24,1.07,hcol,-3);fringe(hs==='long'?.46:hs==='spiky'?.62:.55,hs==='spiky'?.14:.09)}
   if(hs==='long'){hcap(-.85,.1,-.15,-.92,-1.3,-.3,.3,hcol,-2);hcap(.85,.1,-.15,.92,-1.3,-.3,.3,hcol,-2)}
   if(hs==='ponytail')hcap(0,.2,-.95,0,-.9,-1.4,.28,hcol,-2);
   if(hs==='bun')hsph(0,1.18,-.1,.42,hcol,.2);
   if(hs==='spiky')for(var k=-3;k<=3;k++)hcap(k*.2,.8,.1,k*.34,1.55,.1-Math.abs(k)*.05,.16,hcol,.4)}
  if(ch.real&&!animal&&hs!=='bald'){var hp0=PR(hl(0,.7,.3));push(hp0[2]+.75,function(){c.lineCap='round';var sc2=hr*hp0[3];for(var q=-6;q<=6;q++){var u2=q/6,a=PR(hl(u2*.25,1.02,.05)),m=PR(hl(u2*.85,.8,.6+(1-Math.abs(u2))*.2)),ye2=.62-Math.abs(u2)*.55,e=PR(hl(u2*.97,ye2,Math.sqrt(Math.max(.01,1-u2*u2*.94-ye2*ye2))));c.strokeStyle=shade(hcol,q%2?.32:-.28);c.globalAlpha=.55;c.lineWidth=Math.max(1,sc2*.035);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(m[0],m[1],e[0],e[1]);c.stroke()}c.globalAlpha=.3;c.strokeStyle=shade(hcol,.75);c.lineWidth=sc2*.16;var h1=PR(hl(-.7,.7,.45)),h2=PR(hl(0,.98,.35)),h3=PR(hl(.7,.7,.45));c.beginPath();c.moveTo(h1[0],h1[1]);c.quadraticCurveTo(h2[0],h2[1]-sc2*.1,h3[0],h3[1]);c.stroke();c.globalAlpha=1;var p1=PR(hl(-.12,.98,.2)),p2=PR(hl(-.32,.55,.75));c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=Math.max(1,sc2*.03);c.beginPath();c.moveTo(p1[0],p1[1]);c.lineTo(p2[0],p2[1]);c.stroke()})}
  if(acc==='cap'){hsph(0,.82,0,.78,ac2,.8);hcap(-.7,.5,1,.7,.5,1,.13,ac2,.9)}
  if(acc==='crown'){for(var k=-2;k<=2;k++)hcap(k*.3,.95,.1,k*.3,1.5-Math.abs(k)*.08,.1,.1,ac2,.8);hcap(-.62,.95,.1,.62,.95,.1,.1,ac2,.8)}
  if(acc==='headphones'){hsph(-1.02,.05,0,.34,ac2,.5);hsph(1.02,.05,0,.34,ac2,.5);hcap(-1,.1,0,-.7,.95,0,.07,ac2,.4);hcap(-.7,.95,0,.7,.95,0,.07,ac2,.4);hcap(.7,.95,0,1,.1,0,.07,ac2,.4)}
  if(acc==='mask'){}
  if(acc==='wizard'){hcap(-.8,.85,0,.8,.85,0,.1,ac2,.7);for(var k=0;k<5;k++){var r=.62-k*.12;hsph(k*.04,1+k*.34,0,r,ac2,.6)}hsph(.2,2.7,0,.12,'#fde047',.2)}
  if(acc==='santa'){hsph(0,.85,0,.82,'#dc2626',.7);hcap(-.8,.78,0,.8,.78,0,.17,'#fff',.7);hsph(.7,1.35,0,.2,'#fff',.7)}
  if(acc==='tophat'){hcap(-.85,.88,0,.85,.88,0,.08,ac2,.6);hcap(0,.9,0,0,1.8,0,.55,ac2,.7);hcap(-.52,1.05,0,.52,1.05,0,.1,'#dc2626',.4)}
  if(acc==='helmet'){hsph(0,.55,0,1.08,ac2,.8)}
  if(acc==='bow'){hsph(-.42,1.05,.2,.3,ac2,.6);hsph(.42,1.05,.2,.3,ac2,.6);hsph(0,1.05,.25,.17,ac2,.5)}
  if(acc==='halo'){for(var k=0;k<10;k++){var q=k/10*6.283,q2=(k+1)/10*6.283;hcap(Math.cos(q)*.6,1.65,Math.sin(q)*.6,Math.cos(q2)*.6,1.65,Math.sin(q2)*.6,.05,'#fde047',.3)}}
  if(acc==='horns'){hcap(-.5,.85,0,-.8,1.6,0,.13,ac2,.8);hcap(.5,.85,0,.8,1.6,0,.13,ac2,.8)}
  if(acc==='party'){hcap(0,.85,0,0,2,0,.5,ac2,.7);hsph(0,2.05,0,.15,'#fde047',.3)}
  if(acc==='chef'){hcap(0,.9,0,0,1.5,0,.7,'#fff',.8);hsph(0,1.6,0,.75,'#fff',.8);hcap(-.8,.9,0,.8,.9,0,.1,'#fff',.7)}
  if(acc==='grad'){hcap(-1,.95,0,1,.95,0,.07,ac2,.6);hcap(0,.95,-1,0,.95,1,.07,ac2,.6);hcap(-1,.95,-1,1,.95,-1,.06,ac2,.6);hcap(-1,.95,1,1,.95,1,.06,ac2,.6);hcap(-1,.95,-1,-1,.95,1,.06,ac2,.6);hcap(1,.95,-1,1,.95,1,.06,ac2,.6);hcap(1,.95,0,1.2,.4,0,.05,'#fde047',.3)}
  if(acc==='cowboy'){hcap(-1.3,.85,0,1.3,.85,0,.1,ac2,.7);hcap(0,.9,0,0,1.3,0,.55,ac2,.7)}
  if(acc==='antenna'){hcap(0,.9,0,0,1.6,0,.04,'#94a3b8',.5);hsph(0,1.7,0,.15,'#ef4444',.3)}
  if(acc==='flower'){hsph(.5,.95,.4,.2,'#f472b6',.5);hsph(.5,.95,.5,.1,'#fde047',.3)}
  var tt0=A.skel(ch);void tt0;
 }
 var sel=o.selA;
 if(o.onion&&!o.exporting){var dt=.25;P.actors.forEach(function(ac,ai){if(ac.vis===false||ac.id!==sel)return;[-dt,dt].forEach(function(d){if(t+d<0||t+d>P.dur)return;c.globalAlpha=.18;var save=items;items=[];seq=0;drawAct(ac,ai,.18,t+d);items.sort(function(a,b){return a.z-b.z||a.s-b.s});items.forEach(function(it){it.fn()});items=save;c.globalAlpha=1})})}
 P.actors.forEach(function(ac,ai){if(ac.vis===false)return;drawAct(ac,ai,1,t)});
 if(A.propHook)A.propHook(c,P,t,PR,function(z,fn){items.push({z:z,s:seq++,fn:fn})},flat,u,o);
 items.sort(function(a,b){return a.z-b.z||a.s-b.s});items.forEach(function(it){it.fn()});
 /* الحوار */
 var fs=Math.round(27*Math.min(u,W/1280*1.45));P.caps.forEach(function(cp){if(t<cp.t0||t>=cp.t1)return;if(cp.a===-1){if(A.titleDraw)A.titleDraw(c,cp,t,W,H,u);return}if(cp.a==null){c.save();c.font='700 '+Math.round(fs*1.1)+'px Tajawal,Cairo,sans-serif';c.direction='rtl';c.textAlign='center';c.textBaseline='middle';var lines=wrapText(c,cp.text,W*.8),bh=lines.length*fs*1.5+fs*.6;c.fillStyle='rgba(15,23,42,.62)';c.fillRect(0,H-bh-14*u,W,bh+14*u);c.fillStyle='#fff';lines.forEach(function(l,i){c.fillText(l,W/2,H-bh-14*u+fs*.5+(i+.7)*fs*1.5)});c.restore();return}
  var hp=heads[cp.a];if(hp)bubble(c,hp[0],hp[1]-8*u,cp.text,fs,W)});
 if(A.fxHook)A.fxHook(c,P,t,W,H,u,o);
 /* مقابض التحكم */
 if(o.handles){P.actors.forEach(function(ac,ai){if(ac.vis===false)return;var sk=A.skel(ac.ch),pose=A.livePose(P,ac,t),f=A.fk(sk,pose),isSel=ac.id===sel;sk.forEach(function(b,i){var p=PR(b.n==='hip'?f[i].o:f[i].e);if(b.n==='hip'||b.len>1){A.handles.push({ai:ai,bi:i,x:p[0],y:p[1],r:isSel?9:6})}});
   if(isSel){sk.forEach(function(b,i){if(b.pi<0)return;var a=PR(f[i].o),e=PR(f[i].e);c.strokeStyle=b.n===o.selB?'#f59e0b':'rgba(124,58,237,.45)';c.lineWidth=b.n===o.selB?4*u:2*u;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(e[0],e[1]);c.stroke()});
    A.handles.forEach(function(h){if(h.ai!==ai)return;var b=sk[h.bi],on=b.n===o.selB;c.fillStyle=on?'#f59e0b':'#fff';c.strokeStyle=on?'#b45309':'#7c3aed';c.lineWidth=2*u;c.beginPath();c.arc(h.x,h.y,(on?8:5.5)*u,0,7);c.fill();c.stroke()})}})}
 c.restore()};
function faceDraw(c,PR,hc,R,hr,pose,ch,sp,flat,u,ol,olc){
 var fw=PR.view(mv(R,[0,0,1])),fz=fw[2];if(fz<.08)return;var rv=PR.view(mv(R,[1,0,0])),ang=Math.atan2(-rv[1],rv[0]),sc=hr*PR(hc)[3],hair=ch.hairC;
 function L(x,y,z){return PR(ad(hc,mv(R,[x*hr,y*hr,z*hr])))}
 function sf(x,y){return L(x,y,Math.sqrt(Math.max(0,1-x*x-y*y))*1.0)}
 var open=cl(pose.f[0],0,1.3),mo=cl(pose.f[1],0,1),br=cl(pose.f[2],-1,1),sm_=cl(pose.f[3],-1,1),sx=Math.sqrt(fz);
 if(ch.photo&&A.photoFace&&A.photoFace(c,sf,ang,sc,sx,ch,mo,ol,olc))return;
 if(ch.beard&&sp==='human'){var b=sf(0,-.62);c.save();c.translate(b[0],b[1]);c.rotate(ang);c.fillStyle=hair;c.beginPath();c.ellipse(0,0,.62*sc*sx,.4*sc,0,0,7);c.fill();c.restore()}
 var eyeS=ch.eyes||'round',ex=.4,ey=.12,real=!!ch.real&&sp==='human';
 if(sp==='skeleton'){[1,-1].forEach(function(s){var p=sf(s*.4,.15);c.fillStyle='#0f172a';c.beginPath();c.ellipse(p[0],p[1],.27*sc*sx,.3*sc,ang,0,7);c.fill();c.fillStyle='rgba(239,68,68,.8)';c.beginPath();c.arc(p[0]+Math.sin(ang)*0,p[1],.07*sc,0,7);c.fill()});var n0=sf(0,-.12);c.fillStyle='#0f172a';c.beginPath();c.moveTo(n0[0],n0[1]-.08*sc);c.lineTo(n0[0]-.07*sc,n0[1]+.1*sc);c.lineTo(n0[0]+.07*sc,n0[1]+.1*sc);c.fill();var t0=sf(-.4,-.5),t1=sf(.4,-.5);c.strokeStyle='#0f172a';c.lineWidth=Math.max(1.5,.04*sc);c.fillStyle='#f8fafc';c.beginPath();c.moveTo(t0[0],t0[1]);c.lineTo(t1[0],t1[1]);c.lineTo(t1[0],t1[1]+.2*sc);c.lineTo(t0[0],t0[1]+.2*sc);c.closePath();c.fill();c.stroke();for(var tk=1;tk<6;tk++){var tx=t0[0]+(t1[0]-t0[0])*tk/6,ty=t0[1]+(t1[1]-t0[1])*tk/6;c.beginPath();c.moveTo(tx,ty);c.lineTo(tx,ty+.2*sc);c.stroke()}return}
 if(sp==='panda'){[1,-1].forEach(function(s){var p=sf(s*.42,.08);c.save();c.translate(p[0],p[1]);c.rotate(ang+s*.4);c.fillStyle='#111827';c.beginPath();c.ellipse(0,0,.27*sc*sx,.34*sc,0,0,7);c.fill();c.restore()})}
 if(sp==='bear'||sp==='panda'||sp==='dog'){var mz=sf(0,-.3);c.save();c.translate(mz[0],mz[1]);c.rotate(ang);c.fillStyle=sp==='dog'?'#fde7c3':sp==='panda'?'#fff':'#fcd9a0';c.strokeStyle=olc;c.lineWidth=ol*.6;c.beginPath();c.ellipse(0,0,.4*sc*sx,.3*sc,0,0,7);c.fill();c.stroke();c.restore();var nz=sf(0,-.1);c.fillStyle='#1f2937';c.beginPath();c.ellipse(nz[0],nz[1],.12*sc*sx,.08*sc,ang,0,7);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.beginPath();c.arc(nz[0]-.03*sc,nz[1]-.025*sc,.025*sc,0,7);c.fill()}
 if(sp==='robot'){var a=sf(-.62,.12),b=sf(.62,.12);c.save();c.fillStyle='#0f172a';c.strokeStyle=olc;c.lineWidth=ol;c.translate((a[0]+b[0])/2,(a[1]+b[1])/2);c.rotate(ang);var vw=Math.hypot(a[0]-b[0],a[1]-b[1])/2+.15*sc;c.beginPath();if(c.roundRect)c.roundRect(-vw,-.2*sc*Math.max(.25,open),vw*2,.4*sc*Math.max(.25,open),.12*sc);else c.rect(-vw,-.2*sc,vw*2,.4*sc);c.fill();c.stroke();c.fillStyle=colOf(ch,'acc');[-1,1].forEach(function(s){c.beginPath();c.ellipse(s*vw*.5,0,.11*sc*sx,.11*sc*Math.max(.2,open),0,0,7);c.fill()});c.restore()}
 else{[1,-1].forEach(function(s){var p=sf(s*ex,ey);c.save();c.translate(p[0],p[1]);c.rotate(ang);
  var rw=(eyeS==='big'?.29:eyeS==='dot'?.1:eyeS==='cute'?.26:.23)*sc*sx*(real?.8:1),rh=(eyeS==='big'?.34:eyeS==='dot'?.13:eyeS==='cute'?.3:.28)*sc*Math.min(open,1.15)*(real?.72:1);if(sp==='alien'){rw*=1.5;rh*=1.7}
  if(open<.12){c.strokeStyle='#111827';c.lineWidth=Math.max(2,.05*sc);c.beginPath();c.moveTo(-rw,0);c.lineTo(rw,0);c.stroke()}
  else{if(eyeS==='dot'||sp==='alien'){c.fillStyle='#0f172a';c.beginPath();c.ellipse(0,0,rw,rh,0,0,7);c.fill();if(sp==='alien'||eyeS==='cute'){c.fillStyle='#fff';c.beginPath();c.arc(-rw*.3,-rh*.35,rw*.28,0,7);c.fill()}}
   else{c.fillStyle='#fff';c.strokeStyle='#111827';c.lineWidth=Math.max(1.5,.035*sc);c.beginPath();c.ellipse(0,0,rw,rh,0,0,7);c.fill();c.stroke();var pr=Math.min(rw,rh)*.62;var ic=ch.eyeC||(eyeS==='cute'?'#1e3a8a':'#3b2a20');c.fillStyle=ic;c.beginPath();c.ellipse(0,rh*.05,pr*(sp==='cat'?.55:1.08),pr*(eyeS==='cute'?1.12:1.08),0,0,7);c.fill();c.fillStyle='#0b0f1a';c.beginPath();c.ellipse(0,rh*.05,pr*.52*(sp==='cat'?.55:1),pr*.55,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-pr*.35,-pr*.35,pr*.32,0,7);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(pr*.38,pr*.32,pr*.15,0,7);c.fill();if(real){c.strokeStyle='rgba(60,30,20,.55)';c.lineWidth=Math.max(1,.03*sc);c.beginPath();c.ellipse(0,-rh*.35,rw*1.05,rh*1.15,0,Math.PI*1.1,Math.PI*1.9);c.stroke();c.strokeStyle='#0b0f1a';c.lineWidth=Math.max(2,.06*sc);c.beginPath();c.ellipse(0,0,rw,rh,0,Math.PI*1.04,Math.PI*1.96);c.stroke();c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=Math.max(1,.03*sc);c.beginPath();c.arc(0,rh*.05,pr*1.08,0,7);c.stroke()}if(open>.4&&(ch.lash||ch.hair==='long'||ch.hair==='ponytail')&&sp==='human'){c.strokeStyle='#111827';c.lineWidth=Math.max(1.5,.04*sc);c.beginPath();for(var lk=0;lk<3;lk++){var la=-.5-lk*.3;c.moveTo(s*rw*(.65+lk*.12),-rh*(.55-lk*.22));c.lineTo(s*rw*(1.0+lk*.12+.2),-rh*(.8-lk*.22)+lk*.02*sc)}c.stroke()}}
   if(eyeS==='sleepy'){c.fillStyle=colOf(ch,'skin');c.fillRect(-rw*1.1,-rh*1.1,rw*2.2,rh*1.1);c.strokeStyle='#111827';c.lineWidth=Math.max(1.5,.04*sc);c.beginPath();c.moveTo(-rw,0);c.lineTo(rw,0);c.stroke()}}
  c.restore()});
  if(ch.brows!==false){[1,-1].forEach(function(s){var iy=.4+br*.13+(br<0?-.02:0),oy=.4+(br>0?br*.1:Math.abs(br)*.05),a=sf(s*.2,iy),b=sf(s*.6,oy);c.strokeStyle=sp==='human'?shade(hair,-.1):'#1f2937';c.lineWidth=Math.max(2,(real?.1:.07)*sc);c.lineCap='round';c.beginPath();c.moveTo(a[0],a[1]);if(real){var mq=sf(s*.4,Math.max(iy,oy)+.06);c.quadraticCurveTo(mq[0],mq[1],b[0],b[1])}else c.lineTo(b[0],b[1]);c.stroke()})}}
 if(real){var nb=sf(0,.1),nt=sf(0,-.2);var ng=c.createLinearGradient(nb[0],nb[1],nt[0],nt[1]);ng.addColorStop(0,'rgba(0,0,0,0)');ng.addColorStop(1,'rgba(120,60,30,.28)');c.fillStyle=ng;c.beginPath();c.ellipse((nb[0]+nt[0])/2,(nb[1]+nt[1])/2,.1*sc*sx,.17*sc,ang,0,7);c.fill();[1,-1].forEach(function(s){var q=sf(s*.12,-.2);c.fillStyle='rgba(60,25,15,.55)';c.beginPath();c.ellipse(q[0],q[1],.035*sc,.025*sc,ang,0,7);c.fill()});var ck=c.createRadialGradient(0,0,0,0,0,1);void ck;[1,-1].forEach(function(s){var q=sf(s*.55,-.1);c.fillStyle='rgba(0,0,0,.07)';c.beginPath();c.ellipse(q[0],q[1],.18*sc*sx,.3*sc,ang,0,7);c.fill()})}
 if(ch.blush!==false&&!real&&sp!=='robot'&&sp!=='alien'){c.fillStyle='rgba(244,114,182,.35)';[1,-1].forEach(function(s){var p=sf(s*.62,-.2);c.beginPath();c.ellipse(p[0],p[1],.13*sc*sx,.09*sc,ang,0,7);c.fill()})}
 if(sp==='cat'||sp==='bunny'){var n=sf(0,-.1);c.fillStyle='#f472b6';c.beginPath();c.arc(n[0],n[1],.07*sc,0,7);c.fill();if(sp==='cat'){c.strokeStyle='#111827';c.lineWidth=Math.max(1,.02*sc);c.beginPath();[1,-1].forEach(function(s){for(var k=-1;k<=1;k++){var a=L(s*.4,-.2+k*.06,.85),b=L(s*1.15,-.28+k*.2,.65);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1])}});c.stroke()}}
 else if(sp==='human'){var n2=sf(0,-.12);c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=Math.max(1.5,.035*sc);c.beginPath();c.arc(n2[0],n2[1],.06*sc,.2,Math.PI-.2);c.stroke()}
 /* الفم */
 var pts=[],lo=[];for(var i=0;i<=10;i++){var uu=-1+i*.2,x=.3*uu,y=-.46+sm_*.14*(uu*uu-.35);pts.push(sf(x,y));lo.push(sf(x*.95,y-.04-mo*.3*(1-uu*uu)))}
 c.lineCap='round';if(mo>.06){c.fillStyle='#7f1d1d';c.strokeStyle='#111827';c.lineWidth=Math.max(1.5,.035*sc);c.beginPath();pts.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});for(var j=lo.length-1;j>=0;j--)c.lineTo(lo[j][0],lo[j][1]);c.closePath();c.fill();c.stroke()}
 else if(real){var up=[],dn=[];for(var li=0;li<=10;li++){var lu=-1+li*.2,lx=.32*lu,ly=-.46+sm_*.12*(lu*lu-.35);up.push(sf(lx,ly+.04*(1-Math.abs(lu)*.5)));dn.push(sf(lx,ly-.1*(1-lu*lu)))}c.fillStyle='#b4535a';c.strokeStyle='#7f2f36';c.lineWidth=Math.max(1,.025*sc);c.beginPath();up.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});for(var lj=dn.length-1;lj>=0;lj--)c.lineTo(dn[lj][0],dn[lj][1]);c.closePath();c.fill();c.stroke();c.strokeStyle='rgba(60,10,15,.7)';c.beginPath();pts.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.stroke();c.fillStyle='rgba(255,255,255,.22)';var hl2=dn[5];c.beginPath();c.ellipse(hl2[0],hl2[1]+.02*sc,.09*sc*sx,.02*sc,ang,0,7);c.fill()}
 else{c.strokeStyle='#111827';c.lineWidth=Math.max(2,.05*sc);c.beginPath();pts.forEach(function(p,i){i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.stroke()}
 if(mo>.22&&sp!=='robot'){var tp=lo[5];c.fillStyle='#f87171';c.beginPath();c.ellipse(tp[0],tp[1]-.05*sc*mo,.11*sc*sx,.05*sc*Math.min(1,mo*1.4),ang,0,7);c.fill()}
 if(sp==='bunny'&&mo>.06){var t1=sf(0,-.5);c.fillStyle='#fff';c.fillRect(t1[0]-.05*sc,t1[1],.1*sc,.1*sc)}
 /* نظارات / قناع */
 var ac=ch.ac;if(ac==='glasses'||ac==='sunglasses'){c.strokeStyle=ac==='sunglasses'?'#0f172a':colOf(ch,'acc');c.lineWidth=Math.max(2,.06*sc);[1,-1].forEach(function(s){var p=sf(s*ex,ey);c.save();c.translate(p[0],p[1]);c.rotate(ang);c.beginPath();c.ellipse(0,0,.3*sc*sx,.26*sc,0,0,7);if(ac==='sunglasses'){c.fillStyle='rgba(15,23,42,.88)';c.fill()}c.stroke();c.restore()});var a=sf(-.12,.14),b=sf(.12,.14);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
 if(ac==='eyepatch'){var pp=sf(ex,ey);c.save();c.translate(pp[0],pp[1]);c.rotate(ang);c.fillStyle='#111827';c.beginPath();c.ellipse(0,0,.3*sc*sx,.27*sc,0,0,7);c.fill();c.restore();var q1=sf(-ex-.2,ey+.2),q2=sf(ex+.2,ey+.15);c.strokeStyle='#111827';c.lineWidth=Math.max(1.5,.05*sc);c.beginPath();c.moveTo(q1[0],q1[1]);c.lineTo(q2[0],q2[1]);c.stroke()}
 if(ac==='mustache'){var m1=sf(0,-.28);c.save();c.translate(m1[0],m1[1]);c.rotate(ang);c.fillStyle=ch.hairC||'#222';[1,-1].forEach(function(s2){c.beginPath();c.ellipse(s2*.2*sc*sx,0,.24*sc*sx,.1*sc,s2*.3,0,7);c.fill()});c.restore()}
 if(ac==='clown'){var n1=sf(0,-.05);c.save();c.translate(n1[0],n1[1]);c.fillStyle='#ef4444';c.beginPath();c.arc(0,0,.17*sc,0,7);c.fill();c.restore()}
 if(ac==='mask'){var a=sf(0,.14);c.save();c.translate(a[0],a[1]);c.rotate(ang);c.fillStyle=colOf(ch,'acc');c.beginPath();c.ellipse(0,0,.85*sc*sx,.28*sc,0,0,7);c.fill();c.restore();[1,-1].forEach(function(s){var p=sf(s*ex,ey);c.save();c.translate(p[0],p[1]);c.rotate(ang);c.fillStyle='#fff';c.beginPath();c.ellipse(0,0,.2*sc*sx,.15*sc*Math.min(1,open+.2),0,0,7);c.fill();c.restore()})}
}

/* ---------- IK ---------- */
A.ik=function(sk,pose,bi,target,iters){var chain=[],i=bi;while(i>=0&&chain.length<3){if(sk[i].n==='hip')break;chain.push(i);i=sk[i].pi}
 var cols=[];chain.forEach(function(ji,k){var b=sk[ji],lim=A.limOf(b),limb=/^(ua|fa|ha|th|sh|ft)$/.test(b.base),w=k===0&&chain.length>1?.35:(b.base==='chest'||b.base==='spine'||b.base==='neck')?.4:1;[0,1,2].forEach(function(ax){if(limb&&ax===1)return;cols.push({n:b.n,ax:ax,lo:lim[ax][0],hi:lim[ax][1],w:w})})});
 for(var it=0;it<(iters||6);it++){var f=A.fk(sk,pose),E=f[bi].e,err=[target[0]-E[0],target[1]-E[1],target[2]-E[2]];if(Math.hypot(err[0],err[1],err[2])<.4)break;
  var J=cols.map(function(cc){var v=pose.b[cc.n]||(pose.b[cc.n]=[0,0,0]);v[cc.ax]+=1;var e2=A.fk(sk,pose)[bi].e;v[cc.ax]-=1;return[e2[0]-E[0],e2[1]-E[1],e2[2]-E[2]]});
  var M=[[0,0,0],[0,0,0],[0,0,0]],lam=30;J.forEach(function(j,k){var w=cols[k].w*cols[k].w;for(var a=0;a<3;a++)for(var b=0;b<3;b++)M[a][b]+=w*j[a]*j[b]});M[0][0]+=lam;M[1][1]+=lam;M[2][2]+=lam;
  var y=solve3(M,err);if(!y)break;
  J.forEach(function(j,k){var d=(j[0]*y[0]+j[1]*y[1]+j[2]*y[2])*cols[k].w*cols[k].w;d=cl(d,-15,15);var v=pose.b[cols[k].n];v[cols[k].ax]=cl(v[cols[k].ax]+d,cols[k].lo,cols[k].hi)})}
 return pose};
function solve3(M,b){var d=M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);if(Math.abs(d)<1e-9)return null;
 function det(c0,c1,c2){return c0[0]*(c1[1]*c2[2]-c1[2]*c2[1])-c1[0]*(c0[1]*c2[2]-c0[2]*c2[1])+c2[0]*(c0[1]*c1[2]-c0[2]*c1[1])}
 var c=[[M[0][0],M[1][0],M[2][0]],[M[0][1],M[1][1],M[2][1]],[M[0][2],M[1][2],M[2][2]]];return[det(b,c[1],c[2])/d,det(c[0],b,c[2])/d,det(c[0],c[1],b)/d]}

/* ---------- مكتبة الحركات ---------- */
function mk(o){var p=A.defPose();o=o||{};if(o.y)p.p[1]=o.y;if(o.f)p.f=o.f;if(o.b)for(var k in o.b)p.b[k]=o.b[k].slice();return p}
function seq(frames,u){var a=frames[0],b=frames[frames.length-1];if(u>=b[0])return mk(b[1]);for(var i=0;i<frames.length-1;i++){if(u>=frames[i][0]&&u<frames[i+1][0]){var k=sm((u-frames[i][0])/(frames[i+1][0]-frames[i][0]));return lerpPose(mk(frames[i][1]),mk(frames[i+1][1]),k)}}return mk(a[1])}
var S=Math.sin,C=Math.cos,PI2=Math.PI*2;
function B(o){return o}
A.PRESETS=[
{id:'idle',n:'وقوف طبيعي',e:'🧍',dur:3,loop:1,cyc:3.2,f:function(p){var a=p*PI2;return mk({b:{spine:[2*S(a),0,0],head:[0,5*S(a*.5),0],uaL:[0,0,2*S(a)],uaR:[0,0,-2*S(a)]}})}},
{id:'walk',n:'مشي',e:'🚶',dur:4,loop:1,cyc:1.1,spd:140,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:2.2*C(2*a),f:[1,0,0,.5],b:{thL:[28*s,0,0],thR:[-28*s,0,0],shL:[-45*Math.max(0,c)-4,0,0],shR:[-45*Math.max(0,-c)-4,0,0],ftL:[8*c*.5,0,0],ftR:[-8*c*.5,0,0],uaL:[-24*s,0,0],uaR:[24*s,0,0],faL:[20,0,0],faR:[20,0,0],spine:[4,-6*s,0],chest:[0,-5*s,0],hip:[0,6*s,0]}})}},
{id:'run',n:'ركض',e:'🏃',dur:3,loop:1,cyc:.62,spd:400,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:5*Math.abs(S(a)),f:[1,.3,0,.5],b:{thL:[50*s,0,0],thR:[-50*s,0,0],shL:[-100*Math.max(0,c)-10,0,0],shR:[-100*Math.max(0,-c)-10,0,0],uaL:[-48*s,0,0],uaR:[48*s,0,0],faL:[88,0,0],faR:[88,0,0],spine:[10,-8*s,0],chest:[6,-6*s,0],hip:[0,8*s,0],head:[-8,0,0]}})}},
{id:'sneak',n:'تسلّل',e:'🥷',dur:4,loop:1,cyc:1.4,spd:50,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:-12,b:{thL:[40+16*s,0,0],thR:[40-16*s,0,0],shL:[-70-18*Math.max(0,c),0,0],shR:[-70-18*Math.max(0,-c),0,0],spine:[22,0,0],chest:[8,0,0],uaL:[-20*s,0,0],uaR:[20*s,0,0],faL:[50,0,0],faR:[50,0,0],head:[-14,0,0]}})}},
{id:'jump',n:'قفز',e:'🦘',dur:1.2,f:function(u){return seq([[0,{}],[.2,{y:-24,b:{thL:[55,0,0],thR:[55,0,0],shL:[-100,0,0],shR:[-100,0,0],spine:[22,0,0],uaL:[-35,0,0],uaR:[-35,0,0]}}],[.45,{y:64,f:[1,.6,.6,1],b:{thL:[25,0,0],thR:[25,0,0],shL:[-50,0,0],shR:[-50,0,0],uaL:[160,0,20],uaR:[160,0,-20]}}],[.7,{y:0,b:{thL:[10,0,0],thR:[10,0,0],uaL:[60,0,20],uaR:[60,0,-20]}}],[.82,{y:-20,b:{thL:[45,0,0],thR:[45,0,0],shL:[-85,0,0],shR:[-85,0,0],spine:[18,0,0],uaL:[30,0,0],uaR:[30,0,0]}}],[1,{}]],u)}},
{id:'wave',n:'تلويح',e:'👋',dur:2.4,loop:1,cyc:.8,f:function(p){var a=p*PI2;return mk({f:[1,.3,.3,1],b:{uaL:[0,0,140],faL:[18,0,30*S(a)],head:[0,0,5],spine:[0,0,-2]}})}},
{id:'talk',n:'تحدّث بإيماءات',e:'🗣️',dur:3,loop:1,cyc:1.6,f:function(p){var a=p*PI2;return mk({f:[1,.25+.25*Math.abs(S(a*5)),.1,.6],b:{uaL:[50+10*S(a),0,10],faL:[70+25*S(2*a),0,0],haL:[10*S(3*a),0,0],uaR:[20+8*S(a+1),0,-10],faR:[45+15*S(2*a+2),0,0],head:[3*S(2*a),6*S(a),0],spine:[2,2*S(a),0]}})}},
{id:'dance',n:'رقص',e:'💃',dur:4,loop:1,cyc:.9,f:function(p){var a=p*PI2;return mk({y:-4+4*Math.abs(S(a)),f:[1,.4,.3,1],b:{hip:[0,0,8*S(a)],spine:[0,0,-6*S(a)],uaL:[0,0,100+30*S(a)],uaR:[0,0,-(100+30*S(a+Math.PI))],faL:[40,0,0],faR:[40,0,0],thL:[10,0,6*S(a)],thR:[10,0,-6*S(a)],shL:[-20-15*S(2*a),0,0],shR:[-20-15*S(2*a+Math.PI),0,0],head:[0,0,-8*S(a)]}})}},
{id:'clap',n:'تصفيق',e:'👏',dur:2.5,loop:1,cyc:.5,f:function(p){var a=p*PI2;return mk({f:[1,.3,.4,1],b:{uaL:[70,0,-35+20*S(a)],uaR:[70,0,35-20*S(a)],faL:[60,0,0],faR:[60,0,0]}})}},
{id:'celebrate',n:'احتفال',e:'🎉',dur:3,loop:1,cyc:.7,f:function(p){var a=p*PI2;return mk({y:12*Math.abs(S(a/2)),f:[1,1,.6,1],b:{uaL:[0,0,150+10*S(a)],uaR:[0,0,-150-10*S(a)],faL:[20,0,0],faR:[20,0,0],thL:[8,0,0],thR:[8,0,0],shL:[-14,0,0],shR:[-14,0,0]}})}},
{id:'laugh',n:'ضحك',e:'😂',dur:2.5,loop:1,cyc:.9,f:function(p){var a=p*PI2;return mk({f:[.3,1,.2,1],b:{chest:[6*S(a*5),0,0],head:[-12+3*S(a*5),0,0],spine:[-4,0,0],uaL:[40,0,5],uaR:[40,0,-5],faL:[60,0,0],faR:[60,0,0],hip:[0,0,2*S(a*5)]}})}},
{id:'sad',n:'حزن',e:'😢',dur:3,loop:1,cyc:3,f:function(p){var a=p*PI2;return mk({y:-2,f:[.6,0,.5,-1],b:{head:[28+2*S(a),0,0],spine:[14,0,0],chest:[6,0,0],uaL:[8,0,0],uaR:[8,0,0],faL:[10,0,0],faR:[10,0,0],neck:[8,0,0]}})}},
{id:'think',n:'تفكير',e:'🤔',dur:3,loop:1,cyc:3,f:function(p){var a=p*PI2;return mk({f:[1,0,.4,.1],b:{uaL:[65,0,-8],faL:[140,0,0],haL:[-20,0,0],head:[6,-12+4*S(a),9],uaR:[35,0,-25],faR:[75,0,0]}})}},
{id:'point',n:'إشارة',e:'👉',dur:1.8,f:function(u){return seq([[0,{}],[.3,{f:[1,.2,.3,.8],b:{uaL:[85,0,12],faL:[5,0,0],head:[0,-20,0],chest:[0,-10,0]}}],[.75,{f:[1,.2,.3,.8],b:{uaL:[85,0,12],faL:[5,0,0],head:[0,-20,0],chest:[0,-10,0]}}],[1,{}]],u)}},
{id:'bow',n:'انحناء احترام',e:'🙇',dur:2.2,f:function(u){return seq([[0,{}],[.3,{b:{spine:[30,0,0],chest:[15,0,0],head:[18,0,0],uaL:[10,0,0],uaR:[10,0,0]}}],[.7,{b:{spine:[30,0,0],chest:[15,0,0],head:[18,0,0],uaL:[10,0,0],uaR:[10,0,0]}}],[1,{}]],u)}},
{id:'punch',n:'لكمة',e:'🥊',dur:1,f:function(u){return seq([[0,{}],[.22,{b:{uaL:[-25,0,0],faL:[125,0,0],uaR:[50,0,-20],faR:[110,0,0],spine:[0,-28,0],chest:[0,-12,0],thL:[-12,0,0],thR:[18,0,0]}}],[.42,{b:{uaL:[88,0,5],faL:[2,0,0],uaR:[50,0,-20],faR:[110,0,0],spine:[6,26,0],chest:[0,16,0],thL:[28,0,0],thR:[-14,0,0],shL:[-20,0,0]}}],[.6,{b:{uaL:[88,0,5],faL:[2,0,0],uaR:[50,0,-20],faR:[110,0,0],spine:[6,26,0],chest:[0,16,0],thL:[28,0,0],thR:[-14,0,0],shL:[-20,0,0]}}],[1,{}]],u)}},
{id:'kick',n:'ركلة',e:'🥋',dur:1.3,f:function(u){return seq([[0,{}],[.25,{b:{thR:[-18,0,0],shR:[-70,0,0],spine:[-6,0,0],uaL:[-30,0,25],uaR:[40,0,-25]}}],[.45,{b:{thR:[92,0,0],shR:[-6,0,0],spine:[-20,0,0],uaL:[-40,0,35],uaR:[40,0,-35],hip:[-8,0,0]}}],[.65,{b:{thR:[92,0,0],shR:[-6,0,0],spine:[-20,0,0],uaL:[-40,0,35],uaR:[40,0,-35],hip:[-8,0,0]}}],[.85,{b:{thR:[40,0,0],shR:[-70,0,0]}}],[1,{}]],u)}},
{id:'spin',n:'دوران',e:'🌀',dur:1.6,f:function(u){var s=sm(u);return mk({f:[1,.4,.3,1],b:{hip:[0,360*s,0],uaL:[0,0,82*Math.sin(Math.PI*u)],uaR:[0,0,-82*Math.sin(Math.PI*u)]}})}},
{id:'flip',n:'قلبة خلفية',e:'🤸',dur:1.4,f:function(u){var q=cl((u-.15)/.7,0,1),tuck=Math.sin(Math.PI*q);return mk({y:(u<.15?-22*sm(u/.15):u>.85?-22*sm((1-u)/.15):95*Math.sin(Math.PI*q)),f:[1,.5,.5,1],b:{hip:[-360*q,0,0],thL:[(u<.15?50*sm(u/.15):0)+85*tuck,0,0],thR:[(u<.15?50*sm(u/.15):0)+85*tuck,0,0],shL:[(u<.15?-95*sm(u/.15):0)-100*tuck,0,0],shR:[(u<.15?-95*sm(u/.15):0)-100*tuck,0,0],uaL:[170*tuck,0,10],uaR:[170*tuck,0,-10],spine:[u<.15?20*sm(u/.15):0,0,0]}})}},
{id:'sit',n:'جلوس',e:'🪑',dur:1,hold:1,f:function(u){return seq([[0,{}],[1,{y:-41,b:{thL:[88,0,0],thR:[88,0,0],shL:[-88,0,0],shR:[-88,0,0],spine:[-3,0,0],uaL:[25,0,0],uaR:[25,0,0],faL:[40,0,0],faR:[40,0,0]}}]],u)}},
{id:'wavehi',n:'سلام بالنظر والرأس',e:'🙂',dur:1.5,f:function(u){return seq([[0,{}],[.3,{f:[1,.1,.3,1],b:{head:[-6,0,0]}}],[.6,{f:[1,.1,.3,1],b:{head:[8,0,0]}}],[1,{}]],u)}},
{id:'march',n:'مشية عسكرية',e:'💂',dur:4,loop:1,cyc:.9,spd:110,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:2*Math.abs(c),b:{thL:[40*Math.max(0,s)-6,0,0],thR:[40*Math.max(0,-s)-6,0,0],shL:[-60*Math.max(0,s),0,0],shR:[-60*Math.max(0,-s),0,0],uaL:[-45*s,0,0],uaR:[45*s,0,0],faL:[10,0,0],faR:[10,0,0],chest:[-4,0,0],head:[-3,0,0]}})}},
{id:'wlk_happy',n:'مشي سعيد',e:'😄',dur:4,loop:1,cyc:.95,spd:150,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:4*Math.abs(S(a)),f:[1,.3,.4,1],b:{thL:[30*s,0,0],thR:[-30*s,0,0],shL:[-45*Math.max(0,c)-4,0,0],shR:[-45*Math.max(0,-c)-4,0,0],uaL:[-34*s,0,14],uaR:[34*s,0,-14],faL:[30,0,0],faR:[30,0,0],head:[-4,0,5*S(a)],hip:[0,0,5*S(a)],spine:[0,0,-4*S(a)]}})}},
{id:'wlk_tired',n:'مشي متعب',e:'😩',dur:4,loop:1,cyc:1.5,spd:70,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:-4+1.5*C(2*a),f:[.55,0,.4,-.6],b:{thL:[16*s,0,0],thR:[-16*s,0,0],shL:[-22*Math.max(0,c)-6,0,0],shR:[-22*Math.max(0,-c)-6,0,0],uaL:[-8*s,0,0],uaR:[8*s,0,0],faL:[8,0,0],faR:[8,0,0],spine:[16,0,0],chest:[10,0,0],head:[22,0,0]}})}},
{id:'wlk_old',n:'مشي بطيء بعصا',e:'👴',dur:4,loop:1,cyc:1.8,spd:50,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:-3,b:{thL:[14*s,0,0],thR:[-14*s,0,0],shL:[-18*Math.max(0,c)-8,0,0],shR:[-18*Math.max(0,-c)-8,0,0],uaR:[40,0,-8],faR:[40,0,0],uaL:[-6*s,0,0],spine:[20,0,0],chest:[12,0,0],head:[14,0,0]}})}},
{id:'wlk_model',n:'مشية عارضة',e:'💃',dur:4,loop:1,cyc:1.1,spd:120,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:1.5*C(2*a),f:[1,0,.1,.6],b:{thL:[26*s,0,-6],thR:[-26*s,0,6],shL:[-40*Math.max(0,c)-3,0,0],shR:[-40*Math.max(0,-c)-3,0,0],hip:[0,0,9*s],spine:[0,0,-9*s],chest:[-5,0,0],uaL:[-12*s,0,12],uaR:[12*s,0,-12],faL:[25,0,0],faR:[25,0,0],head:[-6,0,0]}})}},
{id:'wlk_back',n:'مشي للخلف',e:'↩️',dur:3,loop:1,cyc:1.2,spd:-80,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({b:{thL:[-24*s,0,0],thR:[24*s,0,0],shL:[-30*Math.max(0,-c)-4,0,0],shR:[-30*Math.max(0,c)-4,0,0],uaL:[16*s,0,0],uaR:[-16*s,0,0],faL:[20,0,0],faR:[20,0,0]}})}},
{id:'wlk_tiptoe',n:'مشي على أطراف الأصابع',e:'🤫',dur:4,loop:1,cyc:1.3,spd:60,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:2,f:[1.1,.1,.4,.3],b:{thL:[18*s,0,0],thR:[-18*s,0,0],shL:[-24*Math.max(0,c)-3,0,0],shR:[-24*Math.max(0,-c)-3,0,0],ftL:[-30,0,0],ftR:[-30,0,0],uaL:[40,0,20],uaR:[40,0,-20],faL:[60,0,0],faR:[60,0,0],head:[6,8*s,0]}})}},
{id:'wlk_robot',n:'مشي روبوت',e:'🤖',dur:4,loop:1,cyc:1,spd:100,f:function(p){var a=Math.floor(p*4)/4*PI2,s=S(a);return mk({b:{thL:[30*s,0,0],thR:[-30*s,0,0],shL:[-8,0,0],shR:[-8,0,0],uaL:[-30*s,0,0],uaR:[30*s,0,0],faL:[90,0,0],faR:[90,0,0],head:[0,10*s,0]}})}},
{id:'wlk_limp',n:'مشي بعرج',e:'🩼',dur:4,loop:1,cyc:1.5,spd:55,f:function(p){var a=p*PI2,s=S(a),c=C(a);return mk({y:-5*Math.abs(S(a)),f:[.6,0,.5,-.5],b:{thL:[10*s,0,0],thR:[-30*s,0,0],shR:[-30*Math.max(0,-c)-5,0,0],shL:[-10,0,0],uaL:[-14,0,0],uaR:[20*s,0,0],spine:[10,0,10*s],hip:[0,0,-8]}})}},
{id:'sidestep',n:'خطوات جانبية',e:'↔️',dur:3,loop:1,cyc:.9,f:function(p){var a=p*PI2,s=S(a);return mk({y:1.5*Math.abs(C(a)),b:{thL:[0,0,22*Math.max(0,s)],thR:[0,0,-22*Math.max(0,-s)],shL:[-8,0,0],shR:[-8,0,0],uaL:[30,0,10],uaR:[30,0,-10],faL:[50,0,0],faR:[50,0,0]}})}},
{id:'swim',n:'سباحة',e:'🏊',dur:4,loop:1,cyc:1.2,spd:60,f:function(p){var a=p*PI2,s=S(a);return mk({y:-10,b:{hip:[-80,0,0],uaL:[180*S(a),0,0],uaR:[180*S(a+Math.PI),0,0],thL:[14*s,0,0],thR:[-14*s,0,0],head:[40,0,0]}})}},
{id:'tpose_wave2',n:'تلويح بكلتا اليدين',e:'🙌',dur:2.5,loop:1,cyc:.7,f:function(p){var a=p*PI2;return mk({f:[1,.5,.4,1],b:{uaL:[0,0,150],uaR:[0,0,-150],faL:[0,0,28*S(a)],faR:[0,0,28*S(a)]}})}},
{id:'cheer',n:'تشجيع',e:'📣',dur:3,loop:1,cyc:.8,f:function(p){var a=p*PI2;return mk({y:8*Math.abs(S(a/2)),f:[1,1,.5,1],b:{uaL:[0,0,160],uaR:[160,0,-20],faL:[20,0,0],faR:[40,0,0],head:[-10,0,0]}})}},
{id:'shrug',n:'هزّ الكتفين',e:'🤷',dur:1.6,f:function(u){return seq([[0,{}],[.3,{f:[1,.2,.5,0],b:{uaL:[20,0,30],uaR:[20,0,-30],faL:[90,0,0],faR:[90,0,0],head:[0,0,8]}}],[.7,{f:[1,.2,.5,0],b:{uaL:[20,0,30],uaR:[20,0,-30],faL:[90,0,0],faR:[90,0,0],head:[0,0,8]}}],[1,{}]],u)}},
{id:'cry',n:'بكاء',e:'😭',dur:3,loop:1,cyc:.5,f:function(p){var a=p*PI2;return mk({f:[.4,.8,.6,-1],b:{head:[24,0,0],spine:[12+2*S(a),0,0],uaL:[60,0,-20],faL:[130,0,0],uaR:[60,0,20],faR:[130,0,0]}})}},
{id:'angry',n:'غضب',e:'😡',dur:2.5,loop:1,cyc:.4,f:function(p){var a=p*PI2;return mk({f:[.85,.5,-1,-1],b:{spine:[8,0,0],head:[6,0,0],uaL:[40,0,25],uaR:[40,0,-25],faL:[100,0,0],faR:[100,0,0],chest:[0,0,2*S(a)],hip:[0,0,1.5*S(a*2)]}})}},
{id:'scared',n:'خوف',e:'😱',dur:2.5,loop:1,cyc:.25,f:function(p){var a=p*PI2;return mk({f:[1.3,.8,1,-.7],b:{spine:[-10,0,0],head:[-6,0,0],uaL:[60,0,20],uaR:[60,0,-20],faL:[110,0,0],faR:[110,0,0],thL:[0,0,6],thR:[0,0,-6],hip:[0,0,2*S(a)]}})}},
{id:'sleep',n:'نوم واقفًا',e:'😴',dur:3,loop:1,cyc:3,hold:1,f:function(p){var a=p*PI2;return mk({y:-2,f:[.1,0,0,0],b:{head:[34+3*S(a),0,6],spine:[10,0,0],chest:[8,0,0]}})}},
{id:'salute',n:'تحية عسكرية',e:'🫡',dur:2,f:function(u){return seq([[0,{}],[.25,{b:{uaR:[0,0,-120],faR:[0,0,115],chest:[0,6,0]}}],[.75,{b:{uaR:[0,0,-120],faR:[0,0,115],chest:[0,6,0]}}],[1,{}]],u)}},
{id:'fall',n:'سقوط',e:'🫠',dur:1.4,hold:1,f:function(u){return seq([[0,{}],[.4,{y:-2,b:{hip:[-20,0,0],uaL:[0,0,80],uaR:[0,0,-80],spine:[-10,0,0]}}],[.8,{y:-80,f:[1.2,.8,.8,-.5],b:{hip:[-90,0,0],uaL:[0,0,90],uaR:[0,0,-90]}}],[1,{y:-83,b:{hip:[-92,0,0],uaL:[0,0,90],uaR:[0,0,-90]}}]],u)}},
{id:'push',n:'دفع',e:'🫸',dur:2,loop:1,cyc:1,spd:30,f:function(p){var a=p*PI2,s=S(a);return mk({b:{spine:[24,0,0],uaL:[90,0,6],uaR:[90,0,-6],faL:[20,0,0],faR:[20,0,0],thL:[20*s,0,0],thR:[-20*s,0,0],shL:[-20*Math.max(0,C(a)),0,0],shR:[-20*Math.max(0,-C(a)),0,0]}})}},
{id:'hello_bow',n:'تحية شرقية',e:'🙏',dur:2.4,f:function(u){return seq([[0,{}],[.3,{b:{spine:[15,0,0],head:[12,0,0],uaL:[70,0,-20],uaR:[70,0,20],faL:[120,0,0],faR:[120,0,0]}}],[.7,{b:{spine:[15,0,0],head:[12,0,0],uaL:[70,0,-20],uaR:[70,0,20],faL:[120,0,0],faR:[120,0,0]}}],[1,{}]],u)}},
{id:'yoga',n:'يوغا (شجرة)',e:'🧘',dur:3,hold:1,f:function(u){return seq([[0,{}],[1,{b:{thR:[60,0,-70],shR:[-110,0,0],uaL:[0,0,170],uaR:[0,0,-170],faL:[0,0,-10],faR:[0,0,10]}}]],u)}}
];
A.POSES=[['وقفة T',{b:{uaL:[0,0,82],uaR:[0,0,-82]}}],['وقفة A',{b:{uaL:[0,0,40],uaR:[0,0,-40]}}],['بطل',{f:[1,0,.1,.8],b:{uaL:[0,0,40],faL:[0,0,-85],uaR:[0,0,-40],faR:[0,0,85],chest:[-6,0,0],head:[-10,0,0]}}],['عضلات',{f:[1,.1,-.3,.8],b:{uaL:[0,0,85],faL:[0,0,-125],uaR:[0,0,-85],faR:[0,0,125]}}],['تحية',{b:{uaR:[0,0,150],faR:[0,0,-120],head:[0,6,0]}}],['حيرة',{f:[1,0,.6,0],b:{uaL:[0,0,70],faL:[100,0,-30],uaR:[0,0,-70],faR:[100,0,30],head:[0,0,10]}}],['استسلام',{f:[1,.6,.8,0],b:{uaL:[0,0,150],faL:[20,0,0],uaR:[0,0,-150],faR:[20,0,0]}}],['تفكير',{b:{uaL:[65,0,-8],faL:[140,0,0],head:[6,-12,9]}}],['حركة سريعة',{y:0,b:{spine:[28,0,0],thL:[60,0,0],shL:[-30,0,0],thR:[-35,0,0],shR:[-45,0,0],uaL:[-60,0,0],uaR:[70,0,0],faL:[60,0,0],faR:[60,0,0]}}]];
A.EXPR=[['عادي',[1,0,0,.35]],['سعيد',[.9,.25,.3,1]],['ضحك',[.3,1,.2,1]],['حزين',[.6,0,.5,-1]],['غاضب',[.85,.15,-1,-.6]],['مندهش',[1.25,1,1,0]],['نعسان',[.18,0,0,0]],['خائف',[1.25,.5,.9,-.6]],['ماكر',[.55,0,-.6,.9]]];
A.applyPose=function(base,spec){var p=mk({y:spec[1].y,f:spec[1].f,b:spec[1].b});p.p[0]=base.p[0];p.p[2]=base.p[2];var h=(base.b.hip||Z3)[1];p.b.hip=[(p.b.hip||Z3)[0],h+(p.b.hip||Z3)[1],(p.b.hip||Z3)[2]];return p};
A.applyPreset=function(P,ac,id,t0,dur,o){o=o||{};var pr=A.PRESETS.filter(function(x){return x.id===id})[0];if(!pr)return;dur=dur||pr.dur;var sp=o.speed||1,base=A.evalKeys(ac.keys,t0),h=(base.b.hip||Z3)[1],x0=base.p[0],z0=base.p[2],fw=[Math.sin(h*D),Math.cos(h*D)],tr=(o.ret===false||pr.hold)?0:.3;
 var keep=ac.keys.filter(function(k){return k.t<t0-.011||k.t>t0+dur+tr+.011}),n=Math.max(2,Math.round(dur/.1));ac.keys=keep;
 for(var i=0;i<=n;i++){var tt=i/n*dur,arg=pr.loop?(tt*sp)/pr.cyc:tt/dur,p=pr.f(pr.loop?arg%1:arg),dist=(pr.spd||0)*sp*tt;p.p[0]+=x0+fw[0]*dist;p.p[2]+=z0+fw[1]*dist;var hb=p.b.hip||(p.b.hip=[0,0,0]);hb[1]+=h;ac.keys.push({t:Math.round((t0+tt)*100)/100,pose:p,e:'lin'})}
 var last=ac.keys[ac.keys.length-1];if(tr){var np=A.defPose();np.p=[last.pose.p[0],0,last.pose.p[2]];np.b.hip=[0,h,0];ac.keys.push({t:Math.round((t0+dur+tr)*100)/100,pose:np,e:'io'})}
 ac.keys.sort(function(a,b){return a.t-b.t});if(A.autoSfx&&o.sfx!==false&&P.autoSfx!==false)A.autoSfx(P,id,t0,dur,sp);return dur+tr};

/* ---------- المشروع ---------- */
A.newActor=function(P,name,ch,x,h){var ac={id:P.nid++,name:name,ch:Object.assign(A.defChar(),ch||{}),keys:[],vis:true},p=A.defPose();p.p[0]=x||0;p.b.hip=[0,h||0,0];ac.keys.push({t:0,pose:p,e:'io'});P.actors.push(ac);return ac};
A.newProject=function(){var P={v:2,w:1280,h:720,fps:30,dur:10,mode:'2d',bg:'sky',bgs:[],cam:{yaw:0,pitch:0,zoom:2.3,tx:0,ty:85,tz:0},camKeys:[],follow:null,floor:true,life:true,caps:[],actors:[],nid:1};
 A.newActor(P,A.PRESET_CHARS[0].n,A.PRESET_CHARS[0].c,-95,35);A.newActor(P,A.PRESET_CHARS[1].n,A.PRESET_CHARS[1].c,95,-35);return P};

/* ---------- السيناريو ---------- */
var NAMEPOOL=['سارة','أحمد','ليلى','عمر','نور','يوسف','ريم','خالد','مريم','سلمان','هند','فهد'];
var GENRES=[['comedy','كوميدي'],['adventure','مغامرة وإثارة'],['promo','إعلان منتج'],['edu','تعليمي وشرح'],['kids','قصة أطفال'],['scifi','خيال علمي'],['drama','دراما إنسانية'],['mystery','غموض وتحقيق'],['fantasy','فانتازيا وسحر'],['sport','رياضة وتحدٍّ'],['horror','تشويق مرح'],['motivate','تحفيزي ملهم']];
A.GENRES=GENRES;
function R(a,s){return a[Math.floor(rnd(s)*a.length)%a.length]}
A.genScript=function(topic,genre,n,seed){topic=(topic||'فكرة جديدة').trim();n=n||2;seed=seed||Math.floor(Math.random()*9999);
 var nm=[];for(var i=0;i<n;i++){nm.push(NAMEPOOL[(seed+i*3)%NAMEPOOL.length]);if(nm.indexOf(NAMEPOOL[(seed+i*3)%NAMEPOOL.length])!==i)nm[i]=NAMEPOOL[(seed+i*3+1)%NAMEPOOL.length]}
 var a=nm[0],b=nm[1],c=nm[2]||nm[1],T=topic,s=seed,L=[];
 function q(x){return x.replace(/\{A\}/g,a).replace(/\{B\}/g,b).replace(/\{C\}/g,c).replace(/\{T\}/g,T)}
 var tpl={
 comedy:['@ غرفة 7','{A}: صباح الخير يا {B}! هل سمعت عن {T}؟ (تلوّح)','{B}: {T}؟! لا، احكِ لي بسرعة! (تتفاجأ)','{A}: قيل إنه يحوّل كل شيء إلى فوضى مضحكة. (تضحك)','@ شارع 8','{B}: لازم نكتشف الحقيقة قبل أن يلاحظ أحد! (تركض)','{A}: لا تقلق، عندي خطة عبقرية! (تفكر)','{C}: خطة؟ آخر خطة وقعنا فيها في النهر! (تضحك)','@ حديقة 7','{A}: ها هو {T}... يبدو أكبر مما توقعت! (تتفاجأ)','{B}: هيا نجرب! واحد، اثنان، ثلاثة... (تقفز)','{A}: ههه! ما رأيناه أجمل بكثير من التوقعات. (تضحك)','{B}: نهاية سعيدة، وحكاية جديدة عن {T}! (تحتفل)'],
 adventure:['@ غابة 8','{A}: هنا يبدأ الطريق إلى {T}. هل أنت مستعد يا {B}؟ (تشير)','{B}: مستعد! ولو كانت المغامرة خطيرة. (تمشي)','@ صحراء 8','{A}: الرمال تحرق، لكن لن نتراجع! (تمشي)','{B}: انظر! هناك شيء يلمع في البعيد! (تشير)','{C}: حذارِ! الأرض تهتز تحت أقدامنا! (تتفاجأ)','@ قلعة 8','{B}: وصلنا أخيرًا! أمامنا سرّ {T}. (تتفاجأ)','{A}: بالتعاون وحده نفتح الباب. هيا معًا! (تلكم)','{B}: فعلناها! المغامرة لم تنتهِ بعد... (تحتفل)'],
 promo:['@ استوديو 7','{A}: هل تعبت من المشاكل اليومية؟ (تحزن)','{B}: كثيرًا! أبحث عن حل بسيط وسريع. (تفكر)','{A}: عندي لك الحل: {T}! (تشير)','@ غرفة 8','{B}: وكيف يعمل {T}؟ (تفكر)','{A}: بخطوات سهلة: افتح، اختر، وانطلق! (تتحدث)','{B}: رائع! وفّر وقتي وجهدي. (تضحك)','@ استوديو 6','{A}: جرّب {T} اليوم وشاهد الفرق بنفسك. (تلوّح)','{B}: أنصح الجميع به! (تصفق)'],
 edu:['@ فصل 8','{A}: اليوم سنتعلم معًا عن {T}. هل أنتم جاهزون؟ (تلوّح)','{B}: جاهزون يا أستاذ! ما أهم ما يجب أن نعرفه؟ (تتحدث)','{A}: أولًا: لكل شيء بداية، وبداية {T} هي الفضول. (تشير)','@ مختبر 9','{A}: لنجرّب عمليًا: نجمع المعلومات، ثم نختبر، ثم نستنتج. (تتحدث)','{B}: إذن التجربة هي أفضل معلّم! (تفكر)','{A}: بالضبط. وكل خطأ هو خطوة نحو الفهم. (تتحدث)','@ فصل 6','{B}: شكرًا لك، أصبح {T} واضحًا تمامًا! (تنحني)','{A}: أحسنت! وإلى لقاء جديد. (تلوّح)'],
 kids:['@ سماء 7','{A}: يا {B}، انظر! اليوم سنزور أرض {T}. (تشير)','{B}: يا له من يوم جميل! هل نذهب معًا؟ (تقفز)','@ غابة 8','{A}: شجرة كبيرة تتحدث! أهلًا يا صديقي! (تلوّح)','{B}: هو يقول إن {T} يحتاج إلى مساعدتنا. (تتفاجأ)','{C}: لا تخافوا، سنفعلها بالتعاون واللطف. (تتحدث)','@ سماء 7','{A}: شكرًا لأنكم ساعدتم. اللطف سحر حقيقي! (ترقص)','{B}: ونحن سنحكي القصة لكل الأصدقاء. (تحتفل)'],
 scifi:['@ فضاء 8','{A}: إشارة غريبة تأتي من كوكب {T}، يا قائد. (تشير)','{B}: حلّل الإشارة فورًا وجهّز المركبة. (تتحدث)','@ مدينة_مستقبلية 8','{A}: تم رصد كائنات تحمل تقنية لا نعرفها. (تتفاجأ)','{C}: لا نعلم إن كانوا أصدقاء أم أعداء. (تفكر)','{B}: سنتواصل بالسلام أولًا. (تلوّح)','@ فضاء 8','{A}: تم الاتصال! يقولون إن {T} مفتاح المستقبل. (تتفاجأ)','{B}: إذن بدأت حقبة جديدة للبشرية. (تحتفل)'],
 drama:['@ غرفة 8','{A}: لم أعد أحتمل يا {B}... كل شيء تغيّر بعد {T}. (تحزن)','{B}: أعلم أنه صعب، لكنني هنا بجانبك. (تتحدث)','@ قرية 8','{A}: كنت أظن أنني وحدي في هذا الطريق. (تفكر)','{B}: لا أحد يمشي وحده إن كان له قلب يحبه. (تتحدث)','@ شاطئ 8','{A}: شكرًا لك... أشعر أنني أقوى الآن. (تبتسم)','{B}: وأنا فخور بك. لنبدأ من جديد! (تحتفل)'],
 mystery:['@ ليل 8','{A}: الجميع نائم، لكن شيئًا ما حدث بسبب {T}. (تفكر)','{B}: انظر إلى هذه الآثار! تقود إلى المنزل القديم. (تشير)','@ غابة 8','{C}: صوت خطوات خلفنا! اهدأوا! (تتسلل)','{A}: لا تتحرك... إنه يقترب. (تتفاجأ)','@ غرفة 9','{B}: عرفتُ الحقيقة! كل خيوط {T} تلتقي هنا. (تشير)','{A}: قضية أُغلقت بفضل ذكائك! (تصفق)'],
 fantasy:['@ قلعة 8','{A}: الساحر القديم ترك لنا سرّ {T} قبل رحيله. (تفكر)','{B}: إن لم نجمع الأحجار الثلاثة سيضيع الملكوت. (تتحدث)','@ غابة 8','{A}: هذا هو الحجر الأول! يلمع بنور عجيب. (تتفاجأ)','{C}: حذارِ من التنين! لا يزال يحرس الكهف. (تتفاجأ)','@ فضاء 8','{B}: بقوة الصداقة نكسر التعويذة! (تلكم)','{A}: عاد النور إلى الملكوت بفضلنا. (تحتفل)'],
 sport:['@ حديقة 8','{A}: غدًا مباراة {T}، وأنا متوتر. (تحزن)','{B}: التدريب هو سرّ الثقة. هيا نركض! (تركض)','@ حديقة 8','{A}: أشعر بالقوة أكثر في كل خطوة! (تقفز)','{C}: لا تنسَ الروح الرياضية قبل الفوز. (تتحدث)','@ حديقة 8','{B}: صافرة النهاية! ربحنا بجهد الجميع. (تحتفل)','{A}: الفوز الحقيقي أننا لم نستسلم. (تصفق)'],
 horror:['@ ليل 8','{A}: يقولون إن {T} يسكن هذا البيت المهجور... (تتسلل)','{B}: لا تخف، الأشباح غير موجودة! (تضحك)','@ غرفة 8','{A}: ماذا كان هذا الصوت؟! (تتفاجأ)','{B}: ربما قطة... أو ربما لا! (تتفاجأ)','@ ليل 7','{C}: ههههه! خدعتكم! كان أنا. (تضحك)','{A}: لن أصدق قصة أخرى عن {T} أبدًا! (تضحك)'],
 motivate:['@ جبال 8','{A}: كل رحلة كبيرة تبدأ بخطوة واحدة نحو {T}. (تمشي)','{B}: وإن تعبتُ وسقطت؟ (تحزن)','{A}: ينهض من يؤمن بنفسه أكثر من مرة. (تتحدث)','@ سماء 8','{B}: سأواصل مهما كان الطريق صعبًا! (تقفز)','{A}: الحلم لا يموت إن بقي العزم حيًّا. (تشير)','{B}: واليوم أنا أبدأ! (تحتفل)']};
 var out=(tpl[genre]||tpl.comedy).map(q);if(n<3)out=out.map(function(l){return l.replace(/^[^:@]+:/,function(m){return m})});return'# '+T+'\n'+out.join('\n')};
var BGW={'غرفة':'room','غرف':'room','سماء':'sky','حقل':'sky','ليل':'night','مدينة':'city','غابة':'forest','صحراء':'desert','شاطئ':'beach','فضاء':'space','استوديو':'studio','ثلج':'snow','جبال':'snow','فصل':'classroom','مختبر':'lab','قلعة':'castle','تحت_الماء':'underwater','قرية':'village','مطبخ':'kitchen','مسجد':'mosque','مدينة_مستقبلية':'cyber','شارع':'city','حديقة':'sky'};
var ACTW=[[/تمشي|يمشي|مشي|walk/,'walk'],[/تركض|يركض|ركض|run/,'run'],[/تقفز|يقفز|قفز|jump/,'jump'],[/ترقص|يرقص|رقص|dance/,'dance'],[/تضحك|يضحك|ضحك|laugh/,'laugh'],[/تحزن|يحزن|حزن|sad/,'sad'],[/تفكر|يفكر|تفكير|think/,'think'],[/تصفق|يصفق|تصفيق|clap/,'clap'],[/تنحني|ينحني|انحناء|bow/,'bow'],[/تشير|يشير|إشارة|point/,'point'],[/تلكم|يلكم|لكم|punch/,'punch'],[/تركل|يركل|ركل|kick/,'kick'],[/تدور|يدور|دوران|spin/,'spin'],[/تلوّح|تلوح|يلوح|يلوّح|تلويح|wave/,'wave'],[/تحتفل|يحتفل|احتفال|celebrate/,'celebrate'],[/تتسلل|يتسلل|تسلل|sneak/,'sneak'],[/تجلس|يجلس|جلوس|sit/,'sit'],[/تتفاجأ|يتفاجأ|مفاجأة/,'surprise'],[/تبتسم|يبتسم/,'smile'],[/تتحدث|يتحدث|talk/,'talk']];
A.buildScript=function(P,text,o){o=o||{};var lines=String(text).split(/\n/).map(function(s){return s.trim()}).filter(Boolean),scenes=[],cur=null;
 var title='';lines.forEach(function(l){if(l[0]==='#'){if(!title)title=l.replace(/^#+\s*/,'');return}if(l[0]==='@'){var m=l.slice(1).trim().split(/\s+/),secs=parseFloat(m[m.length-1]),nm=(isNaN(secs)?m.join('_'):m.slice(0,-1).join('_'));cur={bg:BGW[nm]||BGW[m[0]]||(A.BGS.some(function(b){return b[0]===nm})?nm:'sky'),lines:[],min:isNaN(secs)?0:secs};scenes.push(cur);return}
  if(!cur){cur={bg:'sky',lines:[],min:0};scenes.push(cur)}
  var m2=l.match(/^([^:：]+)[:：]\s*(.*)$/);if(!m2)return;var who=m2[1].trim(),rest=m2[2],act='',am=rest.match(/[\(（\[]([^\)）\]]+)[\)）\]]\s*$/);if(am){act=am[1].trim();rest=rest.replace(am[0],'').trim()}cur.lines.push({who:who,text:rest,act:act})});
 if(!scenes.length)return 0;var names=[];scenes.forEach(function(s){s.lines.forEach(function(l){if(l.who!=='الراوي'&&names.indexOf(l.who)<0)names.push(l.who)})});
 var byName={};P.actors.forEach(function(a){byName[a.name]=a});var used=0;
 names.forEach(function(nm,i){if(!byName[nm]){var pc=A.PRESET_CHARS.filter(function(x){return x.n===nm})[0],ch=pc?pc.c:A.randomChar(nm);byName[nm]=A.newActor(P,nm,ch,0,0)}});
 var actors=names.map(function(n){return byName[n]});P.actors.forEach(function(a){a.keys=[];if(actors.indexOf(a)<0){var q=A.defPose();q.p[0]=3000;a.keys.push({t:0,pose:q,e:'io'})}});P.caps=[];P.bgs=[];P.camKeys=[];P.sfx=[];P.fx=(P.fx||[]).filter(function(f){return false});var t=.3;P.bg=scenes[0].bg;if(title&&o.title!==false){P.caps.push({t0:.2,t1:2.6,a:-1,text:title});P.fx.push({t0:0,t1:.8,id:'fadein'});t=2.8}if(o.music)P.music={id:o.music,vol:.35};
 scenes.forEach(function(sc,si){var sp=[];sc.lines.forEach(function(l){if(l.who!=='الراوي'&&sp.indexOf(l.who)<0)sp.push(l.who)});if(!sp.length)sp=names.slice(0,1);var ts=t;if(si>0){P.bgs.push({t:t,id:sc.bg});P.sfx.push({t:Math.max(0,t-.15),id:'whoosh',v:.7,auto:1});P.fx.push({t0:Math.max(0,t-.2),t1:t+.2,id:'flash'})}
  var X={};sp.forEach(function(nm,k){X[nm]=(k-(sp.length-1)/2)*150});
  actors.forEach(function(ac){var inS=X[ac.name]!=null,p=A.defPose();if(ac.keys.length)ac.keys[ac.keys.length-1].e='hold';p.p[0]=inS?X[ac.name]:3000;p.b.hip=[0,inS?(sp.length<2?0:(X[ac.name]<0?38:-38)):0,0];A.setKey(ac,ts,p,'io')});
  P.camKeys.push({t:ts,c:{yaw:o.mode3d?24:0,pitch:o.mode3d?10:0,zoom:sp.length>2?1.9:2.2,tx:0,ty:85,tz:0},e:'io'});
  sc.lines.forEach(function(l,li){var words=l.text.split(/\s+/).length,dur=Math.max(2,words*.42+.6),ac=byName[l.who];P.caps.push({t0:Math.round((t+.1)*100)/100,t1:Math.round((t+dur-.05)*100)/100,a:ac?ac.id:null,text:l.text});
   if(ac){var id='talk';for(var k=0;k<ACTW.length;k++)if(ACTW[k][0].test(l.act)){id=ACTW[k][1];break}
    if(id==='surprise'||id==='smile'){var base=A.evalKeys(ac.keys,t),np=A.clonePose(base);np.f=id==='surprise'?[1.25,1,1,0]:[1,.15,.3,1];A.setKey(ac,t+.2,np,'io');A.applyPreset(P,ac,'talk',t+.4,dur-.5,{ret:true})}
    else A.applyPreset(P,ac,id,t,Math.min(dur,id==='walk'||id==='run'?dur:dur),{speed:id==='walk'||id==='run'?.5:1,ret:true})}
   P.camKeys.push({t:Math.round((t+.15)*100)/100,c:{yaw:o.mode3d?18+(li%3)*14-(sp.indexOf(l.who)%2)*20:0,pitch:o.mode3d?9:0,zoom:sp.length>2?2.1:2.5,tx:(X[l.who]||0)*.45,ty:85,tz:0},e:'io'});
   t+=dur});
  t=Math.max(t,ts+sc.min);t+=.3});
 P.dur=Math.round((t+.5)*10)/10;P.mode3d=!!o.mode3d;return scenes.length};
})();
