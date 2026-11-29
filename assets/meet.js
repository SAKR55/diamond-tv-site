(function(){
'use strict';
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var AD='٠١٢٣٤٥٦٧٨٩';function nd(s){return String(s).replace(/[٠-٩]/g,function(c){return AD.indexOf(c)})}
function ld(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function pad(n){return(n<10?'0':'')+n}
function dl(name,mime,data){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)}
/* ===== أنواع الاجتماعات ===== */
var T={
weekly:{n:'اجتماع الفريق الأسبوعي',ic:'👥',dur:45,who:'5–10 أشخاص',why:'مواءمة الفريق على الأولويات وكشف العوائق مبكرًا، لا إلقاء تقارير.',
 ag:[['ترحيب وهدف الاجتماع',5],['مراجعة قرارات ومهام الأسبوع الماضي',10],['مؤشرات الأداء الرئيسية',10],['العوائق وطلبات المساعدة',10],['أولويات الأسبوع القادم',7],['ملخص المهام والمسؤولين',3]],
 prep:['أرسل الأجندة قبل 24 ساعة','حدّث لوحة المهام قبل الاجتماع','كل عضو يكتب عائقه في سطر مسبقًا'],q:['ما أهم 3 أشياء أنجزناها؟','أي مهمة متأخرة ولماذا؟','ما الذي تحتاجه مني؟'],bad:['تحويله لسرد تفاصيل فردية','غياب محضر ومسؤولين','تجاوز الوقت دون قرار'],kpi:['نسبة إنجاز مهام الأسبوع','عدد العوائق المحلولة','الالتزام بالوقت'],out:['قائمة مهام بمسؤول وموعد','عوائق مصنّفة']},
standup:{n:'اجتماع وقوف يومي (Stand-up)',ic:'⏱',dur:15,who:'3–8 أشخاص',why:'تزامن سريع: ماذا أنجزت؟ ماذا سأنجز؟ ما الذي يعيقني؟',
 ag:[['كل عضو: أنجزت أمس',5],['كل عضو: سأنجز اليوم',5],['العوائق (دون حلّها الآن)',4],['ما يحتاج نقاشًا بعد الاجتماع',1]],
 prep:['ثبّت موعدًا ثابتًا','كل عضو يحضّر 3 جمل','وقوف لتقصير الوقت'],q:['هل لديك ما يمنعك؟','هل تعتمد على أحد؟'],bad:['البدء بنقاشات تقنية طويلة','التحوّل إلى تقرير للمدير','غياب التكرار الثابت'],kpi:['المدة ≤ 15 دقيقة','عدد العوائق المعالجة خلال 24 ساعة'],out:['عوائق مسجّلة','قائمة نقاشات جانبية']},
client:{n:'اجتماع عميل / مبيعات',ic:'🤝',dur:45,who:'2–5 أشخاص',why:'فهم حاجة العميل بعمق وبناء الثقة وتحديد الخطوة التالية بوضوح.',
 ag:[['بناء العلاقة والتعريف المختصر',5],['اكتشاف الاحتياج والمشكلة (استمع 70%)',15],['عرض الحل المرتبط بالمشكلة',12],['الاعتراضات والأسئلة',8],['الاتفاق على الخطوة التالية وموعدها',5]],
 prep:['ابحث عن العميل ومنافسيه','جهّز 3 أسئلة اكتشاف','جهّز عرضًا قصيرًا وأمثلة','حدّد هدفًا واحدًا للاجتماع'],q:['ما أكبر تحدٍّ لديكم الآن؟','كيف تحلّونه اليوم وكم يكلّفكم؟','من يشارك في قرار الشراء؟','ما معيار نجاح المشروع؟','متى تحتاجون النتيجة؟'],bad:['الحديث عن المنتج قبل فهم المشكلة','عدم تحديد موعد للخطوة التالية','تجاهل صاحب القرار الحقيقي'],kpi:['اتفاق على خطوة تالية بتاريخ','عدد الاحتياجات الموثّقة','تحويل إلى عرض سعر'],out:['ملخص احتياجات العميل','عرض سعر/موعد متابعة']},
kickoff:{n:'اجتماع إطلاق مشروع (Kickoff)',ic:'🚀',dur:90,who:'كل أصحاب المصلحة',why:'توحيد الفهم: الهدف والنطاق والأدوار والجدول وطريقة التواصل.',
 ag:[['الهدف وسبب المشروع',10],['النطاق: ما يدخل وما لا يدخل',20],['الأدوار والمسؤوليات (RACI)',15],['الجدول والمراحل الرئيسية',15],['المخاطر والافتراضات',15],['أسلوب التواصل والاجتماعات',10],['الأسئلة والخطوات التالية',5]],
 prep:['وثيقة نطاق مختصرة','خطة زمنية أولية','قائمة أصحاب المصلحة'],q:['ما معيار نجاح المشروع؟','من يوافق على التغييرات؟','ما أكبر خطر برأيكم؟','ما الميزانية والموعد غير القابل للتغيير؟'],bad:['نطاق غامض','غياب صاحب القرار','عدم الاتفاق على قنوات التواصل'],kpi:['وثيقة نطاق موقّعة','جدول متفق عليه','مسؤول لكل مرحلة'],out:['ميثاق المشروع','سجل المخاطر','خطة التواصل']},
brainstorm:{n:'عصف ذهني',ic:'💡',dur:60,who:'4–8 أشخاص',why:'توليد أكبر عدد من الأفكار ثم اختيار الأفضل بمعيار واضح.',
 ag:[['صياغة السؤال/التحدي',5],['توليد أفكار فردي صامت',10],['مشاركة الأفكار دون نقد',15],['تجميع وتصنيف',10],['تصويت بالنقاط على 3 أفكار',10],['اختيار الفكرة ومالكها',10]],
 prep:['سؤال واحد واضح (كيف يمكننا…؟)','أوراق/لوحة بيضاء','قاعدة: لا نقد في مرحلة التوليد'],q:['ما الفكرة المجنونة؟','ماذا لو لم نملك قيودًا؟','كيف يحلّ غيرنا هذه المشكلة؟'],bad:['نقد الأفكار مبكرًا','هيمنة صوت واحد','ختام بلا قرار ومسؤول'],kpi:['عدد الأفكار','3 أفكار مرشحة','فكرة بمسؤول وموعد'],out:['قائمة أفكار مصنفة','فكرة مختارة وخطوة أولى']},
retro:{n:'مراجعة وتعلّم (Retrospective)',ic:'🔄',dur:60,who:'الفريق فقط',why:'التعلّم من الفترة الماضية وتحسين طريقة العمل بقرارات عملية.',
 ag:[['ما الذي سار جيدًا؟',10],['ما الذي لم يسِر جيدًا؟',15],['الأسباب الجذرية (لماذا 5 مرات)',15],['تحسينات مقترحة',10],['اختيار 2–3 تحسينات بمسؤول',10]],
 prep:['بيانات الفترة الماضية','بيئة آمنة دون لوم','لوحة 3 أعمدة'],q:['ما الذي أبطأنا؟','ما الذي يجب أن نتوقف عنه؟','ما الذي نكرره؟'],bad:['لوم الأفراد','قائمة طويلة بلا تنفيذ','عدم متابعة تحسينات المرة السابقة'],kpi:['عدد التحسينات المنفّذة','رضا الفريق'],out:['تحسينات بمسؤولين','دروس مستفادة']},
oneone:{n:'اجتماع 1:1 (مدير وموظف)',ic:'🧑‍🤝‍🧑',dur:30,who:'شخصان',why:'بناء الثقة، دعم التطوّر، وكشف المشكلات قبل تضخّمها. الاجتماع للموظف لا للمدير.',
 ag:[['كيف حالك وكيف يسير عملك؟',5],['أولويات وعوائق الموظف',10],['تغذية راجعة متبادلة',8],['التطوّر المهني والأهداف',5],['خطوات الأسبوع القادم',2]],
 prep:['موعد ثابت لا يُلغى','الموظف يضع الأجندة','المدير يدوّن ويتابع'],q:['ما الذي يشغل بالك؟','هل أوضّح لك الأولويات؟','ما الذي أستطيع فعله لأدعمك؟','ما مهارة تريد تطويرها؟'],bad:['تحويله لمراجعة مهام فقط','إلغاؤه عند الضغط','عدم متابعة ما اتُّفق عليه'],kpi:['انتظام الاجتماعات','عدد التعهدات المنفّذة'],out:['ملاحظات تطوّر','تعهدات متبادلة']},
interview:{n:'مقابلة توظيف',ic:'🎯',dur:60,who:'مرشّح + 2 مقيّمين',why:'تقييم الكفاءة والملاءمة بأسئلة موحّدة ومعيار تقييم واضح.',
 ag:[['ترحيب وتعريف بالوظيفة والشركة',5],['خبرات المرشح وأمثلة سلوكية',20],['أسئلة فنية/حالة عملية',20],['أسئلة المرشح',10],['الخطوات التالية ومدة الرد',5]],
 prep:['مصفوفة تقييم 1–5','أسئلة موحّدة لكل المرشحين','قراءة السيرة قبل المقابلة'],q:['حدثني عن موقف حللت فيه مشكلة صعبة','ما إنجازك الذي تفخر به ولماذا؟','كيف تتعامل مع الضغط والمواعيد؟','لماذا تريد هذه الوظيفة؟'],bad:['أسئلة تمييزية أو شخصية','قرار مبني على الانطباع','عدم إبلاغ المرشح بالنتيجة'],kpi:['اتفاق المقيّمين','وقت إغلاق التوظيف'],out:['تقييم مكتوب','قرار: قبول/رفض/مقابلة ثانية']},
board:{n:'اجتماع لجنة/مجلس إدارة',ic:'🏛',dur:120,who:'الأعضاء + أمين السر',why:'اتخاذ قرارات رسمية موثّقة بنصاب وتصويت.',
 ag:[['التحقق من النصاب وافتتاح الجلسة',5],['اعتماد محضر الجلسة السابقة',10],['متابعة القرارات السابقة',15],['التقارير المالية والتشغيلية',30],['بنود القرار (نقاش وتصويت)',45],['ما يستجد من أعمال',10],['ملخص القرارات وموعد الجلسة القادمة',5]],
 prep:['ملف الاجتماع قبل 3–5 أيام','أمين سر لتوثيق التصويت','مسودات القرارات جاهزة'],q:['هل اكتمل النصاب؟','ما أثر القرار المالي والنظامي؟','من المسؤول عن التنفيذ ومتى؟'],bad:['وصول الملف متأخرًا','قرارات بلا صياغة نهائية','محضر غير موقّع'],kpi:['اعتماد المحضر في الجلسة التالية','نسبة تنفيذ القرارات'],out:['محضر موقّع','سجل قرارات وتصويت']},
crisis:{n:'اجتماع أزمة/طوارئ',ic:'🚨',dur:30,who:'من يملكون القرار والتنفيذ فقط',why:'احتواء الأزمة بسرعة: وضوح الوضع، قرار، توزيع مهام، إيقاع تحديثات.',
 ag:[['الوضع الراهن بالحقائق',5],['الأثر والمخاطر',5],['الخيارات والقرار',10],['توزيع المهام الفوري بمسؤول ووقت',7],['موعد التحديث القادم',3]],
 prep:['قائد واحد للقرار','قناة اتصال واحدة','شخص لتوثيق الأحداث بالوقت'],q:['ماذا نعرف يقينًا وماذا نفترض؟','ما أسوأ سيناريو؟','من يتحدث مع العملاء/الجهات؟'],bad:['البحث عن مذنب قبل الحل','تعدد قرارات متضاربة','غياب التواصل الخارجي'],kpi:['زمن الاحتواء','زمن أول تحديث'],out:['سجل أحداث','خطة عمل + تحديثات دورية']},
review:{n:'مراجعة مشروع / أداء ربع سنوي',ic:'📈',dur:75,who:'الفريق + الإدارة',why:'قياس التقدّم مقابل الأهداف وتعديل الخطة.',
 ag:[['الأهداف ومؤشراتها (مخطط مقابل فعلي)',15],['الإنجازات',10],['الانحرافات وأسبابها',15],['المخاطر والموارد',10],['قرارات التعديل',15],['الأولويات القادمة',10]],
 prep:['لوحة أرقام واحدة','الانحرافات مع تفسير','مقترحات حلول لا مشكلات فقط'],q:['أين نحن من الهدف؟','ما سبب الانحراف؟','ما القرار المطلوب من الإدارة؟'],bad:['عرض أرقام بلا تفسير','تعديل الأهداف دون سبب','غياب قرار'],kpi:['نسبة تحقق الأهداف','عدد القرارات المنفذة'],out:['تقرير مراجعة','خطة معدّلة']}
};
var cur='weekly',agendaItems=[];
function fmtMin(m){return m+' د'}
function planBuild(){
 var t=T[cur],total=+$('pdur').value||t.dur,sum=t.ag.reduce(function(a,b){return a+b[1]},0);
 agendaItems=t.ag.map(function(a){return{n:a[0],m:Math.max(1,Math.round(a[1]*total/sum))}});
 var diff=total-agendaItems.reduce(function(a,b){return a+b.m},0);agendaItems[agendaItems.length-1].m+=diff;
 renderPlan()}
function renderPlan(){
 var t=T[cur],start=$('pstart').value||'10:00',p=start.split(':'),mins=(+p[0])*60+(+p[1]),h='';
 h+='<div class="mc"><h3>'+t.ic+' '+t.n+'</h3><p><b>الغرض:</b> '+esc(t.why)+'</p><p><b>الحضور المثالي:</b> '+t.who+' · <b>المدة المقترحة:</b> '+t.dur+' دقيقة</p></div>';
 h+='<h4>الأجندة الزمنية</h4><table class="mt"><tr><th>الوقت</th><th>البند</th><th>الدقائق</th></tr>';
 agendaItems.forEach(function(a,i){var s=mins;mins+=a.m;h+='<tr><td dir="ltr">'+pad(Math.floor(s/60)%24)+':'+pad(s%60)+'–'+pad(Math.floor(mins/60)%24)+':'+pad(mins%60)+'</td><td><input class="mi" data-i="'+i+'" value="'+esc(a.n)+'"></td><td><input class="mm" data-i="'+i+'" type="number" min="1" value="'+a.m+'" style="width:60px"></td></tr>'});
 h+='</table><p class="mn">عدّل أي بند أو وقته، وتتحدث الأوقات تلقائيًا.</p>';
 var L=function(tt,a){return'<div class="mb"><h4>'+tt+'</h4><ul>'+a.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul></div>'};
 h+='<div class="mg">'+L('✅ تجهيزات قبل الاجتماع',t.prep)+L('❓ أسئلة تفتح النقاش',t.q)+L('⚠️ أخطاء شائعة',t.bad)+L('📏 كيف تقيس النجاح',t.kpi)+L('📦 المخرجات المطلوبة',t.out)+L('🎭 الأدوار',['المُيسّر: يدير الأجندة والوقت','كاتب المحضر: يدوّن القرارات والمهام','ضابط الوقت: ينبّه عند تجاوز البند','الحضور: يجهّزون مداخلاتهم مسبقًا'])+'</div>';
 if(new Date($('pdate').value+'T00:00:00').getDay()===5&&mins-0>0){var st=(+p[0])*60+(+p[1]);if(st<13*60+30&&mins>11*60+30)h+='<div class="wn">⚠️ الموعد يتقاطع مع وقت صلاة الجمعة التقريبي (11:30–13:30). اختر وقتًا آخر.</div>'}
 $('pout').innerHTML=h;
 $('pout').querySelectorAll('.mi').forEach(function(e){e.oninput=function(){agendaItems[+e.dataset.i].n=e.value}});
 $('pout').querySelectorAll('.mm').forEach(function(e){e.onchange=function(){agendaItems[+e.dataset.i].m=Math.max(1,+e.value||1);renderPlan()}})}
function planText(){var t=T[cur],start=$('pstart').value||'10:00',p=start.split(':'),mins=(+p[0])*60+(+p[1]);
 var s=t.n+'\nالتاريخ: '+($('pdate').value||'')+'  الساعة: '+start+'\nالمكان/الرابط: '+($('ploc').value||'—')+'\nالغرض: '+t.why+'\n\nالأجندة:\n';
 agendaItems.forEach(function(a,i){var st=mins;mins+=a.m;s+=(i+1)+'. '+pad(Math.floor(st/60)%24)+':'+pad(st%60)+' — '+a.n+' ('+a.m+' د)\n'});
 s+='\nالتجهيزات:\n'+t.prep.map(function(x){return'- '+x}).join('\n')+'\n\nالمخرجات المطلوبة:\n'+t.out.map(function(x){return'- '+x}).join('\n');return s}
/* ===== ICS ===== */
function icsDate(d){return d.getUTCFullYear()+pad(d.getUTCMonth()+1)+pad(d.getUTCDate())+'T'+pad(d.getUTCHours())+pad(d.getUTCMinutes())+'00Z'}
function icsEsc(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,function(c){return'\\'+c})}
function vevent(it){var s=new Date(it.date+'T'+it.time+':00'),e=new Date(s.getTime()+(it.dur||30)*60000);
 var o=['BEGIN:VEVENT','UID:'+it.id+'@diamond-tv.shop','DTSTAMP:'+icsDate(new Date()),'DTSTART:'+icsDate(s),'DTEND:'+icsDate(e),'SUMMARY:'+icsEsc((it.kind==='task'?'✅ ':'👥 ')+it.title),'DESCRIPTION:'+icsEsc(it.notes)];
 if(it.loc)o.push('LOCATION:'+icsEsc(it.loc));
 [it.rem,1440].forEach(function(r,i){if(i===1&&!it.dayBefore)return;if(r>=0&&r!=='')o.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc(it.title),'TRIGGER:-PT'+(+r)+'M','END:VALARM')});o.push('END:VEVENT');return o.join('\r\n')}
function icsFile(items){return'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//DIAMOND HUB//Meetings//AR\r\nCALSCALE:GREGORIAN\r\n'+items.map(vevent).join('\r\n')+'\r\nEND:VCALENDAR'}
function gcal(it){var s=new Date(it.date+'T'+it.time+':00'),e=new Date(s.getTime()+(it.dur||30)*60000);return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(it.title)+'&dates='+icsDate(s)+'/'+icsDate(e)+'&details='+encodeURIComponent(it.notes||'')+'&location='+encodeURIComponent(it.loc||'')}
/* ===== الجدول والتنبيهات ===== */
var LS='dh_sched',items=[],fired={};
function load(){try{items=JSON.parse(localStorage.getItem(LS)||'[]')}catch(e){items=[]}try{fired=JSON.parse(localStorage.getItem(LS+'_f')||'{}')}catch(e){fired={}}}
function save(){try{localStorage.setItem(LS,JSON.stringify(items));localStorage.setItem(LS+'_f',JSON.stringify(fired))}catch(e){}}
function startOf(it){return new Date(it.date+'T'+it.time+':00')}
function conflicts(it){return items.filter(function(o){if(o.id===it.id||o.done||o.kind!=='meeting'||it.kind!=='meeting')return false;var a=startOf(it).getTime(),b=a+(it.dur||30)*6e4,c=startOf(o).getTime(),d=c+(o.dur||30)*6e4;return a<d&&c<b})}
var DAYS=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
function dayLabel(d){var t=new Date();t.setHours(0,0,0,0);var x=new Date(d+'T00:00:00'),diff=Math.round((x-t)/864e5);var n=diff===0?'اليوم':diff===1?'غدًا':diff===-1?'أمس':DAYS[x.getDay()];return n+' · '+DAYS[x.getDay()]+' '+d}
function renderSched(){
 var now=Date.now(),act=items.filter(function(i){return!i.done}).sort(function(a,b){return startOf(a)-startOf(b)}),dn=items.filter(function(i){return i.done}),h='',grp='';
 var late=act.filter(function(i){return startOf(i).getTime()+(i.dur||0)*6e4<now}).length;
 $('sstat').innerHTML='<span class="bd">القادم: '+(act.length-late)+'</span><span class="bd" style="background:#fee2e2;color:#991b1b">متأخر: '+late+'</span><span class="bd" style="background:#dcfce7;color:#166534">منجز: '+dn.length+'</span>';
 act.concat(dn).forEach(function(i){
  if(i.date!==grp&&!i.done){grp=i.date;h+='<h4 class="dg">'+dayLabel(i.date)+'</h4>'}
  if(i.done&&grp!=='done'){grp='done';h+='<h4 class="dg">✔ المنجز</h4>'}
  var s=startOf(i),over=!i.done&&s.getTime()+(i.dur||0)*6e4<now,cf=conflicts(i),wn=[];
  if(cf.length)wn.push('⚠️ يتعارض مع: '+cf.map(function(c){return c.title}).join('، '));
  if(s.getDay()===5&&i.kind==='meeting'){var mm=s.getHours()*60+s.getMinutes();if(mm<13*60+30&&mm+(i.dur||30)>11*60+30)wn.push('🕌 يتقاطع مع وقت صلاة الجمعة')}
  h+='<div class="si'+(over?' ov':'')+(i.done?' dn':'')+'"><label><input type="checkbox" data-d="'+i.id+'"'+(i.done?' checked':'')+'> <b>'+(i.kind==='task'?'✅':'👥')+' '+esc(i.title)+'</b></label><span class="tm" dir="ltr">'+i.time+(i.kind==='meeting'?' · '+i.dur+'د':'')+'</span>'+(i.loc?'<div class="mn">📍 '+esc(i.loc)+'</div>':'')+(i.notes?'<div class="mn">'+esc(i.notes)+'</div>':'')+(wn.length?'<div class="wn">'+wn.map(esc).join('<br>')+'</div>':'')+'<div class="ac"><a class="cp" target="_blank" rel="noopener" href="'+gcal(i)+'">Google Calendar</a><button class="cp" data-i="'+i.id+'">.ics</button><button class="cp" data-x="'+i.id+'">حذف</button></div></div>'});
 $('slist').innerHTML=h||'<p class="mn">لا عناصر بعد. أضف أول مهمة أو اجتماع بالأعلى.</p>';
 $('slist').querySelectorAll('[data-d]').forEach(function(c){c.onchange=function(){items.forEach(function(i){if(i.id==c.dataset.d)i.done=c.checked});save();renderSched()}});
 $('slist').querySelectorAll('[data-x]').forEach(function(b){b.onclick=function(){items=items.filter(function(i){return i.id!==b.dataset.x});save();renderSched()}});
 $('slist').querySelectorAll('[data-i]').forEach(function(b){b.onclick=function(){var it=items.filter(function(i){return i.id===b.dataset.i})[0];dl('event.ics','text/calendar',icsFile([it]))}})}
function addItem(o){o.id=String(Date.now())+Math.floor(Math.random()*1000);items.push(o);save();renderSched()}
function toast(msg){var d=document.createElement('div');d.className='toast';d.textContent=msg;document.body.appendChild(d);setTimeout(function(){d.remove()},12000);d.onclick=function(){d.remove()}}
function beep(){try{var a=new(window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.15;o.start();setTimeout(function(){o.frequency.value=1175},180);setTimeout(function(){o.stop();a.close()},420)}catch(e){}}
function alertNow(it,lead){var msg=(it.kind==='task'?'مهمة: ':'اجتماع: ')+it.title+(lead>0?' — بعد '+lead+' دقيقة':' — الآن');toast('🔔 '+msg);beep();if('Notification' in window&&Notification.permission==='granted'){try{new Notification('DIAMOND HUB',{body:msg,icon:'/assets/icon.svg'})}catch(e){}}if(navigator.vibrate)navigator.vibrate([200,100,200])}
function tick(){var now=Date.now(),ch=false;items.forEach(function(it){if(it.done)return;var st=startOf(it).getTime(),lead=+it.rem;if(isNaN(st))return;
 var k1=it.id+'r',k2=it.id+'n';if(lead>0&&!fired[k1]&&now>=st-lead*6e4&&now<st){fired[k1]=1;ch=true;alertNow(it,lead)}
 if(!fired[k2]&&now>=st&&now<st+5*6e4){fired[k2]=1;ch=true;alertNow(it,0)}});if(ch)save();$('clk')&&($('clk').textContent=new Date().toLocaleTimeString('ar-SA-u-nu-latn'))}
/* ===== المناطق الزمنية ===== */
var Z=[['الرياض','Asia/Riyadh'],['القاهرة','Africa/Cairo'],['دبي','Asia/Dubai'],['الكويت','Asia/Kuwait'],['عمّان','Asia/Amman'],['بيروت','Asia/Beirut'],['الدار البيضاء','Africa/Casablanca'],['إسطنبول','Europe/Istanbul'],['لندن','Europe/London'],['باريس','Europe/Paris'],['نيويورك','America/New_York'],['لوس أنجلوس','America/Los_Angeles'],['تورنتو','America/Toronto'],['كوالالمبور','Asia/Kuala_Lumpur'],['كراتشي','Asia/Karachi'],['دلهي','Asia/Kolkata'],['سيدني','Australia/Sydney']];
function hourIn(zone,date){return +new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'numeric',hour12:false}).format(date)%24}
function renderZones(){var sel=[1,2,3].map(function(i){return $('z'+i).value}).filter(Boolean),day=new Date(($('zdate').value||ld(new Date()))+'T00:00:00Z'),ws=+$('zws').value,we=+$('zwe').value;
 var h='<div class="zg"><div></div>';for(var x=0;x<24;x++)h+='<div class="zh">'+x+'</div>';h+='</div>';var best=[];
 var rows=sel.map(function(z){return{z:z,n:Z.filter(function(q){return q[1]===z})[0][0]}});
 for(var u=0;u<24;u++){var d=new Date(day.getTime()+u*36e5),ok=rows.length>0&&rows.every(function(r){var hh=hourIn(r.z,d);return hh>=ws&&hh<we});if(ok)best.push(u)}
 rows.forEach(function(r,ri){h+='<div class="zg"><div class="zn">'+r.n+'</div>';for(var u2=0;u2<24;u2++){var d2=new Date(day.getTime()+u2*36e5),hh=hourIn(r.z,d2),inw=hh>=ws&&hh<we,ok=best.indexOf(u2)>=0;h+='<div class="zc'+(inw?' w':'')+(ok?' b':'')+'" title="'+hh+':00">'+hh+'</div>'}h+='</div>'});
 var txt;
 if(rows.length<2)txt='اختر مدينتين على الأقل.';else if(!best.length)txt='لا توجد ساعة عمل مشتركة في هذا اليوم ضمن ساعات العمل المحددة. وسّع ساعات العمل أو اقبل وقتًا خارج الدوام لأحدهم.';
 else{var d3=new Date(day.getTime()+best[0]*36e5);txt='✅ أفضل نافذة مشتركة: '+best.length+(best.length>2&&best.length<11?' ساعات.':' ساعة.')+' ابدأ من: '+rows.map(function(r){return r.n+' '+pad(hourIn(r.z,d3))+':00'}).join(' · ')}
 $('zout').innerHTML=h+'<p><b>'+txt+'</b></p><p class="mn">الصف الملوّن = ساعات العمل لكل مدينة، والأخضر = ساعة مناسبة للجميع. يراعي التوقيت الصيفي تلقائيًا.</p>'}
/* ===== المحضر ===== */
function parseNotes(t){t=nd(t);var L=t.split(/\r?\n/).map(function(l){return l.trim()}).filter(Boolean),act=[],dec=[],qs=[],oth=[];
 L.forEach(function(l){var c=l.replace(/^[-•*\d.\)\s]+/,'');
  if(/(قرر|تقرر|اعتُمد|اعتمد|تمت الموافقة|وافق|تم الاتفاق|اتفقنا)/.test(c))dec.push(c);
  else if(/\?|؟|^(هل|كيف|متى|لماذا|ماذا)\s/.test(c))qs.push(c);
  else if(/(يتولى|مسؤول|على\s+\S+\s+(أن|ان)|سي[ُ]?قوم|يقوم|ستقوم|سيرسل|يرسل|يجهّز|يجهز|يرفع|يتابع|مهمة|قبل\s|بحلول|خلال\s+\d|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|غدًا|غدا|الأسبوع القادم)/.test(c)){
   var ow=(c.match(/(?:يتولى|مسؤول(?:ية)?|على|إلى|الأخ|الأخت|الأستاذ|م\.|أ\.)\s*:?\s*([^\s،:]+)/)||[])[1]||'',dd=(c.match(/(?:قبل|بحلول|يوم|خلال)\s+([^،.\n]+)/)||c.match(/(غدًا|غدا|الأسبوع القادم|الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس)/)||[])[1]||'';
   act.push({t:c,o:ow,d:dd.trim()})}else oth.push(c)});return{act:act,dec:dec,qs:qs,oth:oth}}
var PN=null;
function renderNotes(){PN=parseNotes($('nin').value);var h='';
 h+='<h4>🎯 المهام ('+PN.act.length+')</h4>'+(PN.act.length?'<table class="mt"><tr><th>المهمة</th><th>المسؤول</th><th>الموعد</th><th></th></tr>'+PN.act.map(function(a,i){return'<tr><td>'+esc(a.t)+'</td><td>'+esc(a.o)+'</td><td>'+esc(a.d)+'</td><td><button class="cp" data-a="'+i+'">أضف للجدول</button></td></tr>'}).join('')+'</table>':'<p class="mn">لم أجد مهامًا. استخدم صيغًا مثل «يتولى أحمد إرسال العرض قبل الخميس».</p>');
 h+='<h4>✅ القرارات ('+PN.dec.length+')</h4><ul>'+PN.dec.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul><h4>❓ أسئلة مفتوحة ('+PN.qs.length+')</h4><ul>'+PN.qs.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul><h4>📌 نقاط أخرى</h4><ul>'+PN.oth.map(function(x){return'<li>'+esc(x)+'</li>'}).join('')+'</ul>';
 $('nout').innerHTML=h;$('nout').querySelectorAll('[data-a]').forEach(function(b){b.onclick=function(){var a=PN.act[+b.dataset.a],d=new Date();d.setDate(d.getDate()+1);addItem({kind:'task',title:a.t+(a.o?' ('+a.o+')':''),date:ld(d),time:'09:00',dur:30,rem:30,notes:a.d?'الموعد: '+a.d:'',loc:''});b.textContent='أُضيفت ✓';toast('أُضيفت إلى الجدول (غدًا 9:00) — عدّل موعدها من تبويب الجدول')}})}
function noteDoc(){if(!PN)renderNotes();var s=($('ntitle').value||'محضر اجتماع')+'\nالتاريخ: '+new Date().toLocaleDateString('ar-SA-u-nu-latn')+'\n\nالقرارات:\n'+PN.dec.map(function(x){return'- '+x}).join('\n')+'\n\nالمهام:\n'+PN.act.map(function(a){return'- '+a.t+(a.o?' | المسؤول: '+a.o:'')+(a.d?' | الموعد: '+a.d:'')}).join('\n')+'\n\nأسئلة مفتوحة:\n'+PN.qs.map(function(x){return'- '+x}).join('\n')+'\n\nنقاط أخرى:\n'+PN.oth.map(function(x){return'- '+x}).join('\n');return s}
function wordDoc(text,title){return'<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>body{direction:rtl;font-family:"Sakkal Majalla",Arial;font-size:16pt;text-align:right}</style></head><body dir="rtl">'+text.split('\n').map(function(l){return'<p style="margin:0 0 6pt">'+(l.trim()?esc(l):'&nbsp;')+'</p>'}).join('')+'</body></html>'}
/* ===== التكلفة ===== */
var ct=null,cs=0;
function costRate(){var n=+$('cn').value||0,sal=+$('cs').value||0;return n*(sal/22/8)/3600}
function costTick(){cs++;$('ccost').textContent=(costRate()*cs).toFixed(2)+' ريال';$('ctime').textContent=pad(Math.floor(cs/60))+':'+pad(cs%60)}
function costStatic(){var n=+$('cn').value||0,m=+$('cm').value||0;var c=costRate()*m*60;$('cstat').textContent='تكلفة اجتماع '+m+' دقيقة بـ '+n+' أشخاص: '+c.toFixed(0)+' ريال'+(m>0?' — وإذا تكرر أسبوعيًا فتكلفته السنوية '+(c*48).toFixed(0)+' ريال':'')}
/* ===== init ===== */
function init(){
 document.querySelectorAll('.tb').forEach(function(b){b.onclick=function(){document.querySelectorAll('.tb').forEach(function(x){x.classList.remove('on')});b.classList.add('on');document.querySelectorAll('.pn').forEach(function(p){p.style.display=p.id===b.dataset.p?'block':'none'})}});
 var ts='';Object.keys(T).forEach(function(k){ts+='<button class="tp'+(k===cur?' on':'')+'" data-k="'+k+'">'+T[k].ic+' '+T[k].n+'</button>'});$('ptypes').innerHTML=ts;
 $('ptypes').querySelectorAll('.tp').forEach(function(b){b.onclick=function(){cur=b.dataset.k;$('ptypes').querySelectorAll('.tp').forEach(function(x){x.classList.toggle('on',x===b)});$('pdur').value=T[cur].dur;planBuild()}});
 var tm=new Date();tm.setDate(tm.getDate()+1);var ds=ld(tm);$('pdate').value=ds;$('pstart').value='10:00';$('pdur').value=T[cur].dur;
 ['pdur','pstart','pdate'].forEach(function(i){$(i).addEventListener('change',planBuild)});planBuild();
 $('pdoc').onclick=function(){dl('أجندة-اجتماع.doc','application/msword',wordDoc(planText(),T[cur].n))};
 $('pcopy').onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(planText());toast('نُسخت الأجندة — الصقها في واتساب أو البريد')};
 $('pics').onclick=function(){dl('meeting.ics','text/calendar',icsFile([{id:'p'+Date.now(),kind:'meeting',title:T[cur].n,date:$('pdate').value,time:$('pstart').value,dur:+$('pdur').value,rem:15,notes:planText(),loc:$('ploc').value}]))};
 $('padd').onclick=function(){addItem({kind:'meeting',title:T[cur].n,date:$('pdate').value,time:$('pstart').value,dur:+$('pdur').value||T[cur].dur,rem:15,notes:'',loc:$('ploc').value});toast('أُضيف إلى جدولك مع تنبيه قبل 15 دقيقة')};
 load();$('sdate').value=ds;
 $('sadd').onclick=function(){var t=$('stitle').value.trim();if(!t||!$('sdate').value){toast('اكتب العنوان والتاريخ');return}addItem({kind:$('skind').value,title:t,date:$('sdate').value,time:$('stime').value||'09:00',dur:+$('sdur').value||30,rem:+$('srem').value,notes:$('snotes').value,loc:$('sloc').value});$('stitle').value='';$('snotes').value=''};
 $('sall').onclick=function(){var a=items.filter(function(i){return!i.done});if(!a.length){toast('لا عناصر للتصدير');return}dl('جدولي.ics','text/calendar',icsFile(a))};
 $('snot').onclick=function(){if(!('Notification' in window)){toast('متصفحك لا يدعم إشعارات النظام، وسنكتفي بتنبيه داخل الصفحة والصوت');return}Notification.requestPermission().then(function(p){toast(p==='granted'?'فُعّلت إشعارات النظام ✔':'لم تُفعّل الإشعارات؛ سيبقى التنبيه داخل الصفحة والصوت')})};
 $('scsv').onclick=function(){var r=['"النوع","العنوان","التاريخ","الوقت","المدة","المكان","الحالة"'];items.slice().sort(function(a,b){return startOf(a)-startOf(b)}).forEach(function(i){r.push([i.kind==='task'?'مهمة':'اجتماع',i.title,i.date,i.time,i.dur,i.loc||'',i.done?'منجز':'قائم'].map(function(x){return'"'+String(x).replace(/"/g,'""')+'"'}).join(','))});dl('جدول-المهام-والاجتماعات.csv','text/csv;charset=utf-8','\ufeff'+r.join('\r\n'))};
 $('stest').onclick=function(){alertNow({kind:'meeting',title:'تنبيه تجريبي'},0)};
 renderSched();tick();setInterval(tick,15000);setInterval(renderSched,60000);
 var zo=Z.map(function(z){return'<option value="'+z[1]+'">'+z[0]+'</option>'}).join('');[1,2,3].forEach(function(i){$('z'+i).innerHTML=(i===3?'<option value="">— بدون —</option>':'')+zo;$('z'+i).addEventListener('change',renderZones)});
 $('z1').value='Asia/Riyadh';$('z2').value='Europe/London';$('z3').value='';$('zdate').value=ds;$('zws').value=9;$('zwe').value=17;['zdate','zws','zwe'].forEach(function(i){$(i).addEventListener('change',renderZones)});renderZones();
 $('nin').value='اتفقنا على إطلاق الحملة الأسبوع القادم.\nتقرر اعتماد ميزانية 20 ألف ريال.\nيتولى أحمد إرسال عرض السعر قبل الخميس.\nسارة مسؤولة عن تجهيز التصاميم خلال 3 أيام.\nهل نحتاج مورّدًا إضافيًا للطباعة؟\nالاجتماع القادم بعد أسبوعين.';
 $('ngo').onclick=renderNotes;$('ndoc').onclick=function(){dl('محضر-اجتماع.doc','application/msword',wordDoc(noteDoc(),'محضر'))};$('ncopy').onclick=function(){if(navigator.clipboard)navigator.clipboard.writeText(noteDoc());toast('نُسخ المحضر')};renderNotes();
 ['cn','cs','cm'].forEach(function(i){$(i).addEventListener('input',costStatic)});costStatic();
 $('cgo').onclick=function(){if(ct){clearInterval(ct);ct=null;$('cgo').textContent='▶ ابدأ العدّاد';return}ct=setInterval(costTick,1000);$('cgo').textContent='⏸ إيقاف'};$('crs').onclick=function(){cs=0;costTick()};
}
document.addEventListener('DOMContentLoaded',init);
window.__meet={parseNotes:parseNotes,icsFile:icsFile};
})();
