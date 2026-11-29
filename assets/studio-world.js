/* Studio — تبويب «عالمي»: موكابات أجهزة، رسوم بيانية، ملصقات تسويق، إطارات صور، بطاقات زجاجية، خلفيات احترافية */
(function(){var SD=window.SD,S=window.Studio;if(!SD||!S||!SD.tabFn)return;
function api(){return S.api}
var P='#7c3aed',DK='#0f172a';
function R(x,y,w,h,o){return Object.assign({type:'shape',k:'round',x:x,y:y,w:w,h:h,fill:'#fff',op:1,rot:0},o||{})}
function T(t,x,y,w,fs,col,o){return Object.assign({type:'text',t:t,x:x,y:y,w:w,h:fs*1.4,fs:fs,ff:'Cairo',fw:'700',col:col||DK,ta:'center',lh:1.25,op:1,rot:0},o||{})}
function PH(x,y,w,h,r){return R(x,y,w,h,{fill:'#e2e8f0',ph:true,k:r?'round':'rect',r:r||0,name:'اضغط لإضافة صورة'})}
function SH(b,y,c){return {c:c||'rgba(15,23,42,.28)',b:b,x:0,y:y}}
function put(els){var a=api(),D=a.D(),ids=[];els.forEach(function(e){e.id=a.nid();D.els.push(e);ids.push(e.id)});a.push();a.draw();a.setSel(ids)}
function dim(){var D=api().D();return {W:D.w,H:D.h,m:Math.min(D.w,D.h)}}
/* ---------- موكابات ---------- */
function phone(cx,cy,h,col){var w=h*.49,x=cx-w/2,y=cy-h/2,b=h*.022;return [R(x,y,w,h,{r:h*.075,fill:col||'#111827',sh:SH(h*.06,h*.03)}),PH(x+b*1.4,y+b*1.4,w-b*2.8,h-b*2.8,h*.06),R(cx-w*.17,y+b*2.2,w*.34,h*.026,{r:h*.013,fill:col||'#111827'})]}
function tablet(cx,cy,w){var h=w*.72,x=cx-w/2,y=cy-h/2,b=w*.035;return [R(x,y,w,h,{r:w*.04,fill:'#1f2937',sh:SH(w*.05,w*.03)}),PH(x+b,y+b,w-b*2,h-b*2,w*.012)]}
function laptop(cx,cy,w){var h=w*.6,x=cx-w/2,y=cy-h/2-w*.03,b=w*.03;return [R(x,y,w,h,{r:w*.025,fill:'#1f2937',sh:SH(w*.04,w*.02)}),PH(x+b,y+b,w-b*2,h-b*2,w*.008),R(x-w*.06,y+h,w*1.12,w*.03,{r:w*.012,fill:'#cbd5e1',sh:SH(w*.02,w*.01)}),R(cx-w*.08,y+h,w*.16,w*.012,{r:w*.006,fill:'#94a3b8'})]}
function browser(cx,cy,w,url){var h=w*.64,x=cx-w/2,y=cy-h/2,bh=w*.06;return [R(x,y,w,h,{r:w*.02,fill:'#fff',stroke:'#e2e8f0',sw:2,sh:SH(w*.05,w*.025)}),R(x,y,w,bh,{r:w*.02,fill:'#f1f5f9'}),R(x,y+bh*.6,w,bh*.4,{k:'rect',fill:'#f1f5f9'}),R(x+w*.03,y+bh*.36,bh*.28,bh*.28,{k:'ellipse',fill:'#f87171'}),R(x+w*.055,y+bh*.36,bh*.28,bh*.28,{k:'ellipse',fill:'#fbbf24'}),R(x+w*.08,y+bh*.36,bh*.28,bh*.28,{k:'ellipse',fill:'#34d399'}),R(x+w*.16,y+bh*.2,w*.7,bh*.6,{r:bh*.3,fill:'#fff'}),T(url||'diamond-tv.shop',x+w*.16,y+bh*.27,w*.7,bh*.38,'#64748b',{fw:'500',ff:'Inter'}),PH(x,y+bh,w,h-bh,0)]}
function monitor(cx,cy,w){var h=w*.58,x=cx-w/2,y=cy-h/2-w*.07,b=w*.025;return [R(x,y,w,h,{r:w*.02,fill:'#0f172a',sh:SH(w*.04,w*.02)}),PH(x+b,y+b,w-b*2,h-b*2-w*.03,w*.006),R(cx-w*.05,y+h,w*.1,w*.12,{k:'rect',fill:'#94a3b8'}),R(cx-w*.14,y+h+w*.11,w*.28,w*.018,{r:w*.009,fill:'#64748b'})]}
function card(cx,cy,w,col){var h=w*.57,x=cx-w/2,y=cy-h/2;return [R(x,y,w,h,{r:w*.03,fill:col||P,sh:SH(w*.06,w*.03)}),T('اسم الشركة',x+w*.08,y+h*.34,w*.84,w*.09,'#fff',{ta:'right'}),T('الاسم · المسمى الوظيفي',x+w*.08,y+h*.55,w*.84,w*.045,'#fff',{ta:'right',fw:'500',op:.85}),T('050 000 0000  ·  diamond-tv.shop',x+w*.08,y+h*.78,w*.84,w*.04,'#fff',{ta:'right',fw:'500',op:.75})]}
function poster(cx,cy,h){var w=h*.72,x=cx-w/2,y=cy-h/2,b=w*.06;return [R(x-b,y-b,w+b*2,h+b*2,{k:'rect',fill:'#1e293b',sh:SH(h*.05,h*.03)}),R(x-b*.4,y-b*.4,w+b*.8,h+b*.8,{k:'rect',fill:'#fff'}),PH(x,y,w,h,0)]}
function igpost(cx,cy,w){var h=w*1.28,x=cx-w/2,y=cy-h/2,hd=w*.12;return [R(x,y,w,h,{r:w*.03,fill:'#fff',stroke:'#e5e7eb',sw:2,sh:SH(w*.05,w*.02)}),R(x+w*.04,y+hd*.2,hd*.6,hd*.6,{k:'ellipse',fill:'linear'==0?'':{g:['#f59e0b','#ec4899',45]}}),T('diamond.hub',x+w*.04+hd*.7,y+hd*.3,w*.5,hd*.4,DK,{ta:'right',fw:'700',fs:hd*.34}),PH(x,y+hd,w,w,0),T('♡   💬   ➤',x+w*.04,y+hd+w+hd*.12,w*.5,hd*.45,DK,{ta:'right',fs:hd*.4})]}
function mock(kind){var d=dim(),cx=d.W/2,cy=d.H/2,m=d.m;
 if(kind==='phone')return phone(cx,cy,m*.8);
 if(kind==='phone2')return phone(cx-m*.2,cy+m*.03,m*.7,'#0f172a').concat(phone(cx+m*.22,cy-m*.03,m*.7,P));
 if(kind==='tablet')return tablet(cx,cy,Math.min(d.W*.8,m*1.1));
 if(kind==='laptop')return laptop(cx,cy,Math.min(d.W*.78,m*1.2));
 if(kind==='browser')return browser(cx,cy,Math.min(d.W*.84,m*1.3));
 if(kind==='monitor')return monitor(cx,cy,Math.min(d.W*.8,m*1.2));
 if(kind==='card')return card(cx,cy-m*.14,Math.min(d.W*.72,m*.9),P).concat(card(cx,cy+m*.17,Math.min(d.W*.72,m*.9),DK).slice(0,1));
 if(kind==='poster')return poster(cx,cy,m*.82);
 if(kind==='ig')return igpost(cx,cy,Math.min(d.W*.6,m*.7))}
/* ---------- ملصقات تسويق ---------- */
function sticker(k){var d=dim(),m=d.m,cx=d.W/2,cy=d.H/2,s=m*.3;
 var map={
 sale:function(){return [R(cx-s/2,cy-s/2,s,s,{k:'burst',fill:{g:['#ef4444','#f97316',135]},sh:SH(12,6)}),T('خصم',cx-s/2,cy-s*.22,s,s*.2,'#fff',{fs:s*.17,fw:'800'}),T('50%',cx-s/2,cy-s*.02,s,s*.3,'#fff',{fs:s*.3,fw:'900'})]},
 new:function(){return [R(cx-s*.45,cy-s*.2,s*.9,s*.4,{r:s*.2,fill:{g:[P,'#06b6d4',135]},sh:SH(10,5)}),T('جديد ✨',cx-s*.45,cy-s*.1,s*.9,s*.22,'#fff',{fs:s*.2,fw:'800'})]},
 best:function(){return [R(cx-s/2,cy-s/2,s,s,{k:'badge',fill:'#f59e0b',sh:SH(10,5)}),T('الأكثر',cx-s/2,cy-s*.2,s,s*.2,'#fff',{fs:s*.16,fw:'800'}),T('مبيعًا',cx-s/2,cy+s*.0,s,s*.2,'#fff',{fs:s*.16,fw:'800'})]},
 ship:function(){return [R(cx-s*.6,cy-s*.2,s*1.2,s*.4,{r:s*.08,fill:'#16a34a',sh:SH(10,5)}),T('🚚 شحن مجاني',cx-s*.6,cy-s*.1,s*1.2,s*.22,'#fff',{fs:s*.18,fw:'800'})]},
 guar:function(){return [R(cx-s/2,cy-s/2,s,s,{k:'ellipse',fill:'#1d4ed8',stroke:'#fff',sw:6,sh:SH(10,5)}),T('ضمان',cx-s/2,cy-s*.2,s,s*.2,'#fff',{fs:s*.17,fw:'800'}),T('سنتين',cx-s/2,cy,s,s*.2,'#fff',{fs:s*.17,fw:'800'})]},
 stars:function(){return [T('★★★★★',cx-s*.7,cy-s*.15,s*1.4,s*.3,'#f59e0b',{fs:s*.3,fw:'400'}),T('+10,000 عميل سعيد',cx-s*.7,cy+s*.15,s*1.4,s*.16,DK,{fs:s*.12})]},
 pbar:function(){return [R(cx-s*.7,cy-s*.06,s*1.4,s*.12,{r:s*.06,fill:'#e2e8f0'}),R(cx-s*.7,cy-s*.06,s*1.0,s*.12,{r:s*.06,fill:{g:[P,'#06b6d4',90]}}),T('75%',cx-s*.7,cy-s*.28,s*1.4,s*.16,DK,{fs:s*.13})]},
 bubble:function(){return [R(cx-s*.6,cy-s*.4,s*1.2,s*.8,{k:'bubble',fill:'#fff',stroke:DK,sw:4,sh:SH(10,5)}),T('اكتب نصك هنا',cx-s*.5,cy-s*.2,s,s*.2,DK,{fs:s*.15})]},
 arrow:function(){return [R(cx-s*.6,cy-s*.2,s*1.2,s*.4,{k:'arrow',fill:{g:[P,'#06b6d4',0]},sh:SH(8,4)})]},
 ribbon:function(){return [R(cx-s*.8,cy-s*.15,s*1.6,s*.3,{k:'ribbon',fill:'#dc2626',sh:SH(8,4)}),T('عرض خاص',cx-s*.8,cy-s*.06,s*1.6,s*.16,'#fff',{fs:s*.14,fw:'800'})]},
 steps:function(){var o=[];for(var i=0;i<3;i++){var x=cx-s*.9+i*s*.9;o.push(R(x,cy-s*.2,s*.4,s*.4,{k:'ellipse',fill:P}),T(String(i+1),x,cy-s*.12,s*.4,s*.24,'#fff',{fs:s*.22,fw:'800'}));if(i<2)o.push(R(x+s*.45,cy-s*.01,s*.4,s*.02,{k:'rect',fill:'#cbd5e1'}))}return o},
 price:function(){return [R(cx-s*.5,cy-s*.5,s,s,{k:'ellipse',fill:{g:['#ec4899','#f97316',135]},sh:SH(14,7)}),T('199',cx-s*.5,cy-s*.2,s,s*.32,'#fff',{fs:s*.3,fw:'900'}),T('ر.س',cx-s*.5,cy+s*.1,s,s*.2,'#fff',{fs:s*.13})]}};
 return map[k]()}
/* ---------- رسوم بيانية ---------- */
function parse(txt){return txt.split('\n').map(function(l){var m=l.split(/[:：,،]/);return [String(m[0]||'').trim(),parseFloat(String(m[1]||'').replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632}))]}).filter(function(r){return r[0]&&isFinite(r[1])}).slice(0,10)}
var PAL=[P,'#06b6d4','#f59e0b','#ec4899','#16a34a','#ef4444','#3b82f6','#8b5cf6','#14b8a6','#f97316'];
function chart(kind,data){var d=dim(),W=d.W*.82,H=d.m*.62,x0=(d.W-W)/2,y0=(d.H-H)/2,max=Math.max.apply(null,data.map(function(r){return r[1]}))||1,n=data.length,o=[];
 if(kind==='col'){var bw=W/n*.6,gap=W/n;data.forEach(function(r,i){var h=(H-H*.2)*r[1]/max,x=x0+gap*i+(gap-bw)/2;o.push(R(x,y0+H-H*.12-h,bw,h,{r:bw*.2,fill:{g:[PAL[i%10],PAL[(i+1)%10],90]}}),T(String(r[1]),x-gap*.2,y0+H-H*.12-h-H*.1,bw+gap*.4,H*.08,DK,{fs:H*.06}),T(r[0],x-gap*.2,y0+H-H*.08,bw+gap*.4,H*.08,'#64748b',{fs:H*.05,fw:'500'}))});o.push(R(x0,y0+H-H*.12,W,3,{k:'rect',fill:'#cbd5e1'}))}
 if(kind==='bar'){var bh=H/n*.55,gp=H/n,lw=W*.22;data.forEach(function(r,i){var w=(W-lw-W*.12)*r[1]/max,y=y0+gp*i+(gp-bh)/2;o.push(T(r[0],x0,y+bh*.1,lw-8,bh*.8,'#475569',{ta:'right',fs:bh*.5,fw:'600'}),R(x0+lw,y,W-lw-W*.12,bh,{r:bh/2,fill:'#e2e8f0'}),R(x0+lw,y,Math.max(w,bh),bh,{r:bh/2,fill:{g:[PAL[i%10],PAL[(i+1)%10],0]}}),T(String(r[1]),x0+W-W*.11,y+bh*.1,W*.11,bh*.8,DK,{fs:bh*.5,ta:'left'}))})}
 if(kind==='ring'){var cols=Math.min(n,3),rows=Math.ceil(n/cols),cw=W/cols,ch=H/rows,s=Math.min(cw,ch)*.7;data.forEach(function(r,i){var cx=x0+cw*(i%cols)+cw/2,cy=y0+ch*Math.floor(i/cols)+ch/2;o.push(R(cx-s/2,cy-s/2,s,s,{k:'ring',fill:'#e2e8f0',r:.16}),R(cx-s/2,cy-s/2,s,s,{k:'ring',fill:PAL[i%10],r:.16,op:Math.max(.35,Math.min(1,r[1]/max))}),T(String(r[1]),cx-s/2,cy-s*.12,s,s*.24,DK,{fs:s*.24,fw:'900'}),T(r[0],cx-cw/2,cy+s/2+4,cw,s*.16,'#64748b',{fs:s*.13,fw:'500'}))})}
 if(kind==='stat'){var c2=Math.min(n,3),r2=Math.ceil(n/c2),w2=W/c2,h2=H/r2;data.forEach(function(r,i){var x=x0+w2*(i%c2)+w2*.05,y=y0+h2*Math.floor(i/c2)+h2*.05,ww=w2*.9,hh=h2*.9;o.push(R(x,y,ww,hh,{r:hh*.12,fill:'#fff',stroke:'#e5e7eb',sw:2,sh:SH(16,6,'rgba(15,23,42,.12)')}),R(x,y,ww*.04,hh,{k:'rect',fill:PAL[i%10]}),T(String(r[1]),x,y+hh*.2,ww,hh*.38,PAL[i%10],{fs:hh*.34,fw:'900'}),T(r[0],x,y+hh*.62,ww,hh*.2,'#64748b',{fs:hh*.13,fw:'600'}))})}
 return o}
/* ---------- إطارات الصور ---------- */
function frame(k){var d=dim(),W=d.W,H=d.H,g=d.m*.02,o=[];
 if(k==='g2'){var w=(W-g*3)/2;o=[PH(g,g,w,H-g*2,d.m*.02),PH(g*2+w,g,w,H-g*2,d.m*.02)]}
 if(k==='g3'){var w3=(W-g*4)/3;o=[0,1,2].map(function(i){return PH(g+i*(w3+g),g,w3,H-g*2,d.m*.02)})}
 if(k==='g4'){var w4=(W-g*3)/2,h4=(H-g*3)/2;o=[0,1,2,3].map(function(i){return PH(g+(i%2)*(w4+g),g+Math.floor(i/2)*(h4+g),w4,h4,d.m*.02)})}
 if(k==='collage'){var a=(W-g*3)*.6,b2=(W-g*3)*.4,hh=(H-g*3)/2;o=[PH(g,g,a,H-g*2,d.m*.02),PH(g*2+a,g,b2,hh,d.m*.02),PH(g*2+a,g*2+hh,b2,hh,d.m*.02)]}
 if(k==='polaroid'){var pw=d.m*.62,ph=pw*1.2,x=(W-pw)/2,y=(H-ph)/2;o=[R(x,y,pw,ph,{k:'rect',fill:'#fff',rot:-4,sh:SH(24,10),stroke:'#e5e7eb',sw:1}),PH(x+pw*.06,y+pw*.06,pw*.88,pw*.88,0)];o[1].rot=-4;o.push(T('ذكرى جميلة',x,y+pw*.98,pw,pw*.09,DK,{rot:-4,ff:'Cairo',fw:'600'}))}
 if(k==='film'){var n=4,fw=(W-g*(n+1))/n,fh=d.m*.5,y2=(H-fh)/2;o.push(R(0,y2-fh*.12,W,fh*1.24,{k:'rect',fill:'#111827'}));for(var i=0;i<n;i++)o.push(PH(g+i*(fw+g),y2,fw,fh,4))}
 if(k==='circle'){var s=d.m*.6;o=[R((W-s)/2-8,(H-s)/2-8,s+16,s+16,{k:'ellipse',fill:{g:[P,'#06b6d4',135]}}),R((W-s)/2,(H-s)/2,s,s,{k:'ellipse',fill:'#e2e8f0',ph:true,name:'اضغط لإضافة صورة'})]}
 return o}
/* ---------- بطاقات وأنماط ---------- */
function style(k){var d=dim(),m=d.m,w=m*.7,h=m*.42,x=(d.W-w)/2,y=(d.H-h)/2;
 if(k==='glass')return [R(x,y,w,h,{r:m*.05,fill:'#ffffff',op:.22,stroke:'#ffffff',sw:2,sh:SH(40,16,'rgba(15,23,42,.25)')}),T('بطاقة زجاجية',x,y+h*.4,w,m*.07,'#fff',{fw:'800'})];
 if(k==='neu')return [R(x,y,w,h,{r:m*.06,fill:'#e6e9ef',sh:SH(30,14,'rgba(163,177,198,.7)')}),T('نيومورفيزم',x,y+h*.4,w,m*.07,'#475569',{fw:'800'})];
 if(k==='soft')return [R(x,y,w,h,{r:m*.04,fill:'#fff',sh:SH(50,22,'rgba(15,23,42,.18)')}),T('بطاقة ناعمة',x,y+h*.4,w,m*.07,DK,{fw:'800'})];
 if(k==='gborder')return [R(x-6,y-6,w+12,h+12,{r:m*.05,fill:{g:[P,'#06b6d4',135]}}),R(x,y,w,h,{r:m*.04,fill:'#fff'}),T('إطار متدرّج',x,y+h*.4,w,m*.07,DK,{fw:'800'})];
 if(k==='ticket')return [R(x,y,w,h,{r:m*.03,fill:{g:['#f59e0b','#ef4444',90]},sh:SH(30,12)}),T('كوبون خصم',x,y+h*.2,w,m*.08,'#fff',{fw:'900'}),T('DIAMOND25',x,y+h*.5,w,m*.09,'#fff',{ff:'Inter',fw:'800',ls:6}),R(x-m*.04,y+h/2-m*.04,m*.08,m*.08,{k:'ellipse',fill:'#fff'}),R(x+w-m*.04,y+h/2-m*.04,m*.08,m*.08,{k:'ellipse',fill:'#fff'})];
 if(k==='neon')return [R(x,y,w,h,{r:m*.04,fill:'#0b1020',stroke:'#22d3ee',sw:4,sh:SH(40,0,'#22d3ee')}),T('NEON',x,y+h*.38,w,m*.1,'#22d3ee',{ff:'Inter',fw:'900',sh:SH(18,0,'#22d3ee')})]}
/* ---------- خلفيات ---------- */
var BG={aurora:['#0f172a',[['#7c3aed',.7,.2,.5],['#06b6d4',.7,.8,.7],['#22c55e',.5,.5,.9]]],sunset:['#f97316',[['#ec4899',.8,.2,.2],['#7c3aed',.7,.9,.9],['#fde047',.6,.7,.1]]],ocean:['#0ea5e9',[['#1d4ed8',.8,.1,.9],['#22d3ee',.7,.9,.2],['#ffffff',.25,.5,.5]]],candy:['#fbcfe8',[['#a78bfa',.7,.1,.2],['#67e8f9',.7,.9,.8],['#fde68a',.7,.6,.1]]],forest:['#064e3b',[['#10b981',.6,.2,.3],['#84cc16',.5,.8,.8],['#022c22',.9,.5,.9]]],night:['#020617',[['#4f46e5',.5,.15,.2],['#0ea5e9',.35,.85,.85],['#a855f7',.35,.6,.4]]],gold:['#1c1917',[['#f59e0b',.55,.2,.2],['#fde68a',.35,.85,.8],['#b45309',.6,.5,.5]]],rose:['#fff1f2',[['#fb7185',.6,.1,.2],['#f9a8d4',.6,.9,.7],['#fda4af',.5,.5,.9]]]};
function bg(k){var d=dim(),c=BG[k],o=[R(0,0,d.W,d.H,{k:'rect',fill:c[0],name:'خلفية'})];c[1].forEach(function(b){var s=d.m*(.9+b[1]*.5);o.push(R(d.W*b[2]-s/2,d.H*b[3]-s/2,s,s,{k:'ellipse',fill:b[0],op:b[1]*.75,name:'بقعة لون'}))});return o}
/* ---------- الواجهة ---------- */
var MK=[['phone','📱 هاتف'],['phone2','📱📱 هاتفان'],['tablet','📲 تابلت'],['laptop','💻 لابتوب'],['browser','🌐 نافذة متصفح'],['monitor','🖥 شاشة'],['card','💳 بطاقة أعمال'],['poster','🖼 ملصق بإطار'],['ig','📷 منشور إنستغرام']];
var ST=[['sale','🔥 خصم'],['new','✨ جديد'],['best','⭐ الأكثر مبيعًا'],['ship','🚚 شحن مجاني'],['guar','🛡 ضمان'],['stars','★ تقييم'],['pbar','▰ شريط تقدم'],['bubble','💬 فقاعة'],['arrow','➜ سهم'],['ribbon','🎀 شريط'],['steps','①②③ خطوات'],['price','💲 سعر']];
var CH=[['col','📊 أعمدة'],['bar','📶 أشرطة أفقية'],['ring','◔ حلقات'],['stat','🔢 بطاقات أرقام']];
var FR=[['g2','▥ صورتان'],['g3','▥ ثلاث'],['g4','▦ أربع'],['collage','🧩 كولاج'],['polaroid','📸 بولارويد'],['film','🎞 شريط فيلم'],['circle','⭕ دائرية']];
var SY=[['glass','🧊 زجاجية'],['neu','⬜ نيومورفيزم'],['soft','☁ ظل ناعم'],['gborder','🌈 إطار متدرّج'],['ticket','🎟 كوبون'],['neon','💡 نيون']];
var BGN=[['aurora','🌌 شفق'],['sunset','🌇 غروب'],['ocean','🌊 محيط'],['candy','🍬 حلوى'],['forest','🌲 غابة'],['night','🌃 ليل'],['gold','✨ ذهبي'],['rose','🌸 وردي']];
function grid(id,arr){return '<div class="wd-g" id="'+id+'">'+arr.map(function(a){return '<button type="button" data-k="'+a[0]+'">'+a[1]+'</button>'}).join('')+'</div>'}
function css(){if(document.getElementById('wd-css'))return;var s=document.createElement('style');s.id='wd-css';s.textContent='.wd-g{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:6px 0 12px}.wd-g button{padding:9px 6px;border:1px solid #e2e8f0;border-radius:10px;background:#fff;color:#0f172a;cursor:pointer;font:inherit;font-size:13px;font-weight:600}.wd-g button:hover{border-color:#7c3aed;background:#f5f3ff}.wd-h{font-weight:800;margin:10px 0 2px;font-size:13px}.wd-ta{width:100%;min-height:86px;border:1px solid #d5dae6;border-radius:10px;padding:8px;font:inherit;box-sizing:border-box;direction:rtl}';document.head.appendChild(s)}
SD.tabFn.world=function(p){css();p.innerHTML='<div class="wd-h">📱 موكابات الأجهزة</div>'+grid('wd-mk',MK)+'<div class="wd-h">🏷 ملصقات تسويقية</div>'+grid('wd-st',ST)+'<div class="wd-h">📊 رسوم بيانية <small style="font-weight:400;color:#64748b">(سطر لكل قيمة، مثل: يناير:120)</small></div><textarea class="wd-ta" id="wd-data">يناير:40\nفبراير:65\nمارس:55\nأبريل:90</textarea>'+grid('wd-ch',CH)+'<div class="wd-h">🖼 إطارات وشبكات صور</div>'+grid('wd-fr',FR)+'<div class="wd-h">🪟 بطاقات وأنماط</div>'+grid('wd-sy',SY)+'<div class="wd-h">🎨 خلفيات متدرجة</div>'+grid('wd-bg',BGN)+'<p style="color:#64748b;font-size:12px">الصور تُوضع بالضغط على مربع «اضغط لإضافة صورة» ثم رفع صورة من تبويب الرفع.</p>';
 function bind(id,fn){[].forEach.call(p.querySelectorAll('#'+id+' button'),function(b){b.onclick=function(){var els=fn(b.dataset.k);if(els&&els.length){if(id==='wd-bg'){var a=api(),D=a.D();els.forEach(function(e){e.id=a.nid()});D.els=els.concat(D.els);a.push();a.draw();a.setSel([])}else put(els)}}})}
 bind('wd-mk',mock);bind('wd-st',sticker);bind('wd-fr',frame);bind('wd-sy',style);bind('wd-bg',bg);
 bind('wd-ch',function(k){var dt=parse(p.querySelector('#wd-data').value);if(dt.length<2){alert('أدخل قيمتين على الأقل بصيغة اسم:رقم');return null}return chart(k,dt)})};
function addTab(){var t=document.getElementById('st-tabs');if(!t||t.querySelector('[data-t="world"]'))return;var b=document.createElement('button');b.dataset.t='world';b.innerHTML='<i>🌍</i><span>عالمي</span>';b.dataset.ui=1;b.onclick=function(){[].forEach.call(t.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b)});SD.tabFn.world(document.getElementById('st-pane'))};var ref=t.querySelector('[data-t="orn"]')||t.querySelector('[data-t="ext"]');t.insertBefore(b,ref||null)}
function boot(){var t=document.getElementById('st-tabs');if(!t||!t.children.length)return setTimeout(boot,150);addTab();[].forEach.call(t.querySelectorAll('button'),function(x){if(x.dataset.t!=='world'){var o=x.onclick;x.onclick=function(ev){var on=t.querySelector('[data-t="world"]');on&&on.classList.remove('on');return o.call(this,ev)}}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,80)});else setTimeout(boot,80);
})();
