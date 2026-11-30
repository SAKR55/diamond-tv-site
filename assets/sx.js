/* إكسل ذكي — محرر جداول داخل المتصفح */
(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var AD='٠١٢٣٤٥٦٧٨٩';function ndig(s){return String(s).replace(/[٠-٩]/g,function(c){return AD.indexOf(c)}).replace(/٫/g,'.').replace(/٬/g,'')}
function colNum(l){var n=0;for(var i=0;i<l.length;i++)n=n*26+l.charCodeAt(i)-64;return n}
function colLet(n){var s='';while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}
function key(r,c){return colLet(c)+r}
function pk(k){var m=k.match(/^([A-Z]+)(\d+)$/);return m?{c:colNum(m[1]),r:+m[2]}:null}
var ROWS=300,COLS=26;
var wb,sel,cache={},undoS=[],redoS=[],intClip=null,editing=false,editOld='',tds={},dirty=false;
function newSheet(n){return{name:n,cells:{},cf:[],filter:null,cw:{},mg:[],dv:[],fz:{}}}
function newWb(){wb={sheets:[newSheet('ورقة1')],act:0,rtl:true};sel={r:1,c:1,r2:1,c2:1};undoS=[];redoS=[]}
var ci=null;function S(){return wb.sheets[ci===null?wb.act:ci]}
function cch(){if(ci===null)return cache;var q='\u0001'+ci;return cache[q]||(cache[q]={})}
function cell(k){return S().cells[k]}
function raw(k){var c=S().cells[k];return c===undefined||c.v===undefined?'':c.v}
function setRaw(k,v){var sh=S();if(v===''||v===null||v===undefined){if(sh.cells[k]){delete sh.cells[k].v;if(!Object.keys(sh.cells[k]).length||(sh.cells[k].s&&!Object.keys(sh.cells[k]).filter(function(x){return x!=='s'}).length&&!Object.keys(sh.cells[k].s).length))delete sh.cells[k]}}else{(sh.cells[k]=sh.cells[k]||{}).v=String(v)}}
function style(k){var c=S().cells[k];return c&&c.s||null}
function setStyle(k,p,val){var sh=S(),c=sh.cells[k]=sh.cells[k]||{};c.s=c.s||{};if(val===null||val===false||val==='')delete c.s[p];else c.s[p]=val}
/* ---------- حفظ للتراجع ---------- */
function snap(){return JSON.stringify({s:wb.sheets,a:wb.act})}
function pushUndo(){undoS.push(snap());if(undoS.length>60)undoS.shift();redoS=[];dirty=true}
function restore(j){var o=JSON.parse(j);wb.sheets=o.s;wb.act=Math.min(o.a,o.s.length-1);cache={};buildGrid();refresh();sheetTabs()}
function undo(){if(!undoS.length)return;redoS.push(snap());restore(undoS.pop())}
function redo(){if(!redoS.length)return;undoS.push(snap());restore(redoS.pop())}
/* ---------- المعادلات ---------- */
function Rg(r,c,d){this.r=r;this.c=c;this.d=d}
function isErr(x){return typeof x==='string'&&/^#(DIV\/0!|VALUE!|REF!|NAME\?|N\/A|CIRC!|NUM!)$/.test(x)}
function num(x){if(typeof x==='number')return x;if(typeof x==='boolean')return x?1:0;if(x===''||x===undefined||x===null)return 0;if(typeof x==='string'){if(isErr(x))throw x;var t=ndig(x).trim().replace(/%$/,'');if(t!==''&&!isNaN(+t))return x.trim().slice(-1)==='%'?+t/100:+t}throw'#VALUE!'}
function ev(k){var C=cch();if(C.hasOwnProperty(k)){return C[k]}
 var v=raw(k);if(typeof v!=='string'||v==='')return v===''?'':v;
 if(v[0]!=='='){var t=ndig(v).trim();if(t!==''&&!isNaN(+t)&&/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t))return C[k]=+t;if(/^[-+]?\d+(\.\d+)?%$/.test(t))return C[k]=parseFloat(t)/100;if(/^(TRUE|FALSE|صح|خطأ)$/i.test(t)&&/^TRUE$/i.test(t))return C[k]=true;if(/^FALSE$/i.test(t))return C[k]=false;return C[k]=v}
 C[k]='#CIRC!';var r;try{r=new Pz(v.slice(1)).run()}catch(e){r=typeof e==='string'&&e[0]==='#'?e:'#VALUE!'}
 if(r instanceof Rg)r=r.d[0];if(typeof r==='number'&&!isFinite(r))r='#NUM!';return C[k]=r===undefined?'':r}
function rng(a,b){var p=pk(a),q=pk(b);if(!p||!q)throw'#REF!';var r1=Math.min(p.r,q.r),r2=Math.max(p.r,q.r),c1=Math.min(p.c,q.c),c2=Math.max(p.c,q.c),d=[];
 for(var r=r1;r<=r2;r++)for(var c=c1;c<=c2;c++)d.push(ev(key(r,c)));return new Rg(r2-r1+1,c2-c1+1,d)}
function flat(a){var o=[];a.forEach(function(x){if(x instanceof Rg)o=o.concat(x.d);else if(Array.isArray(x))o=o.concat(flat(x));else o.push(x)});return o}
function nums(a){return flat(a).filter(function(x){return typeof x==='number'})}
function chk(a){flat(a).forEach(function(x){if(isErr(x))throw x})}
function crit(c){if(typeof c==='number')return function(x){return typeof x==='number'&&x===c};var m=String(c).match(/^(>=|<=|<>|>|<|=)?([\s\S]*)$/),op=m[1]||'=',v=m[2],nv=v!==''&&!isNaN(+v)?+v:v;
 var wild=typeof nv==='string'&&/[*?]/.test(nv),re=wild?new RegExp('^'+nv.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$','i'):null;
 return function(x){if(re&&op==='=')return re.test(String(x));if(re&&op==='<>')return!re.test(String(x));var xv=(typeof nv==='number'&&x!==''&&typeof x!=='boolean'&&!isNaN(+x)&&typeof x!=='string')?x:x;
  if(typeof nv==='number'){if(typeof xv!=='number')return op==='<>';}switch(op){case'>':return xv>nv;case'<':return xv<nv;case'>=':return xv>=nv;case'<=':return xv<=nv;case'<>':return xv!=nv;default:return typeof nv==='string'?String(xv).toLowerCase()===nv.toLowerCase():xv===nv}}}
function ser(d){return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(1899,11,30))/864e5)}
function fromSer(n){return new Date(Date.UTC(1899,11,30)+Math.floor(n)*864e5)}

function tafq(n,cur){var neg=n<0;n=Math.abs(n);var ip=Math.floor(n+1e-9),fp=Math.round((n-ip)*100);if(fp===100){ip++;fp=0}
 var U=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'],T=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'],H=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
 function w(x){var p=[],h=Math.floor(x/100),r=x%100;if(h)p.push(H[h]);if(r){if(r<20)p.push(U[r]);else{var o=r%10,t=Math.floor(r/10);p.push(o?U[o]+' و'+T[t]:T[t])}}return p.join(' و')}
 function grp(x,one,two,pl,sing){if(!x)return'';if(x===1)return one;if(x===2)return two;if(x<=10)return w(x)+' '+pl;return w(x)+' '+sing}
 function words(x){if(x===0)return'صفر';var parts=[],bil=Math.floor(x/1e9),mil=Math.floor(x%1e9/1e6),th=Math.floor(x%1e6/1e3),rest=x%1e3;
  if(bil)parts.push(grp(bil,'مليار','ملياران','مليارات','مليارًا'));if(mil)parts.push(grp(mil,'مليون','مليونان','ملايين','مليونًا'));if(th)parts.push(grp(th,'ألف','ألفان','آلاف','ألفًا'));if(rest)parts.push(w(rest));return parts.join(' و')}
 var out=words(ip)+' '+cur;if(fp)out+=' و'+words(fp)+(cur==='ريال'?' هللة':' جزء');return(neg?'سالب ':'')+out+' فقط لا غير'}
function two(a){return a instanceof Rg?a:null}
var F={
SUM:function(a){chk(a);return nums(a).reduce(function(x,y){return x+y},0)},AVERAGE:function(a){chk(a);var n=nums(a);if(!n.length)throw'#DIV/0!';return n.reduce(function(x,y){return x+y},0)/n.length},
MAX:function(a){chk(a);var n=nums(a);return n.length?Math.max.apply(0,n):0},MIN:function(a){chk(a);var n=nums(a);return n.length?Math.min.apply(0,n):0},COUNT:function(a){return nums(a).length},COUNTA:function(a){return flat(a).filter(function(x){return x!==''}).length},COUNTBLANK:function(a){return flat(a).filter(function(x){return x===''}).length},
MEDIAN:function(a){var n=nums(a).sort(function(x,y){return x-y});if(!n.length)throw'#NUM!';var m=n.length>>1;return n.length%2?n[m]:(n[m-1]+n[m])/2},
STDEV:function(a){var n=nums(a);if(n.length<2)throw'#DIV/0!';var m=n.reduce(function(x,y){return x+y},0)/n.length;return Math.sqrt(n.reduce(function(s,x){return s+(x-m)*(x-m)},0)/(n.length-1))},
PRODUCT:function(a){return nums(a).reduce(function(x,y){return x*y},1)},
AVERAGEIFS:function(a){var v=flat([a[0]]),ok=v.map(function(){return true});for(var i=1;i+1<a.length;i+=2){var k=flat([a[i]]),f=crit(a[i+1]);k.forEach(function(x,j){if(!f(x))ok[j]=false})}var t=0,n=0;v.forEach(function(x,j){if(ok[j]&&typeof x==='number'){t+=x;n++}});if(!n)throw'#DIV/0!';return t/n},
MAXIFS:function(a){var v=flat([a[0]]),ok=v.map(function(){return true});for(var i=1;i+1<a.length;i+=2){var k=flat([a[i]]),f=crit(a[i+1]);k.forEach(function(x,j){if(!f(x))ok[j]=false})}var m=null;v.forEach(function(x,j){if(ok[j]&&typeof x==='number'&&(m===null||x>m))m=x});return m===null?0:m},
MINIFS:function(a){var v=flat([a[0]]),ok=v.map(function(){return true});for(var i=1;i+1<a.length;i+=2){var k=flat([a[i]]),f=crit(a[i+1]);k.forEach(function(x,j){if(!f(x))ok[j]=false})}var m=null;v.forEach(function(x,j){if(ok[j]&&typeof x==='number'&&(m===null||x<m))m=x});return m===null?0:m},
DAYS:function(a){return Math.floor(num(a[0]))-Math.floor(num(a[1]))},SIGN:function(a){var x=num(a[0]);return x>0?1:x<0?-1:0},
LN:function(a){if(num(a[0])<=0)throw'#NUM!';return Math.log(num(a[0]))},LOG10:function(a){if(num(a[0])<=0)throw'#NUM!';return Math.log10(num(a[0]))},EXP:function(a){return Math.exp(num(a[0]))},
IFNA:function(a){return a[0]==='#N/A'?a[1]:a[0]},
TAFQEET:function(a){var n=num(a[0]);if(!isFinite(n)||Math.abs(n)>999999999999)throw'#VALUE!';return tafq(n,a.length>1?String(a[1]):'ريال')},
HIJRI:function(a){var d=fromSer(num(a[0]));try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(d)}catch(e){throw'#VALUE!'}},
VAR:function(a){chk(a);var n=nums(a);if(n.length<2)throw'#DIV/0!';var m=n.reduce(function(x,y){return x+y},0)/n.length;return n.reduce(function(x,y){return x+(y-m)*(y-m)},0)/(n.length-1)},
MODE:function(a){var n=nums(a),c={},b=null,bc=0;n.forEach(function(x){c[x]=(c[x]||0)+1;if(c[x]>bc){bc=c[x];b=x}});if(b===null||bc<2)throw'#N/A';return b},
PERCENTILE:function(a){var n=nums([a[0]]).sort(function(x,y){return x-y}),k=num(a[1]);if(!n.length||k<0||k>1)throw'#NUM!';var i=(n.length-1)*k,f=Math.floor(i);return n[f]+(n[Math.min(f+1,n.length-1)]-n[f])*(i-f)},
QUARTILE:function(a){return F.PERCENTILE([a[0],num(a[1])/4])},
CORREL:function(a){var x=flat([a[0]]).filter(function(v){return typeof v==='number'}),y=flat([a[1]]).filter(function(v){return typeof v==='number'});var n=Math.min(x.length,y.length);if(n<2)throw'#DIV/0!';var mx=0,my=0,i;for(i=0;i<n;i++){mx+=x[i];my+=y[i]}mx/=n;my/=n;var sxy=0,sxx=0,syy=0;for(i=0;i<n;i++){sxy+=(x[i]-mx)*(y[i]-my);sxx+=(x[i]-mx)*(x[i]-mx);syy+=(y[i]-my)*(y[i]-my)}if(!sxx||!syy)throw'#DIV/0!';return sxy/Math.sqrt(sxx*syy)},
SLOPE:function(a){var y=flat([a[0]]).filter(function(v){return typeof v==='number'}),x=flat([a[1]]).filter(function(v){return typeof v==='number'});var n=Math.min(x.length,y.length),mx=0,my=0,i;if(n<2)throw'#DIV/0!';for(i=0;i<n;i++){mx+=x[i];my+=y[i]}mx/=n;my/=n;var sxy=0,sxx=0;for(i=0;i<n;i++){sxy+=(x[i]-mx)*(y[i]-my);sxx+=(x[i]-mx)*(x[i]-mx)}if(!sxx)throw'#DIV/0!';return sxy/sxx},
INTERCEPT:function(a){var y=flat([a[0]]).filter(function(v){return typeof v==='number'}),x=flat([a[1]]).filter(function(v){return typeof v==='number'});var n=Math.min(x.length,y.length),mx=0,my=0;for(var i=0;i<n;i++){mx+=x[i];my+=y[i]}return my/n-F.SLOPE(a)*mx/n},
FORECAST:function(a){return F.INTERCEPT([a[2],a[1]])+F.SLOPE([a[2],a[1]])*num(a[0])},
TRUNC:function(a){var d=a.length>1?num(a[1]):0,m=Math.pow(10,d);return Math.trunc(num(a[0])*m)/m},
MROUND:function(a){var m=num(a[1]);if(!m)return 0;return Math.round(num(a[0])/m)*m},
FACT:function(a){var n=Math.floor(num(a[0])),r=1;if(n<0||n>170)throw'#NUM!';for(var i=2;i<=n;i++)r*=i;return r},
SUMSQ:function(a){chk(a);return nums(a).reduce(function(x,y){return x+y*y},0)},
CHOOSE:function(a){var i=Math.floor(num(a[0]));if(i<1||i>=a.length)throw'#VALUE!';return a[i]},
ISEVEN:function(a){return Math.floor(num(a[0]))%2===0},ISODD:function(a){return Math.abs(Math.floor(num(a[0])))%2===1},
EXACT:function(a){return String(a[0])===String(a[1])},CLEAN:function(a){return String(a[0]).replace(/[\u0000-\u001f]/g,'')},
NETWORKDAYS:function(a){var x=num(a[0]),y=num(a[1]),st=x<=y?1:-1,n=0;for(var d=x;st>0?d<=y:d>=y;d+=st){var w=fromSer(d).getUTCDay();if(w!==5&&w!==6)n++}return n*st},
WORKDAY:function(a){var d=num(a[0]),n=num(a[1]),st=n>=0?1:-1;n=Math.abs(n);while(n>0){d+=st;var w=fromSer(d).getUTCDay();if(w!==5&&w!==6)n--}return d},
WEEKNUM:function(a){var d=fromSer(num(a[0])),j=Date.UTC(d.getUTCFullYear(),0,1);return Math.floor((d.getTime()-j)/864e5/7)+1},
NPV:function(a){var r=num(a[0]),v=nums(a.slice(1)),t=0;v.forEach(function(x,i){t+=x/Math.pow(1+r,i+1)});return t},
VAT:function(a){var r=a.length>1?num(a[1]):0.15;return Math.round(num(a[0])*r*100)/100},
NOVAT:function(a){var r=a.length>1?num(a[1]):0.15;return Math.round(num(a[0])/(1+r)*100)/100},
SPARK:function(a){var n=nums([a[0]]);if(!n.length)return'';var mn=Math.min.apply(0,n),mx=Math.max.apply(0,n),ch='▁▂▃▄▅▆▇█';return n.map(function(v){return ch[mx===mn?3:Math.round((v-mn)/(mx-mn)*7)]}).join('')},
COUNTUNIQUE:function(a){var o={};flat(a).forEach(function(x){if(x!=='')o[String(x)]=1});return Object.keys(o).length},
TEXTBEFORE:function(a){var t=String(a[0]),i=t.indexOf(String(a[1]));if(i<0)throw'#N/A';return t.slice(0,i)},
TEXTAFTER:function(a){var t=String(a[0]),d=String(a[1]),i=t.indexOf(d);if(i<0)throw'#N/A';return t.slice(i+d.length)},
REGEXEXTRACT:function(a){var m;try{m=String(a[0]).match(new RegExp(String(a[1])))}catch(e){throw'#VALUE!'}if(!m)throw'#N/A';return m[1]!==undefined?m[1]:m[0]},
REGEXMATCH:function(a){try{return new RegExp(String(a[1])).test(String(a[0]))}catch(e){throw'#VALUE!'}},
REVERSE:function(a){return String(a[0]).split('').reverse().join('')},
XOR:function(a){return flat(a).filter(function(x){return num0(x)}).length%2===1},
SUBTOTAL:function(a){var f=num(a[0]),r=a.slice(1);var m={1:'AVERAGE',2:'COUNT',3:'COUNTA',4:'MAX',5:'MIN',6:'PRODUCT',9:'SUM',101:'AVERAGE',102:'COUNT',103:'COUNTA',104:'MAX',105:'MIN',109:'SUM'}[f];if(!m)throw'#VALUE!';return F[m](r)},
STDEVP:function(a){var n=nums(a);if(!n.length)throw'#DIV/0!';var m=n.reduce(function(x,y){return x+y},0)/n.length;return Math.sqrt(n.reduce(function(x,y){return x+(y-m)*(y-m)},0)/n.length)},
GEOMEAN:function(a){var n=nums(a);if(!n.length)throw'#NUM!';return Math.exp(n.reduce(function(x,y){if(y<=0)throw'#NUM!';return x+Math.log(y)},0)/n.length)},
PV:function(a){var r=num(a[0]),n=num(a[1]),p=num(a[2]);return r===0?-p*n:-p*(1-Math.pow(1+r,-n))/r},
NPER:function(a){var r=num(a[0]),p=num(a[1]),pv=num(a[2]);if(r===0)return -pv/p;var x=1-pv*r/-p;if(x<=0)throw'#NUM!';return -Math.log(x)/Math.log(1+r)},
IRR:function(a){var v=nums(a);var lo=-0.99,hi=10,f=function(r){return v.reduce(function(t,x,i){return t+x/Math.pow(1+r,i)},0)};if(f(lo)*f(hi)>0)throw'#NUM!';for(var i=0;i<200;i++){var m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m}return(lo+hi)/2},
EDATE:function(a){var d=fromSer(num(a[0]));return Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+num(a[1]),d.getUTCDate())-Date.UTC(1899,11,30))/864e5)},
TIME:function(a){return(num(a[0])*3600+num(a[1])*60+num(a[2]||0))/86400},
HOUR:function(a){return Math.floor(((num(a[0])%1)*24)+1e-9)},MINUTE:function(a){return Math.floor(((num(a[0])%1)*1440+1e-9)%60)},SECOND:function(a){return Math.round((num(a[0])%1)*86400)%60},
DAYS360:function(a){var x=fromSer(num(a[0])),y=fromSer(num(a[1])),d1=Math.min(x.getUTCDate(),30),d2=Math.min(y.getUTCDate(),30);return(y.getUTCFullYear()-x.getUTCFullYear())*360+(y.getUTCMonth()-x.getUTCMonth())*30+(d2-d1)},
QUOTIENT:function(a){return Math.trunc(num(a[0])/num(a[1]))},
GCD:function(a){var g=function(x,y){return y?g(y,x%y):Math.abs(x)};return nums(a).reduce(g,0)},LCM:function(a){var g=function(x,y){return y?g(y,x%y):Math.abs(x)};return nums(a).reduce(function(x,y){return x&&y?Math.abs(x*y)/g(x,y):0},1)},
RADIANS:function(a){return num(a[0])*Math.PI/180},DEGREES:function(a){return num(a[0])*180/Math.PI},SIN:function(a){return Math.sin(num(a[0]))},COS:function(a){return Math.cos(num(a[0]))},TAN:function(a){return Math.tan(num(a[0]))},
RAND:function(){return Math.random()},RANDBETWEEN:function(a){var lo=Math.ceil(num(a[0])),hi=Math.floor(num(a[1]));return Math.floor(Math.random()*(hi-lo+1))+lo},
DEC2BIN:function(a){return Math.trunc(num(a[0])).toString(2)},BIN2DEC:function(a){return parseInt(String(a[0]),2)},DEC2HEX:function(a){return Math.trunc(num(a[0])).toString(16).toUpperCase()},HEX2DEC:function(a){return parseInt(String(a[0]),16)},
ROMAN:function(a){var n=Math.floor(num(a[0])),r='',m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];if(n<1||n>3999)throw'#VALUE!';m.forEach(function(x){while(n>=x[0]){r+=x[1];n-=x[0]}});return r},
CONVERT:function(a){var v=num(a[0]),f=String(a[1]),t=String(a[2]);var L={m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254,yd:.9144},W={kg:1,g:.001,lb:.45359237,oz:.028349523},V={l:1,ml:.001,gal:3.785411784};var u=[L,W,V];for(var i=0;i<3;i++)if(u[i][f]&&u[i][t])return v*u[i][f]/u[i][t];if(f==='C'&&t==='F')return v*9/5+32;if(f==='F'&&t==='C')return(v-32)*5/9;if(f==='C'&&t==='K')return v+273.15;if(f==='K'&&t==='C')return v-273.15;throw'#N/A'},
ZAKAT:function(a){var base=num(a[0]);return Math.round(base*0.025*100)/100},
IF:function(a){return num0(a[0])?a[1]:(a.length>2?a[2]:false)},IFERROR:function(a){return isErr(a[0])?a[1]:a[0]},
IFS:function(a){for(var i=0;i+1<a.length;i+=2)if(num0(a[i]))return a[i+1];throw'#N/A'},
AND:function(a){chk(a);return flat(a).every(num0)},OR:function(a){chk(a);return flat(a).some(num0)},NOT:function(a){return!num0(a[0])},
ROUND:function(a){var p=Math.pow(10,a[1]||0);return Math.round(num(a[0])*p)/p},ROUNDUP:function(a){var p=Math.pow(10,a[1]||0),x=num(a[0]);return(x<0?-1:1)*Math.ceil(Math.abs(x)*p-1e-9)/p},ROUNDDOWN:function(a){var p=Math.pow(10,a[1]||0),x=num(a[0]);return(x<0?-1:1)*Math.floor(Math.abs(x)*p+1e-9)/p},
ABS:function(a){return Math.abs(num(a[0]))},INT:function(a){return Math.floor(num(a[0]))},MOD:function(a){if(num(a[1])===0)throw'#DIV/0!';var m=num(a[0])%num(a[1]);return m!==0&&(m<0)!==(num(a[1])<0)?m+num(a[1]):m},POWER:function(a){return Math.pow(num(a[0]),num(a[1]))},SQRT:function(a){if(num(a[0])<0)throw'#NUM!';return Math.sqrt(num(a[0]))},CEILING:function(a){var s=num(a[1])||1;return Math.ceil(num(a[0])/s)*s},FLOOR:function(a){var s=num(a[1])||1;return Math.floor(num(a[0])/s)*s},
SUMIF:function(a){var k=flat([a[0]]),v=flat([a.length>2?a[2]:a[0]]),f=crit(a[1]),s=0;k.forEach(function(x,i){if(f(x)&&typeof v[i]==='number')s+=v[i]});return s},
SUMIFS:function(a){var v=flat([a[0]]),ok=v.map(function(){return true});for(var i=1;i+1<a.length;i+=2){var k=flat([a[i]]),f=crit(a[i+1]);k.forEach(function(x,j){if(!f(x))ok[j]=false})}return v.reduce(function(s,x,j){return s+(ok[j]&&typeof x==='number'?x:0)},0)},
COUNTIF:function(a){var f=crit(a[1]);return flat([a[0]]).filter(f).length},
COUNTIFS:function(a){var n=flat([a[0]]).length,ok=[];for(var j=0;j<n;j++)ok.push(true);for(var i=0;i+1<a.length;i+=2){var k=flat([a[i]]),f=crit(a[i+1]);k.forEach(function(x,j){if(!f(x))ok[j]=false})}return ok.filter(Boolean).length},
AVERAGEIF:function(a){var k=flat([a[0]]),v=flat([a.length>2?a[2]:a[0]]),f=crit(a[1]),s=0,n=0;k.forEach(function(x,i){if(f(x)&&typeof v[i]==='number'){s+=v[i];n++}});if(!n)throw'#DIV/0!';return s/n},
SUMPRODUCT:function(a){var L=flat([a[0]]).length,s=0;for(var i=0;i<L;i++){var p=1;a.forEach(function(r){var x=flat([r])[i];p*=typeof x==='number'?x:0});s+=p}return s},
VLOOKUP:function(a){var t=two(a[1]),ci=num(a[2]),ex=a.length>3&&!num0(a[3]);if(!t)throw'#VALUE!';if(ci<1||ci>t.c)throw'#REF!';var best=-1;for(var r=0;r<t.r;r++){var x=t.d[r*t.c];if(ex?(x===a[0]||(typeof x==='string'&&typeof a[0]==='string'&&x.toLowerCase()===a[0].toLowerCase())):(typeof x===typeof a[0]&&x<=a[0]))best=r;if(ex&&best===r)break}if(best<0)throw'#N/A';return t.d[best*t.c+ci-1]},
HLOOKUP:function(a){var t=two(a[1]),ri=num(a[2]);if(!t)throw'#VALUE!';for(var c=0;c<t.c;c++)if(t.d[c]===a[0])return t.d[(ri-1)*t.c+c];throw'#N/A'},
XLOOKUP:function(a){var k=flat([a[1]]),v=flat([a[2]]);for(var i=0;i<k.length;i++)if(k[i]===a[0]||(typeof k[i]==='string'&&typeof a[0]==='string'&&k[i].toLowerCase()===a[0].toLowerCase()))return v[i];if(a.length>3)return a[3];throw'#N/A'},
INDEX:function(a){var t=two(a[0]);if(!t)throw'#VALUE!';var r=num(a[1]),c=a.length>2?num(a[2]):(t.c===1?1:(r=1,num(a[1])));if(t.c===1&&a.length<3)c=1;if(r<1||r>t.r||c<1||c>t.c)throw'#REF!';return t.d[(r-1)*t.c+c-1]},
MATCH:function(a){var k=flat([a[1]]),m=a.length>2?num(a[2]):1;for(var i=0;i<k.length;i++)if(m===0?(k[i]===a[0]||(typeof k[i]==='string'&&typeof a[0]==='string'&&k[i].toLowerCase()===a[0].toLowerCase())):0)return i+1;if(m!==0){var b=-1;k.forEach(function(x,i){if(m>0?x<=a[0]:x>=a[0])b=i});if(b>=0)return b+1}throw'#N/A'},
LEFT:function(a){return String(a[0]).slice(0,a.length>1?num(a[1]):1)},RIGHT:function(a){var n=a.length>1?num(a[1]):1,s=String(a[0]);return n?s.slice(-n):''},MID:function(a){return String(a[0]).substr(num(a[1])-1,num(a[2]))},LEN:function(a){return String(a[0]).length},
UPPER:function(a){return String(a[0]).toUpperCase()},LOWER:function(a){return String(a[0]).toLowerCase()},PROPER:function(a){return String(a[0]).toLowerCase().replace(/(^|\s)(\S)/g,function(_,s,c){return s+c.toUpperCase()})},TRIM:function(a){return String(a[0]).replace(/\s+/g,' ').trim()},
CONCAT:function(a){return flat(a).join('')},CONCATENATE:function(a){return flat(a).join('')},TEXTJOIN:function(a){var d=String(a[0]),ig=num0(a[1]);return flat(a.slice(2)).filter(function(x){return!ig||x!==''}).join(d)},
SUBSTITUTE:function(a){return String(a[0]).split(String(a[1])).join(String(a[2]))},FIND:function(a){var i=String(a[1]).indexOf(String(a[0]),(a[2]||1)-1);if(i<0)throw'#VALUE!';return i+1},SEARCH:function(a){var i=String(a[1]).toLowerCase().indexOf(String(a[0]).toLowerCase(),(a[2]||1)-1);if(i<0)throw'#VALUE!';return i+1},
VALUE:function(a){return num(a[0])},TEXT:function(a){return fmtNum(num(a[0]),tfmt(String(a[1])))},REPT:function(a){return new Array(num(a[1])+1).join(String(a[0]))},
TODAY:function(){return ser(new Date())},NOW:function(){var d=new Date();return ser(d)+(d.getHours()*3600+d.getMinutes()*60+d.getSeconds())/86400},DATE:function(a){return ser(new Date(num(a[0]),num(a[1])-1,num(a[2])))},YEAR:function(a){return fromSer(num(a[0])).getUTCFullYear()},MONTH:function(a){return fromSer(num(a[0])).getUTCMonth()+1},DAY:function(a){return fromSer(num(a[0])).getUTCDate()},WEEKDAY:function(a){return fromSer(num(a[0])).getUTCDay()+1},
EOMONTH:function(a){var d=fromSer(num(a[0]));return Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+num(a[1])+1,0)-Date.UTC(1899,11,30))/864e5)},
DATEDIF:function(a){var x=fromSer(num(a[0])),y=fromSer(num(a[1])),u=String(a[2]).toUpperCase();if(y<x)throw'#NUM!';var m=(y.getUTCFullYear()-x.getUTCFullYear())*12+y.getUTCMonth()-x.getUTCMonth();if(y.getUTCDate()<x.getUTCDate())m--;if(u==='D')return Math.round((y-x)/864e5);if(u==='M')return m;if(u==='Y')return Math.floor(m/12);if(u==='YM')return m%12;throw'#NUM!'},
RANK:function(a){var n=nums([a[1]]).sort(function(x,y){return num0(a[2])?x-y:y-x});var i=n.indexOf(a[0]);if(i<0)throw'#N/A';return i+1},LARGE:function(a){return nums([a[0]]).sort(function(x,y){return y-x})[num(a[1])-1]},SMALL:function(a){return nums([a[0]]).sort(function(x,y){return x-y})[num(a[1])-1]},
PMT:function(a){var r=num(a[0]),n=num(a[1]),p=num(a[2]);return r===0?-p/n:-p*r/(1-Math.pow(1+r,-n))},FV:function(a){var r=num(a[0]),n=num(a[1]),p=num(a[2]);return r===0?-p*n:-p*(Math.pow(1+r,n)-1)/r},
ISBLANK:function(a){return a[0]===''},ISNUMBER:function(a){return typeof a[0]==='number'},ISTEXT:function(a){return typeof a[0]==='string'&&!isErr(a[0])&&a[0]!==''},ISERROR:function(a){return isErr(a[0])},ROW:function(a){return a.length?0:curRow},COLUMN:function(){return curCol},PI:function(){return Math.PI}};
function num0(x){if(typeof x==='string'&&!isErr(x)){if(x==='')return false;var t=ndig(x);return!isNaN(+t)?+t!==0:true}if(isErr(x))throw x;return!!x}
var curRow=1,curCol=1;
function Pz(src){this.s=src;this.i=0}
Pz.prototype.ws=function(){while(this.s[this.i]===' ')this.i++};
Pz.prototype.run=function(){var v=this.cmp();this.ws();if(this.i<this.s.length)throw'#VALUE!';return v};
Pz.prototype.cmp=function(){var l=this.cat();for(;;){this.ws();var m=this.s.slice(this.i).match(/^(>=|<=|<>|>|<|=)/);if(!m)return l;this.i+=m[1].length;var r=this.cat();if(isErr(l))throw l;if(isErr(r))throw r;if(l instanceof Rg)l=l.d[0];if(r instanceof Rg)r=r.d[0];var a=l,b=r;if(typeof a==='string'&&typeof b==='string'){a=a.toLowerCase();b=b.toLowerCase()}else if(typeof a!==typeof b){if(a===''){a=typeof b==='number'?0:''}if(b===''){b=typeof a==='number'?0:''}}
  switch(m[1]){case'>':l=a>b;break;case'<':l=a<b;break;case'>=':l=a>=b;break;case'<=':l=a<=b;break;case'<>':l=a!=b;break;default:l=a==b}}};
Pz.prototype.cat=function(){var l=this.add();for(;;){this.ws();if(this.s[this.i]==='&'){this.i++;var r=this.add();if(isErr(l))throw l;if(isErr(r))throw r;l=String(l instanceof Rg?l.d[0]:l)+String(r instanceof Rg?r.d[0]:r)}else return l}};
Pz.prototype.add=function(){var l=this.mul();for(;;){this.ws();var c=this.s[this.i];if(c==='+'||c==='-'){this.i++;var r=this.mul();l=c==='+'?num(sc(l))+num(sc(r)):num(sc(l))-num(sc(r))}else return l}};
function sc(x){return x instanceof Rg?x.d[0]:x}
Pz.prototype.mul=function(){var l=this.pow();for(;;){this.ws();var c=this.s[this.i];if(c==='*'||c==='/'){this.i++;var r=this.pow();var a=num(sc(l)),b=num(sc(r));if(c==='/'&&b===0)throw'#DIV/0!';l=c==='*'?a*b:a/b}else return l}};
Pz.prototype.pow=function(){var l=this.un();this.ws();if(this.s[this.i]==='^'){this.i++;return Math.pow(num(sc(l)),num(sc(this.pow())))}return l};
Pz.prototype.un=function(){this.ws();var c=this.s[this.i];if(c==='-'){this.i++;return-num(sc(this.un()))}if(c==='+'){this.i++;return this.un()}var v=this.pr();this.ws();while(this.s[this.i]==='%'){this.i++;v=num(sc(v))/100;this.ws()}return v};
Pz.prototype.pr=function(){this.ws();var s=this.s,c=s[this.i],m,rest=s.slice(this.i);
 if(c==='('){this.i++;var v=this.cmp();this.ws();if(s[this.i]!==')')throw'#VALUE!';this.i++;return v}
 if(c==='"'){var o='',j=this.i+1;for(;;){if(j>=s.length)throw'#VALUE!';if(s[j]==='"'){if(s[j+1]==='"'){o+='"';j+=2;continue}break}o+=s[j++]}this.i=j+1;return o}
 if((m=rest.match(/^(\d+(\.\d+)?|\.\d+)(e[-+]?\d+)?/i))){this.i+=m[0].length;return parseFloat(m[0])}
 if((m=rest.match(/^(?:'((?:[^']|'')+)'|([A-Za-z_\u0600-\u06FF][\w\u0600-\u06FF]*))!/))){var nm=(m[1]||m[2]).replace(/''/g,"'"),ix=-1;wb.sheets.forEach(function(x,q){if(x.name===nm)ix=q});if(ix<0)throw'#REF!';this.i+=m[0].length;var r2=s.slice(this.i),m2,old=ci;ci=ix;try{if((m2=r2.match(/^\$?([A-Z]{1,3})\$?(\d+):\$?([A-Z]{1,3})\$?(\d+)/))){this.i+=m2[0].length;return rng(m2[1]+m2[2],m2[3]+m2[4])}if((m2=r2.match(/^\$?([A-Z]{1,3})\$?(\d+)(?![\w(])/))){this.i+=m2[0].length;return ev(m2[1]+m2[2])}}finally{ci=old}throw'#REF!'}
 if((m=rest.match(/^\$?([A-Z]{1,3})\$?(\d+):\$?([A-Z]{1,3})\$?(\d+)/))){this.i+=m[0].length;return rng(m[1]+m[2],m[3]+m[4])}
 if((m=rest.match(/^([A-Za-z][A-Za-z0-9.]*)\(/))){this.i+=m[0].length;var n=m[1].toUpperCase(),args=[];this.ws();
  if(s[this.i]===')')this.i++;else for(;;){this.ws();if(s[this.i]===','||s[this.i]===';'){args.push('');this.i++;continue}args.push(this.cmp());this.ws();if(s[this.i]===','||s[this.i]===';'){this.i++;continue}if(s[this.i]===')'){this.i++;break}throw'#VALUE!'}
  if(!F[n])throw'#NAME?';return F[n](args)}
 if((m=rest.match(/^\$?([A-Z]{1,3})\$?(\d+)(?![\w(])/))){this.i+=m[0].length;var r=+m[2],cc=colNum(m[1]);if(r<1||r>ROWS*5||cc>702)throw'#REF!';return ev(m[1]+m[2])}
 if((m=rest.match(/^(TRUE|FALSE)\b/i))){this.i+=m[0].length;return m[0].toUpperCase()==='TRUE'}
 if(/^#REF!/.test(rest)){this.i+=5;throw'#REF!'}
 throw'#NAME?'};
/* ---------- تنسيق العرض ---------- */
var DM=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function trimNum(v){if(Math.abs(v)>=1e15||(v!==0&&Math.abs(v)<1e-9))return v.toExponential(6).replace(/\.?0+e/,'e');return String(Math.round(v*1e10)/1e10)}
function group(n,dec){var s=Math.abs(n).toFixed(dec),p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return(n<0?'-':'')+p.join('.')}
function tfmt(f){f=f.trim();if(/^0%$/.test(f))return'p0';if(/%/.test(f))return'p2';if(/y|d{1,2}|m{3}/i.test(f)&&!/^0/.test(f))return'd';if(/#,##0\.00|0\.00/.test(f))return'n2';if(/#,##0|0/.test(f)&&!/\./.test(f))return f.indexOf(',')>=0?'n0':'0';return'g'}
function fmtNum(v,nf){switch(nf){case'n0':return group(v,0);case'n2':return group(v,2);case'0':return String(Math.round(v));case'p0':return Math.round(v*100)+'%';case'p2':return(v*100).toFixed(2)+'%';case'c':return group(v,2)+' ر.س';case'usd':return '$'+group(v,2);case'eur':return '€'+group(v,2);case'aed':return group(v,2)+' د.إ';case'sci':return v.toExponential(2).toUpperCase().replace('E+','E+');case'time':{var tt=Math.round((v%1)*1440),hh=Math.floor(tt/60)%24,mm=tt%60;return('0'+hh).slice(-2)+':'+('0'+mm).slice(-2)}case'hj':{try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(fromSer(v))}catch(e){return trimNum(v)}}case'frac':{var w=Math.trunc(v),fr=Math.abs(v-w),bd=1,bn=0,be=9;for(var q=2;q<=16;q++){var nn=Math.round(fr*q),er=Math.abs(fr-nn/q);if(er<be-1e-12){be=er;bn=nn;bd=q}}return bn===0?String(w):(w?w+' ':'')+bn+'/'+bd}case'acc':return v<0?'('+group(-v,2)+')':group(v,2);case'd':{var d=fromSer(v);return d.getUTCFullYear()+'/'+('0'+(d.getUTCMonth()+1)).slice(-2)+'/'+('0'+d.getUTCDate()).slice(-2)}case'dl':{var e=fromSer(v);return e.getUTCDate()+' '+DM[e.getUTCMonth()]+' '+e.getUTCFullYear()}default:return trimNum(v)}}
function disp(k){var v=ev(k),st=style(k),nf=st&&st.nf||'g';if(v==='')return'';if(typeof v==='boolean')return v?'TRUE':'FALSE';if(typeof v==='number')return fmtNum(v,nf);return String(v)}
/* ---------- الإحداثيات والمراجع ---------- */
function pos(td){var g=$('gscroll').getBoundingClientRect(),r=td.getBoundingClientRect();return{x:r.left-g.left+$('gscroll').scrollLeft,y:r.top-g.top+$('gscroll').scrollTop,w:r.width,h:r.height}}
function rect(){return{r1:Math.min(sel.r,sel.r2),r2:Math.max(sel.r,sel.r2),c1:Math.min(sel.c,sel.c2),c2:Math.max(sel.c,sel.c2)}}
function shiftF(f,fn){/* fn(col,colAbs,row,rowAbs)->[col,row]|null */
 return f.split(/("(?:[^"]|"")*")/).map(function(p,i){if(i%2)return p;return p.replace(/(?<![A-Za-z_.#!])(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\w(])/g,function(m,ca,cl,ra,rw){var r=fn(colNum(cl),!!ca,+rw,!!ra);if(!r||r[0]<1||r[1]<1)return'#REF!';return(ca?'$':'')+colLet(r[0])+(ra?'$':'')+r[1]})}).join('')}
function shiftRel(f,dr,dc){return shiftF(f,function(c,ca,r,ra){return[ca?c:c+dc,ra?r:r+dr]})}

/* ---------- تخطيط: عرض الأعمدة، الدمج، التجميد، القوائم ---------- */
function applyLayoutSoon(){}
function applyLayout(){var sh=S(),cw=sh.cw||{},fz=sh.fz||{};
 $('gscroll').querySelectorAll('th.ch').forEach(function(th){var w=cw[th.dataset.c];th.style.width=th.style.minWidth=th.style.maxWidth=w?w+'px':''});
 Object.keys(tds).forEach(function(k){var td=tds[k],p=pk(k),w=cw[p.c];td.style.width=td.style.minWidth=td.style.maxWidth=w?w+'px':'';if(td.colSpan!==1)td.colSpan=1;if(td.rowSpan!==1)td.rowSpan=1;if(td.hidden)td.hidden=false;td.classList.toggle('fzr',!!fz.r&&p.r===1);td.classList.toggle('fzc',!!fz.c&&p.c===1);td.classList.toggle('dvc',!!dvAt(p.r,p.c))});
 frzScroll();
 (sh.mg||[]).forEach(function(m){for(var r=m.r1;r<=m.r2;r++)for(var c=m.c1;c<=m.c2;c++){var td=tds[key(r,c)];if(!td)continue;if(r===m.r1&&c===m.c1){td.colSpan=m.c2-m.c1+1;td.rowSpan=m.r2-m.r1+1}else td.hidden=true}});
 [['fz1','r'],['fzc','c']].forEach(function(a){var b=document.querySelector('[data-act="'+a[0]+'"]');if(b)b.classList.toggle('on',!!fz[a[1]])})}
function frzScroll(){var g=$('gscroll'),fz=S().fz||{},st=g.scrollTop;for(var c=1;c<=COLS;c++){var td=tds[key(1,c)];if(td)td.style.transform=fz.r&&st>0?'translateY('+st+'px)':''}}
function dvAt(r,c){var l=S().dv||[];for(var i=0;i<l.length;i++){var d=l[i];if(r>=d.r1&&r<=d.r2&&c>=d.c1&&c<=d.c2)return d}return null}
function mergeSel(){var R=rect(),sh=S();sh.mg=sh.mg||[];if(R.r1===R.r2&&R.c1===R.c2){toast('حدّد أكثر من خلية للدمج');return}pushUndo();
 var same=-1;sh.mg.forEach(function(m,i){if(m.r1===R.r1&&m.r2===R.r2&&m.c1===R.c1&&m.c2===R.c2)same=i});
 if(same>=0){sh.mg.splice(same,1);toast('أُلغي الدمج')}else{sh.mg=sh.mg.filter(function(m){return m.r2<R.r1||m.r1>R.r2||m.c2<R.c1||m.c1>R.c2});for(var r=R.r1;r<=R.r2;r++)for(var c=R.c1;c<=R.c2;c++)if(r!==R.r1||c!==R.c1)setRaw(key(r,c),'');sh.mg.push({r1:R.r1,r2:R.r2,c1:R.c1,c2:R.c2});setStyle(key(R.r1,R.c1),'al','center');toast('دُمجت الخلايا')}
 refresh()}
function fitCol(c){var sh=S(),cv=fitCol.cv||(fitCol.cv=document.createElement('canvas')),g=cv.getContext('2d');g.font='14px Cairo,sans-serif';var m=40;for(var r=1;r<=ROWS;r++){var k=key(r,c);if(raw(k)===''&&!ev(k))continue;var w=g.measureText(disp(k)).width+22;if(w>m)m=w}sh.cw=sh.cw||{};sh.cw[c]=Math.min(600,Math.round(m))}
function bindResize(){var g=$('gscroll'),dr=null;g.addEventListener('scroll',frzScroll);
 g.addEventListener('mousedown',function(e){var t=e.target;if(!t.classList||!t.classList.contains('rz'))return;e.preventDefault();e.stopPropagation();var c=+t.dataset.c,th=t.parentNode;dr={c:c,x:e.clientX,w:th.getBoundingClientRect().width,u:false}},true);
 document.addEventListener('mousemove',function(e){if(!dr)return;var d=wb.rtl?dr.x-e.clientX:e.clientX-dr.x;if(!dr.u){if(Math.abs(d)<2)return;pushUndo();dr.u=true}S().cw=S().cw||{};S().cw[dr.c]=Math.max(36,Math.min(600,Math.round(dr.w+d)));applyLayout();paintSel()});
 document.addEventListener('mouseup',function(){dr=null});
 g.addEventListener('dblclick',function(e){var t=e.target;if(t.classList&&t.classList.contains('rz')){pushUndo();fitCol(+t.dataset.c);refresh()}},true)}
function dvList(){var R=rect(),sh=S();sh.dv=sh.dv||[];var cur=dvAt(sel.r,sel.c),v=window.prompt('القيم المسموحة مفصولة بفاصلة (مثال: نعم,لا,ربما). اتركها فارغة لإزالة القائمة.',cur?cur.list.join(','):'');if(v===null)return;pushUndo();
 sh.dv=sh.dv.filter(function(d){return d.r2<R.r1||d.r1>R.r2||d.c2<R.c1||d.c1>R.c2});var l=v.split(/[,،;]/).map(function(x){return x.trim()}).filter(Boolean);if(l.length)sh.dv.push({r1:R.r1,r2:R.r2,c1:R.c1,c2:R.c2,list:l});refresh();toast(l.length?'أُضيفت قائمة منسدلة':'أُزيلت القائمة')}
/* ---------- إكمال تلقائي لأسماء الدوال ---------- */
var acEl=null,acIn=null,acList=[];
function acHide(){if(acEl)acEl.style.display='none';acList=[]}
function acShow(inp){var v=inp.value,m=v[0]==='='&&v.slice(0,inp.selectionStart||v.length).match(/(?:^|[^A-Za-z0-9_.])([A-Za-z][A-Za-z0-9.]{0,14})$/);if(!m){acHide();return}
 var q=m[1].toUpperCase();acList=Object.keys(F).filter(function(n){return n.indexOf(q)===0&&n!==q}).sort().slice(0,7);if(!acList.length){acHide();return}
 if(!acEl){acEl=document.createElement('div');acEl.id='ac';document.body.appendChild(acEl);acEl.addEventListener('mousedown',function(e){var b=e.target.closest('[data-i]');if(b){e.preventDefault();acPick(+b.dataset.i)}})}
 acIn=inp;var r=inp.getBoundingClientRect();acEl.style.cssText='display:block;position:fixed;z-index:10000;left:'+Math.round(r.left)+'px;top:'+Math.round(r.bottom+2)+'px';acEl.innerHTML=acList.map(function(n,i){return'<div data-i="'+i+'"'+(i?'':' class="on"')+'>'+n+'<small>'+(i?'':' ⇥ Tab')+'</small></div>'}).join('')}
function acPick(i){var n=acList[i];if(!n||!acIn)return;var inp=acIn,pos0=inp.selectionStart||inp.value.length,head=inp.value.slice(0,pos0),tail=inp.value.slice(pos0);head=head.replace(/([A-Za-z][A-Za-z0-9.]{0,14})$/,n+'(');inp.value=head+tail;inp.setSelectionRange(head.length,head.length);acHide();inp.focus();if(inp.id==='ed')$('fbar').value=inp.value}
/* ---------- الشبكة ---------- */
function buildGrid(){
 var sh=S(),h='<table id="sxt" dir="'+(wb.rtl?'rtl':'ltr')+'"><thead><tr><th class="corner"></th>';
 for(var c=1;c<=COLS;c++)h+='<th data-c="'+c+'" class="ch">'+colLet(c)+'<i class="rz" data-c="'+c+'"></i></th>';h+='</tr></thead><tbody>';
 for(var r=1;r<=ROWS;r++){h+='<tr data-r="'+r+'"><th class="rh" data-r="'+r+'">'+r+'</th>';for(var c2=1;c2<=COLS;c2++)h+='<td data-k="'+colLet(c2)+r+'"></td>';h+='</tr>'}
 h+='</tbody></table>';$('gscroll').innerHTML=h+'<input id="ed" style="display:none"><div id="fh" title="اسحب للتعبئة"></div>';
 tds={};$('gscroll').querySelectorAll('td').forEach(function(td){tds[td.dataset.k]=td});$('ed').addEventListener('keydown',edKey);$('ed').addEventListener('blur',function(){if(editing)commitEdit(0,0)});
 bindFill();bindAC(buildGrid.ac?['ed']:['ed','fbar']);if(!buildGrid.ac){buildGrid.ac=1;bindResize()}}
function refresh(){cache={};var sh=S();
 var cfmap=cfColors();
 var hidden={};if(sh.filter){var f=sh.filter,q=String(f.q).toLowerCase();for(var r=2;r<=ROWS;r++){if(q&&String(disp(key(r,f.c))).toLowerCase().indexOf(q)<0)hidden[r]=1}}
 Object.keys(tds).forEach(function(k){var td=tds[k],v=ev(k),st=style(k)||{},cf=cfmap[k];
  td.textContent=disp(k);var isE=isErr(v),s=td.style;s.fontWeight=st.b?'800':'';s.fontStyle=st.i?'italic':'';s.textDecoration=st.u?'underline':'';s.color=cf&&cf.fg||st.col||'';s.background=cf&&cf.bg||st.bg||'';
  s.textAlign=st.al||(typeof v==='number'?'right':'');s.border=st.bd?'1px solid #0f172a':'';td.classList.toggle('er',isE);td.classList.toggle('fx',typeof raw(k)==='string'&&raw(k)[0]==='=');
  if(st.w)td.style.whiteSpace='normal';else td.style.whiteSpace=''});
 var rows=$('gscroll').querySelectorAll('tbody tr');rows.forEach(function(tr){tr.style.display=hidden[tr.dataset.r]?'none':''});
 applyLayout();paintSel();statusBar();scheduleSave()}
function paintSel(){var R=rect();Object.keys(tds).forEach(function(k){var p=pk(k),td=tds[k],inr=p.r>=R.r1&&p.r<=R.r2&&p.c>=R.c1&&p.c<=R.c2;td.classList.toggle('in',inr&&(R.r1!==R.r2||R.c1!==R.c2));td.classList.toggle('cur',p.r===sel.r&&p.c===sel.c)});
 document.querySelectorAll('.ch').forEach(function(h){h.classList.toggle('hl',+h.dataset.c>=R.c1&&+h.dataset.c<=R.c2)});document.querySelectorAll('.rh').forEach(function(h){h.classList.toggle('hl',+h.dataset.r>=R.r1&&+h.dataset.r<=R.r2)});
 var k=key(sel.r,sel.c);$('nbox').value=(R.r1===R.r2&&R.c1===R.c2)?k:key(R.r1,R.c1)+':'+key(R.r2,R.c2);if(!editing)$('fbar').value=raw(k);
 var td=tds[key(R.r2,R.c2)];var fh=$('fh');if(td&&fh){fh.style.display='block';var q=pos(td);fh.style.top=(q.y+q.h-4)+'px';fh.style.left=(q.x+(wb.rtl?-4:q.w-4))+'px'}
 var st=style(k)||{};['b','i','u'].forEach(function(x){var b=document.querySelector('[data-act="'+x+'"]');if(b)b.classList.toggle('on',!!st[x])});$('nf').value=st.nf||'g'}
function statusBar(){var R=rect(),v=[];for(var r=R.r1;r<=R.r2;r++)for(var c=R.c1;c<=R.c2;c++){var x=ev(key(r,c));if(typeof x==='number')v.push(x)}
 var s='';if(v.length>1||R.r1!==R.r2||R.c1!==R.c2){var sum=v.reduce(function(a,b){return a+b},0);s=v.length?'المجموع: <b>'+trimNum(sum)+'</b> · المتوسط: <b>'+trimNum(sum/v.length)+'</b> · العدد: <b>'+v.length+'</b> · الأكبر: <b>'+trimNum(Math.max.apply(0,v))+'</b> · الأصغر: <b>'+trimNum(Math.min.apply(0,v))+'</b>':'خلايا محددة: '+((R.r2-R.r1+1)*(R.c2-R.c1+1))}
 $('stat').innerHTML=s||'جاهز'}
var saveT=null;function scheduleSave(){clearTimeout(saveT);saveT=setTimeout(function(){try{localStorage.setItem('dh_sx',JSON.stringify({s:wb.sheets,a:wb.act,rtl:wb.rtl}))}catch(e){}},600)}
function go(r,c,ext){r=Math.max(1,Math.min(ROWS,r));c=Math.max(1,Math.min(COLS,c));if(ext){sel.r2=r;sel.c2=c}else{sel.r=sel.r2=r;sel.c=sel.c2=c}paintSel();var td=tds[key(r,c)];if(td)td.scrollIntoView({block:'nearest',inline:'nearest'})}
/* ---------- التحرير ---------- */
function startEdit(init,keep){var k=key(sel.r,sel.c),td=tds[k],ed=$('ed');editing=true;editOld=raw(k);ed.style.display='block';var q=pos(td);ed.style.top=q.y+'px';ed.style.left=q.x+'px';ed.style.width=Math.max(q.w,120)+'px';ed.style.height=q.h+'px';ed.value=init===undefined?raw(k):init;var dv0=dvAt(sel.r,sel.c);if(dv0){var dl=$('dvl');if(!dl){dl=document.createElement('datalist');dl.id='dvl';document.body.appendChild(dl)}dl.innerHTML=dv0.list.map(function(x){return'<option value="'+x.replace(/"/g,'&quot;')+'">'}).join('');ed.setAttribute('list','dvl')}else ed.removeAttribute('list');ed.focus();if(keep)ed.setSelectionRange(ed.value.length,ed.value.length)}
function commitEdit(dr,dc){if(!editing)return;editing=false;var ed=$('ed'),v=ed.value;ed.style.display='none';var k=key(sel.r,sel.c);acHide();var dv1=dvAt(sel.r,sel.c);if(v!==editOld&&v!==''&&dv1&&dv1.list.indexOf(v)<0){toast('القيمة غير مسموحة — اختر من القائمة: '+dv1.list.join('، '));v=editOld}if(v!==editOld){pushUndo();setRaw(k,v);refresh()}if(dr||dc)go(sel.r+dr,sel.c+dc);$('gwrap').focus()}
function cancelEdit(){editing=false;$('ed').style.display='none';$('gwrap').focus();paintSel()}
function edKey(e){if(acList.length&&acEl&&acEl.style.display!=='none'&&(e.key==='Tab'||(e.key==='Enter'&&e.ctrlKey))){e.preventDefault();acPick(0);return}if(e.key==='Enter'){e.preventDefault();commitEdit(e.shiftKey?-1:1,0)}else if(e.key==='Tab'){e.preventDefault();commitEdit(0,(e.shiftKey?-1:1)*(wb.rtl?-1:1))}else if(e.key==='Escape'){e.preventDefault();cancelEdit()}else{$('fbar').value=$('ed').value}}
function bindAC(ids){ids.forEach(function(id){var el=$(id);el.addEventListener('input',function(){acShow(el)});el.addEventListener('blur',function(){setTimeout(acHide,150)})})}
function mvc(d){return wb.rtl?-d:d}
function gridKey(e){if(editing)return;var k=e.key,ctrl=e.ctrlKey||e.metaKey,R=rect();
 if(ctrl){var l=k.toLowerCase();if(l==='z'){e.preventDefault();undo();return}if(l==='y'){e.preventDefault();redo();return}if(l==='b'){e.preventDefault();toggleStyle('b');return}if(l==='i'){e.preventDefault();toggleStyle('i');return}if(l==='d'){e.preventDefault();fillDir('d');return}if(l==='r'){e.preventDefault();fillDir('r');return}if(l==='a'){e.preventDefault();sel={r:1,c:1,r2:ROWS,c2:COLS};paintSel();return}if(l==='f'){e.preventDefault();openFind();return}if(l==='s'){e.preventDefault();exportXlsx();return}return}
 var dir={ArrowDown:[1,0],ArrowUp:[-1,0],ArrowRight:[0,mvc(1)],ArrowLeft:[0,mvc(-1)]}[k];
 if(dir){e.preventDefault();if(e.shiftKey)go(sel.r2+dir[0],sel.c2+dir[1],true);else go(sel.r+dir[0],sel.c+dir[1]);return}
 if(k==='Enter'){e.preventDefault();startEdit();return}if(k==='F2'){e.preventDefault();startEdit(undefined,true);return}
 if(k==='Tab'){e.preventDefault();go(sel.r,sel.c+mvc(e.shiftKey?-1:1));return}
 if(k==='Delete'||k==='Backspace'){e.preventDefault();clearRange();return}
 if(k==='Home'){e.preventDefault();go(sel.r,1);return}
 if(k.length===1&&!e.altKey){e.preventDefault();startEdit(k)}}
function clearRange(){pushUndo();var R=rect();for(var r=R.r1;r<=R.r2;r++)for(var c=R.c1;c<=R.c2;c++)setRaw(key(r,c),'');refresh()}
function eachSel(fn){var R=rect();for(var r=R.r1;r<=R.r2;r++)for(var c=R.c1;c<=R.c2;c++)fn(key(r,c),r,c)}
function toggleStyle(p){var on=!(style(key(sel.r,sel.c))||{})[p];pushUndo();eachSel(function(k){setStyle(k,p,on)});refresh()}
function applyStyle(p,v){pushUndo();eachSel(function(k){setStyle(k,p,v)});refresh()}
/* ---------- نسخ ولصق ---------- */
function selTSV(){var R=rect(),o=[];for(var r=R.r1;r<=R.r2;r++){var row=[];for(var c=R.c1;c<=R.c2;c++)row.push(disp(key(r,c)));o.push(row.join('\t'))}return o.join('\n')}
function doCopy(e,cut){var R=rect(),cells={};eachSel(function(k,r,c){var x=S().cells[k];if(x)cells[(r-R.r1)+','+(c-R.c1)]=JSON.parse(JSON.stringify(x))});var t=selTSV();intClip={cells:cells,r:R.r1,c:R.c1,h:R.r2-R.r1+1,w:R.c2-R.c1+1,txt:t};if(e&&e.clipboardData){e.clipboardData.setData('text/plain',t);e.preventDefault()}if(cut)clearRange()}
function doPaste(e){if(editing)return;var t=(e.clipboardData||window.clipboardData).getData('text');e.preventDefault();pushUndo();
 if(intClip&&t.replace(/\r/g,'')===intClip.txt){var dr=sel.r-intClip.r,dc=sel.c-intClip.c;for(var r=0;r<intClip.h;r++)for(var c=0;c<intClip.w;c++){var o=intClip.cells[r+','+c],k=key(sel.r+r,sel.c+c);if(sel.r+r>ROWS||sel.c+c>COLS)continue;delete S().cells[k];if(o){var n=JSON.parse(JSON.stringify(o));if(typeof n.v==='string'&&n.v[0]==='=')n.v=shiftRel(n.v,dr,dc);S().cells[k]=n}}}
 else{t.replace(/\r/g,'').replace(/\n$/,'').split('\n').forEach(function(l,r){l.split('\t').forEach(function(v,c){if(sel.r+r<=ROWS&&sel.c+c<=COLS)setRaw(key(sel.r+r,sel.c+c),v)})})}refresh()}
/* ---------- تعبئة ---------- */
var LISTS=[['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'],['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'],DM,['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'],['الربع الأول','الربع الثاني','الربع الثالث','الربع الرابع']];
function seriesNext(vals,n){/* vals: raw strings; returns n next raw strings */
 var out=[],last=vals[vals.length-1],nv=vals.map(function(v){var t=ndig(v).trim();return t!==''&&!isNaN(+t)?+t:null});
 if(nv.every(function(x){return x!==null})){var step=vals.length>1?nv[nv.length-1]-nv[nv.length-2]:1;for(var i=1;i<=n;i++)out.push(String(Math.round((nv[nv.length-1]+step*i)*1e10)/1e10));return out}
 for(var li=0;li<LISTS.length;li++){var L=LISTS[li],ix=L.indexOf(last);if(ix>=0){var st=vals.length>1&&L.indexOf(vals[vals.length-2])>=0?(ix-L.indexOf(vals[vals.length-2])+L.length)%L.length||1:1;for(var j=1;j<=n;j++)out.push(L[(ix+st*j)%L.length]);return out}}
 var m=String(last).match(/^(.*?)(\d+)(\D*)$/);if(m){var base=+m[2],pad=m[2].length,stp=1;if(vals.length>1){var m2=String(vals[vals.length-2]).match(/^(.*?)(\d+)(\D*)$/);if(m2&&m2[1]===m[1])stp=base-(+m2[2])||1}for(var q=1;q<=n;q++){var x=String(base+stp*q);while(x.length<pad)x='0'+x;out.push(m[1]+x+m[3])}return out}
 for(var z=0;z<n;z++)out.push(vals[z%vals.length]);return out}
function fillCol(c,r1,r2,toRow){/* يملأ العمود c من r1..r2 نزولاً إلى toRow */
 var src=[];for(var r=r1;r<=r2;r++)src.push(raw(key(r,c)));var isF=src.some(function(v){return typeof v==='string'&&v[0]==='='});
 if(isF){for(var rr=r2+1;rr<=toRow;rr++){var s=r1+((rr-r1)%(r2-r1+1)),o=S().cells[key(s,c)];var n=o?JSON.parse(JSON.stringify(o)):null;if(n&&typeof n.v==='string'&&n.v[0]==='=')n.v=shiftRel(n.v,rr-s,0);if(n)S().cells[key(rr,c)]=n;else delete S().cells[key(rr,c)]}return}
 var nx=seriesNext(src,toRow-r2);nx.forEach(function(v,i){var k=key(r2+1+i,c);setRaw(k,v);var so=style(key(r2,c));if(so)S().cells[k].s=JSON.parse(JSON.stringify(so))})}
function fillDir(d){var R=rect();pushUndo();if(d==='d'){for(var c=R.c1;c<=R.c2;c++){var v=S().cells[key(R.r1,c)];for(var r=R.r1+1;r<=R.r2;r++){var o=v?JSON.parse(JSON.stringify(v)):null;if(o&&typeof o.v==='string'&&o.v[0]==='=')o.v=shiftRel(o.v,r-R.r1,0);if(o)S().cells[key(r,c)]=o;else delete S().cells[key(r,c)]}}}
 else{for(var r2=R.r1;r2<=R.r2;r2++){var v2=S().cells[key(r2,R.c1)];for(var c2=R.c1+1;c2<=R.c2;c2++){var o2=v2?JSON.parse(JSON.stringify(v2)):null;if(o2&&typeof o2.v==='string'&&o2.v[0]==='=')o2.v=shiftRel(o2.v,0,c2-R.c1);if(o2)S().cells[key(r2,c2)]=o2;else delete S().cells[key(r2,c2)]}}}refresh()}
function bindFill(){var fh=$('fh'),drag=false;fh.addEventListener('mousedown',function(e){e.preventDefault();e.stopPropagation();drag=true;var R=rect(),start=R;
 function mv(ev2){var el=document.elementFromPoint(ev2.clientX,ev2.clientY),td=el&&el.closest&&el.closest('td');if(td){var p=pk(td.dataset.k);if(p.r>R.r2){sel.r2=p.r;sel.c2=R.c2;sel.c=R.c1;sel.r=R.r1;paintSel()}}}
 function up(){document.removeEventListener('mousemove',mv);document.removeEventListener('mouseup',up);if(sel.r2>R.r2||sel.r>R.r2){var to=Math.max(sel.r2,sel.r);pushUndo();for(var c=R.c1;c<=R.c2;c++)fillCol(c,R.r1,R.r2,to);sel.r=R.r1;sel.r2=to;refresh()}drag=false}
 document.addEventListener('mousemove',mv);document.addEventListener('mouseup',up)})}
/* ---------- تغيير البنية ---------- */
function remap(fnCell,fnRef){var sh=S(),n={};Object.keys(sh.cells).forEach(function(k){var p=pk(k),np=fnCell(p);if(!np)return;var o=sh.cells[k];if(typeof o.v==='string'&&o.v[0]==='=')o.v='='+shiftF(o.v.slice(1),fnRef);n[key(np.r,np.c)]=o});sh.cells=n}
function adj(axis,at,n,del){var sh=S(),a1=axis==='r'?'r1':'c1',a2=axis==='r'?'r2':'c2';function fix(l){return(l||[]).map(function(m){var x=m[a1],y=m[a2];if(del){if(x>=at&&y<at+n)return null;if(x>=at+n)x-=n;else if(x>=at)x=at;if(y>=at+n)y-=n;else if(y>=at)y=at-1;if(y<x)return null}else{if(x>=at)x+=n;if(y>=at)y+=n}var o=JSON.parse(JSON.stringify(m));o[a1]=x;o[a2]=y;return o}).filter(Boolean)}
 sh.mg=fix(sh.mg).filter(function(m){return m.r1!==m.r2||m.c1!==m.c2});sh.dv=fix(sh.dv);if(axis==='c'&&sh.cw){var nw={};Object.keys(sh.cw).forEach(function(c){c=+c;var w=sh.cw[c];if(del){if(c>=at&&c<at+n)return;nw[c>=at+n?c-n:c]=w}else nw[c>=at?c+n:c]=w});sh.cw=nw}}
function insRow(at,n){pushUndo();remap(function(p){return{r:p.r>=at?p.r+n:p.r,c:p.c}},function(c,ca,r,ra){return[c,r>=at?r+n:r]});adj('r',at,n,false);refresh()}
function insCol(at,n){pushUndo();remap(function(p){return{r:p.r,c:p.c>=at?p.c+n:p.c}},function(c,ca,r,ra){return[c>=at?c+n:c,r]});adj('c',at,n,false);refresh()}
function delRow(at,n){pushUndo();remap(function(p){return p.r>=at&&p.r<at+n?null:{r:p.r>=at+n?p.r-n:p.r,c:p.c}},function(c,ca,r,ra){return r>=at&&r<at+n?null:[c,r>=at+n?r-n:r]});adj('r',at,n,true);refresh()}
function delCol(at,n){pushUndo();remap(function(p){return p.c>=at&&p.c<at+n?null:{r:p.r,c:p.c>=at+n?p.c-n:p.c}},function(c,ca,r,ra){return c>=at&&c<at+n?null:[c>=at+n?c-n:c,r]});adj('c',at,n,true);refresh()}
function sortRange(asc){var R=rect();if(R.r1===R.r2&&R.c1===R.c2){var used=usedRange();R={r1:1,r2:used.r2,c1:1,c2:used.c2};}
 var hdr=false,a=ev(key(R.r1,sel.c)),b=ev(key(R.r1+1,sel.c));if(typeof a==='string'&&a!==''&&typeof b==='number')hdr=true;var r0=R.r1+(hdr?1:0);if(r0>=R.r2)return;pushUndo();var rows=[];for(var r=r0;r<=R.r2;r++){var rc={};for(var c=R.c1;c<=R.c2;c++){var o=S().cells[key(r,c)];rc[c]=o?JSON.parse(JSON.stringify(o)):null}rows.push({r:r,v:ev(key(r,sel.c)),cells:rc})}
 rows.sort(function(x,y){var u=x.v,w=y.v;if(u===''&&w!=='')return 1;if(w===''&&u!=='')return-1;if(typeof u===typeof w)return(u>w?1:u<w?-1:0)*(asc?1:-1);return(typeof u==='number'?-1:1)});
 rows.forEach(function(row,i){var nr=r0+i;for(var c=R.c1;c<=R.c2;c++){var o=row.cells[c],k=key(nr,c);if(o){if(typeof o.v==='string'&&o.v[0]==='=')o.v=shiftRel(o.v,nr-row.r,0);S().cells[k]=o}else delete S().cells[k]}});refresh()}
function usedRange(){var r2=1,c2=1;Object.keys(S().cells).forEach(function(k){var p=pk(k);if(S().cells[k].v!==undefined){if(p.r>r2)r2=p.r;if(p.c>c2)c2=p.c}});return{r2:r2,c2:c2}}
/* ---------- بحث واستبدال ---------- */
function openFind(){$('findbar').style.display='flex';$('fq').focus()}
function findNext(){var q=$('fq').value.toLowerCase();if(!q)return;var keys=[],R=usedRange();for(var r=1;r<=R.r2;r++)for(var c=1;c<=R.c2;c++)keys.push(key(r,c));var st=keys.indexOf(key(sel.r,sel.c));for(var i=1;i<=keys.length;i++){var k=keys[(st+i)%keys.length];if(String(disp(k)).toLowerCase().indexOf(q)>=0||String(raw(k)).toLowerCase().indexOf(q)>=0){var p=pk(k);go(p.r,p.c);return}}toast('لم يوجد «'+$('fq').value+'»')}
function replAll(){var q=$('fq').value,w=$('fr').value;if(!q)return;pushUndo();var n=0;Object.keys(S().cells).forEach(function(k){var v=S().cells[k].v;if(typeof v==='string'&&v.indexOf(q)>=0){S().cells[k].v=v.split(q).join(w);n++}});refresh();toast('استُبدل في '+n+' خلية')}
/* ---------- الأوراق ---------- */
function sheetTabs(){var h='';wb.sheets.forEach(function(s,i){h+='<button class="stab'+(i===wb.act?' on':'')+'" data-i="'+i+'">'+esc(s.name)+'</button>'});h+='<button class="stab add" id="addsh">＋</button>';$('tabs').innerHTML=h;
 $('tabs').querySelectorAll('.stab[data-i]').forEach(function(b){b.onclick=function(){switchSheet(+b.dataset.i)};b.ondblclick=function(){var n=prompt('اسم الورقة',wb.sheets[+b.dataset.i].name);if(n){wb.sheets[+b.dataset.i].name=n.slice(0,30);sheetTabs();scheduleSave()}};b.oncontextmenu=function(e){e.preventDefault();if(wb.sheets.length>1&&confirm('حذف الورقة «'+wb.sheets[+b.dataset.i].name+'»؟')){pushUndo();wb.sheets.splice(+b.dataset.i,1);wb.act=0;buildGrid();refresh();sheetTabs()}}});
 $('addsh').onclick=function(){pushUndo();wb.sheets.push(newSheet('ورقة'+(wb.sheets.length+1)));switchSheet(wb.sheets.length-1)}}
function switchSheet(i){wb.act=i;sel={r:1,c:1,r2:1,c2:1};buildGrid();refresh();sheetTabs()}
function toast(m){var d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},4500)}
/* ---------- تنسيق شرطي ذكي ---------- */
function cfColors(){var m={},sh=S();sh.cf.forEach(function(f){var vals=[],keys=[];for(var r=f.r1;r<=f.r2;r++)for(var c=f.c1;c<=f.c2;c++){var k=key(r,c),v=ev(k);keys.push(k);vals.push(v)}
 var nv=vals.filter(function(x){return typeof x==='number'});
 if(f.t==='scale'&&nv.length){var mn=Math.min.apply(0,nv),mx=Math.max.apply(0,nv);keys.forEach(function(k,i){var v=vals[i];if(typeof v!=='number')return;var t=mx===mn?.5:(v-mn)/(mx-mn),r1=Math.round(248+(34-248)*t),g=Math.round(113+(197-113)*t),b=Math.round(113+(94-113)*t);if(t<.5){var u=t*2;r1=Math.round(248+(253-248)*u);g=Math.round(113+(224-113)*u);b=Math.round(113+(71-113)*u)}else{var u2=(t-.5)*2;r1=Math.round(253+(34-253)*u2);g=Math.round(224+(197-224)*u2);b=Math.round(71+(94-71)*u2)}m[k]={bg:'rgb('+r1+','+g+','+b+')'}})}
 if(f.t==='dup'){var cnt={};vals.forEach(function(v){if(v!=='')cnt[v]=(cnt[v]||0)+1});keys.forEach(function(k,i){if(vals[i]!==''&&cnt[vals[i]]>1)m[k]={bg:'#fecaca',fg:'#991b1b'}})}
 if(f.t==='top'&&nv.length){var s=nv.slice().sort(function(a,b){return b-a}),th=s[Math.max(0,Math.ceil(s.length*.1)-1)];keys.forEach(function(k,i){if(typeof vals[i]==='number'&&vals[i]>=th)m[k]={bg:'#bbf7d0',fg:'#166534'}})}
 if(f.t==='neg')keys.forEach(function(k,i){if(typeof vals[i]==='number'&&vals[i]<0)m[k]={bg:'#fee2e2',fg:'#b91c1c'}});
 if(f.t==='bar'&&nv.length){var mx2=Math.max.apply(0,nv.map(Math.abs))||1;keys.forEach(function(k,i){if(typeof vals[i]==='number'){var p=Math.round(Math.abs(vals[i])/mx2*100);m[k]={bg:'linear-gradient(to left,#c4b5fd '+p+'%,transparent '+p+'%)'}}})}});return m}
function addCF(t){var R=rect();if(R.r1===R.r2&&R.c1===R.c2){var u=usedRange();R={r1:1,r2:u.r2,c1:sel.c,c2:sel.c}}pushUndo();S().cf.push({t:t,r1:R.r1,r2:R.r2,c1:R.c1,c2:R.c2});refresh()}
/* ---------- الرسوم البيانية ---------- */
var PAL=['#7c3aed','#06b6d4','#f59e0b','#ef4444','#10b981','#ec4899','#3b82f6','#84cc16'];
function chartData(){var R=rect();if(R.r1===R.r2&&R.c1===R.c2){var u=usedRange();R={r1:1,r2:u.r2,c1:1,c2:u.c2}}
 var hdr=typeof ev(key(R.r1,R.c1+1))==='string'||(R.c2>R.c1&&typeof ev(key(R.r1,R.c1+1))!=='number'),labelsCol=R.c1;
 var firstNum=typeof ev(key(R.r1+1,R.c1))==='number'&&typeof ev(key(R.r1,R.c1))==='number';
 if(typeof ev(key(R.r1+1,R.c1))==='number'&&R.c2>R.c1===false){labelsCol=0}
 var r0=R.r1+(hdr?1:0),series=[],labels=[];
 for(var r=r0;r<=R.r2;r++)labels.push(labelsCol?String(disp(key(r,labelsCol))):String(r-r0+1));
 for(var c=labelsCol?R.c1+1:R.c1;c<=R.c2;c++){var vs=[],ok=false;for(var r2=r0;r2<=R.r2;r2++){var v=ev(key(r2,c));vs.push(typeof v==='number'?v:0);if(typeof v==='number')ok=true}if(ok)series.push({n:hdr?String(disp(key(R.r1,c))):colLet(c),v:vs})}
 return{labels:labels,series:series}}
function suggestChart(d){if(!d.series.length)return'bar';if(d.series.length===1&&d.labels.length<=8&&d.series[0].v.every(function(x){return x>=0}))return'pie';if(d.labels.length>12||/^\d{4}[\/-]|يناير|فبراير|مارس|Jan|Q\d|الربع/.test(d.labels[0]||''))return'line';return'bar'}
function drawChart(type,d,cv){var ctx=cv.getContext('2d'),W=cv.width,H=cv.height;ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.font='13px Cairo,Arial';ctx.textAlign='center';
 if(!d.series.length){ctx.fillStyle='#64748b';ctx.fillText('حدّد نطاقًا يحوي أرقامًا',W/2,H/2);return}
 var pl=60,pr=20,pt=30,pb=60,iw=W-pl-pr,ih=H-pt-pb;
 if(type==='pie'){var s=d.series[0].v.map(function(x){return Math.max(0,x)}),tot=s.reduce(function(a,b){return a+b},0)||1,a0=-Math.PI/2,cx=W/2-90,cy=H/2,R=Math.min(H/2-30,W/2-190);s.forEach(function(v,i){var a1=a0+v/tot*2*Math.PI;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R,a0,a1);ctx.closePath();ctx.fillStyle=PAL[i%PAL.length];ctx.fill();a0=a1;ctx.fillStyle=PAL[i%PAL.length];ctx.fillRect(W-250,30+i*22,12,12);ctx.fillStyle='#0f172a';ctx.textAlign='right';ctx.fillText(d.labels[i]+' ('+Math.round(v/tot*100)+'%)',W-232+210,41+i*22)});return}
 var all=[];d.series.forEach(function(s){all=all.concat(s.v)});var mx=Math.max.apply(0,all.concat([0])),mn=Math.min.apply(0,all.concat([0]));if(mx===mn)mx=mn+1;var span=mx-mn;
 var step=Math.pow(10,Math.floor(Math.log10(span/5)));[1,2,2.5,5,10].some(function(m){if(span/(step*m)<=6){step*=m;return true}});mx=Math.ceil(mx/step)*step;mn=Math.floor(mn/step)*step;
 function Y(v){return pt+ih-(v-mn)/(mx-mn)*ih}ctx.strokeStyle='#e2e8f0';ctx.fillStyle='#64748b';ctx.textAlign='right';ctx.lineWidth=1;
 for(var g=mn;g<=mx+1e-9;g+=step){var y=Y(g);ctx.beginPath();ctx.moveTo(pl,y);ctx.lineTo(W-pr,y);ctx.stroke();ctx.fillText(trimNum(Math.round(g*100)/100),pl-6,y+4)}
 var n=d.labels.length,gw=iw/n;ctx.textAlign='center';d.labels.forEach(function(l,i){if(n>14&&i%Math.ceil(n/14))return;ctx.fillStyle='#475569';ctx.save();ctx.translate(pl+gw*(i+.5),H-pb+14);if(n>8)ctx.rotate(-.5);ctx.fillText(l.slice(0,14),0,0);ctx.restore()});
 if(type==='bar'){var bw=gw*.75/d.series.length;d.series.forEach(function(s,si){ctx.fillStyle=PAL[si%PAL.length];s.v.forEach(function(v,i){var x=pl+gw*i+gw*.125+bw*si,y0=Y(0),y1=Y(v);ctx.fillRect(x,Math.min(y0,y1),bw-1,Math.abs(y1-y0))})})}
 else{d.series.forEach(function(s,si){ctx.strokeStyle=PAL[si%PAL.length];ctx.fillStyle=PAL[si%PAL.length];ctx.lineWidth=2.5;ctx.beginPath();s.v.forEach(function(v,i){var x=pl+gw*(i+.5),y=Y(v);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});ctx.stroke();s.v.forEach(function(v,i){ctx.beginPath();ctx.arc(pl+gw*(i+.5),Y(v),3.5,0,7);ctx.fill()})})}
 if(d.series.length>1||true){d.series.forEach(function(s,i){ctx.fillStyle=PAL[i%PAL.length];ctx.fillRect(pl+i*130,8,12,12);ctx.fillStyle='#0f172a';ctx.textAlign='left';ctx.fillText(s.n.slice(0,16),pl+i*130+16,19)})}}
function openChart(){var d=chartData(),t=suggestChart(d);$('chm').style.display='flex';$('cht').value=t;var cv=$('chc');drawChart(t,d,cv);$('cht').onchange=function(){drawChart($('cht').value,d,cv)};$('chs').textContent=d.series.length?'اقتراح ذكي: '+({pie:'دائري (فئات قليلة تمثّل أجزاء من كل)',line:'خطي (بيانات زمنية أو نقاط كثيرة)',bar:'أعمدة (مقارنة بين فئات)'})[t]:'';$('chd').onclick=function(){var a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='chart.png';a.click()}}
/* ---------- الذكاء: اسأل بالعربية ---------- */
function ask(){var q=$('askq').value.trim();if(!q||!window.__office)return;var R=rect(),u=usedRange();if(R.r1===R.r2&&R.c1===R.c2){R={r1:2,r2:Math.max(u.r2,2),c1:1,c2:Math.max(u.c2,2)}}
 var hdr=typeof ev(key(1,R.c1))==='string'&&typeof ev(key(2,R.c1+1))==='number';var kc=colLet(R.c1),vc=colLet(Math.min(R.c2,R.c1+1)||R.c1);if(R.c2>R.c1&&typeof ev(key(Math.max(R.r1,2),R.c1))==='number'&&typeof ev(key(Math.max(R.r1,2),R.c2))==='number'){kc=colLet(R.c1);vc=colLet(R.c1)}
 var out=window.__office.gen(q,{keyc:kc,valc:vc,r1:Math.max(R.r1,hdr?2:1),r2:R.r2});var h='';out.forEach(function(o,i){if(!o.f){h+='<div class="aq"><b>'+esc(o.exp)+'</b><p>'+esc(o.note)+'</p></div>';return}
  h+='<div class="aq"><code dir="ltr">'+esc(o.f)+'</code><p>'+esc(o.exp)+'</p><button class="cp" data-f="'+i+'">ضعها في الخلية النشطة</button><button class="cp" data-e="'+i+'">اشرحها</button>'+(o.note?'<p class="mn">💡 '+esc(o.note)+'</p>':'')+'<div class="aexp" id="aexp'+i+'"></div></div>'});
 $('askout').innerHTML=h;$('askout').querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){pushUndo();var f=out[+b.dataset.f].f,k=key(sel.r,sel.c);var m=f.match(/^=(.*)$/);var p=pk(k);setRaw(k,f);refresh();toast('وُضعت المعادلة في '+k)}});
 $('askout').querySelectorAll('[data-e]').forEach(function(b){b.onclick=function(){$('aexp'+b.dataset.e).innerHTML=window.__office.explain(out[+b.dataset.e].f)}})}
/* ---------- تحليل ذكي ---------- */
function colInfo(c,r1,r2){var vals=[],raws=0,txt=[],blank=0;for(var r=r1;r<=r2;r++){var v=ev(key(r,c));if(v==='')blank++;else if(typeof v==='number')vals.push(v);else txt.push(String(v))}return{vals:vals,txt:txt,blank:blank,n:r2-r1+1}}
function analyze(){var R=rect(),u=usedRange();if(R.r1===R.r2&&R.c1===R.c2)R={r1:1,r2:u.r2,c1:1,c2:u.c2};var hdr=false;for(var c0=R.c1;c0<=R.c2;c0++){if(typeof ev(key(R.r1,c0))==='string'&&typeof ev(key(R.r1+1,c0))==='number')hdr=true}
 var r0=R.r1+(hdr?1:0),h='<p>حللت <b>'+(R.r2-r0+1)+'</b> صفًا و<b>'+(R.c2-R.c1+1)+'</b> عمودًا.</p>',tips=[];
 for(var c=R.c1;c<=R.c2;c++){var info=colInfo(c,r0,R.r2),name=hdr?String(disp(key(R.r1,c))):'العمود '+colLet(c),L='<div class="an"><b>'+esc(name)+'</b> ';
  if(info.vals.length>=info.txt.length&&info.vals.length){var v=info.vals,s=v.reduce(function(a,b){return a+b},0),avg=s/v.length,sorted=v.slice().sort(function(a,b){return a-b}),med=sorted[sorted.length>>1],q1=sorted[Math.floor(sorted.length/4)],q3=sorted[Math.floor(sorted.length*3/4)],iqr=q3-q1,out=v.filter(function(x){return x<q1-1.5*iqr||x>q3+1.5*iqr});
   L+='(أرقام) — المجموع '+trimNum(s)+' · المتوسط '+trimNum(Math.round(avg*100)/100)+' · الوسيط '+trimNum(med)+' · من '+trimNum(sorted[0])+' إلى '+trimNum(sorted[sorted.length-1]);
   if(out.length)L+='<br>⚠️ قيم شاذة محتملة: '+out.slice(0,5).map(trimNum).join('، ');if(info.blank)L+='<br>⚠️ '+info.blank+' خلية فارغة';
   if(v.length>3){var up=0;for(var i=1;i<v.length;i++)if(v[i]>v[i-1])up++;var ratio=up/(v.length-1);L+='<br>📈 الاتجاه: '+(ratio>.7?'صاعد غالبًا':ratio<.3?'هابط غالبًا':'متذبذب')+' (من أول قيمة لآخر قيمة: '+(v[0]?Math.round((v[v.length-1]-v[0])/Math.abs(v[0])*100)+'%':'—')+')'}
   if(out.length)tips.push('راجع القيم الشاذة في «'+name+'»');}
  else if(info.txt.length){var cnt={};info.txt.forEach(function(t){cnt[t]=(cnt[t]||0)+1});var ks=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a]}),dups=ks.filter(function(k){return cnt[k]>1}).length;
   L+='(نصوص) — '+ks.length+' قيمة فريدة من '+info.txt.length+'<br>الأكثر تكرارًا: '+ks.slice(0,3).map(function(k){return esc(k)+' ('+cnt[k]+')'}).join('، ');if(info.blank)L+='<br>⚠️ '+info.blank+' خلية فارغة';if(ks.length<=10&&info.txt.length>ks.length)tips.push('«'+name+'» فئات قليلة: استخدم «ملخص ذكي» لتجميعها');
   var sp=info.txt.filter(function(t){return t!==t.trim()||/\s{2}/.test(t)}).length;if(sp){L+='<br>⚠️ '+sp+' خلية فيها مسافات زائدة';tips.push('نظّف المسافات في «'+name+'»')}}
  else L+='— فارغ';h+=L+'</div>'}
 var rowsSeen={},d=0;for(var r=r0;r<=R.r2;r++){var sg=[];for(var c2=R.c1;c2<=R.c2;c2++)sg.push(String(ev(key(r,c2))));var s2=sg.join('|');if(s2.replace(/\|/g,'')==='')continue;if(rowsSeen[s2])d++;else rowsSeen[s2]=1}
 if(d){h+='<div class="an">⚠️ <b>'+d+'</b> صف مكرر بالكامل</div>';tips.push('احذف الصفوف المكررة')}
 if(tips.length)h+='<div class="an ok"><b>اقتراحات:</b><ul>'+tips.map(function(t){return'<li>'+esc(t)+'</li>'}).join('')+'</ul></div>';$('anout').innerHTML=h}
/* ---------- تنظيف ---------- */
function targetRange(){var R=rect();if(R.r1===R.r2&&R.c1===R.c2){var u=usedRange();return{r1:1,r2:u.r2,c1:1,c2:u.c2}}return R}
function cleanOp(op){var R=targetRange(),n=0;pushUndo();
 if(op==='dups'||op==='blankrows'){var seen={},del=[];for(var r=R.r1;r<=R.r2;r++){var sg=[];for(var c=R.c1;c<=R.c2;c++)sg.push(String(raw(key(r,c))));var s=sg.join('\u0001'),empty=sg.join('')==='';if(op==='blankrows'?empty:(!empty&&seen[s]))del.push(r);seen[s]=1}
  for(var i=del.length-1;i>=0;i--){var rr=del[i];for(var r2=rr;r2<R.r2;r2++)for(var c2=R.c1;c2<=R.c2;c2++){var o=S().cells[key(r2+1,c2)];if(o)S().cells[key(r2,c2)]=o;else delete S().cells[key(r2,c2)]}for(var c3=R.c1;c3<=R.c2;c3++)delete S().cells[key(R.r2,c3)];n++}}
 else if(op==='fill'){for(var c4=R.c1;c4<=R.c2;c4++){var last='';for(var r4=R.r1;r4<=R.r2;r4++){var v=raw(key(r4,c4));if(v==='')if(last!==''){setRaw(key(r4,c4),last);n++}else{}else last=v}}}
 else eachRange(R,function(k){var v=raw(k);if(typeof v!=='string'||v===''||v[0]==='=')return;var nv=v;
  if(op==='trim')nv=v.replace(/[ \s]+/g,' ').trim();if(op==='digits')nv=ndig(v);if(op==='num'){var t=ndig(v).replace(/[,\s٬ر.س$]/g,function(m){return m==='.'?'.':''}).replace(/٫/g,'.');if(/^-?\d+(\.\d+)?$/.test(t))nv=t}
  if(op==='proper')nv=v.toLowerCase().replace(/(^|\s)(\S)/g,function(_,a,b){return a+b.toUpperCase()});if(op==='upper')nv=v.toUpperCase();if(op==='lower')nv=v.toLowerCase();if(op==='tashkeel')nv=v.replace(/[ً-ْـ]/g,'');
  if(nv!==v){setRaw(k,nv);n++}});
 refresh();toast(n?'تم: '+n+' تعديل':'لا شيء يحتاج تعديلًا')}
function eachRange(R,fn){for(var r=R.r1;r<=R.r2;r++)for(var c=R.c1;c<=R.c2;c++)fn(key(r,c),r,c)}
function splitCol(){var d=prompt('الفاصل (مثل مسافة أو - أو ,):',' ');if(d===null)return;var R=targetRange();pushUndo();var c=sel.c,maxp=0;for(var r=R.r1;r<=R.r2;r++){var v=raw(key(r,c));if(typeof v!=='string'||v===''||v[0]==='=')continue;var p=v.split(d);maxp=Math.max(maxp,p.length)}
 if(maxp>1){insCol(c+1,maxp-1);pushUndo&&0;for(var r2=R.r1;r2<=R.r2;r2++){var v2=raw(key(r2,c));if(typeof v2!=='string'||v2===''||v2[0]==='=')continue;var p2=v2.split(d);p2.forEach(function(x,i){setRaw(key(r2,c+i),x.trim())})}}refresh();toast('قُسّم العمود')}
function joinCols(){var R=rect();if(R.c1===R.c2){toast('حدّد عمودين أو أكثر');return}pushUndo();for(var r=R.r1;r<=R.r2;r++){var p=[];for(var c=R.c1;c<=R.c2;c++){var v=ev(key(r,c));if(v!=='')p.push(String(v))}setRaw(key(r,R.c1),p.join(' '))}refresh();toast('دُمجت القيم في العمود الأول (حذف الباقي يدويًا)')}
/* ---------- ملخص ذكي ---------- */
function pivot(){var R=targetRange(),hdr=typeof ev(key(R.r1,sel.c))==='string',r0=R.r1+(hdr?1:0);var gc=+$('pvg').value||1,vc=+$('pvv').value||2,ag=$('pva').value;var g={},order=[];
 for(var r=r0;r<=R.r2;r++){var k=String(ev(key(r,gc)));if(k==='')continue;if(!g[k]){g[k]=[];order.push(k)}var v=ev(key(r,vc));g[k].push(typeof v==='number'?v:null)}
 if(!order.length){toast('لا بيانات للتجميع');return}pushUndo();var sh=newSheet('ملخص'+(wb.sheets.length+1));wb.sheets.push(sh);var name=hdr?String(disp(key(R.r1,gc))):'الفئة',vn=hdr?String(disp(key(R.r1,vc))):'القيمة';
 var lab={sum:'مجموع',avg:'متوسط',cnt:'عدد',max:'أكبر',min:'أصغر'}[ag];sh.cells.A1={v:name,s:{b:true,bg:'#ede9fe'}};sh.cells.B1={v:lab+' '+vn,s:{b:true,bg:'#ede9fe'}};
 order.sort(function(a,b){var x=agg(g[a],ag),y=agg(g[b],ag);return y-x});order.forEach(function(k,i){sh.cells['A'+(i+2)]={v:k};sh.cells['B'+(i+2)]={v:String(Math.round(agg(g[k],ag)*1e6)/1e6)}});
 var tr=order.length+2;sh.cells['A'+tr]={v:'الإجمالي',s:{b:true}};sh.cells['B'+tr]={v:ag==='sum'||ag==='cnt'?'=SUM(B2:B'+(tr-1)+')':'=AVERAGE(B2:B'+(tr-1)+')',s:{b:true}};
 switchSheet(wb.sheets.length-1);toast('أُنشئت ورقة الملخص مرتبة تنازليًا')}
function agg(a,t){var n=a.filter(function(x){return x!==null});if(t==='cnt')return a.length;if(!n.length)return 0;if(t==='sum')return n.reduce(function(x,y){return x+y},0);if(t==='avg')return n.reduce(function(x,y){return x+y},0)/n.length;if(t==='max')return Math.max.apply(0,n);return Math.min.apply(0,n)}
/* ---------- فحص الأخطاء ---------- */
function audit(){var items=[],sh=S(),keys=Object.keys(sh.cells);cache={};
 keys.forEach(function(k){var v=sh.cells[k].v;if(v===undefined)return;var r=ev(k);if(isErr(r))items.push({k:k,m:'خطأ '+r+' في المعادلة '+v,sev:2});
  else if(typeof v==='string'&&v[0]!=='='&&typeof r==='string'&&/^[\s\d٠-٩.,٫٬%-]+$/.test(v)&&/\d|٠|١|٢|٣|٤|٥|٦|٧|٨|٩/.test(v))items.push({k:k,m:'رقم مخزّن كنص: «'+v+'» — استخدم «تحويل النص إلى أرقام»',sev:1});
  else if(typeof v==='string'&&v[0]==='='&&/\/\s*0(?!\.)\b/.test(v))items.push({k:k,m:'قسمة على صفر ثابت',sev:2})});
 var u=usedRange();for(var c=1;c<=u.c2;c++){var fr=[],nf=[];for(var r=1;r<=u.r2;r++){var v2=raw(key(r,c));if(typeof v2==='string'&&v2[0]==='=')fr.push(r);else if(v2!==''&&typeof ev(key(r,c))==='number')nf.push(r)}
  if(fr.length>=2){var pats={};fr.forEach(function(r2){var p=shiftRel(raw(key(r2,c)),-(r2-fr[0]),0);(pats[p]=pats[p]||[]).push(r2)});var ks=Object.keys(pats);if(ks.length>1){var maj=ks.sort(function(a,b){return pats[b].length-pats[a].length})[0];ks.slice(1).forEach(function(p){pats[p].forEach(function(r3){if(pats[p].length<=Math.max(1,pats[maj].length/3))items.push({k:key(r3,c),m:'معادلة مختلفة عن باقي العمود (المتوقع: '+shiftRel(maj,r3-fr[0],0)+')',sev:1})})})}}
  fr.forEach(function(r4){nf.forEach(function(r5){if(Math.abs(r4-r5)===1&&fr.length>=3&&nf.length&&false)items.push({})})})}
 var cnt=0,h=items.length?'<p>وجدت <b>'+items.length+'</b> ملاحظة:</p>':'<p class="ok">✅ لا أخطاء ظاهرة في هذه الورقة.</p>';items.slice(0,60).forEach(function(it){h+='<div class="an '+(it.sev>1?'bad':'')+'"><a href="#" data-k="'+it.k+'">'+it.k+'</a> — '+esc(it.m)+'</div>'});$('auout').innerHTML=h;$('auout').querySelectorAll('[data-k]').forEach(function(a){a.onclick=function(e){e.preventDefault();var p=pk(a.dataset.k);go(p.r,p.c);$('gwrap').focus()}})}
/* ---------- إلى Word ---------- */
function toWord(){var R=targetRange(),h='<table border="1" style="border-collapse:collapse;width:100%">';for(var r=R.r1;r<=R.r2;r++){h+='<tr>';for(var c=R.c1;c<=R.c2;c++){var st=style(key(r,c))||{};h+='<td style="padding:4px 8px;'+(st.b?'font-weight:bold;':'')+(st.bg?'background:'+st.bg+';':'')+'">'+esc(disp(key(r,c)))+'</td>'}h+='</tr>'}h+='</table>';try{localStorage.setItem('dh_xl2w',h);toast('جاهز! افتح «Word ذكي» واضغط «إدراج جدول من Excel»')}catch(e){toast('تعذّر الحفظ')}}
/* ---------- CSV ---------- */
function parseCSV(t){t=t.replace(/^﻿/,'');var d=(t.split('\n')[0].match(/\t/g)||[]).length>0?'\t':((t.split('\n')[0].match(/;/g)||[]).length>(t.split('\n')[0].match(/,/g)||[]).length?';':',');var rows=[],row=[],cur='',q=false;for(var i=0;i<t.length;i++){var ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===d){row.push(cur);cur=''}else if(ch==='\n'){row.push(cur.replace(/\r$/,''));rows.push(row);row=[];cur=''}else cur+=ch}if(cur!==''||row.length){row.push(cur.replace(/\r$/,''));rows.push(row)}return rows}
function csvOut(){var u=usedRange(),o=[];for(var r=1;r<=u.r2;r++){var row=[];for(var c=1;c<=u.c2;c++){var v=String(disp(key(r,c)));row.push('"'+v.replace(/"/g,'""')+'"')}o.push(row.join(','))}return'﻿'+o.join('\r\n')}
function dl(name,blob){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},600)}
/* ---------- xlsx ---------- */
function xe(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')}
function exportXlsx(){var fonts=['<font><sz val="11"/><name val="Calibri"/></font>'],fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>'],nfs={},nfList=[],xfs=['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'],xfMap={'':0};
 function nfId(nf){var b={g:0,n0:3,n2:4,'0':1,p0:9,p2:10,d:14};if(b[nf]!==undefined)return b[nf];var codes={c:'#,##0.00" ر.س"',dl:'d mmmm yyyy',usd:'"$"#,##0.00',eur:'"€"#,##0.00',aed:'#,##0.00" د.إ"',sci:'0.00E+00',time:'hh:mm',frac:'# ?/?',acc:'#,##0.00;(#,##0.00)'};if(!nfs[nf]){nfs[nf]=164+nfList.length;nfList.push('<numFmt numFmtId="'+nfs[nf]+'" formatCode="'+xe(codes[nf]||'General')+'"/>')}return nfs[nf]}
 function xf(st){if(!st)return 0;var sig=JSON.stringify([st.b,st.i,st.u,st.col,st.bg,st.nf,st.al,st.bd]);if(xfMap[sig]!==undefined)return xfMap[sig];var fid=0,flid=0;
  if(st.b||st.i||st.u||st.col){fonts.push('<font>'+(st.b?'<b/>':'')+(st.i?'<i/>':'')+(st.u?'<u/>':'')+'<sz val="11"/>'+(st.col?'<color rgb="FF'+st.col.replace('#','')+'"/>':'')+'<name val="Calibri"/></font>');fid=fonts.length-1}
  if(st.bg&&/^#[0-9a-f]{6}$/i.test(st.bg)){fills.push('<fill><patternFill patternType="solid"><fgColor rgb="FF'+st.bg.replace('#','')+'"/><bgColor indexed="64"/></patternFill></fill>');flid=fills.length-1}
  xfs.push('<xf numFmtId="'+(st.nf?nfId(st.nf):0)+'" fontId="'+fid+'" fillId="'+flid+'" borderId="'+(st.bd?1:0)+'" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"'+(st.al?' applyAlignment="1"><alignment horizontal="'+({left:'left',right:'right',center:'center'}[st.al]||'general')+'"/></xf>':'/>'));xfMap[sig]=xfs.length-1;return xfs.length-1}
 var saveAct=wb.act,files=[],sheetsXml=[];
 wb.sheets.forEach(function(sh,si){wb.act=si;cache={};var keys=Object.keys(sh.cells),rows={};keys.forEach(function(k){var p=pk(k);(rows[p.r]=rows[p.r]||[]).push({k:k,c:p.c})});var x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"'+(wb.rtl?' rightToLeft="1"':'')+'>'+(sh.fz&&(sh.fz.r||sh.fz.c)?'<pane'+(sh.fz.c?' xSplit="1"':'')+(sh.fz.r?' ySplit="1"':'')+' topLeftCell="'+(sh.fz.c?'B':'A')+(sh.fz.r?'2':'1')+'" activePane="'+(sh.fz.r&&sh.fz.c?'bottomRight':sh.fz.r?'bottomLeft':'topRight')+'" state="frozen"/>':'')+'</sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>'+(function(){var o='';for(var q=1;q<=26;q++)o+='<col min="'+q+'" max="'+q+'" width="'+(((sh.cw&&sh.cw[q])||112)/7).toFixed(2)+'" customWidth="1"/>';return o})()+'</cols><sheetData>';
  Object.keys(rows).map(Number).sort(function(a,b){return a-b}).forEach(function(r){x+='<row r="'+r+'">';rows[r].sort(function(a,b){return a.c-b.c}).forEach(function(o){var c=sh.cells[o.k],v=c.v,s=xf(c.s),sa=s?' s="'+s+'"':'';if(v===undefined){x+='<c r="'+o.k+'"'+sa+'/>';return}
   if(typeof v==='string'&&v[0]==='='){var val=ev(o.k);if(/\b(TAFQEET|HIJRI|VAT|NOVAT|ZAKAT|SPARK|COUNTUNIQUE|REVERSE|REGEXEXTRACT|REGEXMATCH)\s*\(/i.test(v)){exportXlsx.cv=(exportXlsx.cv||0)+1;x+=typeof val==='number'?'<c r="'+o.k+'"'+sa+'><v>'+val+'</v></c>':'<c r="'+o.k+'"'+sa+' t="inlineStr"><is><t xml:space="preserve">'+xe(val)+'</t></is></c>'}else x+='<c r="'+o.k+'"'+sa+(typeof val==='string'?(isErr(val)?' t="e"':' t="str"'):typeof val==='boolean'?' t="b"':'')+'><f>'+xe(v.slice(1))+'</f><v>'+xe(typeof val==='boolean'?(val?1:0):val)+'</v></c>'}
   else{var val2=ev(o.k);if(typeof val2==='number')x+='<c r="'+o.k+'"'+sa+'><v>'+val2+'</v></c>';else x+='<c r="'+o.k+'"'+sa+' t="inlineStr"><is><t xml:space="preserve">'+xe(v)+'</t></is></c>'}});x+='</row>'});
  var mgx=(sh.mg&&sh.mg.length)?'<mergeCells count="'+sh.mg.length+'">'+sh.mg.map(function(m){return'<mergeCell ref="'+key(m.r1,m.c1)+':'+key(m.r2,m.c2)+'"/>'}).join('')+'</mergeCells>':'';
  var dvx=(sh.dv&&sh.dv.length)?'<dataValidations count="'+sh.dv.length+'">'+sh.dv.map(function(d){return'<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="'+key(d.r1,d.c1)+':'+key(d.r2,d.c2)+'"><formula1>'+xe('"'+d.list.join(',')+'"')+'</formula1></dataValidation>'}).join('')+'</dataValidations>':'';
  sheetsXml.push(x+'</sheetData>'+mgx+dvx+'<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>')});
 wb.act=saveAct;cache={};
 files.push({name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+wb.sheets.map(function(s,i){return'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'}).join('')+'</Types>'});
 files.push({name:'_rels/.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'});
 files.push({name:'xl/workbook.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+wb.sheets.map(function(s,i){return'<sheet name="'+xe(s.name.replace(/[\\\/?*\[\]:]/g,' '))+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'}).join('')+'</sheets></workbook>'});
 files.push({name:'xl/_rels/workbook.xml.rels',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+wb.sheets.map(function(s,i){return'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'}).join('')+'<Relationship Id="rId'+(wb.sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'});
 files.push({name:'xl/styles.xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+(nfList.length?'<numFmts count="'+nfList.length+'">'+nfList.join('')+'</numFmts>':'')+'<fonts count="'+fonts.length+'">'+fonts.join('')+'</fonts><fills count="'+fills.length+'">'+fills.join('')+'</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color auto="1"/></left><right style="thin"><color auto="1"/></right><top style="thin"><color auto="1"/></top><bottom style="thin"><color auto="1"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+xfs.length+'">'+xfs.join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'});
 sheetsXml.forEach(function(x,i){files.push({name:'xl/worksheets/sheet'+(i+1)+'.xml',data:x})});
 dl(($('fname').value||'جدول-ذكي')+'.xlsx',OZip.zip(files));dirty=false;toast('حُفظ الملف .xlsx'+(exportXlsx.cv?' — '+exportXlsx.cv+' خلية بدوال خاصة (تفقيط/هجري/ضريبة…) حُفظت كقيم لأن Excel لا يعرفها':''));exportXlsx.cv=0}
function importXlsx(ab,fname){OZip.unzip(ab).then(function(z){var T=OZip.text,dp=new DOMParser();function X(n){return z[n]?dp.parseFromString(T(z[n]),'application/xml'):null}
 var wbx=X('xl/workbook.xml'),rels=X('xl/_rels/workbook.xml.rels'),ss=[];var sx=X('xl/sharedStrings.xml');if(sx)sx.querySelectorAll('si').forEach(function(si){var t='';si.querySelectorAll('t').forEach(function(x){if(!x.closest('rPh'))t+=x.textContent});ss.push(t)});
 var stx=X('xl/styles.xml'),dateXf={},boldXf={},italXf={},nfx={};if(stx){var custom={};stx.querySelectorAll('numFmts numFmt').forEach(function(n){custom[n.getAttribute('numFmtId')]=n.getAttribute('formatCode')});var fonts=[];stx.querySelectorAll('fonts font').forEach(function(f){fonts.push({b:!!f.querySelector('b'),i:!!f.querySelector('i')})});
  stx.querySelectorAll('cellXfs xf').forEach(function(x,i){var id=x.getAttribute('numFmtId'),f=fonts[+x.getAttribute('fontId')]||{};var code=custom[id]||'';if((+id>=14&&+id<=22)||(+id>=45&&+id<=47)||/[ymd]/i.test(code.replace(/\[[^\]]*\]|"[^"]*"/g,''))&&!/0|#/.test(code.replace(/\[[^\]]*\]|"[^"]*"/g,'')))nfx[i]='d';else if(+id===3||+id===37)nfx[i]='n0';else if(+id===4||+id===39)nfx[i]='n2';else if(+id===9)nfx[i]='p0';else if(+id===10)nfx[i]='p2';boldXf[i]=f.b;italXf[i]=f.i})}
 var relMap={};if(rels)rels.querySelectorAll('Relationship').forEach(function(r){relMap[r.getAttribute('Id')]=r.getAttribute('Target')});
 wb={sheets:[],act:0,rtl:true};var shs=wbx?wbx.querySelectorAll('sheets sheet'):[];
 Array.prototype.forEach.call(shs,function(s){var rid=s.getAttribute('r:id')||s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'),tg=relMap[rid]||'',p=tg.replace(/^\//,'');if(p.indexOf('xl/')!==0)p='xl/'+p;var d=X(p);if(!d)return;var sh=newSheet(s.getAttribute('name'));
  var vw=d.querySelector('sheetView');if(vw&&vw.getAttribute('rightToLeft')==='1')wb.rtl=true;else if(vw)wb.rtl=false;
  var pn=d.querySelector('sheetView pane');if(pn&&pn.getAttribute('state')==='frozen'){sh.fz={r:+(pn.getAttribute('ySplit')||0)>=1,c:+(pn.getAttribute('xSplit')||0)>=1}}
  d.querySelectorAll('cols col').forEach(function(cl){var a=+cl.getAttribute('min'),b=Math.min(+cl.getAttribute('max'),COLS),w=parseFloat(cl.getAttribute('width'));if(w>0)for(var q=a;q<=b;q++)sh.cw[q]=Math.max(36,Math.min(600,Math.round(w*7)))});
  d.querySelectorAll('mergeCells mergeCell').forEach(function(mc){var pr=(mc.getAttribute('ref')||'').split(':');if(pr.length!==2)return;var a=pk(pr[0]),b=pk(pr[1]);if(a&&b&&a.r<=ROWS&&a.c<=COLS)sh.mg.push({r1:a.r,c1:a.c,r2:Math.min(b.r,ROWS),c2:Math.min(b.c,COLS)})});
  d.querySelectorAll('dataValidations dataValidation').forEach(function(dv){if(dv.getAttribute('type')!=='list')return;var f=dv.querySelector('formula1'),t=f?f.textContent.trim():'';if(!/^".*"$/.test(t))return;var l=t.slice(1,-1).split(',').map(function(x){return x.trim()}).filter(Boolean);(dv.getAttribute('sqref')||'').split(/\s+/).forEach(function(rf){var pr=rf.split(':'),a=pk(pr[0]),b=pk(pr[1]||pr[0]);if(a&&b&&l.length)sh.dv.push({r1:a.r,c1:a.c,r2:b.r,c2:b.c,list:l})})});
  d.querySelectorAll('sheetData c').forEach(function(c){var ref=c.getAttribute('r'),pp=pk(ref);if(!pp||pp.r>ROWS||pp.c>COLS)return;var t=c.getAttribute('t'),f=c.querySelector('f'),v=c.querySelector('v'),val;
   if(t==='s')val=ss[+v.textContent];else if(t==='inlineStr'){val='';c.querySelectorAll('is t').forEach(function(x){val+=x.textContent})}else if(t==='b')val=v&&v.textContent==='1'?'TRUE':'FALSE';else val=v?v.textContent:'';
   var o={};if(f&&f.textContent)o.v='='+f.textContent;else if(val!==undefined&&val!=='')o.v=String(val);var si=+c.getAttribute('s')||0,st={};if(nfx[si])st.nf=nfx[si];if(boldXf[si])st.b=true;if(italXf[si])st.i=true;if(Object.keys(st).length)o.s=st;if(o.v!==undefined||o.s)sh.cells[ref]=o});wb.sheets.push(sh)});
 if(!wb.sheets.length)wb.sheets=[newSheet('ورقة1')];sel={r:1,c:1,r2:1,c2:1};undoS=[];$('fname').value=fname.replace(/\.xlsx?$/i,'');buildGrid();refresh();sheetTabs();toast('فُتح الملف: '+wb.sheets.length+' ورقة')}).catch(function(e){toast('تعذّر فتح الملف: '+(e&&e.message||e))})}
function openFile(f){var n=f.name,rd=new FileReader();if(/\.xlsx$/i.test(n)){rd.onload=function(){importXlsx(rd.result,n)};rd.readAsArrayBuffer(f)}else if(/\.(csv|tsv|txt)$/i.test(n)){rd.onload=function(){var rows=parseCSV(rd.result);pushUndo();wb.sheets=[newSheet(n.replace(/\.\w+$/,''))];wb.act=0;rows.forEach(function(row,r){row.forEach(function(v,c){if(r<ROWS&&c<COLS&&v!=='')setRaw(key(r+1,c+1),v)})});sel={r:1,c:1,r2:1,c2:1};$('fname').value=n.replace(/\.\w+$/,'');buildGrid();refresh();sheetTabs();toast('فُتح '+rows.length+' صف')};rd.readAsText(f)}else toast('الصيغ المدعومة: xlsx وcsv وtsv (ملفات xls القديمة: احفظها xlsx من Excel أولًا)')}
/* ---------- التهيئة ---------- */
function init(){newWb();var saved=null;try{saved=JSON.parse(localStorage.getItem('dh_sx')||'null')}catch(e){}if(saved&&saved.s&&saved.s.length){wb.sheets=saved.s;wb.act=Math.min(saved.a||0,saved.s.length-1);wb.rtl=saved.rtl!==false;wb.sheets.forEach(function(s){s.cf=s.cf||[];s.cw=s.cw||{};s.mg=s.mg||[];s.dv=s.dv||[];s.fz=s.fz||{}})}else demoData();
 buildGrid();refresh();sheetTabs();
 var gw=$('gwrap');gw.addEventListener('keydown',gridKey);gw.addEventListener('copy',function(e){doCopy(e,false)});gw.addEventListener('cut',function(e){doCopy(e,true)});gw.addEventListener('paste',doPaste);
 var down=false;$('gscroll').addEventListener('mousedown',function(e){if(e.target.id==='fh'||e.target.id==='ed'||(e.target.classList&&e.target.classList.contains('rz')))return;var th=e.target.closest('th');if(th&&th.classList.contains('ch')){var c=+th.dataset.c;sel={r:1,c:c,r2:ROWS,c2:c};paintSel();gw.focus();return}if(th&&th.classList.contains('rh')){var r=+th.dataset.r;sel={r:r,c:1,r2:r,c2:COLS};paintSel();gw.focus();return}
  var td=e.target.closest('td');if(!td)return;if(editing)commitEdit(0,0);var p=pk(td.dataset.k);if(e.shiftKey){sel.r2=p.r;sel.c2=p.c}else{sel={r:p.r,c:p.c,r2:p.r,c2:p.c}}down=true;paintSel();gw.focus();e.preventDefault()});
 $('gscroll').addEventListener('mouseover',function(e){if(!down)return;var td=e.target.closest('td');if(!td)return;var p=pk(td.dataset.k);sel.r2=p.r;sel.c2=p.c;paintSel()});document.addEventListener('mouseup',function(){down=false});
 $('gscroll').addEventListener('dblclick',function(e){var td=e.target.closest('td');if(td){startEdit(undefined,true)}});
 $('fbar').addEventListener('keydown',function(e){if(e.key==='Enter'){pushUndo();setRaw(key(sel.r,sel.c),$('fbar').value);refresh();go(sel.r+1,sel.c);gw.focus()}if(e.key==='Escape'){$('fbar').value=raw(key(sel.r,sel.c));gw.focus()}});
 $('nbox').addEventListener('keydown',function(e){if(e.key!=='Enter')return;var m=$('nbox').value.toUpperCase().match(/^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/);if(m){sel={r:+m[2],c:colNum(m[1]),r2:+(m[4]||m[2]),c2:colNum(m[3]||m[1])};paintSel();tds[key(sel.r,sel.c)].scrollIntoView({block:'center'});gw.focus()}});
 document.querySelectorAll('[data-act]').forEach(function(b){b.addEventListener('click',function(){act(b.dataset.act)})});
 $('tc').addEventListener('input',function(){applyStyle('col',$('tc').value)});$('bgc').addEventListener('input',function(){applyStyle('bg',$('bgc').value)});$('nf').addEventListener('change',function(){applyStyle('nf',$('nf').value==='g'?null:$('nf').value)});
 $('flt').addEventListener('input',function(){S().filter=$('flt').value?{c:sel.c,q:$('flt').value}:null;refresh()});
 $('fq').addEventListener('keydown',function(e){if(e.key==='Enter')findNext()});$('fnx').onclick=findNext;$('fra').onclick=replAll;$('fcl').onclick=function(){$('findbar').style.display='none'};
 $('fopen').addEventListener('change',function(){if(this.files[0])openFile(this.files[0]);this.value=''});
 $('chm').addEventListener('click',function(e){if(e.target===$('chm')||e.target.id==='chx')$('chm').style.display='none'});
 $('askgo').onclick=ask;$('askq').addEventListener('keydown',function(e){if(e.key==='Enter')ask()});document.querySelectorAll('.sgq').forEach(function(b){b.onclick=function(){$('askq').value=b.textContent;ask()}});
 $('ango').onclick=analyze;$('augo').onclick=audit;$('pvgo').onclick=pivot;document.querySelectorAll('[data-cl]').forEach(function(b){b.onclick=function(){cleanOp(b.dataset.cl)}});document.querySelectorAll('[data-cf]').forEach(function(b){b.onclick=function(){addCF(b.dataset.cf)}});$('cfclr').onclick=function(){pushUndo();S().cf=[];refresh()};
 document.querySelectorAll('[data-tp]').forEach(function(b){b.onclick=function(){tplSheet(b.dataset.tp)}});
 document.querySelectorAll('[data-tx]').forEach(function(b){b.onclick=function(){txOp(b.dataset.tx)}});
 $('spl').onclick=splitCol;$('jn').onclick=joinCols;$('tow').onclick=toWord;
 document.querySelectorAll('.smtab').forEach(function(b){b.onclick=function(){document.querySelectorAll('.smtab').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('.smp').forEach(function(p){p.style.display=p.id===b.dataset.p?'block':'none'})}});
 document.addEventListener('keydown',function(e){var t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||editing)return;if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo()}});
 window.addEventListener('beforeunload',function(e){if(dirty){e.preventDefault();e.returnValue=''}});
 $('gscroll').addEventListener('scroll',paintSel);gw.focus()}
function demoData(){var d=[['المنتج','المدينة','الكمية','السعر','الإجمالي'],['قهوة','الرياض',30,25],['شاي','جدة',50,12],['عصير','الرياض',20,18],['ماء','الدمام',100,2],['قهوة','جدة',45,25],['شاي','الرياض',35,12],['عصير','الدمام',15,18],['ماء','جدة',80,2]];
 d.forEach(function(row,i){row.forEach(function(v,j){var k=key(i+1,j+1);if(v!=='')wb.sheets[0].cells[k]={v:String(v)};if(i===0)wb.sheets[0].cells[k].s={b:true,bg:'#ede9fe'}});if(i>0)wb.sheets[0].cells['E'+(i+1)]={v:'=C'+(i+1)+'*D'+(i+1),s:{nf:'n2'}}});
 wb.sheets[0].cells.A10={v:'الإجمالي',s:{b:true}};wb.sheets[0].cells.E10={v:'=SUM(E2:E9)',s:{b:true,nf:'n2'}};wb.sheets[0].cells.G1={v:'جرّب ◀ من تبويب الذكاء اسأل: «مجموع الإجمالي إذا كانت المدينة تساوي الرياض»',s:{i:true,col:'#7c3aed'}}}


var TPL_NAMES={invoice:'فاتورة ضريبية',loan:'جدول سداد قرض',budget:'ميزانية شهرية',attend:'حضور وغياب',grades:'كشف درجات',salary:'كشف رواتب',zakat:'حاسبة الزكاة',bep:'نقطة التعادل',save:'خطة ادخار',sales:'تتبع المبيعات'};
function tplSheet(kind){pushUndo();var sh=newSheet(TPL_NAMES[kind]+(wb.sheets.length+1)),H={b:true,bg:'#4c1d95',tc:'#ffffff'},I={bg:'#fef9c3'},T={b:true,bg:'#ede9fe'};
 function P(a,v,st){sh.cells[a]={v:String(v)};if(st)sh.cells[a].s=JSON.parse(JSON.stringify(st))}
 function row(r,arr,st){arr.forEach(function(v,i){if(v!=='')P(colLet(i+1)+r,v,st)})}
 function W(arr){arr.forEach(function(w,i){sh.cw[i+1]=w})}
 if(kind==='invoice'){W([40,230,80,100,110]);P('A1','فاتورة ضريبية',{b:true,bg:'#ede9fe'});P('A2','اسم المنشأة:');P('B2','………',I);P('A3','الرقم الضريبي:');P('B3','………',I);P('A4','العميل:');P('B4','………',I);P('A5','التاريخ:');P('B5','=TODAY()',{nf:'d'});
  row(7,['#','البيان','الكمية','السعر','الإجمالي'],H);for(var i=1;i<=8;i++){var r=7+i;P('A'+r,i);P('B'+r,'',I);P('C'+r,'',I);P('D'+r,'',I);P('E'+r,'=IF(C'+r+'="","",C'+r+'*D'+r+')',{nf:'n2'})}
  P('D16','المجموع');P('E16','=SUM(E8:E15)',{b:true,nf:'n2'});P('D17','الضريبة 15%');P('E17','=VAT(E16)',{nf:'n2'});P('D18','الإجمالي');P('E18','=E16+E17',{b:true,nf:'n2',bg:'#ede9fe'});P('A20','المبلغ كتابةً:');P('B20','=TAFQEET(E18)',{b:true})}
 else if(kind==='loan'){W([60,120,110,110,110]);P('A1','المبلغ');P('B1','100000',I);P('A2','الفائدة السنوية %');P('B2','6',I);P('A3','المدة بالسنوات');P('B3','5',I);P('A4','القسط الشهري');P('B4','=PMT(B2/100/12,B3*12,-B1)',{b:true,nf:'n2'});P('A5','إجمالي الفوائد');P('B5','=B4*B3*12-B1',{nf:'n2'});
  row(7,['الشهر','الرصيد الافتتاحي','القسط','الفائدة','الرصيد الختامي'],H);for(var m=1;m<=60;m++){var r2=7+m;P('A'+r2,m);P('B'+r2,m===1?'=B1':'=E'+(r2-1),{nf:'n2'});P('C'+r2,'=IF(A'+r2+'>$B$3*12,0,$B$4)',{nf:'n2'});P('D'+r2,'=B'+r2+'*$B$2/100/12',{nf:'n2'});P('E'+r2,'=MAX(0,B'+r2+'+D'+r2+'-C'+r2+')',{nf:'n2'})}}
 else if(kind==='budget'){W([180,110,110,110]);row(1,['البند','المخطط','الفعلي','الفرق'],H);var inc=['الراتب','دخل إضافي'],exp=['الإيجار','الطعام','المواصلات','الفواتير','التعليم','ترفيه','أخرى'];P('A2','الدخل',T);inc.forEach(function(n,i){var r=3+i;P('A'+r,n);P('B'+r,'',I);P('C'+r,'',I);P('D'+r,'=C'+r+'-B'+r,{nf:'n2'})});P('A5','إجمالي الدخل',{b:true});P('B5','=SUM(B3:B4)',{b:true,nf:'n2'});P('C5','=SUM(C3:C4)',{b:true,nf:'n2'});
  P('A7','المصروفات',T);exp.forEach(function(n,i){var r=8+i;P('A'+r,n);P('B'+r,'',I);P('C'+r,'',I);P('D'+r,'=B'+r+'-C'+r,{nf:'n2'})});P('A15','إجمالي المصروفات',{b:true});P('B15','=SUM(B8:B14)',{b:true,nf:'n2'});P('C15','=SUM(C8:C14)',{b:true,nf:'n2'});P('A17','الوفر',{b:true,bg:'#ecfdf5'});P('B17','=B5-B15',{b:true,nf:'n2'});P('C17','=C5-C15',{b:true,nf:'n2'});P('A18','نسبة الادخار');P('C18','=IF(C5=0,0,C17/C5)',{nf:'p0'})}
 else if(kind==='attend'){sh.cw[1]=140;row(1,['الاسم'],H);for(var d=1;d<=22;d++){P(colLet(d+1)+'1',d,H);sh.cw[d+1]=34}P('X1','حضور',H);P('Y1','غياب',H);for(var n=2;n<=21;n++){P('A'+n,'',I);P('X'+n,'=COUNTIF(B'+n+':W'+n+',"ح")');P('Y'+n,'=COUNTIF(B'+n+':W'+n+',"غ")')}P('A23','اكتب ح للحضور وغ للغياب (22 يوم عمل)',{b:true});sh.dv.push({r1:2,r2:21,c1:2,c2:23,list:['ح','غ','إ']})}
 else if(kind==='grades'){W([150,90,90,90,90,90,90]);row(1,['الطالب','اختبار 1','اختبار 2','مشاركة','نهائي','المجموع','التقدير'],H);for(var g=2;g<=21;g++){P('A'+g,'',I);['B','C','D','E'].forEach(function(c){P(c+g,'',I)});P('F'+g,'=IF(COUNT(B'+g+':E'+g+')=0,"",SUM(B'+g+':E'+g+'))',{b:true});P('G'+g,'=IF(F'+g+'="","",IFS(F'+g+'>=90,"ممتاز",F'+g+'>=80,"جيد جدًا",F'+g+'>=70,"جيد",F'+g+'>=60,"مقبول",TRUE,"راسب"))')}P('A23','المتوسط',{b:true});P('F23','=IFERROR(AVERAGE(F2:F21),"")',{b:true,nf:'n2'});P('A24','الأعلى');P('F24','=MAX(F2:F21)');P('A25','الأدنى');P('F25','=MIN(F2:F21)')}
 else if(kind==='salary'){W([140,100,100,100,100,100,110]);P('A1','نسبة التأمينات على الموظف %');P('B1','9.75',I);row(3,['الموظف','الأساسي','السكن','بدلات','التأمينات','خصومات','الصافي'],H);for(var e=4;e<=23;e++){P('A'+e,'',I);P('B'+e,'',I);P('C'+e,'',I);P('D'+e,'',I);P('E'+e,'=ROUND((B'+e+'+C'+e+')*$B$1/100,2)',{nf:'n2'});P('F'+e,'',I);P('G'+e,'=B'+e+'+C'+e+'+D'+e+'-E'+e+'-F'+e,{b:true,nf:'n2'})}P('A25','الإجمالي',{b:true});['B','C','D','E','F','G'].forEach(function(c){P(c+'25','=SUM('+c+'4:'+c+'23)',{b:true,nf:'n2'})})}
 else if(kind==='zakat'){W([260,130]);P('A1','حاسبة زكاة عروض التجارة',{b:true,bg:'#ede9fe'});P('A2','النقد والبنوك');P('B2','',I);P('A3','المخزون (بسعر السوق)');P('B3','',I);P('A4','الذمم المدينة المرجوّة');P('B4','',I);P('A5','يخصم: الالتزامات الحالّة');P('B5','',I);P('A6','وعاء الزكاة',{b:true});P('B6','=B2+B3+B4-B5',{b:true,nf:'n2'});P('A7','النصاب بالريال (قيمة 85 جرام ذهب)');P('B7','',I);P('A8','هل بلغ النصاب؟');P('B8','=IF(AND(B7>0,B6>=B7),"نعم","لا")');P('A9','الزكاة 2.5%',{b:true,bg:'#ecfdf5'});P('B9','=IF(B8="نعم",ZAKAT(B6),0)',{b:true,nf:'n2'});P('A11','تنبيه: أداة حسابية مساعدة، راجع جهة شرعية معتمدة.')}
 else if(kind==='bep'){W([220,120]);P('A1','سعر بيع الوحدة');P('B1','',I);P('A2','التكلفة المتغيرة للوحدة');P('B2','',I);P('A3','التكاليف الثابتة');P('B3','',I);P('A4','هامش المساهمة للوحدة');P('B4','=B1-B2',{nf:'n2'});P('A5','نقطة التعادل (وحدات)',{b:true,bg:'#ede9fe'});P('B5','=IF(B4<=0,"غير ممكن",ROUNDUP(B3/B4,0))',{b:true});P('A6','نقطة التعادل (ريال)');P('B6','=IFERROR(B5*B1,"")',{nf:'n2'})}
 else if(kind==='save'){W([200,120]);P('A1','المبلغ الشهري');P('B1','1000',I);P('A2','العائد السنوي المتوقع %');P('B2','5',I);P('A3','عدد السنوات');P('B3','10',I);P('A4','إجمالي ما ادخرته');P('B4','=B1*B3*12',{nf:'n2'});P('A5','القيمة المستقبلية',{b:true,bg:'#ecfdf5'});P('B5','=FV(B2/100/12,B3*12,-B1)',{b:true,nf:'n2'});P('A6','الأرباح');P('B6','=B5-B4',{nf:'n2'})}
 else if(kind==='sales'){W([100,150,80,100,110]);row(1,['التاريخ','المنتج','الكمية','السعر','الإجمالي'],H);for(var q=2;q<=101;q++){P('A'+q,'',I);P('B'+q,'',I);P('C'+q,'',I);P('D'+q,'',I);P('E'+q,'=IF(C'+q+'="","",C'+q+'*D'+q+')',{nf:'n2'})}P('G1','إجمالي المبيعات',T);P('H1','=SUM(E2:E101)',{b:true,nf:'n2'});P('G2','عدد العمليات',T);P('H2','=COUNT(E2:E101)');P('G3','متوسط العملية',T);P('H3','=IFERROR(AVERAGE(E2:E101),0)',{nf:'n2'});P('G4','أكبر عملية',T);P('H4','=MAX(E2:E101)',{nf:'n2'})}
 wb.sheets.push(sh);switchSheet(wb.sheets.length-1);refresh();toast('أُنشئت ورقة «'+TPL_NAMES[kind]+'» — عدّل الخلايا الصفراء')}
function newSh(name){var sh=newSheet(name);wb.sheets.push(sh);return sh}
function lastRow(){return usedRange().r2}
function txOp(op){var R=targetRange(),c=sel.c,u=usedRange(),n=0,sh;pushUndo();
 if(op==='serial'){var r0=Math.min(sel.r,sel.r2),r2=Math.max(lastRow(),r0);for(var r=r0;r<=r2;r++){setRaw(key(r,c),String(r-r0+1));n++}}
 else if(op==='total'){var tr=u.r2+1,hdr=typeof ev(key(1,1))==='string'?2:1;for(var cc=1;cc<=u.c2;cc++){var any=false;for(var r1=hdr;r1<=u.r2;r1++)if(typeof ev(key(r1,cc))==='number'){any=true;break}if(any){setRaw(key(tr,cc),'=SUM('+key(hdr,cc)+':'+key(u.r2,cc)+')');setStyle(key(tr,cc),'b',true);n++}}setRaw(key(tr,1),'الإجمالي');setStyle(key(tr,1),'b',true)}
 else if(op==='pct'||op==='run'){var hd=typeof ev(key(1,c))==='string'?2:1,nc=c+1;setRaw(key(1,nc),op==='pct'?'النسبة %':'تراكمي');setStyle(key(1,nc),'b',true);var tot='SUM($'+colLet(c)+'$'+hd+':$'+colLet(c)+'$'+u.r2+')';for(var r2=hd;r2<=u.r2;r2++){if(typeof ev(key(r2,c))!=='number')continue;setRaw(key(r2,nc),op==='pct'?'='+key(r2,c)+'/'+tot:'=SUM($'+colLet(c)+'$'+hd+':'+key(r2,c)+')');if(op==='pct')setStyle(key(r2,nc),'nf','p2');n++}}
 else if(op==='tovals'){eachRange(rect(),function(k){var v=raw(k);if(typeof v==='string'&&v[0]==='='){var x=ev(k);setRaw(k,typeof x==='number'||typeof x==='string'?x:String(x));n++}})}
 else if(op==='round'){var d=prompt('عدد الخانات العشرية:','2');if(d===null)return;d=+d;eachRange(rect(),function(k){var v=raw(k);if(typeof v==='string'&&v!==''&&v[0]!=='='&&isFinite(+v)){setRaw(k,String(Math.round(+v*Math.pow(10,d))/Math.pow(10,d)));n++}})}
 else if(op==='transpose'){var Rr=rect();sh=newSh('منقول'+wb.sheets.length);var src=S();for(var r3=Rr.r1;r3<=Rr.r2;r3++)for(var c3=Rr.c1;c3<=Rr.c2;c3++){var o=src.cells[key(r3,c3)];if(o&&o.v!==undefined){var v2=o.v;if(typeof v2==='string'&&v2[0]==='=')v2=String(ev(key(r3,c3)));sh.cells[key(c3-Rr.c1+1,r3-Rr.r1+1)]={v:v2,s:o.s}}n++}switchSheet(wb.sheets.length-1);toast('أُنشئت ورقة بالنطاق المنقول');return}
 else if(op==='zebra'){var Z=targetRange();for(var r4=Z.r1;r4<=Z.r2;r4++)for(var c4=Z.c1;c4<=Z.c2;c4++){var k4=key(r4,c4);if(r4===Z.r1){setStyle(k4,'b',true);setStyle(k4,'bg','#4c1d95');setStyle(k4,'tc','#ffffff')}else setStyle(k4,'bg',r4%2?'#f5f3ff':'#ffffff');setStyle(k4,'bd',true)}n=1}
 else if(op==='tafq'||op==='hijri'){var Rr2=rect(),nc2=Rr2.c2+1;for(var r5=Rr2.r1;r5<=Rr2.r2;r5++){var vv=ev(key(r5,Rr2.c1));if(typeof vv==='number'){setRaw(key(r5,nc2),'='+(op==='tafq'?'TAFQEET(':'HIJRI(')+key(r5,Rr2.c1)+')');n++}}}
 else if(op==='vat'){var hd2=typeof ev(key(1,c))==='string'?2:1,rt=prompt('نسبة الضريبة %:','15');if(rt===null)return;rt=(+rt||0)/100;setRaw(key(1,c+1),'الضريبة');setRaw(key(1,c+2),'الإجمالي شامل');setStyle(key(1,c+1),'b',true);setStyle(key(1,c+2),'b',true);for(var r6=hd2;r6<=u.r2;r6++)if(typeof ev(key(r6,c))==='number'){setRaw(key(r6,c+1),'=ROUND('+key(r6,c)+'*'+rt+',2)');setRaw(key(r6,c+2),'='+key(r6,c)+'+'+key(r6,c+1));setStyle(key(r6,c+1),'nf','n2');setStyle(key(r6,c+2),'nf','n2');n++}}
 else if(op==='rand'){var mn=prompt('أصغر قيمة:','1');if(mn===null)return;var mx=prompt('أكبر قيمة:','100');if(mx===null)return;mn=+mn;mx=+mx;eachRange(rect(),function(k){setRaw(k,String(Math.floor(Math.random()*(mx-mn+1))+mn));n++})}
 else if(op==='extnum'){eachRange(rect(),function(k){var v=raw(k);if(typeof v==='string'&&v[0]!=='='){var m=ndig(v).replace(/٫/g,'.').match(/-?\d+(?:[.,]\d+)?/);if(m){setRaw(k,m[0].replace(',','.'));n++}}})}
 else if(op==='unique'){var vals=[],seen={};eachRange(rect(),function(k){var v=String(raw(k));if(v!==''&&!seen[v]){seen[v]=1;vals.push(v)}});sh=newSh('فريد'+wb.sheets.length);sh.cells.A1={v:'القيم الفريدة',s:{b:true,bg:'#ede9fe'}};sh.cells.B1={v:'التكرار',s:{b:true,bg:'#ede9fe'}};var cnt={};eachRange(rect(),function(k){var v=String(raw(k));if(v!=='')cnt[v]=(cnt[v]||0)+1});vals.forEach(function(v,i){sh.cells['A'+(i+2)]={v:v};sh.cells['B'+(i+2)]={v:String(cnt[v])}});switchSheet(wb.sheets.length-1);toast('تم: '+vals.length+' قيمة فريدة');return}
 else if(op==='stats'){var Rs=rect(),rg=key(Rs.r1,Rs.c1)+':'+key(Rs.r2,Rs.c2),nm=S().name;sh=newSh('إحصاء'+wb.sheets.length);var q="'"+nm+"'!"+rg,items=[['العدد','COUNT'],['المجموع','SUM'],['المتوسط','AVERAGE'],['الوسيط','MEDIAN'],['الأصغر','MIN'],['الأكبر','MAX'],['الانحراف المعياري','STDEV'],['التباين','VAR'],['المنوال','MODE']];sh.cells.A1={v:'المقياس',s:{b:true,bg:'#ede9fe'}};sh.cells.B1={v:'القيمة',s:{b:true,bg:'#ede9fe'}};items.forEach(function(it,i){sh.cells['A'+(i+2)]={v:it[0]};sh.cells['B'+(i+2)]={v:'=IFERROR('+it[1]+'('+q+'),"—")',s:{nf:'n2'}}});switchSheet(wb.sheets.length-1);toast('أُنشئت ورقة الإحصاء');return}
 else if(op==='sortm'){var cs=prompt('أرقام الأعمدة للفرز بالترتيب، مثال: 2,1 (سالب للتنازلي: -3)','1');if(!cs)return;var keys=cs.split(',').map(function(x){return+x}).filter(Boolean),hd3=typeof ev(key(1,1))==='string'?2:1,rows=[];for(var r7=hd3;r7<=u.r2;r7++){var row=[];for(var c7=1;c7<=u.c2;c7++){var cl=S().cells[key(r7,c7)];row.push(cl?JSON.parse(JSON.stringify(cl)):null)}rows.push({row:row,v:keys.map(function(kk){return ev(key(r7,Math.abs(kk)))})})}
  rows.sort(function(a,b){for(var i=0;i<keys.length;i++){var x=a.v[i],y=b.v[i],d=typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'ar');if(d)return keys[i]<0?-d:d}return 0});rows.forEach(function(o,i){o.row.forEach(function(cl,j){var k8=key(hd3+i,j+1);if(cl)S().cells[k8]=cl;else delete S().cells[k8]})});n=rows.length}
 else if(op==='hilite'){var tx=prompt('ظلّل الخلايا التي تحتوي النص:','');if(!tx)return;eachRange(targetRange(),function(k){var v=String(disp(k));if(v.indexOf(tx)>-1){setStyle(k,'bg','#fde68a');n++}})}
 else if(op==='nodata'){eachRange(rect(),function(k){if(S().cells[k]){delete S().cells[k].s;n++}})}
 refresh();toast(n?'تم بنجاح':'لا شيء للتنفيذ — حدّد نطاقًا أولًا')}
function act(a){var R=rect();switch(a){
 case'new':if(!dirty||confirm('سيُفتح ملف جديد. تجاهل التغييرات؟')){newWb();buildGrid();refresh();sheetTabs();$('fname').value='جدول-ذكي'}break;case'open':$('fopen').click();break;case'savex':exportXlsx();break;case'csv':dl(($('fname').value||'جدول')+'.csv',new Blob([csvOut()],{type:'text/csv;charset=utf-8'}));break;case'print':window.print();break;
 case'undo':undo();break;case'redo':redo();break;case'find':openFind();break;case'b':case'i':case'u':toggleStyle(a);break;
 case'alL':applyStyle('al','left');break;case'alC':applyStyle('al','center');break;case'alR':applyStyle('al','right');break;case'wrap':toggleStyle('w');break;case'bd':toggleStyle('bd');break;case'clearfmt':pushUndo();eachSel(function(k){if(S().cells[k])delete S().cells[k].s});refresh();break;
 case'insR':insRow(R.r1,R.r2-R.r1+1);break;case'insC':insCol(R.c1,R.c2-R.c1+1);break;case'delR':delRow(R.r1,R.r2-R.r1+1);break;case'delC':delCol(R.c1,R.c2-R.c1+1);break;
 case'sortA':sortRange(true);break;case'sortZ':sortRange(false);break;case'chart':openChart();break;case'fillD':fillDir('d');break;case'fillR':fillDir('r');break;
 case'sum':{var r=sel.r,c=sel.c,k=key(r,c),f=null;var top=r-1;while(top>=1&&typeof ev(key(top,c))==='number')top--;if(top<r-1)f='=SUM('+key(top+1,c)+':'+key(r-1,c)+')';else{var l=c-1;while(l>=1&&typeof ev(key(r,l))==='number')l--;if(l<c-1)f='=SUM('+key(r,l+1)+':'+key(r,c-1)+')'}if(f){pushUndo();setRaw(k,f);refresh()}else toast('اختر خلية تحت أو بجانب أرقام');break}
 case'merge':mergeSel();break;case'fz1':pushUndo();S().fz=S().fz||{};S().fz.r=!S().fz.r;refresh();break;case'fzc':pushUndo();S().fz=S().fz||{};S().fz.c=!S().fz.c;refresh();break;case'dv':dvList();break;case'rtl':wb.rtl=!wb.rtl;buildGrid();refresh();break;case'smart':$('smart').classList.toggle('open');break}}
window.__sx={get sel(){return sel},get wb(){return wb},rect:rect,key:key,pk:pk,colLet:colLet,colNum:colNum,raw:raw,setRaw:setRaw,ev:ev,disp:disp,usedRange:usedRange,targetRange:targetRange,pushUndo:pushUndo,refresh:refresh,toast:toast,act:act,cleanOp:cleanOp,txOp:txOp,addCF:addCF,applyStyle:applyStyle,toggleStyle:toggleStyle,setStyle:setStyle,style:style,sortRange:sortRange,go:go,paintSel:paintSel,S:S,insRow:insRow,insCol:insCol,delRow:delRow,delCol:delCol,openChart:openChart,ROWS:ROWS,COLS:COLS};
init();
})();
