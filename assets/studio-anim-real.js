/* DHAnim REAL — واقعية فيديوهات الإنجليزي: ثبات القدمين على الأرض، خلفيات بطبقات وعمق وضباب جوي، أشجار ومبانٍ بتظليل */
(function(){
'use strict';var A=window.DHAnim;if(!A)return;
var PI2=Math.PI*2;
function rnd(i){var x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function lerp(a,b,t){return a+(b-a)*t}
function mix(a,b,t){var A1=hx(a),B1=hx(b);return'rgb('+Math.round(lerp(A1[0],B1[0],t))+','+Math.round(lerp(A1[1],B1[1],t))+','+Math.round(lerp(A1[2],B1[2],t))+')'}
function hx(h){h=h.replace('#','');if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];return[parseInt(h.substr(0,2),16),parseInt(h.substr(2,2),16),parseInt(h.substr(4,2),16)]}
function on(){return A._cur&&A._cur.engAr}
var CACHE={};
function layer(key,w,h,fn){var k=key+'|'+w+'x'+h;if(CACHE[k])return CACHE[k];var n=Object.keys(CACHE);if(n.length>60)CACHE={};var cv=document.createElement('canvas');cv.width=Math.max(2,Math.round(w));cv.height=Math.max(2,Math.round(h));fn(cv.getContext('2d'),cv.width,cv.height);CACHE[k]=cv;return cv}
function wrap(c,img,x,y,off,k,w){var iw=img.width,o=(((off*k)%iw)+iw)%iw;for(var xx=-o;xx<w;xx+=iw)c.drawImage(img,xx,y)}
function grad(c,y0,y1,stops,x0,x1){var g=c.createLinearGradient(0,y0,0,y1);stops.forEach(function(s){g.addColorStop(s[0],s[1])});c.fillStyle=g;c.fillRect(x0||0,y0,x1,y1-y0)}

/* ===== 1) ثبات القدمين على الأرض ===== */
var Lp=A.livePose;
A.livePose=function(P,ac,t){var p=Lp(P,ac,t);if(!P.engAr||p.p[1]>9||p.p[1]<-30)return p;
 try{var sk=A.skel(ac.ch),f=A.fk(sk,p),lo=1e9,i;for(i=0;i<sk.length;i++){var n=sk[i].n;if(n==='ftL'||n==='ftR'||n==='shL'||n==='shR'){var y=Math.min(f[i].o[1],f[i].e[1]);if(n[0]==='s')y-=3.5;if(y<lo)lo=y}}
  var d=lo-4.3;if(d>0)d=Math.min(d,16);else d=Math.max(d,-4);p.p[1]-=d}catch(e){}
 return p};

/* ===== 2) خلفيات واقعية ===== */
function skyGrad(c,W,hz,top,mid,low){grad(c,0,Math.max(hz,2),[[0,top],[.55,mid],[1,low]],0,W)}
function sunAt(c,x,y,r,u,col){var g=c.createRadialGradient(x,y,r*.2,x,y,r*7);g.addColorStop(0,col||'rgba(255,244,200,.95)');g.addColorStop(.12,'rgba(255,236,170,.55)');g.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r*7,0,PI2);c.fill();c.fillStyle='#fffbe6';c.beginPath();c.arc(x,y,r,0,PI2);c.fill()}
var cloudSpr=function(u,k){return layer('cl'+k,420*u,150*u,function(c,w,h){for(var i=0;i<22;i++){var x=w*(.12+.76*rnd(i+k*7)),y=h*(.45+.25*(rnd(i+3+k)-.5))+ (i%3)*h*.04,r=h*(.16+.2*rnd(i+11+k))*(1-Math.abs(x/w-.5)*.9);var g=c.createRadialGradient(x,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.6,'rgba(250,252,255,.7)');g.addColorStop(1,'rgba(220,232,246,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,PI2);c.fill()}})};
function clouds(c,W,H,hz,t,sx,u,n,spd,alpha){for(var i=0;i<n;i++){var sp=cloudSpr(u,i%3),sc=.7+.7*rnd(i+5),w=sp.width*sc,x=(((t*spd*(.6+.4*rnd(i))+i*W/n*1.3+sx*.05)%(W+w))+W+w)%(W+w)-w,y=hz*(.08+.5*rnd(i+8));c.globalAlpha=alpha||.9;c.drawImage(sp,x,y,w,sp.height*sc)}c.globalAlpha=1}
function hills(c,W,H,hz,sx,u,layers){layers.forEach(function(L,li){var Wt=Math.ceil(W*2),img=layer('hl'+L.id,Wt,hz,function(g,w,h){var base=h-L.lift*u;var pts=[];for(var x=0;x<=w;x+=6){var y=base-(L.a1*Math.sin(PI2*L.f1*x/w+L.p1)+L.a2*Math.sin(PI2*L.f2*x/w+L.p2)+L.a3*Math.sin(PI2*L.f3*x/w+L.p3))*u;pts.push([x,y])}g.beginPath();g.moveTo(0,h);pts.forEach(function(p){g.lineTo(p[0],p[1])});g.lineTo(w,h);g.closePath();var gr=g.createLinearGradient(0,base-L.a1*2*u,0,h);gr.addColorStop(0,L.c0);gr.addColorStop(1,L.c1);g.fillStyle=gr;g.fill();
  if(L.trees){for(var i=0;i<L.trees;i++){var tx=rnd(i*3+L.id.length)*w,k=Math.round(tx/6),ty=pts[Math.min(pts.length-1,k)][1],r=(4+6*rnd(i+4))*u*L.ts;g.fillStyle=L.tc;g.beginPath();g.ellipse(tx,ty-r*.5,r*.8,r*1.2,0,0,PI2);g.fill()}}});
  wrap(c,img,0,hz-img.height,sx,L.k,W)})}
/* أرض بنسيج وطبقات منظور متحركة بسرعات مختلفة */
var FZ=0;
function groundTex(c,W,H,hz,sx,u,key,painter,bands,yEnd){var Wt=Math.round(900*u),Th=Math.round(300*u),tile=layer('gt'+key,Wt,Th,painter),N=84,ye=yEnd||H,gh=ye-hz,fd=Math.max(20,FZ-hz);for(var j=0;j<N;j++){var t0=Math.pow(j/N,1.6),t1=Math.pow((j+1)/N,1.6),y0=hz+gh*t0,y1=hz+gh*t1,s=Math.min(2.6,Math.max(.14,((y0+y1)/2-hz)/fd)),tw=Wt*s*.8,off=(((sx*s)%tw)+tw)%tw,sy0=Th*j/N,sh=Th/N;for(var x=-off;x<W;x+=tw)c.drawImage(tile,0,sy0,Wt,sh,x,y0,tw+1,y1-y0+1)}}
function haze(c,W,hz,u,col,a,h){var g=c.createLinearGradient(0,hz-h*u,0,hz+h*.35*u);g.addColorStop(0,'rgba('+col+',0)');g.addColorStop(.7,'rgba('+col+','+a+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(0,hz-h*u,W,h*1.35*u)}
function groundShade(c,W,H,hz){var g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(.35,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');c.fillStyle=g;c.fillRect(0,hz,W,H-hz)}
function blades(g,w,h,n,cols,len,seed){for(var i=0;i<n;i++){var x=rnd(i+seed)*w,y=rnd(i*1.7+seed+3)*h,l=len*(.5+rnd(i+9)),lean=(rnd(i+4)-.5)*len*.5;g.strokeStyle=cols[Math.floor(rnd(i+15)*cols.length)];g.lineWidth=Math.max(1,len*.1);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+lean*.4,y-l*.5,x+lean,y-l);g.stroke()}}

var BG={};
BG.sky=function(c,W,H,hz,t,sx,u){skyGrad(c,W,hz,'#2b78c8','#6fb7ec','#d4ecfb');sunAt(c,W*.8,hz*.28,26*u,u);clouds(c,W,H,hz,t,sx,u,5,9,.92);
 hills(c,W,H,hz,sx,u,[{id:'a',k:.05,lift:2,a1:30,a2:14,a3:6,f1:2,f2:5,f3:11,p1:.3,p2:1.2,p3:2,c0:'#a9c4d6',c1:'#c7dbe6'},{id:'b',k:.12,lift:0,a1:26,a2:12,a3:6,f1:3,f2:7,f3:13,p1:1.1,p2:.4,p3:2.6,c0:'#7fa987',c1:'#a6c3a0',trees:90,ts:.8,tc:'#6d9777'},{id:'c',k:.28,lift:-4,a1:18,a2:9,a3:4,f1:4,f2:9,f3:17,p1:2.1,p2:.9,p3:.2,c0:'#4f8d44',c1:'#6fa75a',trees:70,ts:1.3,tc:'#3f7a3a'}]);
 haze(c,W,hz,u,'226,240,250',.5,60);
 groundTex(c,W,H,hz,sx,u,'grass',function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#4f9a35');gr.addColorStop(1,'#2e7226');g.fillStyle=gr;g.fillRect(0,0,w,h);for(var i=0;i<260;i++){g.fillStyle='rgba('+(i%2?'20,70,15':'150,200,70')+','+(.05+.08*rnd(i))+')';g.beginPath();g.ellipse(rnd(i+1)*w,rnd(i+2)*h,30*rnd(i+3)+12,6+10*rnd(i+4),0,0,PI2);g.fill()}blades(g,w,h,1500,['#2f6f1f','#3f8a2b','#5ba83a','#8cc255','#26591a'],14*u+4,1);for(var k=0;k<46;k++){var fx=rnd(k+70)*w,fy=rnd(k+71)*h;g.fillStyle=['#fff','#ffd84a','#ff8fb3','#fff'][k%4];g.beginPath();g.arc(fx,fy,1.6+rnd(k)*1.6,0,PI2);g.fill()}},8);
 groundShade(c,W,H,hz)};

/* ===== خلفيات سحرية بالباستيل: قوس قزح / غروب بنفسجي ===== */
function magicBG(c,W,H,hz,t,sx,u,dusk){
 if(dusk)skyGrad(c,W,hz,'#6b4fa8','#e58fb8','#ffc8a0');else skyGrad(c,W,hz,'#9c8be0','#d9a8ec','#ffd9ee');
 sunAt(c,W*(dusk?.7:.3),hz*(dusk?.82:.35),30*u,u,dusk?'rgba(255,200,140,.9)':'rgba(255,236,250,.85)');
 /* قوس قزح */
 var cx=W*(dusk?.3:.62),cy=hz+H*.42,R=Math.max(W*.52,hz*1.5),cols=['255,70,90','255,150,60','255,225,80','110,210,110','90,170,255','130,110,230','190,110,230'];
 c.save();c.globalAlpha=dusk?.28:.5;c.lineWidth=Math.max(5,W*.011);for(var i=0;i<cols.length;i++){c.strokeStyle='rgb('+cols[i]+')';c.beginPath();c.arc(cx,cy,R-i*c.lineWidth*.95,Math.PI*1.12,Math.PI*1.88);c.stroke()}c.restore();
 clouds(c,W,H,hz,t,sx,u,5,6,dusk?.55:.8);
 /* أشجار وردية وبنفسجية بعيدة وقريبة */
 var pal=dusk?['#7b4fa0','#a35fa0','#c86fa0']:['#c46fb8','#9a7ad8','#e08fc0','#7c6bc8'];
 hills(c,W,H,hz,sx,u,[{id:'ma'+(dusk?1:0),k:.05,lift:3,a1:34,a2:14,a3:6,f1:2,f2:5,f3:11,p1:.3,p2:1.2,p3:2,c0:dusk?'#8a6fb5':'#b79ad6',c1:dusk?'#b987b0':'#d6b8e6'},{id:'mb'+(dusk?1:0),k:.13,lift:0,a1:28,a2:12,a3:6,f1:3,f2:7,f3:13,p1:1.1,p2:.4,p3:2.6,c0:dusk?'#7f9a62':'#a2d070',c1:dusk?'#9cb26a':'#bfe38a',trees:80,ts:1.5,tc:dusk?'#9a5f9a':'#b866b0'},{id:'mc'+(dusk?1:0),k:.28,lift:-4,a1:20,a2:9,a3:4,f1:4,f2:9,f3:17,p1:2.1,p2:.9,p3:.2,c0:dusk?'#6aa04a':'#7fcb4a',c1:dusk?'#8cbf5a':'#a6e063',trees:60,ts:2.2,tc:dusk?'#8a4f90':'#a85fb0'}]);
 haze(c,W,hz,u,dusk?'255,200,220':'240,215,255',.55,70);
 groundTex(c,W,H,hz,sx,u,'mg'+(dusk?1:0),function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,dusk?'#7fc84a':'#9be04f');gr.addColorStop(1,dusk?'#3f8a2f':'#4fa83a');g.fillStyle=gr;g.fillRect(0,0,w,h);for(var i=0;i<220;i++){g.fillStyle='rgba('+(i%2?'30,100,30':'200,240,110')+','+(.06+.08*rnd(i))+')';g.beginPath();g.ellipse(rnd(i+1)*w,rnd(i+2)*h,36*rnd(i+3)+14,7+11*rnd(i+4),0,0,PI2);g.fill()}blades(g,w,h,1200,['#3f8f2b','#62b73d','#8fd45a','#2f7a22'],14*u+4,2);for(var k=0;k<90;k++){g.fillStyle=['#ffb3d6','#ffffff','#d9b8ff','#ffe28a'][k%4];g.beginPath();g.arc(rnd(k+80)*w,rnd(k+81)*h,1.6+rnd(k)*2.2,0,PI2);g.fill()}},8);
 groundShade(c,W,H,hz)}
BG.magic=function(c,W,H,hz,t,sx,u){magicBG(c,W,H,hz,t,sx,u,false)};
BG.dusk=function(c,W,H,hz,t,sx,u){magicBG(c,W,H,hz,t,sx,u,true)};
BG.city=function(c,W,H,hz,t,sx,u){skyGrad(c,W,hz,'#6fa8de','#bcd8ee','#f6e9cf');sunAt(c,W*.22,hz*.5,22*u,u,'rgba(255,240,205,.8)');clouds(c,W,H,hz,t,sx,u,3,7,.7);
 function skyline(id,k,hmin,hmax,c0,c1,wmin,wmax,win,seed){var Wt=Math.ceil(W*2.2),img=layer('sk'+id,Wt,hz,function(g,w,h){var x=-10,i=0;while(x<w){var bw=(wmin+rnd(i+seed)*(wmax-wmin))*u,bh=(hmin+rnd(i*2+seed)*(hmax-hmin))*u;var gr=g.createLinearGradient(x,h-bh,x+bw,h);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(x,h-bh,bw,bh);if(rnd(i+seed+5)>.55){g.fillRect(x+bw*.3,h-bh-16*u,bw*.12,16*u)}
   if(win){var cw=7*u,ch=9*u,gx=11*u,gy=15*u;for(var yy=h-bh+8*u;yy<h-6*u;yy+=gy)for(var xx=x+6*u;xx<x+bw-cw-3*u;xx+=gx){var r=rnd(xx*.13+yy*.07+seed);g.fillStyle=r>.72?'rgba(255,226,140,.85)':r>.2?'rgba(120,160,200,.5)':'rgba(60,90,120,.55)';g.fillRect(xx,yy,cw,ch)}}x+=bw+(2+rnd(i+9)*8)*u;i++}});wrap(c,img,0,hz-img.height,sx,k,W)}
 skyline('f',.06,90,190,'#9fb8d0','#c3d4e2',44,84,false,1);skyline('m',.14,120,260,'#6c829b','#8fa4b8',54,100,true,7);skyline('n',.3,170,330,'#475569','#64748b',70,130,true,13);
 haze(c,W,hz,u,'240,226,200',.45,80);
 var cy=FZ+(H-FZ)*.42;/* رصيف */
 groundTex(c,W,H,hz,sx,u,'walk',function(g,w,h){g.fillStyle='#b9b4ab';g.fillRect(0,0,w,h);for(var i=0;i<900;i++){g.fillStyle='rgba('+(i%2?'80,75,70':'230,226,218')+','+(.04+.06*rnd(i))+')';g.fillRect(rnd(i)*w,rnd(i+1)*h,1+rnd(i+2)*3,1+rnd(i+3)*3)}g.strokeStyle='rgba(60,55,50,.45)';g.lineWidth=2;for(var x=0;x<w;x+=w/6){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}for(var y=h/6;y<h;y+=h/6){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}},9,cy);
 c.save();c.beginPath();c.rect(0,cy,W,H-cy);c.clip();var rg=c.createLinearGradient(0,cy,0,H);rg.addColorStop(0,'#3b3f46');rg.addColorStop(1,'#25282d');c.fillStyle=rg;c.fillRect(0,cy,W,H-cy);c.restore();
 c.fillStyle='#d7d2c8';c.fillRect(0,cy-5*u,W,5*u);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,cy,W,4*u);
 c.fillStyle='rgba(235,235,225,.85)';var ly=cy+(H-cy)*.55,dl=90*u,off=(((sx*1.5)%(dl*2))+dl*2)%(dl*2);for(var x=-off;x<W;x+=dl*2)c.fillRect(x,ly,dl,6*u);
 groundShade(c,W,H,hz)};
BG.beach=function(c,W,H,hz,t,sx,u){skyGrad(c,W,hz,'#2f94d8','#78c4ee','#d6f0fb');sunAt(c,W*.2,hz*.3,26*u,u);clouds(c,W,H,hz,t,sx,u,4,8,.9);
 var sh=hz-70*u;grad(c,sh,hz,[[0,'#1a86c9'],[.5,'#1fa3d6'],[1,'#52c6e0']],0,W);
 var gl=c.createLinearGradient(W*.2-90*u,0,W*.2+90*u,0);gl.addColorStop(0,'rgba(255,255,255,0)');gl.addColorStop(.5,'rgba(255,255,235,.5)');gl.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gl;c.fillRect(W*.2-90*u,sh,180*u,70*u);
 for(var i=0;i<46;i++){var wy=sh+8*u+rnd(i)*58*u,ww=(30+rnd(i+1)*60)*u*(.4+(wy-sh)/(70*u)),wx=(((rnd(i+2)*W*1.4+t*(12+rnd(i)*14)*(.4+(wy-sh)/(70*u))+sx*.1)%(W*1.4))+W*1.4)%(W*1.4)-W*.2;c.strokeStyle='rgba(255,255,255,'+(.15+.25*rnd(i+3))+')';c.lineWidth=(1+(wy-sh)/(70*u)*1.6)*u;c.beginPath();c.moveTo(wx,wy);c.lineTo(wx+ww,wy);c.stroke()}

 haze(c,W,hz,u,'220,240,250',.18,22);
 groundTex(c,W,H,hz,sx,u,'sand',function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#e9d6a3');gr.addColorStop(1,'#d7bf86');g.fillStyle=gr;g.fillRect(0,0,w,h);for(var i=0;i<2600;i++){g.fillStyle='rgba('+(i%3?'170,140,90':'255,248,225')+','+(.1+.18*rnd(i))+')';g.fillRect(rnd(i)*w,rnd(i+1)*h,1+rnd(i+2)*2,1+rnd(i+3)*2)}for(var k=0;k<14;k++){g.strokeStyle='rgba(150,120,70,.12)';g.lineWidth=2;g.beginPath();var y0=rnd(k+30)*h;g.moveTo(0,y0);for(var x=0;x<=w;x+=30)g.lineTo(x,y0+Math.sin(x*.02+k)*4);g.stroke()}},7);
 var wet=c.createLinearGradient(0,hz,0,hz+(H-hz)*.16);wet.addColorStop(0,'rgba(120,92,50,.32)');wet.addColorStop(1,'rgba(120,92,50,0)');c.fillStyle=wet;c.fillRect(0,hz,W,(H-hz)*.16);
 var fo=Math.sin(t*1.2)*3*u;c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.moveTo(0,hz+fo);for(var x=0;x<=W;x+=20)c.lineTo(x,hz+fo+Math.sin(x*.03+t*1.5+sx*.01)*3*u);c.lineTo(W,hz-4*u);c.lineTo(0,hz-4*u);c.closePath();c.fill();
 groundShade(c,W,H,hz)};
BG.snow=function(c,W,H,hz,t,sx,u){skyGrad(c,W,hz,'#7ea3cf','#b9d0e8','#eaf1f8');clouds(c,W,H,hz,t,sx,u,3,5,.6);
 hills(c,W,H,hz,sx,u,[{id:'sa',k:.05,lift:2,a1:70,a2:28,a3:9,f1:2,f2:5,f3:9,p1:.3,p2:1.2,p3:2,c0:'#f4f8ff',c1:'#b9c9de'},{id:'sb',k:.14,lift:0,a1:34,a2:16,a3:6,f1:3,f2:6,f3:12,p1:1.1,p2:.4,p3:2.6,c0:'#e7eef8',c1:'#c9d6e6',trees:110,ts:1.1,tc:'#3d5a4d'},{id:'sc',k:.3,lift:-3,a1:14,a2:7,a3:3,f1:4,f2:8,f3:15,p1:2.1,p2:.9,p3:.2,c0:'#f8fbff',c1:'#dbe6f3',trees:60,ts:1.8,tc:'#2f4b40'}]);
 haze(c,W,hz,u,'235,242,250',.5,60);
 groundTex(c,W,H,hz,sx,u,'snow',function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f6f9fd');gr.addColorStop(1,'#d8e4f2');g.fillStyle=gr;g.fillRect(0,0,w,h);for(var i=0;i<120;i++){g.fillStyle='rgba(140,165,205,'+(.06+.08*rnd(i))+')';g.beginPath();g.ellipse(rnd(i)*w,rnd(i+1)*h,30+rnd(i+2)*60,3+rnd(i+3)*7,0,0,PI2);g.fill()}for(var k=0;k<700;k++){g.fillStyle='rgba(255,255,255,'+(.5+.5*rnd(k))+')';g.fillRect(rnd(k+5)*w,rnd(k+6)*h,1.5,1.5)}},7);
 for(var i=0;i<90;i++){var z=.4+rnd(i+2)*1.1,fx=((rnd(i)*W+Math.sin(t*.8+i)*22*z-t*14*z+sx*.2*z)%W+W)%W,fy=((rnd(i+9)*H+t*(46+60*z))%H);c.fillStyle='rgba(255,255,255,'+(.55+.4*rnd(i+3))+')';c.beginPath();c.arc(fx,fy,(1.2+2.2*z)*u,0,PI2);c.fill()}
 groundShade(c,W,H,hz)};
BG.forest=function(c,W,H,hz,t,sx,u){skyGrad(c,W,hz,'#9fd0c0','#d4ead2','#f3f6d8');
 for(var l=0;l<3;l++){(function(l){var Wt=Math.ceil(W*2.2),k=[.08,.2,.4][l],cols=[['#7fa793','#9bbfa8'],['#3f7d58','#5a9a6e'],['#1e5a34','#2f7447']][l],n=[46,34,24][l],sc=[.8,1.15,1.7][l],img=layer('fo'+l,Wt,hz,function(g,w,h){for(var i=0;i<n;i++){var x=rnd(i*5+l)*w,th=(120+140*rnd(i+l))*u*sc,tw=th*.22,gr=g.createLinearGradient(x-tw,0,x+tw,0);gr.addColorStop(0,cols[0]);gr.addColorStop(1,cols[1]);g.fillStyle=l===2?'#4a3321':'#5e4a3a';g.fillRect(x-tw*.12,h-th*.6,tw*.24,th*.6);for(var j=0;j<5;j++){var cy=h-th*(.35+.17*j),rr=tw*(1.2-j*.12);var rg=g.createRadialGradient(x-rr*.25,cy-rr*.3,rr*.1,x,cy,rr*1.2);rg.addColorStop(0,cols[1]);rg.addColorStop(1,cols[0]);g.fillStyle=rg;g.beginPath();g.ellipse(x,cy,rr,rr*.8,0,0,PI2);g.fill()}}});wrap(c,img,0,hz-img.height,sx,k,W);if(l===0)haze(c,W,hz,u,'215,236,215',.5,90);if(l===1)haze(c,W,hz,u,'200,226,200',.3,70)})(l)}
 for(var i=0;i<6;i++){var rx=((i*W/5+sx*.05+W*.1)%(W+200))-100;var g=c.createLinearGradient(rx,0,rx+120*u,hz);g.addColorStop(0,'rgba(255,248,200,.22)');g.addColorStop(1,'rgba(255,248,200,0)');c.fillStyle=g;c.beginPath();c.moveTo(rx,0);c.lineTo(rx+50*u,0);c.lineTo(rx+220*u,hz);c.lineTo(rx+80*u,hz);c.closePath();c.fill()}
 groundTex(c,W,H,hz,sx,u,'forest',function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a6a2c');gr.addColorStop(1,'#26471d');g.fillStyle=gr;g.fillRect(0,0,w,h);for(var i=0;i<220;i++){g.fillStyle='rgba('+(i%2?'90,60,30':'140,100,40')+','+(.15+.2*rnd(i))+')';g.beginPath();g.ellipse(rnd(i)*w,rnd(i+1)*h,6+rnd(i+2)*14,3+rnd(i+3)*5,rnd(i)*3,0,PI2);g.fill()}blades(g,w,h,900,['#1f4a17','#356a26','#4f8a35'],12*u+3,5)},8);groundShade(c,W,H,hz)};
BG.village=function(c,W,H,hz,t,sx,u){skyGrad(c,W,hz,'#4b97dc','#92cbef','#f3ead2');sunAt(c,W*.8,hz*.3,22*u,u);clouds(c,W,H,hz,t,sx,u,4,7,.85);
 hills(c,W,H,hz,sx,u,[{id:'va',k:.06,lift:4,a1:28,a2:12,a3:5,f1:2,f2:5,f3:11,p1:.3,p2:1.2,p3:2,c0:'#9db9a2',c1:'#bfd2bb'},{id:'vb',k:.15,lift:0,a1:20,a2:9,a3:4,f1:3,f2:7,f3:13,p1:1.1,p2:.4,p3:2.6,c0:'#6e9d58',c1:'#8db46c',trees:70,ts:1.2,tc:'#4f8040'}]);
 var Wt=Math.ceil(W*2.2),hs=layer('vh',Wt,hz,function(g,w,h){for(var i=0;i<14;i++){var x=rnd(i)*w,bw=(70+rnd(i+1)*50)*u,bh=(46+rnd(i+2)*34)*u,wall=['#ead8b0','#e3c79a','#f1e4c4','#d9bf92'][i%4],roof=['#b4532a','#9c3f23','#a8482b'][i%3];var gr=g.createLinearGradient(x,0,x+bw,0);gr.addColorStop(0,wall);gr.addColorStop(1,mix(wall,'#8a7a5a',.35));g.fillStyle=gr;g.fillRect(x,h-bh,bw,bh);g.fillStyle=roof;g.beginPath();g.moveTo(x-6*u,h-bh);g.lineTo(x+bw/2,h-bh-bw*.3);g.lineTo(x+bw+6*u,h-bh);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.18)';g.beginPath();g.moveTo(x+bw/2,h-bh-bw*.3);g.lineTo(x+bw+6*u,h-bh);g.lineTo(x+bw/2,h-bh);g.closePath();g.fill();g.fillStyle='#5a3a24';g.fillRect(x+bw*.4,h-bh*.55,bw*.2,bh*.55);g.fillStyle='#9ec8e6';g.fillRect(x+bw*.1,h-bh*.8,bw*.18,bh*.22);g.fillRect(x+bw*.72,h-bh*.8,bw*.18,bh*.22)}});wrap(c,hs,0,hz-hs.height,sx,.3,W);
 haze(c,W,hz,u,'240,232,210',.35,50);
 groundTex(c,W,H,hz,sx,u,'dirt',function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#b99562');gr.addColorStop(1,'#8c6a3e');g.fillStyle=gr;g.fillRect(0,0,w,h);for(var i=0;i<2200;i++){g.fillStyle='rgba('+(i%3?'80,55,30':'230,205,160')+','+(.1+.2*rnd(i))+')';g.fillRect(rnd(i)*w,rnd(i+1)*h,1+rnd(i+2)*3,1+rnd(i+3)*2)}blades(g,w,h,260,['#6a8a3a','#4f7a2c'],9*u+2,9)},7);groundShade(c,W,H,hz)};
BG.night=function(c,W,H,hz,t,sx,u){skyGrad(c,W,hz,'#050a1c','#0e1d44','#27407a');for(var i=0;i<130;i++){c.fillStyle='rgba(255,255,255,'+(.35+.6*Math.abs(Math.sin(t*1.7+i)))*(.4+.6*rnd(i+3))+')';var s=(.8+rnd(i+5)*1.8)*u;c.fillRect(rnd(i)*W,rnd(i+99)*hz*.95,s,s)}
 sunAt(c,W*.78,hz*.3,22*u,u,'rgba(220,232,255,.7)');c.fillStyle='#f4f6ff';c.beginPath();c.arc(W*.78,hz*.3,22*u,0,PI2);c.fill();
 hills(c,W,H,hz,sx,u,[{id:'na',k:.06,lift:4,a1:30,a2:12,a3:5,f1:2,f2:5,f3:11,p1:.3,p2:1.2,p3:2,c0:'#162548',c1:'#1e3260'},{id:'nb',k:.2,lift:-2,a1:18,a2:9,a3:4,f1:3,f2:8,f3:15,p1:1.4,p2:.9,p3:.2,c0:'#0c1a30',c1:'#12233f',trees:80,ts:1.4,tc:'#08121f'}]);
 groundTex(c,W,H,hz,sx,u,'ngrass',function(g,w,h){var gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#14301f');gr.addColorStop(1,'#07140d');g.fillStyle=gr;g.fillRect(0,0,w,h);blades(g,w,h,1100,['#0c2416','#1b4a2c','#2c6a40'],12*u+3,3)},7);groundShade(c,W,H,hz)};
function room(c,W,H,hz,u,wall0,wall1,floor0,floor1,sx,fkey){grad(c,0,hz,[[0,wall0],[1,wall1]],0,W);for(var x=0;x<W;x+=90*u){c.fillStyle='rgba(255,255,255,.03)';c.fillRect(x,0,45*u,hz)}c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,hz-20*u,W,20*u);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,hz-22*u,W,3*u);
 groundTex(c,W,H,hz,sx,u,fkey,function(g,w,h){g.fillStyle=floor0;g.fillRect(0,0,w,h);for(var i=0;i<16;i++){g.fillStyle=i%2?floor1:floor0;g.fillRect(0,h/16*i,w,h/16);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,h/16*i,w,1.5)}for(var k=0;k<260;k++){g.strokeStyle='rgba(60,35,15,'+(.05+.08*rnd(k))+')';g.beginPath();var y0=rnd(k)*h,x0=rnd(k+1)*w;g.moveTo(x0,y0);g.lineTo(x0+30+rnd(k+2)*90,y0+(rnd(k+3)-.5)*3);g.stroke()}for(var j=0;j<7;j++){var bx=w/7*j+rnd(j)*40;g.fillStyle='rgba(0,0,0,.12)';g.fillRect(bx,0,1.5,h)}},6);groundShade(c,W,H,hz)}
function windowLight(c,x,y,w,h,u,sx,k){var gr=c.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,'#6db6ea');gr.addColorStop(1,'#cfe9f8');c.fillStyle=gr;c.fillRect(x,y,w,h);c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(x+w*.3,y+h*.35,w*.2,h*.08,0,0,PI2);c.fill();c.beginPath();c.ellipse(x+w*.65,y+h*.5,w*.16,h*.06,0,0,PI2);c.fill();c.strokeStyle='#f1f5f9';c.lineWidth=7*u;c.strokeRect(x,y,w,h);c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.moveTo(x,y+h/2);c.lineTo(x+w,y+h/2);c.stroke();c.save();c.globalAlpha=.16;c.fillStyle='#fff8c8';c.beginPath();c.moveTo(x,y+h);c.lineTo(x+w,y+h);c.lineTo(x+w*1.6,y+h*3.2);c.lineTo(x-w*.1,y+h*3.2);c.closePath();c.fill();c.restore()}
BG.classroom=function(c,W,H,hz,t,sx,u){room(c,W,H,hz,u,'#f2e8cf','#e4d6b0','#b07a45','#9c6937',sx,'cl');var bx=W*.14-sx*.25,bw=W*.42,by=H*.1,bh=H*.3;c.fillStyle='#5a3b22';c.fillRect(bx-10*u,by-10*u,bw+20*u,bh+20*u);var g=c.createLinearGradient(bx,by,bx+bw,by+bh);g.addColorStop(0,'#1f4a36');g.addColorStop(1,'#16382a');c.fillStyle=g;c.fillRect(bx,by,bw,bh);c.fillStyle='rgba(255,255,255,.07)';for(var i=0;i<6;i++){c.beginPath();c.ellipse(bx+bw*rnd(i),by+bh*rnd(i+2),60*u,8*u,rnd(i)*3,0,PI2);c.fill()}c.fillStyle='rgba(255,255,255,.9)';c.font='600 '+(30*u)+'px Cairo,Arial,sans-serif';c.textAlign='center';c.direction='ltr';c.fillText('Good morning!',bx+bw*.5,by+bh*.45);c.font='500 '+(22*u)+'px Cairo,Arial,sans-serif';c.fillText('A B C   1 2 3',bx+bw*.5,by+bh*.75);c.fillStyle='#7b5836';c.fillRect(bx,by+bh+10*u,bw,8*u);
 windowLight(c,W*.66-sx*.25,H*.1,W*.2,H*.3,u,sx);[['#ef4444',.07],['#3b82f6',.1]].forEach(function(p,i){c.fillStyle='#fff';c.fillRect(W*(.89+i*.05)-sx*.25,H*.14,W*.04,H*.14);c.fillStyle=p[0];c.fillRect(W*(.895+i*.05)-sx*.25,H*.16,W*.03,H*.05)})};
BG.room=function(c,W,H,hz,t,sx,u){room(c,W,H,hz,u,'#f0d9b0','#e2c391','#a8743f','#93622f',sx,'rm');windowLight(c,W*.62-sx*.25,H*.1,W*.22,H*.32,u,sx);c.fillStyle='#8b5e3c';c.fillRect(W*.08-sx*.25,H*.12,W*.14,H*.2);c.fillStyle='#f6a6c8';c.fillRect(W*.09-sx*.25,H*.135,W*.12,H*.17);c.fillStyle='#d1495b';c.fillRect(W*.04-sx*.25,hz-120*u,W*.2,120*u);c.fillStyle='rgba(255,255,255,.12)';c.fillRect(W*.04-sx*.25,hz-120*u,W*.2,8*u)};
BG.kitchen=function(c,W,H,hz,t,sx,u){room(c,W,H,hz,u,'#eef2f6','#dde4ec','#d9cdb8','#c8bba3',sx,'kt');for(var x=0;x<W;x+=48*u)for(var y=0;y<hz-20*u;y+=48*u){c.strokeStyle='rgba(0,0,0,.06)';c.strokeRect(x,y,48*u,48*u)}var o=sx*.25;c.fillStyle='#8a5a34';c.fillRect(-o,hz-120*u,W*.46,100*u);c.fillStyle='#e6e9ee';c.fillRect(-o,hz-130*u,W*.46,12*u);c.fillStyle='#8a5a34';c.fillRect(W*.52-o,H*.1,W*.3,H*.14);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(W*.52-o,H*.1+H*.14-5*u,W*.3,5*u);windowLight(c,W*.52-o,H*.3,W*.2,H*.18,u,sx)};
A.engBg=function(c,id,W,H,hz,t,sx,u){if(!on())return false;var m={magic:'magic',dusk:'dusk',sky:'sky',field:'sky',park:'sky',garden:'sky',city:'city',beach:'beach',snow:'snow',forest:'forest',village:'village',night:'night',classroom:'classroom',room:'room',kitchen:'kitchen'}[id];if(!m||!BG[m])return false;var PRj=A.lastProj,hz2,cm=A._cur;if(cm.mode==='3d'&&PRj&&PRj.c){FZ=PRj([PRj.c.tx,0,0])[1];hz2=Math.min(hz,FZ-H*.12)}else{FZ=hz;hz2=hz-Math.round((m==='classroom'||m==='room'||m==='kitchen'?.13:.18)*H)}BG[m](c,W,H,hz2,t,sx,u);return true};

/* ===== 3) عناصر واقعية (أشجار، مبانٍ، أعمدة) ===== */
function shadow(c,x,y,rx,ry){var g=c.createRadialGradient(x,y,1,x,y,rx);g.addColorStop(0,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');c.save();c.translate(0,0);c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,PI2);c.fill();c.restore()}
function foliage(c,x,y,r,dark,mid,light,seed,n){for(var i=0;i<n;i++){var a=rnd(i+seed)*PI2,d=Math.sqrt(rnd(i+seed+1))*r*.75,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.8,rr=r*(.28+.22*rnd(i+seed+2)),gr=c.createRadialGradient(px-rr*.3,py-rr*.4,rr*.1,px,py,rr);gr.addColorStop(0,i%3===0?light:mid);gr.addColorStop(1,dark);c.fillStyle=gr;c.beginPath();c.arc(px,py,rr,0,PI2);c.fill()}}
var RP={
tree:function(c,x,y,s,u,t,col){var sw=Math.sin(t*1.1+x*.01)*2*s;shadow(c,x+18*s,y,46*s,9*s);var g=c.createLinearGradient(x-8*s,0,x+8*s,0);g.addColorStop(0,'#4a3220');g.addColorStop(.5,'#7a5636');g.addColorStop(1,'#3a2616');c.fillStyle=g;c.beginPath();c.moveTo(x-9*s,y);c.quadraticCurveTo(x-5*s,y-30*s,x-5*s,y-60*s);c.lineTo(x+5*s,y-60*s);c.quadraticCurveTo(x+5*s,y-30*s,x+10*s,y);c.closePath();c.fill();c.strokeStyle='rgba(30,18,8,.4)';c.lineWidth=1.2*u;for(var i=0;i<5;i++){c.beginPath();c.moveTo(x-4*s+i*2*s,y-4*s);c.lineTo(x-3*s+i*1.6*s,y-52*s);c.stroke()}
 c.save();c.translate(sw,0);foliage(c,x,y-92*s,50*s,col?mix(col,'#000000',.42):'#1d5a22',col||'#2f8a35',col?mix(col,'#ffffff',.42):'#6cc055',1+Math.floor(x)%7,22);c.restore()},
pine:function(c,x,y,s,u,t){shadow(c,x+14*s,y,34*s,7*s);c.fillStyle='#4a3220';c.fillRect(x-4*s,y-24*s,8*s,24*s);for(var i=0;i<5;i++){var w=(40-i*6.5)*s,yy=y-18*s-i*26*s,g=c.createLinearGradient(x-w,0,x+w,0);g.addColorStop(0,'#133f23');g.addColorStop(.55,'#1f6a35');g.addColorStop(1,'#0e3019');c.fillStyle=g;c.beginPath();c.moveTo(x,yy-44*s);c.lineTo(x+w,yy);c.quadraticCurveTo(x,yy+8*s,x-w,yy);c.closePath();c.fill()}},
palm:function(c,x,y,s,u,t){var sw=Math.sin(t*1.5+x)*4*s;shadow(c,x+20*s,y,40*s,8*s);var g=c.createLinearGradient(x-8*s,0,x+10*s,0);g.addColorStop(0,'#7c5a35');g.addColorStop(.5,'#a9824f');g.addColorStop(1,'#5f4426');c.strokeStyle=g;c.lineWidth=11*s;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14*s,y-60*s,x+sw,y-118*s);c.stroke();c.strokeStyle='rgba(50,30,10,.35)';c.lineWidth=1.5*u;for(var k=1;k<9;k++){var q=k/9,px=lerp(x,x+sw,q)+Math.sin(q*3)*6*s,py=y-118*s*q;c.beginPath();c.moveTo(px-5*s,py);c.lineTo(px+5*s,py-2*s);c.stroke()}
 [[-58,-6],[-42,-30],[-14,-42],[18,-40],[46,-26],[60,-4],[-30,10],[30,12]].forEach(function(l,i){var hx=x+sw,hy=y-118*s;c.strokeStyle=i%2?'#2e8a3c':'#1f7430';c.lineWidth=7*s;c.lineCap='round';c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(hx+l[0]*s*.6,hy+l[1]*s-20*s,hx+l[0]*s,hy+l[1]*s+10*s);c.stroke();c.strokeStyle='rgba(180,230,120,.45)';c.lineWidth=2*s;c.stroke()});c.fillStyle='#5a3a1c';c.beginPath();c.arc(x+sw-4*s,y-114*s,5*s,0,PI2);c.arc(x+sw+5*s,y-112*s,5*s,0,PI2);c.fill()},
bush:function(c,x,y,s,u,t,col){col=col||(typeof t==='string'?t:null);shadow(c,x,y,32*s,6*s);foliage(c,x,y-16*s,28*s,col?mix(col,'#000000',.42):'#174d1f',col||'#2c7e32',col?mix(col,'#ffffff',.42):'#62b650',3+Math.floor(x)%5,12)},
rock:function(c,x,y,s,u){shadow(c,x+6*s,y,30*s,6*s);var g=c.createLinearGradient(x-24*s,y-30*s,x+24*s,y);g.addColorStop(0,'#b6b8bb');g.addColorStop(1,'#6a6d73');c.fillStyle=g;c.beginPath();c.moveTo(x-26*s,y);c.lineTo(x-20*s,y-18*s);c.lineTo(x-6*s,y-30*s);c.lineTo(x+12*s,y-26*s);c.lineTo(x+26*s,y-8*s);c.lineTo(x+28*s,y);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(x-18*s,y-17*s);c.lineTo(x-6*s,y-29*s);c.lineTo(x+4*s,y-27*s);c.lineTo(x-8*s,y-14*s);c.closePath();c.fill()},
house:function(c,x,y,w,h,col,roof,u){shadow(c,x+w*.1,y,w*.62,10*u);var g=c.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,col);g.addColorStop(1,mix(col,'#6a5a40',.35));c.fillStyle=g;c.fillRect(x-w/2,y-h,w,h);c.fillStyle='rgba(0,0,0,.08)';for(var i=1;i<h/(14*u);i++)c.fillRect(x-w/2,y-h+i*14*u,w,1.2*u);var rg=c.createLinearGradient(0,y-h*1.6,0,y-h);rg.addColorStop(0,roof);rg.addColorStop(1,mix(roof,'#000000',.3));c.fillStyle=rg;c.beginPath();c.moveTo(x-w/2-8*u,y-h);c.lineTo(x,y-h-h*.55);c.lineTo(x+w/2+8*u,y-h);c.closePath();c.fill();c.fillStyle='rgba(0,0,0,.2)';c.beginPath();c.moveTo(x,y-h-h*.55);c.lineTo(x+w/2+8*u,y-h);c.lineTo(x,y-h);c.closePath();c.fill();c.fillStyle='#5b3822';c.fillRect(x-w*.12,y-h*.55,w*.24,h*.55);c.fillStyle='#d9b24a';c.beginPath();c.arc(x+w*.07,y-h*.28,2.2*u,0,PI2);c.fill();[-.34,.2].forEach(function(o){var wx=x+w*o,wy=y-h*.8,ww=w*.18,wh=h*.24,gg=c.createLinearGradient(0,wy,0,wy+wh);gg.addColorStop(0,'#8fc6ea');gg.addColorStop(1,'#d8eefa');c.fillStyle='#f4efe4';c.fillRect(wx-3*u,wy-3*u,ww+6*u,wh+6*u);c.fillStyle=gg;c.fillRect(wx,wy,ww,wh);c.fillStyle='#f4efe4';c.fillRect(wx+ww/2-1*u,wy,2*u,wh);c.fillRect(wx,wy+wh/2-1*u,ww,2*u)})},
lamp:function(c,x,y,s,u){shadow(c,x+8*s,y,14*s,4*s);var g=c.createLinearGradient(x-3*s,0,x+3*s,0);g.addColorStop(0,'#2c333c');g.addColorStop(1,'#5b6672');c.fillStyle=g;c.fillRect(x-2.5*s,y-96*s,5*s,96*s);c.fillRect(x-6*s,y-6*s,12*s,6*s);c.fillRect(x-2*s,y-100*s,22*s,3.5*s);var gl=c.createRadialGradient(x+18*s,y-92*s,1,x+18*s,y-92*s,44*s);gl.addColorStop(0,'rgba(255,236,170,.55)');gl.addColorStop(1,'rgba(255,236,170,0)');c.fillStyle=gl;c.beginPath();c.arc(x+18*s,y-92*s,44*s,0,PI2);c.fill();c.fillStyle='#fff3c4';c.beginPath();c.ellipse(x+18*s,y-96*s,8*s,3.5*s,0,0,PI2);c.fill()},
flower:function(c,x,y,s,u,t){var sw=Math.sin(t*1.8+x)*2*s;c.strokeStyle='#2f7a2c';c.lineWidth=2.4*s;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+sw,y-12*s,x+sw*1.4,y-24*s);c.stroke();var cols=['#ff5d7a','#ffd23f','#ffffff','#ff9ac1'],pc=cols[Math.floor(Math.abs(x))%4];for(var i=0;i<6;i++){var a=i/6*PI2;c.fillStyle=pc;c.beginPath();c.ellipse(x+sw*1.4+Math.cos(a)*5*s,y-26*s+Math.sin(a)*5*s,4.4*s,3*s,a,0,PI2);c.fill()}c.fillStyle='#f6b800';c.beginPath();c.arc(x+sw*1.4,y-26*s,3*s,0,PI2);c.fill()}
};

/* ===== 4) حركة شفاه إنجليزية: أشكال الفم حسب الحروف (إغلاق m/b/p، تدوير o/u، اتساع ee، أسنان f/v) ===== */
var VQ={a:[.95,.05],e:[.55,.55],i:[.35,.85],y:[.3,.6],o:[.7,-.7],u:[.38,-.85],w:[.3,-.9],r:[.3,-.35],l:[.4,.3],t:[.22,.35],d:[.25,.3],n:[.22,.3],s:[.16,.6],z:[.16,.6],k:[.35,.1],g:[.35,.1],h:[.4,.1],j:[.25,-.3],c:[.3,.2],x:[.25,.3],q:[.25,-.5],m:[0,0],b:[0,0],p:[0,0],f:[.14,.3],v:[.14,.3],'th':[.22,.4],'sh':[.25,-.45],'ch':[.28,-.35],'ng':[.28,.2],'oo':[.32,-.9],'ee':[.3,.9],'ea':[.4,.8],'ou':[.7,-.4],'ow':[.7,-.4],'oi':[.6,-.3],'ai':[.55,.4],'ay':[.55,.4],'au':[.75,-.2],'aw':[.75,-.2],'ie':[.4,.7],'ph':[.14,.3],'wh':[.3,-.9]};
var VOW='aeiouy';
function units(text){var out=[],words=text.toLowerCase().replace(/[^a-z' .,!?;:\-]/g,' ').split(/(\s+|[.,!?;:\-]+)/);words.forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){out.push({o:0,w:0,wt:.5,gap:1});return}if(/^[.!?]+$/.test(w)){out.push({o:0,w:0,wt:2.2,gap:1});return}if(/^[,;:\-]+$/.test(w)){out.push({o:0,w:0,wt:1.1,gap:1});return}w=w.replace(/'/g,'');var i=0;while(i<w.length){var d=w.substr(i,2),ch=w[i],key=null,len=1;if(VQ[d]&&d.length===2){key=d;len=2}else if(ch==='e'&&i===w.length-1&&w.length>2){i++;continue}else key=ch;var q=VQ[key];if(!q){i++;continue}var isV=VOW.indexOf(key[0])>=0&&key!=='y'||len===2&&/^(oo|ee|ea|ou|ow|oi|ai|ay|au|aw|ie)$/.test(key);out.push({o:q[0],w:q[1],wt:isV?(len===2?2.1:1.6):(q[0]===0?.55:.55)});i+=len}});return out}
var VCC=new WeakMap();
function visemeFor(P,cp){var key=cp.text+'|'+cp.t0+'|'+cp.t1,c=VCC.get(cp);if(c&&c.k===key)return c;var us=units(cp.text||'');var tot=0;us.forEach(function(u){tot+=u.wt});var span=(cp.t1-cp.t0)*.93,t=cp.t0+.05;var k=[];if(tot>0){var step=span/tot;us.forEach(function(u){var d=step*u.wt;k.push({c:t+d/2,o:u.o,w:u.w,gap:u.gap});t+=d})}c={k:key,keys:k};VCC.set(cp,c);return c}
A.engViseme=function(P,ac,t){var cs=P.caps||[];for(var i=0;i<cs.length;i++){var cp=cs[i];if(cp.a!==ac.id||t<cp.t0||t>=cp.t1)continue;var ks=visemeFor(P,cp).keys;if(!ks.length)return null;if(t<=ks[0].c){var s0=Math.max(0,1-(ks[0].c-t)/.06);return{o:ks[0].o*s0,w:ks[0].w*s0}}for(var j=0;j<ks.length-1;j++){var a=ks[j],b=ks[j+1];if(t>=a.c&&t<b.c){var s=(t-a.c)/(b.c-a.c),e=(1-Math.cos(Math.PI*s))/2;return{o:lerp(a.o,b.o,e),w:lerp(a.w,b.w,e)}}}var L=ks[ks.length-1],f=Math.max(0,1-(t-L.c)/.08);return{o:L.o*f,w:L.w*f}}return null};
var Lp2=A.livePose;A.livePose=function(P,ac,t){var p=Lp2(P,ac,t);if(!P.engAr)return p;var v=A.engViseme(P,ac,t);if(v){var hasClip=A.clipMouth&&A.clipMouth(P,ac,t)!=null;p.f[1]=hasClip?Math.max(p.f[1]*.5,p.f[1]):Math.max(0,Math.min(1,v.o*(ac.eng&&ac.eng.f?.95:1)));p.f[3]=Math.max(-.25,Math.min(1,(p.f[3]||0)*.6+v.w*.4));p.b.head=p.b.head||[0,0,0];p.b.head[0]+=v.o*1.6}return p};
A.realP=RP;
/* ===== أثاث واقعي: كرسي/مقعد/كنبة/طاولة ===== */
A.realP=A.realP||{};
A.realP.seat=function(c,pr,s,u){var ty=pr.type,fl=pr.flip?-1:1,wood=pr.col||'#a16207',dk='#713f12';
 function box(x,y,w,h,col,r){var g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,.28)');c.fillStyle=col;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r||2);else c.rect(x,y,w,h);c.fill();c.fillStyle=g;c.fill()}
 c.save();c.scale(fl,1);
 c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,0,(ty==='sofa'?72:ty==='bench'?56:ty==='table'?44:24)*s,5*s,0,0,7);c.fill();
 if(ty==='chair'){box(-14*s,-72*s,5*s,40*s,wood);box(-14*s,-74*s,26*s,5*s,dk);box(-16*s,-34*s,34*s,5*s,wood,2);box(-14*s,-29*s,5*s,29*s,dk);box(11*s,-29*s,5*s,29*s,dk);box(-14*s,-60*s,26*s,3*s,dk)}
 else if(ty==='bench'){box(-52*s,-36*s,104*s,6*s,wood,2);box(-52*s,-64*s,104*s,5*s,wood);box(-52*s,-52*s,104*s,5*s,wood);box(-46*s,-30*s,6*s,30*s,'#374151');box(40*s,-30*s,6*s,30*s,'#374151');box(-47*s,-64*s,5*s,34*s,'#374151');box(41*s,-64*s,5*s,34*s,'#374151')}
 else if(ty==='sofa'){var sc='#be185d';if(pr.col)sc=pr.col;box(-66*s,-74*s,132*s,44*s,sc,10*s);box(-72*s,-52*s,16*s,38*s,sc,8*s);box(56*s,-52*s,16*s,38*s,sc,8*s);box(-56*s,-40*s,112*s,12*s,sc,6*s);c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.5*s;c.beginPath();c.moveTo(0,-40*s);c.lineTo(0,-28*s);c.stroke();box(-62*s,-14*s,6*s,14*s,dk);box(56*s,-14*s,6*s,14*s,dk)}
 else if(ty==='table'){box(-46*s,-48*s,92*s,7*s,wood,3);box(-42*s,-41*s,7*s,41*s,dk);box(35*s,-41*s,7*s,41*s,dk);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(-40*s,-47*s,80*s,2*s)}
 c.restore()};

})();

/* ===== تدرّج لوني وإضاءة سينمائية (مفتاح دافئ + إضاءة حافة + توهّج + فينيت ناعم) ===== */
(function(){var A=window.DHAnim;if(!A)return;var od=A.draw,tmp=null,tc=null;
 A.draw=function(c,P,t,o){var r=od.apply(this,arguments);if(!(P&&P.engAr)||P.noGrade)return r;
  try{var cv=c.canvas;if(!cv)return r;var W=cv.width,H=cv.height;
   /* توهّج: نسخة مصغّرة مموّهة تُضاف بالشاشة */
   var sw=Math.max(64,W>>2),sh=Math.max(36,H>>2);if(!tmp||tmp.width!==sw||tmp.height!==sh){tmp=document.createElement('canvas');tmp.width=sw;tmp.height=sh;tc=tmp.getContext('2d')}
   tc.save();tc.filter='blur(5px) brightness(1.25) contrast(1.35)';tc.drawImage(cv,0,0,sw,sh);tc.restore();
   c.save();c.globalCompositeOperation='screen';c.globalAlpha=.22;c.drawImage(tmp,0,0,W,H);c.restore();
   /* مفتاح دافئ من الأعلى-اليمين وتعتيم بارد في الظل */
   c.save();c.globalCompositeOperation='soft-light';var g=c.createLinearGradient(W*.85,0,W*.1,H);g.addColorStop(0,'rgba(255,208,140,.55)');g.addColorStop(.55,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(60,80,170,.45)');c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
   /* تباين وتشبّع خفيفان */
   c.save();c.globalCompositeOperation='overlay';c.globalAlpha=.16;c.drawImage(cv,0,0);c.restore();
   /* فينيت ناعم */
   c.save();var v=c.createRadialGradient(W/2,H*.5,Math.min(W,H)*.45,W/2,H*.5,Math.max(W,H)*.78);v.addColorStop(0,'rgba(10,10,30,0)');v.addColorStop(1,'rgba(10,10,30,.34)');c.fillStyle=v;c.fillRect(0,0,W,H);c.restore();
  }catch(e){}
  return r};
})();

/* ===== وجه جديد للشخصيات البشرية: عيون كبيرة لامعة، جفون، رموش، أنف وفم بأسنان ولسان ===== */
(function(){var A=window.DHAnim;if(!A)return;
function h2(h){h=String(h||'#888').replace('#','');if(h.length===3)h=h.split('').map(function(x){return x+x}).join('');return[parseInt(h.substr(0,2),16)||0,parseInt(h.substr(2,2),16)||0,parseInt(h.substr(4,2),16)||0]}
function sh(h,a){var c=h2(h).map(function(v){return Math.round(a<0?v*(1+a):v+(255-v)*a)});return 'rgb('+c.join(',')+')'}
function mv(m,v){return[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]}
function ad(a,b){return[a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
function cl(v,a,b){return v<a?a:v>b?b:v}
A.faceHook=function(c,PR,hc,R,hr,pose,ch,sp,flat,u,ol,olc){
 if(A.faceStyle!=='pixar'||!(A._cur&&A._cur.engAr)||sp!=='human'||ch.photo)return false;
 var fw=PR.view(mv(R,[0,0,1])),fz=fw[2];if(fz<.08)return true;
 var rv=PR.view(mv(R,[1,0,0])),ang=Math.atan2(-rv[1],rv[0]),sc=hr*PR(hc)[3],sx=Math.sqrt(fz),skin=ch.skin||'#f1c27d',hair=ch.hairC||'#3b2a20',fem=!!(ch.dress||/^(ponytail|bun|long)$/.test(ch.hair||''));
 function sf(x,y){return PR(ad(hc,mv(R,[x*hr,y*hr,Math.sqrt(Math.max(0,1-x*x-y*y))*hr])))}
 var open=cl(pose.f[0],0,1.3),mo=cl(pose.f[1],0,1),br=cl(pose.f[2],-1,1),sm=Math.max(cl(pose.f[3],-1,1),mo<.1?.4:.15);
 c.lineCap='round';c.lineJoin='round';
 /* خدود وظلال خفيفة */
 [1,-1].forEach(function(s){var p=sf(s*.6,-.18),g=c.createRadialGradient(p[0],p[1],0,p[0],p[1],.26*sc);g.addColorStop(0,'rgba(255,120,130,'+(.34+.16*Math.max(0,sm))+')');g.addColorStop(1,'rgba(255,120,130,0)');c.fillStyle=g;c.beginPath();c.ellipse(p[0],p[1],.26*sc*sx,.2*sc,ang,0,7);c.fill()});
 /* العيون */
 [1,-1].forEach(function(s){var p=sf(s*.4,.1);c.save();c.translate(p[0],p[1]);c.rotate(ang);
  var rw=.27*sc*sx,rh=.34*sc*Math.min(Math.max(open,.04),1.12);
  if(open<.14){c.strokeStyle='#1b1220';c.lineWidth=Math.max(2,.06*sc);c.beginPath();c.moveTo(-rw,0);c.quadraticCurveTo(0,rh*.5+.08*sc,rw,0);c.stroke();c.restore();return}
  c.save();c.beginPath();c.ellipse(0,0,rw,rh,0,0,7);c.clip();
  var wg=c.createLinearGradient(0,-rh,0,rh);wg.addColorStop(0,'#cfd6e6');wg.addColorStop(.35,'#ffffff');wg.addColorStop(1,'#f3f6fb');c.fillStyle=wg;c.fillRect(-rw,-rh,rw*2,rh*2);
  var pr=Math.min(rw,rh*1.05)*.86,ic=ch.eyeC||'#5b3a1e',iy=rh*.03,ig=c.createRadialGradient(0,iy+pr*.18,pr*.1,0,iy,pr);ig.addColorStop(0,sh(ic,.55));ig.addColorStop(.55,ic);ig.addColorStop(1,sh(ic,-.62));c.fillStyle=ig;c.beginPath();c.arc(0,iy,pr,0,7);c.fill();
  c.strokeStyle='rgba(10,6,16,.7)';c.lineWidth=Math.max(1,.03*sc);c.beginPath();c.arc(0,iy,pr*.98,0,7);c.stroke();
  c.fillStyle='#0a0710';c.beginPath();c.arc(0,iy,pr*.46,0,7);c.fill();
  c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(-pr*.34,iy-pr*.36,pr*.3,0,7);c.fill();c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.arc(pr*.36,iy+pr*.34,pr*.14,0,7);c.fill();
  var sg=c.createLinearGradient(0,-rh,0,-rh*.3);sg.addColorStop(0,'rgba(20,10,30,.45)');sg.addColorStop(1,'rgba(20,10,30,0)');c.fillStyle=sg;c.fillRect(-rw,-rh,rw*2,rh*.8);
  c.restore();
  c.strokeStyle='#150d1d';c.lineWidth=Math.max(2,.075*sc);c.beginPath();c.ellipse(0,0,rw*1.02,rh*1.02,0,Math.PI*1.03,Math.PI*1.97);c.stroke();
  c.strokeStyle=sh(skin,-.28);c.lineWidth=Math.max(1,.035*sc);c.beginPath();c.ellipse(0,-rh*.1,rw*1.1,rh*1.25,0,Math.PI*1.12,Math.PI*1.88);c.stroke();
  if(fem){c.strokeStyle='#150d1d';c.lineWidth=Math.max(1.5,.045*sc);
   c.beginPath();for(var k2=0;k2<3;k2++){var ax=s*rw*(.55+k2*.2),ay=-rh*(.82-k2*.18);c.moveTo(ax,ay);c.lineTo(ax+s*.12*sc,ay-.1*sc+k2*.015*sc)}c.stroke()}
  c.restore()});
 /* الحواجب */
 [1,-1].forEach(function(s){var iy=.5+br*.14,oy=.43+(br>0?br*.08:br*.05),a=sf(s*.18,iy),b=sf(s*.64,oy),m=sf(s*.42,Math.max(iy,oy)+.07);c.strokeStyle=sh(hair,-.05);c.lineWidth=Math.max(2,(fem?.055:.075)*sc);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(m[0],m[1]+.03*sc/hr*0,b[0],b[1]);c.stroke()});
 /* الأنف */
 var n1=sf(0,-.02),n2=sf(0,-.2),ng=c.createRadialGradient(n2[0],n2[1],0,n2[0],n2[1],.16*sc);ng.addColorStop(0,sh(skin,-.1));ng.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=ng;c.beginPath();c.ellipse(n2[0],n2[1],.13*sc*sx,.1*sc,ang,0,7);c.fill();
 c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(n1[0]-.01*sc,n1[1]-.04*sc,.04*sc*sx,.05*sc,ang,0,7);c.fill();
 /* الفم */
 var up=[],lo=[],i;for(i=0;i<=12;i++){var uu=-1+i/6,x=.3*uu+0,cw=1-uu*uu,y=-.47+sm*.15*(uu*uu-.32);up.push(sf(x,y+.015*cw));lo.push(sf(x*.96,y-.02-mo*.34*cw-.03*cw))}
 var lipC=fem?'#c4515e':sh(skin,-.38);
 if(mo>.07){c.save();c.beginPath();up.forEach(function(p,j){j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});for(i=lo.length-1;i>=0;i--)c.lineTo(lo[i][0],lo[i][1]);c.closePath();c.fillStyle='#4a0f1a';c.fill();c.clip();
  var mid=lo[6],top=up[6],mh=Math.max(1,top[1]-mid[1]);
  c.fillStyle='#fdfdfd';c.beginPath();up.forEach(function(p,j){j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});for(i=up.length-1;i>=0;i--)c.lineTo(up[i][0],up[i][1]+Math.min(.13*sc,(lo[i][1]-up[i][1])*.5));c.closePath();c.fill();
  c.fillStyle='#e0626d';c.beginPath();c.ellipse(mid[0],mid[1]-.02*sc,.13*sc*sx,.07*sc*Math.min(1,mo*1.5),ang,0,7);c.fill();c.restore();
  c.strokeStyle=lipC;c.lineWidth=Math.max(1.8,.05*sc);c.beginPath();up.forEach(function(p,j){j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});for(i=lo.length-1;i>=0;i--)c.lineTo(lo[i][0],lo[i][1]);c.closePath();c.stroke()}
 else{c.strokeStyle=lipC;c.lineWidth=Math.max(2,.06*sc);c.beginPath();up.forEach(function(p,j){j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])});c.stroke();
  }
 return true};
})();

/* ===== أسلوب سينمائي: عمق ميدان (خلفية ضبابية) + حركة رأس طبيعية ===== */
(function(){var A=window.DHAnim;if(!A)return;
 var ob=A.engBg,dsm=null;if(ob)A.engBg=function(c){var r=ob.apply(this,arguments),P=A._cur;if(r&&P&&P.engAr&&P.dof!==false){try{var cv=c.canvas,W=cv.width,H=cv.height,w=Math.max(32,W>>2),h=Math.max(18,H>>2);if(!dsm||dsm.width!==w||dsm.height!==h){dsm=document.createElement('canvas');dsm.width=w;dsm.height=h}var g=dsm.getContext('2d');g.imageSmoothingQuality='high';g.clearRect(0,0,w,h);g.drawImage(cv,0,0,w,h);c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(dsm,0,0,W,H);c.restore()}catch(e){}}return r};
 var Lp3=A.livePose;A.livePose=function(P,ac,t){var p=Lp3(P,ac,t);if(!P.engAr)return p;var k=(ac.id||1)*1.7;p.b.head=p.b.head||[0,0,0];p.b.head[1]+=Math.sin(t*.8+k)*3+Math.sin(t*1.9+k)*1.1;p.b.head[2]=(p.b.head[2]||0)+Math.sin(t*.55+k*2)*1.6;
  p.b.spine=p.b.spine||[0,0,0];p.b.spine[2]=(p.b.spine[2]||0)+Math.sin(t*.9+k)*.8;return p};
})();
