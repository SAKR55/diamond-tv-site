/* خامات التصميم المشتركة للصور والفيديو: ملمس، تسريبات ضوء، إطارات، خلفيات، درجات لونية */
(function(){
function C(w,h){var c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c}
function rnd(s){return function(){s=(s*16807)%2147483647;return(s-1)/2147483646}}
var NOISE=null;function noise(){if(NOISE)return NOISE;NOISE=C(160,160);var x=NOISE.getContext('2d'),d=x.createImageData(160,160),r=rnd(7);for(var i=0;i<d.data.length;i+=4){var v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);return NOISE}
function tile(x,w,h,k,t,mode){var n=noise(),ox=Math.floor((t*37)%160),oy=Math.floor((t*53)%160);x.save();x.globalAlpha=k;x.globalCompositeOperation=mode||'overlay';for(var yy=-oy;yy<h;yy+=160)for(var xx=-ox;xx<w;xx+=160)x.drawImage(n,xx,yy);x.restore()}
var OV=[['grain','حبيبات فيلم'],['dust','غبار وخدوش'],['paper','ورق قديم'],['leak1','تسريب ضوء دافئ'],['leak2','تسريب ضوء وردي'],['leak3','تسريب ضوء أزرق'],['bokeh','بوكيه لامع'],['scan','خطوط مسح CRT'],['vhs','VHS'],['burn','احتراق فيلم'],['halftone','نقاط Halftone'],['vig','تعتيم الحواف'],['cine','شريط سينمائي 2.39:1'],['glow','وهج ناعم'],['frost','صقيع زجاجي'],['sparkle','لمعان']];
function overlay(x,w,h,t,id,k){k=k==null?.5:k;x.save();
 if(id==='grain')tile(x,w,h,k,t,'overlay');
 else if(id==='dust'){var r=rnd(11+Math.floor(t*6)),n=Math.floor(60*k*(w*h/1e6)+20);x.globalAlpha=.55;for(var i=0;i<n;i++){x.fillStyle=r()>.5?'#fff':'#000';var s=r()*2.2+.4;x.beginPath();x.arc(r()*w,r()*h,s,0,7);x.fill()}x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=.8;for(i=0;i<Math.floor(6*k);i++){var a=r()*w,b=r()*h;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+r()*30-15,b+r()*40,a+r()*20-10,b+r()*60);x.stroke()}}
 else if(id==='paper'){x.globalCompositeOperation='multiply';x.globalAlpha=k*.55;x.fillStyle='#f1e2c2';x.fillRect(0,0,w,h);tile(x,w,h,k*.7,0,'soft-light')}
 else if(/^leak/.test(id)){var cs={leak1:['255,140,40','255,60,60'],leak2:['255,90,170','255,180,90'],leak3:['70,140,255','150,90,255']}[id],ph=Math.sin(t*.8)*.5+.5;x.globalCompositeOperation='screen';var g=x.createRadialGradient(w*(.05+ph*.2),h*.1,0,w*(.05+ph*.2),h*.1,Math.max(w,h)*.7);g.addColorStop(0,'rgba('+cs[0]+','+k*.9+')');g.addColorStop(1,'rgba('+cs[0]+',0)');x.fillStyle=g;x.fillRect(0,0,w,h);g=x.createRadialGradient(w*(.95-ph*.15),h*.95,0,w*(.95-ph*.15),h*.95,Math.max(w,h)*.6);g.addColorStop(0,'rgba('+cs[1]+','+k*.8+')');g.addColorStop(1,'rgba('+cs[1]+',0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
 else if(id==='bokeh'){var r2=rnd(5);x.globalCompositeOperation='screen';for(var j=0;j<18;j++){var bx=(r2()*w+t*8*(j%3+1))%w,by=(r2()*h+Math.sin(t+j)*10),br=(r2()*.05+.02)*Math.min(w,h),gg=x.createRadialGradient(bx,by,br*.2,bx,by,br);var hu=Math.floor(r2()*60+20);gg.addColorStop(0,'hsla('+hu+',100%,75%,'+k*.55+')');gg.addColorStop(1,'hsla('+hu+',100%,70%,0)');x.fillStyle=gg;x.beginPath();x.arc(bx,by,br,0,7);x.fill()}}
 else if(id==='scan'){x.globalAlpha=k*.5;x.fillStyle='#000';for(var y=0;y<h;y+=3)x.fillRect(0,y,w,1)}
 else if(id==='vhs'){x.globalAlpha=k*.45;x.fillStyle='#000';for(var y2=0;y2<h;y2+=4)x.fillRect(0,y2,w,1);x.globalAlpha=1;var by2=((t*60)%(h+40))-20;x.globalCompositeOperation='overlay';x.fillStyle='rgba(255,255,255,'+k*.35+')';x.fillRect(0,by2,w,14);tile(x,w,h,k*.5,t,'overlay');x.globalCompositeOperation='screen';x.fillStyle='rgba(255,0,60,'+k*.07+')';x.fillRect(0,0,w*.5,h);x.fillStyle='rgba(0,120,255,'+k*.07+')';x.fillRect(w*.5,0,w*.5,h)}
 else if(id==='burn'){var p=(Math.sin(t*2.2)+1)/2;x.globalCompositeOperation='screen';var g2=x.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(255,120,20,'+k*p+')');g2.addColorStop(.35,'rgba(255,60,0,0)');g2.addColorStop(1,'rgba(255,200,80,'+k*.5*p+')');x.fillStyle=g2;x.fillRect(0,0,w,h)}
 else if(id==='halftone'){x.globalCompositeOperation='multiply';x.globalAlpha=k*.6;x.fillStyle='#000';var s2=Math.max(6,w/90);for(var yy=0;yy<h;yy+=s2)for(var xx=0;xx<w;xx+=s2){x.beginPath();x.arc(xx+(yy/s2%2)*s2/2,yy,s2*.18,0,7);x.fill()}}
 else if(id==='vig'){var g3=x.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.hypot(w,h)/2);g3.addColorStop(0,'rgba(0,0,0,0)');g3.addColorStop(1,'rgba(0,0,0,'+k*1.1+')');x.fillStyle=g3;x.fillRect(0,0,w,h)}
 else if(id==='cine'){var bh=Math.max(0,(h-w/2.39)/2);x.fillStyle='#000';x.fillRect(0,0,w,bh);x.fillRect(0,h-bh,w,bh)}
 else if(id==='glow'){x.globalCompositeOperation='screen';x.globalAlpha=k*.6;x.filter='blur('+Math.max(6,w/60)+'px) brightness(1.1)';x.drawImage(x.canvas,0,0)}
 else if(id==='frost'){x.globalAlpha=k*.5;x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,0,w,h);tile(x,w,h,k*.5,0,'soft-light')}
 else if(id==='sparkle'){var r3=rnd(9+Math.floor(t*3));x.globalCompositeOperation='screen';for(var q=0;q<Math.floor(14*k+4);q++){var sx=r3()*w,sy=r3()*h,sz=r3()*14+5;x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=1.4;x.beginPath();x.moveTo(sx-sz,sy);x.lineTo(sx+sz,sy);x.moveTo(sx,sy-sz);x.lineTo(sx,sy+sz);x.stroke()}}
 x.restore()}
var FR=[['solid','إطار سادة'],['double','إطار مزدوج'],['polaroid','بولارويد'],['film','شريط فيلم'],['round','زوايا مستديرة'],['neon','نيون متوهج'],['corners','أقواس زوايا'],['stamp','طابع بريد'],['shadow','حدّ داخلي ناعم']];
function frame(x,w,h,id,k,col){col=col||'#fff';var m=Math.min(w,h),b=m*(k||3)/100;x.save();
 if(id==='solid'){x.fillStyle=col;x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b);x.fillRect(0,0,b,h);x.fillRect(w-b,0,b,h)}
 else if(id==='double'){x.strokeStyle=col;x.lineWidth=Math.max(1,b*.25);x.strokeRect(b,b,w-2*b,h-2*b);x.strokeRect(b*1.7,b*1.7,w-3.4*b,h-3.4*b)}
 else if(id==='polaroid'){x.fillStyle=col;x.fillRect(0,0,w,b);x.fillRect(0,0,b,h);x.fillRect(w-b,0,b,h);x.fillRect(0,h-b*3.2,w,b*3.2)}
 else if(id==='film'){x.fillStyle='#111';var fb=b*1.6;x.fillRect(0,0,w,fb);x.fillRect(0,h-fb,w,fb);x.fillStyle='#e5e5e5';var s=fb*.45,gap=s*1.9;for(var i=gap/2;i<w;i+=gap){x.fillRect(i,fb*.28,s,fb*.44);x.fillRect(i,h-fb*.72,s,fb*.44)}}
 else if(id==='round'){var r=b*3;x.globalCompositeOperation='destination-out';x.beginPath();x.rect(0,0,w,h);x.roundRect?x.roundRect(0,0,w,h,r):x.rect(0,0,w,h);x.fill('evenodd')}
 else if(id==='neon'){x.shadowColor=col;x.shadowBlur=b*2.5;x.strokeStyle=col;x.lineWidth=Math.max(2,b*.4);x.strokeRect(b,b,w-2*b,h-2*b);x.strokeRect(b,b,w-2*b,h-2*b)}
 else if(id==='corners'){x.strokeStyle=col;x.lineWidth=Math.max(2,b*.3);var L=b*3,o=b;[[o,o,1,1],[w-o,o,-1,1],[o,h-o,1,-1],[w-o,h-o,-1,-1]].forEach(function(c){x.beginPath();x.moveTo(c[0]+c[2]*L,c[1]);x.lineTo(c[0],c[1]);x.lineTo(c[0],c[1]+c[3]*L);x.stroke()})}
 else if(id==='stamp'){x.fillStyle=col;x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b);x.fillRect(0,0,b,h);x.fillRect(w-b,0,b,h);x.globalCompositeOperation='destination-out';var d=b*.5,st=b*1.1;for(var a=0;a<w;a+=st*2){x.beginPath();x.arc(a+st,0,d,0,7);x.arc(a+st,h,d,0,7);x.fill()}for(var c2=0;c2<h;c2+=st*2){x.beginPath();x.arc(0,c2+st,d,0,7);x.arc(w,c2+st,d,0,7);x.fill()}}
 else if(id==='shadow'){var g=x.createRadialGradient(w/2,h/2,m*.35,w/2,h/2,Math.hypot(w,h)/2);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=g;x.fillRect(0,0,w,h)}
 x.restore()}
var BG=[['g1','تدرّج غروب'],['g2','تدرّج محيط'],['g3','تدرّج بنفسجي'],['g4','تدرّج نعناعي'],['g5','تدرّج ذهبي'],['g6','تدرّج وردي'],['g7','تدرّج ليلي'],['g8','تدرّج رمادي ناعم'],['m1','شبكي ناعم 1'],['m2','شبكي ناعم 2'],['dots','نقاط'],['grid','شبكة'],['diag','خطوط قطرية'],['wave','تموّجات'],['studio','ستوديو أبيض'],['dark','ستوديو داكن'],['cream','كريمي'],['black','أسود'],['white','أبيض']];
var GR={g1:['#ff7e5f','#feb47b'],g2:['#2193b0','#6dd5ed'],g3:['#7f00ff','#e100ff'],g4:['#11998e','#38ef7d'],g5:['#f7971e','#ffd200'],g6:['#ff9a9e','#fad0c4'],g7:['#0f2027','#2c5364'],g8:['#e6e9f0','#eef1f5']};
function bg(x,w,h,id){x.save();if(GR[id]){var g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,GR[id][0]);g.addColorStop(1,GR[id][1]);x.fillStyle=g;x.fillRect(0,0,w,h)}
 else if(id==='m1'||id==='m2'){x.fillStyle=id==='m1'?'#fdf2f8':'#eff6ff';x.fillRect(0,0,w,h);[[.15,.2,'#f9a8d4'],[.85,.15,'#a5b4fc'],[.5,.95,'#fde68a']].forEach(function(c,i){var g2=x.createRadialGradient(w*c[0],h*c[1],0,w*c[0],h*c[1],Math.max(w,h)*.6);g2.addColorStop(0,c[2]);g2.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g2;x.fillRect(0,0,w,h)})}
 else if(id==='dots'){x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#d1d5db';var s=w/40;for(var y=0;y<h;y+=s)for(var xx=0;xx<w;xx+=s){x.beginPath();x.arc(xx+s/2,y+s/2,s*.12,0,7);x.fill()}}
 else if(id==='grid'){x.fillStyle='#fff';x.fillRect(0,0,w,h);x.strokeStyle='#e5e7eb';x.lineWidth=1;var s2=w/24;for(var a=0;a<w;a+=s2){x.beginPath();x.moveTo(a,0);x.lineTo(a,h);x.stroke()}for(var b=0;b<h;b+=s2){x.beginPath();x.moveTo(0,b);x.lineTo(w,b);x.stroke()}}
 else if(id==='diag'){x.fillStyle='#f8fafc';x.fillRect(0,0,w,h);x.strokeStyle='#e2e8f0';x.lineWidth=Math.max(1,w/300);var s3=w/30;for(var d=-h;d<w;d+=s3){x.beginPath();x.moveTo(d,h);x.lineTo(d+h,0);x.stroke()}}
 else if(id==='wave'){var g4=x.createLinearGradient(0,0,0,h);g4.addColorStop(0,'#e0f2fe');g4.addColorStop(1,'#bae6fd');x.fillStyle=g4;x.fillRect(0,0,w,h);for(var k=0;k<4;k++){x.fillStyle='rgba(14,165,233,'+(.1+k*.06)+')';x.beginPath();x.moveTo(0,h);for(var q=0;q<=w;q+=10)x.lineTo(q,h*(.55+k*.1)+Math.sin(q/w*6+k)*h*.04);x.lineTo(w,h);x.fill()}}
 else if(id==='studio'){var g5=x.createRadialGradient(w/2,h*.45,0,w/2,h*.45,Math.max(w,h)*.7);g5.addColorStop(0,'#ffffff');g5.addColorStop(1,'#d7dbe2');x.fillStyle=g5;x.fillRect(0,0,w,h)}
 else if(id==='dark'){var g6=x.createRadialGradient(w/2,h*.45,0,w/2,h*.45,Math.max(w,h)*.7);g6.addColorStop(0,'#3a3f4a');g6.addColorStop(1,'#0c0e12');x.fillStyle=g6;x.fillRect(0,0,w,h)}
 else{x.fillStyle={cream:'#fbf5e6',black:'#000',white:'#fff'}[id]||'#fff';x.fillRect(0,0,w,h)}x.restore()}
var GRADES=[['بدون',''],['سينمائي','contrast(1.15) saturate(1.1) sepia(.15) hue-rotate(-8deg)'],['دافئ','sepia(.25) saturate(1.2) brightness(1.04)'],['بارد','saturate(1.1) hue-rotate(15deg) brightness(1.02)'],['أبيض وأسود','grayscale(1) contrast(1.15)'],['أبيض وأسود درامي','grayscale(1) contrast(1.5) brightness(.9)'],['سيبيا','sepia(.9)'],['حيوي','saturate(1.5) contrast(1.1)'],['باهت Matte','contrast(.9) saturate(.8) brightness(1.08)'],['قديم','sepia(.45) contrast(1.05) saturate(.9) brightness(.95)'],['تيل وبرتقالي','contrast(1.2) saturate(1.3) hue-rotate(-12deg)'],['ذهبي','sepia(.35) saturate(1.5) brightness(1.05) hue-rotate(-10deg)'],['بنفسجي حالم','saturate(1.3) hue-rotate(35deg) brightness(1.05)'],['ثلجي','brightness(1.12) saturate(.85) hue-rotate(8deg)'],['نيون ليلي','contrast(1.3) saturate(1.8) hue-rotate(20deg) brightness(.95)'],['كونتراست عالٍ','contrast(1.4)'],['ناعم بورتريه','brightness(1.06) contrast(.95) saturate(1.05)'],['عكس','invert(1)'],['شفق','sepia(.3) saturate(1.6) hue-rotate(-25deg)'],['غابة','saturate(1.2) hue-rotate(40deg) contrast(1.05)']];

/* ===== حزمة موسّعة ===== */
OV.push(['rays','أشعة ضوء'],['flare','وهج عدسة'],['snow','ثلج متساقط'],['rain','مطر'],['confetti','قصاصات احتفال'],['hearts','قلوب طافية'],['stars','نجوم متلألئة'],['glitch','غلتش RGB'],['fog','ضباب'],['prism','قوس قزح منشوري'],['tintw','تلوين دافئ'],['tintc','تلوين بارد'],['tintp','تلوين وردي'],['duo','ثنائي اللون بنفسجي/سماوي'],['checker','رقعة شطرنج شفافة'],['lines','خطوط أفقية ناعمة'],['sunset','تدرّج غروب علوي'],['bars','شريطا مسرح'],['mist','هالة بيضاء سفلية'],['noisec','ضجيج ملوّن']);
var _ov=overlay;
function ov2(x,w,h,t,id,k){k=k==null?.5:k;var r,i;x.save();
 if(id==='rays'){x.globalCompositeOperation='screen';for(i=0;i<7;i++){var a=-.5+i*.22+Math.sin(t*.4+i)*.04,g=x.createLinearGradient(w*.1,0,w*.1+Math.cos(a)*w,Math.sin(a)*w+h*.2);g.addColorStop(0,'rgba(255,240,200,'+k*.45+')');g.addColorStop(1,'rgba(255,240,200,0)');x.fillStyle=g;x.beginPath();x.moveTo(w*.1,-h*.1);x.lineTo(w*.1+Math.cos(a)*w*1.5-w*.04,Math.sin(a)*w*1.5+h*.4);x.lineTo(w*.1+Math.cos(a)*w*1.5+w*.04,Math.sin(a)*w*1.5+h*.4);x.fill()}}
 else if(id==='flare'){x.globalCompositeOperation='screen';var cx=w*(.25+Math.sin(t*.5)*.05),cy=h*.25,gg=x.createRadialGradient(cx,cy,0,cx,cy,Math.min(w,h)*.35);gg.addColorStop(0,'rgba(255,255,255,'+k+')');gg.addColorStop(.3,'rgba(255,200,120,'+k*.5+')');gg.addColorStop(1,'rgba(255,120,60,0)');x.fillStyle=gg;x.fillRect(0,0,w,h);[[.55,'255,120,200'],[.75,'120,200,255'],[1,'255,230,120']].forEach(function(c){var px=cx+(w/2-cx)*c[0]*1.6,py=cy+(h/2-cy)*c[0]*1.6,rr=Math.min(w,h)*.06*c[0];var g2=x.createRadialGradient(px,py,0,px,py,rr);g2.addColorStop(0,'rgba('+c[1]+','+k*.5+')');g2.addColorStop(1,'rgba('+c[1]+',0)');x.fillStyle=g2;x.beginPath();x.arc(px,py,rr,0,7);x.fill()})}
 else if(id==='snow'||id==='rain'||id==='confetti'||id==='hearts'||id==='stars'){r=rnd(21);var n=Math.floor(40+90*k),cols=['#ff5d8f','#ffd23f','#3bceac','#4ea8de','#a78bfa'];for(i=0;i<n;i++){var bx=r()*w,by=r()*h,sp=.2+r()*.8,sz=(r()*.012+.004)*Math.min(w,h)+1,ph=r()*6;
  if(id==='snow'){by=(by+t*sp*h*.12)%h;bx=(bx+Math.sin(t+ph)*14+w)%w;x.fillStyle='rgba(255,255,255,'+(.4+.5*r())+')';x.beginPath();x.arc(bx,by,sz,0,7);x.fill()}
  else if(id==='rain'){by=(by+t*sp*h*1.4)%h;x.strokeStyle='rgba(200,220,255,.5)';x.lineWidth=Math.max(1,sz*.25);x.beginPath();x.moveTo(bx,by);x.lineTo(bx-sz*1.5,by+sz*7);x.stroke()}
  else if(id==='confetti'){by=(by+t*sp*h*.25)%h;x.save();x.translate(bx,by);x.rotate(t*2*sp+ph);x.fillStyle=cols[i%5];x.fillRect(-sz,-sz*.5,sz*2,sz);x.restore()}
  else if(id==='hearts'){by=h-((h-by)+t*sp*h*.1)%h;x.font=(sz*5)+'px sans-serif';x.globalAlpha=.8;x.fillText('❤',bx+Math.sin(t+ph)*10,by)}
  else{x.globalAlpha=.5+.5*Math.sin(t*3+ph);x.fillStyle='#fff';x.font=(sz*4)+'px sans-serif';x.fillText('✦',bx,by)}}}
 else if(id==='glitch'){r=rnd(31+Math.floor(t*8));x.globalCompositeOperation='screen';for(i=0;i<Math.floor(3+8*k);i++){var gy=r()*h,gh=r()*h*.05+2,off=(r()-.5)*w*.08*k;try{x.drawImage(x.canvas,0,gy,w,gh,off,gy,w,gh)}catch(e){}x.fillStyle=(i%2?'rgba(255,0,80,.18)':'rgba(0,200,255,.18)');x.fillRect(0,gy,w,gh)}}
 else if(id==='fog'){x.globalAlpha=k*.55;var g3=x.createLinearGradient(0,h,0,h*.3);g3.addColorStop(0,'rgba(255,255,255,.9)');g3.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g3;x.fillRect(0,0,w,h);tile(x,w,h,k*.4,t*.2,'soft-light')}
 else if(id==='prism'){x.globalCompositeOperation='screen';var g4=x.createLinearGradient(0,0,w,h);['255,0,0','255,200,0','0,220,100','0,150,255','170,0,255'].forEach(function(c,i2){g4.addColorStop(i2/4,'rgba('+c+','+k*.35+')')});x.fillStyle=g4;x.fillRect(0,0,w,h)}
 else if(/^tint/.test(id)){x.globalCompositeOperation='soft-light';x.globalAlpha=k;x.fillStyle={tintw:'#ff9a3c',tintc:'#3c8cff',tintp:'#ff6ec7'}[id];x.fillRect(0,0,w,h)}
 else if(id==='duo'){x.globalCompositeOperation='color';x.globalAlpha=k*.8;var g5=x.createLinearGradient(0,0,w,h);g5.addColorStop(0,'#7c3aed');g5.addColorStop(1,'#06b6d4');x.fillStyle=g5;x.fillRect(0,0,w,h)}
 else if(id==='checker'){x.globalAlpha=k*.25;x.fillStyle='#fff';var cs=w/16;for(var yy=0;yy<h;yy+=cs)for(var xx=0;xx<w;xx+=cs)if(((xx/cs|0)+(yy/cs|0))%2)x.fillRect(xx,yy,cs,cs)}
 else if(id==='lines'){x.globalAlpha=k*.18;x.fillStyle='#fff';for(var ly=0;ly<h;ly+=Math.max(4,h/90))x.fillRect(0,ly,w,1)}
 else if(id==='sunset'){var g6=x.createLinearGradient(0,0,0,h*.6);g6.addColorStop(0,'rgba(255,120,60,'+k*.7+')');g6.addColorStop(1,'rgba(255,120,60,0)');x.globalCompositeOperation='screen';x.fillStyle=g6;x.fillRect(0,0,w,h)}
 else if(id==='bars'){var bh=h*.1*Math.min(1,k*2);x.fillStyle='#000';x.fillRect(0,0,w,bh);x.fillRect(0,h-bh,w,bh)}
 else if(id==='mist'){var g7=x.createLinearGradient(0,h,0,h*.55);g7.addColorStop(0,'rgba(255,255,255,'+k*.8+')');g7.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g7;x.fillRect(0,0,w,h)}
 else if(id==='noisec'){tile(x,w,h,k*.6,t,'overlay');x.globalCompositeOperation='screen';x.globalAlpha=k*.08;x.fillStyle='#ff00aa';x.fillRect(0,0,w/2,h);x.fillStyle='#00aaff';x.fillRect(w/2,0,w/2,h)}
 else{x.restore();return _ov(x,w,h,t,id,k)}
 x.restore()}
overlay=ov2;
FR.push(['gold','ذهبي فاخر'],['wood','خشبي'],['tape','شريط لاصق'],['brackets','أقواس كاميرا'],['grad','إطار متدرّج'],['card','بطاقة بظل'],['sketch','خط يدوي'],['ticket','تذكرة'],['dash','متقطّع'],['story','أمان ستوري']);
var _fr=frame;
function fr2(x,w,h,id,k,col){var m=Math.min(w,h),b=m*(k||3)/100;x.save();
 if(id==='gold'){var g=x.createLinearGradient(0,0,w,h);['#7a5a10','#f7e08a','#b8860b','#fff3b0','#8a6508'].forEach(function(c,i){g.addColorStop(i/4,c)});x.fillStyle=g;x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b);x.fillRect(0,0,b,h);x.fillRect(w-b,0,b,h);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;x.strokeRect(b,b,w-2*b,h-2*b)}
 else if(id==='wood'){x.fillStyle='#8b5a2b';x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b);x.fillRect(0,0,b,h);x.fillRect(w-b,0,b,h);x.strokeStyle='rgba(60,30,10,.45)';x.lineWidth=1;for(var i=0;i<b;i+=3){x.strokeRect(i,i,w-2*i,h-2*i)}}
 else if(id==='tape'){x.fillStyle='rgba(255,235,160,.8)';[[w*.1,-b*.2,-.2],[w*.9,-b*.2,.2],[w*.1,h+b*.2,.2],[w*.9,h+b*.2,-.2]].forEach(function(c){x.save();x.translate(c[0],c[1]);x.rotate(c[2]);x.fillRect(-b*1.6,-b*.7,b*3.2,b*1.4);x.restore()})}
 else if(id==='brackets'){x.strokeStyle=col;x.lineWidth=Math.max(2,b*.18);var L=b*2.2,o=b*.8;[[o,o,1,1],[w-o,o,-1,1],[o,h-o,1,-1],[w-o,h-o,-1,-1]].forEach(function(c){x.beginPath();x.moveTo(c[0]+c[2]*L,c[1]);x.lineTo(c[0],c[1]);x.lineTo(c[0],c[1]+c[3]*L);x.stroke()});x.fillStyle='#e11d48';x.beginPath();x.arc(o+b*.5,o+b*2.6,b*.25,0,7);x.fill()}
 else if(id==='grad'){var g2=x.createLinearGradient(0,0,w,h);g2.addColorStop(0,'#7c3aed');g2.addColorStop(1,'#06b6d4');x.strokeStyle=g2;x.lineWidth=b;x.strokeRect(b/2,b/2,w-b,h-b)}
 else if(id==='card'){x.fillStyle=col;x.fillRect(0,0,w,b*1.2);x.fillRect(0,h-b*1.2,w,b*1.2);x.fillRect(0,0,b*1.2,h);x.fillRect(w-b*1.2,0,b*1.2,h);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=b*.8;x.strokeStyle='rgba(0,0,0,.01)';x.strokeRect(b*1.2,b*1.2,w-2.4*b,h-2.4*b)}
 else if(id==='sketch'){x.strokeStyle=col;x.lineWidth=Math.max(2,b*.2);for(var j=0;j<3;j++){x.beginPath();x.moveTo(b+j*2,b+j);x.lineTo(w-b-j,b+j*2);x.lineTo(w-b+j,h-b-j);x.lineTo(b-j,h-b+j);x.closePath();x.stroke()}}
 else if(id==='ticket'){x.fillStyle=col;x.fillRect(0,0,w,b);x.fillRect(0,h-b,w,b);x.fillRect(0,0,b,h);x.fillRect(w-b,0,b,h);x.globalCompositeOperation='destination-out';x.beginPath();x.arc(0,h/2,b*1.3,0,7);x.arc(w,h/2,b*1.3,0,7);x.fill()}
 else if(id==='dash'){x.strokeStyle=col;x.lineWidth=Math.max(2,b*.25);x.setLineDash([b,b*.7]);x.strokeRect(b,b,w-2*b,h-2*b)}
 else if(id==='story'){x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=2;x.setLineDash([8,6]);x.strokeRect(w*.05,h*.12,w*.9,h*.76)}
 else{x.restore();return _fr(x,w,h,id,k,col)}
 x.restore()}
frame=fr2;
BG.push(['g9','تدرّج مرجاني'],['g10','تدرّج عشبي'],['g11','تدرّج سماوي ليلي'],['g12','تدرّج كراميل'],['g13','تدرّج ليلكي'],['g14','تدرّج نيون'],['checker','رقعة شطرنج'],['stripes','خطوط عمودية'],['hex','سداسيات'],['sun','أشعة شمس'],['paperbg','ورق مضغوط'],['conf','قصاصات'],['pastel','باستيل ناعم'],['noise','ضجيج داكن']);
Object.assign(GR,{g9:['#ff5f6d','#ffc371'],g10:['#a8e063','#56ab2f'],g11:['#0f0c29','#302b63'],g12:['#c79081','#dfa579'],g13:['#c471f5','#fa71cd'],g14:['#00f260','#0575e6']});
var _bg=bg;
function bg2(x,w,h,id){x.save();
 if(id==='checker'){x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#e5e7eb';var s=w/16;for(var y=0;y<h;y+=s)for(var xx=0;xx<w;xx+=s)if(((xx/s|0)+(y/s|0))%2)x.fillRect(xx,y,s,s)}
 else if(id==='stripes'){var s2=w/20;for(var a=0,i=0;a<w;a+=s2,i++){x.fillStyle=i%2?'#fde68a':'#fef3c7';x.fillRect(a,0,s2,h)}}
 else if(id==='hex'){x.fillStyle='#f8fafc';x.fillRect(0,0,w,h);x.strokeStyle='#cbd5e1';x.lineWidth=1.2;var r=w/18,dy=r*Math.sqrt(3);for(var row=0;row*dy<h+dy;row++)for(var c=0;c*r*3<w+r*3;c++){var cx=c*r*3+(row%2?r*1.5:0),cy=row*dy/2*1;x.beginPath();for(var k=0;k<6;k++){var an=Math.PI/3*k;x.lineTo(cx+r*Math.cos(an),cy+r*Math.sin(an))}x.closePath();x.stroke()}}
 else if(id==='sun'){x.fillStyle='#fff7d6';x.fillRect(0,0,w,h);x.fillStyle='#ffe58a';for(var j=0;j<24;j+=2){x.beginPath();x.moveTo(w/2,h/2);x.arc(w/2,h/2,Math.hypot(w,h),j*Math.PI/12,(j+1)*Math.PI/12);x.fill()}}
 else if(id==='paperbg'){x.fillStyle='#f3ead6';x.fillRect(0,0,w,h);tile(x,w,h,.25,0,'multiply')}
 else if(id==='conf'){x.fillStyle='#fff';x.fillRect(0,0,w,h);var rr=rnd(3),cs=['#ff5d8f','#ffd23f','#3bceac','#4ea8de','#a78bfa'];for(var q=0;q<120;q++){x.save();x.translate(rr()*w,rr()*h);x.rotate(rr()*6);x.fillStyle=cs[q%5];var z=w/90;x.fillRect(-z,-z/2,z*2,z);x.restore()}}
 else if(id==='pastel'){var g=x.createLinearGradient(0,0,w,h);['#fde2e4','#fff1e6','#e2ece9','#dfe7fd','#f0efeb'].forEach(function(c,i){g.addColorStop(i/4,c)});x.fillStyle=g;x.fillRect(0,0,w,h)}
 else if(id==='noise'){x.fillStyle='#14161b';x.fillRect(0,0,w,h);tile(x,w,h,.18,0,'overlay')}
 else{x.restore();return _bg(x,w,h,id)}
 x.restore()}
bg=bg2;
GRADES.push(['كوداك دافئ','sepia(.2) saturate(1.35) contrast(1.1) brightness(1.03) hue-rotate(-6deg)'],['فوجي أخضر','saturate(1.2) hue-rotate(12deg) contrast(1.08)'],['مانهاتن','grayscale(.4) contrast(1.25) brightness(.95)'],['صحراء','sepia(.5) saturate(1.4) hue-rotate(-18deg)'],['بحر','saturate(1.3) hue-rotate(160deg) brightness(1.05) sepia(.1)'],['كلاسيك أسود','grayscale(1) contrast(1.1) brightness(1.1) sepia(.15)'],['فاتح مشرق','brightness(1.2) contrast(.95) saturate(1.1)'],['داكن درامي','brightness(.8) contrast(1.35) saturate(.9)'],['ربيع','saturate(1.35) hue-rotate(20deg) brightness(1.08)'],['خريف','sepia(.4) saturate(1.5) hue-rotate(-30deg) contrast(1.05)']);
window.DHMat={OV:OV,FR:FR,BG:BG,GRADES:GRADES,overlay:overlay,frame:frame,bg:bg};
})();
