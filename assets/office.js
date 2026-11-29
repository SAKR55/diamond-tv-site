(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var AD='٠١٢٣٤٥٦٧٨٩';
function nd(s){return String(s).replace(/[٠-٩]/g,function(c){return AD.indexOf(c)}).replace(/٫/g,'.').replace(/٬/g,'')}
function colNum(l){l=l.toUpperCase();var n=0;for(var i=0;i<l.length;i++)n=n*26+l.charCodeAt(i)-64;return n}
function colLet(n){var s='';while(n>0){var m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1)/26)}return s}
/* ============ 1) مولّد المعادلات ============ */
var OPS=[['أكبر من أو يساوي','>='],['أكبر من أو تساوي','>='],['اكبر من أو تساوي','>='],['أكبر أو تساوي','>='],['أقل من أو تساوي','<='],['أقل أو تساوي','<='],['أكبر من','>'],['اكبر من','>'],['أقل من أو يساوي','<='],['أقل من','<'],['اقل من','<'],['لا يساوي','<>'],['يساوي','='],['تساوي','=']];
function parseCond(t){for(var i=0;i<OPS.length;i++){var k=OPS[i][0],p=t.indexOf(k);if(p>=0){var rest=t.slice(p+k.length).trim();var m=rest.match(/^["«“']?([^"»”'\s]+)/);var q=rest.match(/["«“]([^"»”]+)["»”]/);var v=q?q[1]:(m?m[1]:'');return{op:OPS[i][1],val:v}}}return null}
function critText(c){var isNum=/^-?[0-9.]+$/.test(c.val);if(c.op==='=')return isNum?c.val:'"'+c.val+'"';return'"'+c.op+c.val+'"'}
function gen(txt,cfg){
 var t=nd(txt).replace(/[؟?]/g,'').trim(),L=cfg.keyc,V=cfg.valc,a=cfg.r1,b=cfg.r2;
 var K=L+a+':'+L+b,Vr=V+a+':'+V+b,K1=L+a,V1=V+a,out=[];
 var has=function(re){return re.test(t)},cond=parseCond(t);
 function R(f,exp,note,alt){out.push({f:f,exp:exp,note:note||'',alt:alt||''})}
 if(!t)return out;
 if(has(/(مجموع|اجمع|جمع|إجمالي|اجمالي).*(إذا|اذا|حيث|لكل|فقط|يساوي|أكبر|اكبر|أقل|اقل)/)&&cond){
  var isNumCol=/(أكبر|اكبر|أقل|اقل)/.test(t)&&/^-?[0-9.]+$/.test(cond.val);
  if(isNumCol)R('=SUMIF('+Vr+','+critText(cond)+')','يجمع القيم في '+Vr+' التي تحقق الشرط '+cond.op+cond.val);
  else R('=SUMIF('+K+','+critText(cond)+','+Vr+')','يفحص '+K+' فإذا طابق الشرط يجمع ما يقابله من '+Vr,'للشروط المتعددة استخدم SUMIFS: =SUMIFS('+Vr+','+K+','+critText(cond)+',شرط2_نطاق,شرط2)');
 }
 if(has(/(عدد|كم).*(إذا|اذا|حيث|يساوي|أكبر|اكبر|أقل|اقل|يحتوي|تحتوي)/)&&(cond||has(/يحتوي|تحتوي/))){
  if(cond)R('=COUNTIF('+(/^-?[0-9.]+$/.test(cond.val)&&/(أكبر|اكبر|أقل|اقل)/.test(t)?Vr:K)+','+critText(cond)+')','يعدّ الخلايا التي تحقق الشرط');
  else{var w=(t.match(/["«“]([^"»”]+)["»”]/)||[])[1]||'كلمة';R('=COUNTIF('+K+',"*'+w+'*")','يعدّ الخلايا التي تحتوي على «'+w+'» في أي موضع (* تعني أي نص)')}
 }
 if(has(/(خلايا|صفوف|سجلات).*(معبأة|غير فارغة|ممتلئة)|عدد (الأسماء|السجلات|الصفوف)/))R('=COUNTA('+K+')','يعدّ الخلايا غير الفارغة');
 if(has(/(مجموع|اجمع|جمع|إجمالي|اجمالي)/)&&!out.length)R('=SUM('+Vr+')','يجمع كل الأرقام في '+Vr,'اختصار: حدّد الخلية تحت العمود واضغط Alt+=');
 if(has(/(متوسط|معدل|المعدل)/)&&!has(/نسبة/))R('=AVERAGE('+Vr+')','متوسط الأرقام في '+Vr,'تجاهل الأصفار: =AVERAGEIF('+Vr+',"<>0")');
 if(has(/(أكبر قيمة|اكبر قيمة|أعلى|اعلى|الأكبر|الاكبر|الحد الأقصى)/)&&!cond)R('=MAX('+Vr+')','أكبر رقم في '+Vr,'اسم صاحب أكبر قيمة: =INDEX('+K+',MATCH(MAX('+Vr+'),'+Vr+',0))');
 if(has(/(أصغر قيمة|اصغر قيمة|أقل قيمة|اقل قيمة|الأدنى|الادنى|الأصغر|الحد الأدنى)/)&&!cond)R('=MIN('+Vr+')','أصغر رقم في '+Vr,'اسم صاحب أصغر قيمة: =INDEX('+K+',MATCH(MIN('+Vr+'),'+Vr+',0))');
 if(has(/(ابحث|بحث|جلب|اجلب|استخرج|VLOOKUP|XLOOKUP|مقابل)/i)){
  R('=XLOOKUP(D2,'+K+','+Vr+',"غير موجود")','يبحث عن القيمة في D2 داخل '+K+' ويعيد المقابل من '+Vr,'Excel 365 / 2021 فقط. أدق من VLOOKUP لأنه يبحث في أي اتجاه.');
  R('=IFERROR(VLOOKUP(D2,'+L+':'+V+',2,FALSE),"غير موجود")','النسخة الأقدم: تبحث في العمود الأول من الجدول، والرقم 2 ترتيب عمود النتيجة، وFALSE للمطابقة التامة');
  R('=INDEX('+Vr+',MATCH(D2,'+K+',0))','البديل المرن: MATCH تجد الموضع وINDEX تجلب القيمة، ويعمل في كل الإصدارات وعندما تكون النتيجة يسار البحث');
 }
 var m1=t.match(/(?:إذا|اذا|لو).*?(?:أكبر|اكبر|أقل|اقل|يساوي)[^"«“]*?(?:من)?\s*(-?[0-9.]+)/);
 if(has(/(إذا|اذا|لو|شرط|ناجح|راسب|نجاح|رسوب)/)&&!out.length){
  var c2=cond||{op:'>=',val:'50'};var vals=[];t.replace(/["«“]([^"»”]+)["»”]/g,function(_,x){vals.push(x)});
  var yes=vals[0],no=vals[1];
  if(!yes||!no){var tail=t.slice(t.indexOf(c2.val)+c2.val.length).trim().replace(/^[فـ]\s*/,'');var pr=tail.split(/\s*(?:و?إلا|و?الا|و?غير ذلك|و?وإلا)\s*/);yes=yes||(pr[0]||'').replace(/^[فـ]/,'').trim().split(/\s+/)[0]||'نعم';no=no||(pr[1]||'').trim().split(/\s+/)[0]||'لا'}
  R('=IF('+V1+c2.op+(/^-?[0-9.]+$/.test(c2.val)?c2.val:'"'+c2.val+'"')+',"'+yes+'","'+no+'")','إذا تحقق الشرط يعرض «'+yes+'» وإلا «'+no+'»','اسحب المقبض للأسفل لتطبيقها على كل الصفوف');
 }
 if(has(/(تقدير|درجات|فئات|مستوى|ممتاز)/))R('=IFS('+V1+'>=90,"ممتاز",'+V1+'>=80,"جيد جدًا",'+V1+'>=70,"جيد",'+V1+'>=60,"مقبول",TRUE,"ضعيف")','IFS تفحص الشروط بالترتيب وتتوقف عند أول شرط صحيح (TRUE الأخيرة = كل ما سواه)','للإصدارات الأقدم: IF متداخلة =IF('+V1+'>=90,"ممتاز",IF('+V1+'>=80,"جيد جدًا",IF('+V1+'>=70,"جيد","ضعيف")))');
 if(has(/(ترتيب|رتب|المركز|الأول|الاول)/))R('=RANK('+V1+','+Vr+',0)','ترتيب '+V1+' بين كل القيم (0 = من الأكبر للأصغر)','ترتيب الأول فقط: =IF(RANK('+V1+','+Vr+')=1,"🥇","")');
 if(has(/(نسبة|بالمئة|المئوية)/)&&!has(/ضريبة/)){R('='+V1+'/SUM($'+V+'$'+a+':$'+V+'$'+b+')','نسبة كل قيمة من الإجمالي. علامات $ تثبّت النطاق عند السحب','ثم نسّق الخلية كنسبة مئوية (Ctrl+Shift+%)')}
 if(has(/(تراكمي|تراكمية|الرصيد|يتراكم)/))R('=SUM($'+V+'$'+a+':'+V1+')','مجموع من أول صف حتى الصف الحالي (تراكمي)');
 if(has(/(بدون تكرار|فريد|إزالة التكرار|ازالة التكرار|القيم المختلفة)/)){R('=UNIQUE('+K+')','قائمة بالقيم الفريدة تتمدّد تلقائيًا (Excel 365)');R('=SUMPRODUCT(1/COUNTIF('+K+','+K+'))','عدد القيم الفريدة في كل الإصدارات')}
 if(has(/(مكرر|تكرار|مكررة)/)&&!has(/بدون|إزالة|ازالة/)){R('=COUNTIF('+K+','+K1+')>1','TRUE إذا تكرّرت القيمة','للتلوين: تنسيق شرطي ← صيغة ← الصق هذه المعادلة على النطاق '+K)}
 if(has(/(عمر|فرق بين|عدد الأيام|المدة|الأيام بين|سنوات الخدمة)/)){R('=DATEDIF(B2,TODAY(),"Y")&" سنة و "&DATEDIF(B2,TODAY(),"YM")&" شهر"','العمر/المدة من تاريخ في B2 حتى اليوم','أيام فقط: =TODAY()-B2   |   بين تاريخين: =DATEDIF(B2,C2,"D")')}
 if(has(/(دمج|ضم|اجمع.*(اسم|نص)|الاسم الكامل)/)){R('=TEXTJOIN(" ",TRUE,'+K1+':'+V+a+')','يدمج النصوص بمسافة ويتخطى الفارغ (Excel 2019+)','القديم: ='+K1+'&" "&'+V1)}
 if(has(/(فصل|تقسيم|الاسم الأول|الاسم الاول|اسم العائلة)/)){R('=LEFT('+K1+',FIND(" ",'+K1+'&" ")-1)','الاسم الأول: كل ما قبل أول مسافة');R('=TEXTSPLIT('+K1+'," ")','يفصل النص إلى خلايا متجاورة (Excel 365)','القديم: Data ← Text to Columns')}
 if(has(/(مسافات|نظف|تنظيف|مسافة زائدة)/))R('=TRIM(CLEAN('+K1+'))','يحذف المسافات الزائدة والحروف غير المطبوعة');
 if(has(/(ضريبة|القيمة المضافة)/)){R('='+V1+'*15%','قيمة الضريبة 15%');R('='+V1+'*1.15','الإجمالي بعد إضافة الضريبة');R('='+V1+'/1.15','المبلغ قبل الضريبة إذا كان الإجمالي شاملًا')}
 if(has(/(نهاية الشهر|آخر يوم|اخر يوم)/))R('=EOMONTH(B2,0)','آخر يوم في شهر التاريخ B2');
 if(has(/(تاريخ اليوم|اليوم)/)&&!out.length)R('=TODAY()','تاريخ اليوم يتحدّث تلقائيًا','الآن بالوقت: =NOW()');
 if(has(/(أسماء|اسماء).*(أكبر|اكبر|أعلى|اعلى)|أفضل|افضل|أعلى 5|اعلى 5/))R('=TAKE(SORTBY('+K+','+Vr+',-1),5)','أفضل 5 أسماء حسب القيمة (Excel 365)','القديم: =INDEX('+K+',MATCH(LARGE('+Vr+',1),'+Vr+',0))');
 if(has(/(رتب|فرز|ترتيب تنازلي|ترتيب تصاعدي)/)&&has(/فرز|رتب القائمة/))R('=SORT('+Vr+',1,-1)','يفرز تنازليًا بصيغة ديناميكية (Excel 365)');
 if(!out.length)R('','لم أتعرّف على الطلب','جرّب صياغة مثل: «مجموع المبيعات إذا كانت المدينة تساوي الرياض» أو «إذا كانت الدرجة أكبر من أو تساوي 50 فناجح وإلا راسب»');
 return out;
}
function genRender(){
 var cfg={keyc:($('gk').value||'A').toUpperCase(),valc:($('gv').value||'B').toUpperCase(),r1:+$('g1').value||2,r2:+$('g2').value||100};
 var res=gen($('gt').value,cfg),h='';
 res.forEach(function(r,i){
  if(!r.f){h+='<div class="oc"><b>'+esc(r.exp)+'</b><p>'+esc(r.note)+'</p></div>';return}
  var semi=r.f.replace(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/g,';');
  h+='<div class="oc"><div class="of" dir="ltr">'+esc(r.f)+'</div><div class="ob"><button data-c="'+i+'" class="cp">نسخ</button><button data-s="'+i+'" class="cp">نسخ بالفاصلة المنقوطة ;</button></div><p>'+esc(r.exp)+'</p>'+(r.note?'<p class="on">💡 '+esc(r.note)+'</p>':'')+'<details><summary>أشرحها لي</summary><div class="ex">'+explain(r.f)+'</div></details></div>';
  r._semi=semi;
 });
 $('gout').innerHTML=h;
 $('gout').querySelectorAll('.cp').forEach(function(b){b.onclick=function(){var r=res[+(b.dataset.c||b.dataset.s)];var v=b.dataset.s?r._semi:r.f;if(navigator.clipboard)navigator.clipboard.writeText(v);b.textContent='تم ✓'}});
}
/* ============ 2) شارح المعادلات ============ */
var FN={SUM:['يجمع الأرقام',['النطاق/الأرقام']],AVERAGE:['المتوسط الحسابي',['النطاق']],MAX:['أكبر قيمة',['النطاق']],MIN:['أصغر قيمة',['النطاق']],COUNT:['يعدّ الخلايا الرقمية',['النطاق']],COUNTA:['يعدّ الخلايا غير الفارغة',['النطاق']],
IF:['شرط: إذا تحقق أعطِ نتيجة وإلا أخرى',['الشرط','النتيجة إن تحقق','النتيجة إن لم يتحقق']],IFS:['عدة شروط بالترتيب',['شرط 1','نتيجة 1','شرط 2','نتيجة 2']],IFERROR:['إذا كانت النتيجة خطأ استبدلها',['المعادلة','البديل عند الخطأ']],
SUMIF:['جمع بشرط',['نطاق الشرط','الشرط','نطاق الجمع (اختياري)']],SUMIFS:['جمع بعدة شروط',['نطاق الجمع','نطاق شرط 1','شرط 1']],COUNTIF:['عدّ بشرط',['النطاق','الشرط']],COUNTIFS:['عدّ بعدة شروط',['نطاق 1','شرط 1']],AVERAGEIF:['متوسط بشرط',['نطاق الشرط','الشرط','نطاق المتوسط']],
VLOOKUP:['بحث رأسي في العمود الأول',['القيمة المطلوبة','الجدول','رقم عمود النتيجة','FALSE=مطابقة تامة']],XLOOKUP:['بحث حديث في أي اتجاه',['القيمة','نطاق البحث','نطاق النتيجة','نص إن لم يوجد']],INDEX:['جلب قيمة من موضع',['النطاق','رقم الصف','رقم العمود']],MATCH:['موضع القيمة داخل نطاق',['القيمة','النطاق','0=مطابقة تامة']],
LEFT:['أول عدد من الحروف',['النص','العدد']],RIGHT:['آخر عدد من الحروف',['النص','العدد']],MID:['جزء من النص',['النص','البداية','الطول']],LEN:['طول النص',['النص']],FIND:['موضع نص داخل نص',['المطلوب','النص']],TRIM:['حذف المسافات الزائدة',['النص']],CLEAN:['حذف الحروف غير المطبوعة',['النص']],TEXTJOIN:['دمج نصوص بفاصل',['الفاصل','تجاهل الفارغ','النصوص']],CONCAT:['دمج نصوص',['النصوص']],UPPER:['أحرف كبيرة',['النص']],LOWER:['أحرف صغيرة',['النص']],TEXT:['تنسيق رقم أو تاريخ كنص',['القيمة','التنسيق']],
ROUND:['تقريب',['الرقم','عدد الخانات']],ROUNDUP:['تقريب لأعلى',['الرقم','عدد الخانات']],ROUNDDOWN:['تقريب لأسفل',['الرقم','عدد الخانات']],ABS:['القيمة المطلقة',['الرقم']],SUMPRODUCT:['مجموع حاصل الضرب',['مصفوفة 1','مصفوفة 2']],RANK:['الترتيب',['القيمة','النطاق','0=تنازلي']],LARGE:['k-ث أكبر قيمة',['النطاق','k']],SMALL:['k-ث أصغر قيمة',['النطاق','k']],
TODAY:['تاريخ اليوم',[]],NOW:['التاريخ والوقت الآن',[]],DATE:['تكوين تاريخ',['سنة','شهر','يوم']],DATEDIF:['الفرق بين تاريخين',['من','إلى','Y/M/D/YM']],EOMONTH:['آخر يوم في الشهر',['التاريخ','أشهر للإزاحة']],YEAR:['سنة التاريخ',['التاريخ']],MONTH:['شهر التاريخ',['التاريخ']],DAY:['يوم التاريخ',['التاريخ']],
AND:['كل الشروط صحيحة',['شرط 1','شرط 2']],OR:['أي شرط صحيح',['شرط 1','شرط 2']],NOT:['عكس الشرط',['الشرط']],UNIQUE:['القيم الفريدة (365)',['النطاق']],SORT:['فرز ديناميكي (365)',['النطاق','عمود الفرز','-1 تنازلي']],SORTBY:['فرز حسب نطاق آخر (365)',['النطاق','نطاق الفرز','الاتجاه']],FILTER:['تصفية ديناميكية (365)',['النطاق','الشرط','نص إن لم يوجد']],TAKE:['أخذ أول/آخر صفوف (365)',['النطاق','عدد الصفوف']],TEXTSPLIT:['فصل نص إلى خلايا (365)',['النص','الفاصل']],ISBLANK:['هل الخلية فارغة',['الخلية']],ISNUMBER:['هل هي رقم',['القيمة']]};
function splitArgs(s){var a=[],d=0,q=false,cur='';for(var i=0;i<s.length;i++){var c=s[i];if(c==='"')q=!q;if(!q){if(c==='(')d++;if(c===')')d--;if((c===','||c===';')&&d===0){a.push(cur);cur='';continue}}cur+=c}if(cur.trim()!==''||a.length)a.push(cur);return a}
function problems(f){var p=[],o=0,q=0;for(var i=0;i<f.length;i++){if(f[i]==='"')q++;if(f[i]==='(')o++;if(f[i]===')')o--}
 if(o>0)p.push('ينقصك '+o+' قوس إغلاق «)»');if(o<0)p.push('عندك '+(-o)+' قوس إغلاق زائد');if(q%2)p.push('علامة اقتباس «"» غير مغلقة');
 if(f[0]!=='=')p.push('المعادلة يجب أن تبدأ بعلامة =');if(/,/.test(f)&&/;/.test(f))p.push('خلطت بين الفاصلة , والفاصلة المنقوطة ; — حسب إعدادات جهازك استخدم واحدة فقط');
 if(/[٠-٩]/.test(f))p.push('فيها أرقام هندية؛ استخدم الأرقام 0-9 داخل المعادلات');
 var m=f.match(/[A-Za-z]+(?=\()/g)||[];m.forEach(function(n){if(!FN[n.toUpperCase()])p.push('الدالة '+n+' غير مدرجة في قاموسي، تأكد من اسمها');});
 if(/=[^=]*[^<>=]=[^=]/.test(f.slice(1))&&!/IF|COUNTIF|SUMIF/i.test(f))p.push('علامة = داخل المعادلة تحتاج دالة شرط مثل IF');
 return p}
var WV=false;function val(s){if(!WV)return'';try{var v=new P(s,{}).run();if(Array.isArray(v))return'';return' <span class="vv">= '+esc(fmtv(v))+'</span>'}catch(e){return''}}
function walk(s,depth){var s2=s.trim(),m=s2.match(/^([A-Za-z.]+)\(([\s\S]*)\)$/);
 if(!m)return'<div class="nd" style="margin-right:'+depth*16+'px"><code dir="ltr">'+esc(s2)+'</code> '+describeAtom(s2)+val(s2)+'</div>';
 var n=m[1].toUpperCase(),info=FN[n],args=splitArgs(m[2]);
 var h='<div class="nd" style="margin-right:'+depth*16+'px"><b dir="ltr">'+esc(n)+'</b> — '+(info?info[0]:'دالة غير معروفة')+val(s2)+'</div>';
 args.forEach(function(a,i){var role=info&&(info[1][i]||(info[1].length&&info[1][info[1].length-1]))||'';
  h+='<div class="nd" style="margin-right:'+(depth*16+16)+'px"><span class="rl">'+esc(role)+'</span></div>'+walk(a,depth+2)});return h}
function describeAtom(a){if(/^"[\s\S]*"$/.test(a))return'<span class="rl">نص ثابت</span>';if(/^-?[0-9.]+%?$/.test(a))return'<span class="rl">رقم</span>';
 if(/^\$?[A-Z]{1,3}\$?\d+:\$?[A-Z]{1,3}\$?\d+$/i.test(a))return'<span class="rl">نطاق خلايا'+(a.indexOf('$')>=0?' (مثبّت بـ $)':'')+'</span>';if(/^\$?[A-Z]{1,3}\$?\d+$/i.test(a))return'<span class="rl">خلية'+(a.indexOf('$')>=0?' (مثبّتة)':'')+'</span>';
 if(/^(TRUE|FALSE)$/i.test(a))return'<span class="rl">منطقي</span>';if(/[<>=]/.test(a))return'<span class="rl">مقارنة/شرط</span>';if(/[+\-*\/&^]/.test(a))return'<span class="rl">عملية حسابية أو دمج</span>';return''}
function explain(f){f=f.trim();var pr=problems(f),h='';if(pr.length)h+='<div class="pb">⚠️ '+pr.map(esc).join('<br>⚠️ ')+'</div>';
 var body=f.replace(/^=/,'');h+=walk(body,0);return h}
function expRender(){var f=$('et').value;$('eout').innerHTML=f.trim()?explain(f):''}
/* ============ 3) الورقة الذكية ============ */
var G={},R=12,C=6,sel=null;
function raw(k){return G[k]===undefined?'':G[k]}
function ev(k,st){st=st||{};var v=raw(k);if(typeof v!=='string'||v[0]!=='=')return v===''?'':(isNaN(+v)||v.trim()===''?v:+v);
 if(st[k])return'#دائري';st[k]=1;try{var r=new P(v.slice(1),st).run();delete st[k];return r}catch(e){delete st[k];return'#خطأ'}}
function rng(a,b,st){var m1=a.match(/([A-Z]+)(\d+)/),m2=b.match(/([A-Z]+)(\d+)/),o=[];var c1=colNum(m1[1]),c2=colNum(m2[1]),r1=+m1[2],r2=+m2[2];
 for(var r=Math.min(r1,r2);r<=Math.max(r1,r2);r++)for(var c=Math.min(c1,c2);c<=Math.max(c1,c2);c++)o.push(ev(colLet(c)+r,st));return o}
function flat(a){var o=[];a.forEach(function(x){if(Array.isArray(x))o=o.concat(flat(x));else o.push(x)});return o}
function nums(a){return flat(a).filter(function(x){return typeof x==='number'})}
function crit(c){if(typeof c==='number')return function(x){return x===c};var m=String(c).match(/^(>=|<=|<>|>|<|=)?(.*)$/),op=m[1]||'=',v=m[2];var nv=v!==''&&!isNaN(+v)?+v:v;
 return function(x){var xv=(typeof nv==='number'&&x!==''&&!isNaN(+x))?+x:x;switch(op){case'>':return xv>nv;case'<':return xv<nv;case'>=':return xv>=nv;case'<=':return xv<=nv;case'<>':return xv!=nv;default:return String(xv).toLowerCase()==String(nv).toLowerCase()}}}
var F={SUM:function(a){return nums(a).reduce(function(x,y){return x+y},0)},AVERAGE:function(a){var n=nums(a);return n.length?F.SUM(a)/n.length:'#÷0'},MAX:function(a){return Math.max.apply(0,nums(a))},MIN:function(a){return Math.min.apply(0,nums(a))},COUNT:function(a){return nums(a).length},COUNTA:function(a){return flat(a).filter(function(x){return x!==''}).length},
IF:function(a){return a[0]?a[1]:(a.length>2?a[2]:false)},ROUND:function(a){var p=Math.pow(10,a[1]||0);return Math.round(a[0]*p)/p},ABS:function(a){return Math.abs(a[0])},AND:function(a){return flat(a).every(Boolean)},OR:function(a){return flat(a).some(Boolean)},NOT:function(a){return!a[0]},
SUMIF:function(a){var k=flat([a[0]]),v=flat([a.length>2?a[2]:a[0]]),f=crit(a[1]),s=0;k.forEach(function(x,i){if(f(x)&&typeof v[i]==='number')s+=v[i]});return s},COUNTIF:function(a){var f=crit(a[1]);return flat([a[0]]).filter(f).length},
CONCAT:function(a){return flat(a).join('')},LEN:function(a){return String(a[0]).length},UPPER:function(a){return String(a[0]).toUpperCase()},TRIM:function(a){return String(a[0]).replace(/\s+/g,' ').trim()},
LARGE:function(a){return nums([a[0]]).sort(function(x,y){return y-x})[a[1]-1]},SMALL:function(a){return nums([a[0]]).sort(function(x,y){return x-y})[a[1]-1]},RANK:function(a){return nums([a[1]]).sort(function(x,y){return(a[2]?x-y:y-x)}).indexOf(a[0])+1},
IFERROR:function(a){return String(a[0])[0]==='#'?a[1]:a[0]},PRODUCT:function(a){return nums(a).reduce(function(x,y){return x*y},1)}};
function P(src,st){this.s=src;this.i=0;this.st=st}
P.prototype.ws=function(){while(this.s[this.i]===' ')this.i++};
P.prototype.run=function(){var v=this.cmp();this.ws();if(this.i<this.s.length)throw 0;return(typeof v==='number'&&isNaN(v))?'#خطأ':v};
P.prototype.cmp=function(){var l=this.cat();this.ws();var m=this.s.slice(this.i).match(/^(>=|<=|<>|>|<|=)/);if(m){this.i+=m[1].length;var r=this.cat();switch(m[1]){case'>':return l>r;case'<':return l<r;case'>=':return l>=r;case'<=':return l<=r;case'<>':return l!=r;default:return l==r}}return l};
P.prototype.cat=function(){var l=this.add();for(;;){this.ws();if(this.s[this.i]==='&'){this.i++;l=String(l)+String(this.add())}else return l}};
P.prototype.add=function(){var l=this.mul();for(;;){this.ws();var c=this.s[this.i];if(c==='+'||c==='-'){this.i++;var r=this.mul();l=c==='+'?+l+ +r:l-r}else return l}};
P.prototype.mul=function(){var l=this.pow();for(;;){this.ws();var c=this.s[this.i];if(c==='*'||c==='/'){this.i++;var r=this.pow();if(c==='/'&&r==0)return'#÷0';l=c==='*'?l*r:l/r}else return l}};
P.prototype.pow=function(){var l=this.un();this.ws();if(this.s[this.i]==='^'){this.i++;return Math.pow(l,this.pow())}return l};
P.prototype.un=function(){this.ws();if(this.s[this.i]==='-'){this.i++;return-this.un()}return this.pr()};
P.prototype.pr=function(){this.ws();var s=this.s,c=s[this.i],m;
 if(c==='('){this.i++;var v=this.cmp();this.ws();this.i++;return v}
 if(c==='"'){var e=s.indexOf('"',this.i+1);var t=s.slice(this.i+1,e);this.i=e+1;return t}
 if((m=s.slice(this.i).match(/^\d+(\.\d+)?%?/))){this.i+=m[0].length;return m[0].slice(-1)==='%'?parseFloat(m[0])/100:parseFloat(m[0])}
 if((m=s.slice(this.i).match(/^\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)/i))){this.i+=m[0].length;return rng(m[1].toUpperCase()+m[2],m[3].toUpperCase()+m[4],this.st)}
 if((m=s.slice(this.i).match(/^([A-Za-z]+)\(/))){this.i+=m[0].length;var n=m[1].toUpperCase(),args=[];this.ws();
  if(s[this.i]===')'){this.i++}else for(;;){args.push(this.cmp());this.ws();if(s[this.i]===','||s[this.i]===';'){this.i++;continue}this.i++;break}
  if(!F[n])throw 0;return F[n](args)}
 if((m=s.slice(this.i).match(/^\$?([A-Z]+)\$?(\d+)/i))){this.i+=m[0].length;return ev(m[1].toUpperCase()+m[2],this.st)}
 if((m=s.slice(this.i).match(/^(TRUE|FALSE)/i))){this.i+=m[0].length;return m[0].toUpperCase()==='TRUE'}
 throw 0};
function fmtv(v){if(typeof v==='number')return Math.abs(v)>=1e15?String(v):String(Math.round(v*1e8)/1e8);return String(v)}
function drawSheet(){var h='<table class="sh"><tr><th></th>';for(var c=1;c<=C;c++)h+='<th>'+colLet(c)+'</th>';h+='</tr>';
 for(var r=1;r<=R;r++){h+='<tr><th>'+r+'</th>';for(var c2=1;c2<=C;c2++){var k=colLet(c2)+r,v=ev(k);var isF=typeof raw(k)==='string'&&raw(k)[0]==='=';
  h+='<td data-k="'+k+'" class="'+(sel===k?'sl ':'')+(isF?'fm ':'')+(String(v)[0]==='#'?'er':'')+(typeof v==='number'?' nm':'')+'">'+esc(fmtv(v))+'</td>'}h+='</tr>'}
 $('sheet').innerHTML=h+'</table>';$('sheet').querySelectorAll('td').forEach(function(td){td.onclick=function(){pick(td.dataset.k)}});sugg()}
function pick(k){sel=k;$('fbar').value=raw(k);$('fname').textContent=k;$('fbar').focus();drawSheet();var f=raw(k);WV=true;$('sexp').innerHTML=(typeof f==='string'&&f[0]==='=')?explain(f):'<span class="rl">اكتب رقمًا أو نصًا، أو معادلة تبدأ بـ =</span>';WV=false}
function commit(){if(!sel)return;var v=$('fbar').value;if(v==='')delete G[sel];else G[sel]=v;drawSheet();var f=raw(sel);WV=true;$('sexp').innerHTML=(typeof f==='string'&&f[0]==='=')?explain(f):'';WV=false}
function sugg(){var s='',cols={};
 for(var c=1;c<=C;c++){var n=0,last=0,go=true;for(var r=1;r<=R&&go;r++){var v=ev(colLet(c)+r);if(typeof v==='number'){n++;last=r}else if(n>0)go=false}if(n>=3)cols[c]=[n,last]}
 Object.keys(cols).forEach(function(c){var L=colLet(+c),last=cols[c][1],t=L+(last+1);if(raw(t)==='')s+='<button class="sg" data-t="'+t+'" data-f="=SUM('+L+'1:'+L+last+')">∑ إجمالي العمود '+L+' في '+t+'</button><button class="sg" data-t="'+L+(last+2)+'" data-f="=AVERAGE('+L+'1:'+L+last+')">متوسط '+L+'</button>'});
 $('sugg').innerHTML=s?'<b>اقتراحات ذكية:</b> '+s:'';$('sugg').querySelectorAll('.sg').forEach(function(b){b.onclick=function(){G[b.dataset.t]=b.dataset.f;drawSheet()}})}
function sheetCSV(){var o=[];for(var r=1;r<=R;r++){var row=[];for(var c=1;c<=C;c++){var v=ev(colLet(c)+r);v=v===''?'':fmtv(v);row.push('"'+v.replace(/"/g,'""')+'"')}o.push(row.join(','))}return'﻿'+o.join('\r\n')}
function dl(name,mime,data){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
function loadPaste(txt){G={};txt.split(/\r?\n/).forEach(function(l,r){if(!l.trim()||r>=R)return;l.split(/\t|,/).forEach(function(v,c){if(c<C&&v.trim()!=='')G[colLet(c+1)+(r+1)]=nd(v.trim())})});drawSheet()}
function demo(){G={A1:'المنتج',B1:'الكمية',C1:'السعر',D1:'الإجمالي',A2:'قهوة',B2:'3',C2:'25',D2:'=B2*C2',A3:'شاي',B3:'5',C3:'12',D3:'=B3*C3',A4:'عصير',B4:'2',C4:'18',D4:'=B4*C4',A5:'ماء',B5:'10',C5:'2',D5:'=B5*C5',C6:'الإجمالي',D6:'=SUM(D2:D5)',C7:'ضريبة 15%',D7:'=D6*15%',C8:'الصافي',D8:'=D6+D7',F1:'عدد المنتجات',F2:'=COUNTA(A2:A5)',F3:'أعلى إجمالي',F4:'=MAX(D2:D5)',A10:'اضغط أي خلية لشرح معادلتها'};drawSheet()}
/* ============ 4) Word ============ */
function tafq(n){n=Math.floor(Math.abs(n));if(n===0)return'صفر';var O=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'],T=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'],H=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
 function lt(x){var p=[];if(x>=100){p.push(H[Math.floor(x/100)]);x%=100}if(x>0){if(x<20)p.push(O[x]);else{var u=x%10,t=Math.floor(x/10);p.push(u?O[u]+' و'+T[t]:T[t])}}return p.join(' و')}
 var sc=[[1e9,'مليار','ملياران','مليارات'],[1e6,'مليون','مليونان','ملايين'],[1e3,'ألف','ألفان','آلاف']],out=[];
 sc.forEach(function(s){var q=Math.floor(n/s[0]);if(q>0){n%=s[0];out.push(q===1?s[1]:q===2?s[2]:(q<=10?lt(q)+' '+s[3]:lt(q)+' '+s[1]+'ًا'))}});if(n>0)out.push(lt(n));return out.join(' و')}
function money(v){v=+v;var r=Math.floor(v),h=Math.round((v-r)*100);return tafq(r)+' ريالًا'+(h?' و'+tafq(h).replace(/ون\b/g,'ين')+' هللة':'')+' فقط لا غير'}
function clean(t,o){
 if(o.sp)t=t.replace(/[ \t ]+/g,' ').replace(/ *\n */g,'\n');
 if(o.pu)t=t.replace(/\s+([،؛:.!؟,;?])/g,'$1').replace(/([،؛:.!؟])(?=[^\s\d"»)\]])/g,'$1 ').replace(/,/g,'،').replace(/\?/g,'؟');
 if(o.tk)t=t.replace(/[ً-ْـ]/g,'');
 if(o.di==='ar')t=t.replace(/[٠-٩]/g,function(c){return AD.indexOf(c)});
 if(o.di==='hi')t=t.replace(/[0-9]/g,function(c){return AD[+c]});
 if(o.qu)t=t.replace(/[“”„]/g,'"').replace(/[‘’]/g,"'");
 if(o.bl)t=t.replace(/\n{3,}/g,'\n\n');if(o.tr)t=t.split('\n').map(function(l){return l.trim()}).join('\n').trim();return t}
function mergeRun(){var tpl=$('mt').value,rows=$('md').value.trim().split(/\r?\n/).filter(Boolean).map(function(l){return l.split(/\t|,/).map(function(x){return x.trim()})});
 if(rows.length<2){$('mout').textContent='ألصق الجدول: السطر الأول أسماء الأعمدة.';return[]}var hd=rows[0],docs=[];
 for(var i=1;i<rows.length;i++){var d=tpl.replace(/\{\{\s*([^}]+?)\s*\}\}/g,function(_,e){var m=e.match(/^(تفقيط|تاريخ)\s*:?\s*(.*)$/);if(m){if(m[1]==='تاريخ')return new Date().toLocaleDateString('ar-SA-u-nu-latn');var ci=hd.indexOf(m[2]);return ci>=0?money(nd(rows[i][ci]||0)):''}var ci2=hd.indexOf(e);return ci2>=0?(rows[i][ci2]||''):'{{'+e+'}}'});docs.push(d)}
 $('mout').textContent='تم توليد '+docs.length+' مستندًا. المعاينة الأولى:\n\n'+(docs[0]||'');return docs}
function wordDoc(texts,title){var body=texts.map(function(t,i){return'<div style="'+(i?'page-break-before:always;':'')+'">'+t.split('\n').map(function(l){return'<p style="margin:0 0 8pt">'+(l.trim()?esc(l):'&nbsp;')+'</p>'}).join('')+'</div>'}).join('');
 return'<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>'+esc(title)+'</title><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]--><style>@page{size:A4}body{direction:rtl;font-family:"Sakkal Majalla","Traditional Arabic",Arial;font-size:16pt;line-height:1.6;text-align:right}</style></head><body dir="rtl">'+body+'</body></html>'}
var LET={
 'خطاب رسمي':'بسم الله الرحمن الرحيم\n\nالتاريخ: {{تاريخ}}\n\nسعادة/ {{الاسم}}                                    المحترم\nالسلام عليكم ورحمة الله وبركاته\n\nالموضوع: {{الموضوع}}\n\nأفيدكم بأن {{التفاصيل}}\n\nوتفضلوا بقبول فائق الاحترام والتقدير،\n\n{{المرسل}}',
 'عرض سعر':'عرض سعر\n\nالتاريخ: {{تاريخ}}\nالسادة/ {{الاسم}}\n\nنتشرف بتقديم عرضنا لـ {{البند}} بمبلغ {{المبلغ}} ريال ({{تفقيط:المبلغ}}).\nالعرض ساري لمدة 7 أيام.\n\n{{المرسل}}',
 'استقالة':'التاريخ: {{تاريخ}}\n\nالسادة/ {{الاسم}}\nالسلام عليكم ورحمة الله وبركاته\n\nأتقدّم باستقالتي من منصبي {{البند}} اعتبارًا من تاريخه، شاكرًا لكم الثقة والتعاون.\n\nمقدّمه/ {{المرسل}}',
 'إفادة':'إفادة\n\nتشهد {{المرسل}} بأن/ {{الاسم}} يعمل لديها بوظيفة {{البند}} وبراتب إجمالي {{المبلغ}} ريال ({{تفقيط:المبلغ}}).\nوأعطيت له هذه الإفادة بناءً على طلبه دون مسؤولية.\n\nالتاريخ: {{تاريخ}}'};
function init(){
 if(!$('gout'))return;
 document.querySelectorAll('.tb').forEach(function(b){b.onclick=function(){document.querySelectorAll('.tb').forEach(function(x){x.classList.remove('on')});b.classList.add('on');document.querySelectorAll('.pn').forEach(function(p){p.style.display=p.id===b.dataset.p?'block':'none'})}});
 ['gt','gk','gv','g1','g2'].forEach(function(i){$(i).addEventListener('input',genRender)});
 document.querySelectorAll('.ex1').forEach(function(b){b.onclick=function(){$('gt').value=b.textContent;genRender()}});
 $('et').addEventListener('input',expRender);
 $('fbar').addEventListener('keydown',function(e){if(e.key==='Enter'){commit();e.preventDefault()}});$('fbar').addEventListener('blur',commit);
 $('sdemo').onclick=demo;$('sclr').onclick=function(){G={};sel=null;drawSheet()};$('scsv').onclick=function(){dl('sheet.csv','text/csv;charset=utf-8',sheetCSV())};
 $('spaste').onclick=function(){var t=prompt('ألصق بياناتك من Excel هنا (حتى 12 صفًا و6 أعمدة):');if(t)loadPaste(t)};
 var opts=function(){return{sp:$('c1').checked,pu:$('c2').checked,tk:$('c3').checked,qu:$('c4').checked,bl:$('c5').checked,tr:$('c6').checked,di:$('cd').value}};
 $('cgo').onclick=function(){$('cout').value=clean($('cin').value,opts())};$('ccp').onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText($('cout').value)};
 $('cdoc').onclick=function(){dl('نص-منظف.doc','application/msword',wordDoc([$('cout').value||clean($('cin').value,opts())],'نص'))};
 $('mtpl').onchange=function(){$('mt').value=LET[$('mtpl').value]||''};$('mt').value=LET['خطاب رسمي'];
 $('md').value='الاسم\tالموضوع\tالتفاصيل\tالمرسل\nمحمد العلي\tطلب إجازة\tرغبتي في إجازة لمدة أسبوع\tأحمد سالم\nسارة خالد\tتحديث بيانات\tيرجى تحديث بياناتي\tأحمد سالم';
 $('mgo').onclick=mergeRun;$('mdoc').onclick=function(){var d=mergeRun();if(d.length)dl('مستندات-مدمجة.doc','application/msword',wordDoc(d,'مستندات'))};
 $('tf').addEventListener('input',function(){var v=nd($('tf').value);$('tfo').textContent=v&&!isNaN(+v)?money(v):''});
 demo();genRender();expRender();
}
document.addEventListener('DOMContentLoaded',init);
window.__office={money:money,gen:gen,ev:ev,setG:function(g){G=g},tafq:tafq,explain:explain,problems:problems,clean:clean};
})();
