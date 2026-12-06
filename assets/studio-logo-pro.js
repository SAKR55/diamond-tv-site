/* DIAMOND HUB — محرر الشعار الاحترافي: تحكم بطبقات الشعار والخامات والتصدير */
(function(){
  var SD=window.SD,Studio=window.Studio;
  if(!SD||!Studio||!SD.tabFn||!SD.tabFn.logo){return setTimeout(arguments.callee,120)}
  var old=SD.tabFn.logo,groupIds=[],targetId='';
  function $(s,r){return(r||document).querySelector(s)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var mats=[
    {id:'gold',name:'ذهب مصقول',a:'#fff0a8',b:'#b7791f',s:'#8a5a13',sh:'rgba(120,73,0,.36)',ang:90},
    {id:'silver',name:'فضة كروم',a:'#ffffff',b:'#64748b',s:'#475569',sh:'rgba(15,23,42,.25)',ang:90},
    {id:'copper',name:'نحاس',a:'#ffd1a3',b:'#9a3412',s:'#7c2d12',sh:'rgba(124,45,18,.28)',ang:90},
    {id:'emerald',name:'زمرد',a:'#bbf7d0',b:'#047857',s:'#065f46',sh:'rgba(6,95,70,.25)',ang:135},
    {id:'sapphire',name:'ياقوت أزرق',a:'#bfdbfe',b:'#1d4ed8',s:'#1e3a8a',sh:'rgba(30,58,138,.3)',ang:135},
    {id:'glass',name:'زجاج شفاف',a:'rgba(255,255,255,.72)',b:'rgba(125,211,252,.22)',s:'#ffffff',sh:'rgba(30,64,175,.25)',ang:135},
    {id:'neon',name:'نيون مضيء',a:'#67e8f9',b:'#7c3aed',s:'#a5f3fc',sh:'rgba(34,211,238,.78)',ang:0},
    {id:'graphite',name:'جرافيت',a:'#475569',b:'#0f172a',s:'#111827',sh:'rgba(15,23,42,.32)',ang:90},
    {id:'matte',name:'مطفأ ناعم',a:'#7c3aed',b:'#4c1d95',s:'#5b21b6',sh:'rgba(76,29,149,.2)',ang:135},
    {id:'paper',name:'ورق فاخر',a:'#fff7ed',b:'#fed7aa',s:'#c2410c',sh:'rgba(124,45,18,.16)',ang:90},
    {id:'black',name:'أسود فاخر',a:'#334155',b:'#020617',s:'#0f172a',sh:'rgba(2,6,23,.4)',ang:90},
    {id:'rose',name:'ذهبي وردي',a:'#ffe4e6',b:'#be6477',s:'#9f1239',sh:'rgba(159,18,57,.22)',ang:135}
  ];
  var shapes=[['rect','مربع'],['round','مستطيل بحواف'],['ellipse','دائرة'],['tri','مثلث'],['diamond','ماسة'],['pent','خماسي'],['hex','سداسي'],['oct','ثماني'],['star5','نجمة'],['star4','نجمة رباعية'],['burst','انفجار'],['badge','شارة'],['heart','قلب'],['arrow','سهم'],['chevron','شيفرون'],['para','متوازي أضلاع'],['trap','شبه منحرف'],['cross','صليب'],['ring','حلقة'],['blob','عضوي'],['ribbon','شريط']];
  var logoFonts=(SD.fonts||[]).map(function(f){return Array.isArray(f)?f[0]:f.n||f}).filter(function(v,i,a){return a.indexOf(v)===i});
  function api(){return Studio.api}
  function currentD(){return api().D()}
  function ids(){return api().sel()||[]}
  function activeGroup(){
    var a=api(),D=a.D(),now=ids();
    if(now.length>1)groupIds=now.slice();
    else if(now.length===1&&groupIds.indexOf(now[0])<0)groupIds=now.slice();
    if(!groupIds.length&&now.length)groupIds=now.slice();
    return D.els.filter(function(e){return groupIds.indexOf(e.id)>=0})
  }
  function target(){
    var D=currentD(),ar=activeGroup();
    if(!ar.length&&ids().length)ar=D.els.filter(function(e){return ids().indexOf(e.id)>=0});
    var id=targetId&&ar.some(function(e){return e.id===targetId})?targetId:(ids().length===1?ids()[0]:(ar[0]&&ar[0].id));
    targetId=id||'';
    return ar.filter(function(e){return e.id===id})[0]||ar[0]||null
  }
  function colOf(e){var c=e&&(e.type==='shape'?e.fill:e.col);return typeof c==='string'?c:(c&&c.g?c.g[0]:'#7c3aed')}
  function field(p,k){var e=target(),el=$( '[data-logo-field="'+k+'"]',p);if(!el)return;var show=e&&e.type;if(k==='text'||k==='font'||k==='weight'||k==='align'||k==='spacing'||k==='fontSize')el.closest('.lp-field').hidden=show!=='text';else if(k==='icon')el.closest('.lp-field').hidden=show!=='icon';else if(k==='shape')el.closest('.lp-field').hidden=show!=='shape';
    if(!e)return;
    if(k==='text')el.value=e.t||'';else if(k==='font')el.value=e.ff||'Cairo';else if(k==='weight')el.value=e.fw||'700';else if(k==='align')el.value=e.ta||'center';else if(k==='spacing')el.value=e.ls||0;else if(k==='fontSize')el.value=Math.round(e.fs||48);else if(k==='icon')el.value=e.ic||'⭐';else if(k==='shape')el.value=e.k||'round';
    else if(k==='x')el.value=Math.round(e.x||0);else if(k==='y')el.value=Math.round(e.y||0);else if(k==='w')el.value=Math.round(e.w||0);else if(k==='h')el.value=Math.round(e.h||0);else if(k==='rotation')el.value=Math.round(e.rot||0);else if(k==='opacity')el.value=Math.round((e.op==null?1:e.op)*100);else if(k==='color')el.value=colOf(e);else if(k==='stroke')el.value=(e.stroke&&/^#[0-9a-f]{6}$/i.test(e.stroke))?e.stroke:'#111827';else if(k==='strokeWidth')el.value=Math.round(e.sw||0);
  }
  function optionsLayer(p){
    var D=currentD(),a=activeGroup(),sel=target(),box=$('[data-logo-layers]',p);if(!box)return;
    box.innerHTML='';
    if(!a.length){box.innerHTML='<option value="">اختر تصميمًا أو عنصرًا من اللوحة</option>';return}
    a.slice().reverse().forEach(function(e){
      var label=e.type==='text'?('نص: '+String(e.t||'').slice(0,24)):e.type==='shape'?('شكل: '+(shapes.filter(function(s){return s[0]===e.k})[0]||['','شكل'])[1]):e.type==='icon'?('أيقونة: '+(e.ic||'⭐')):'صورة';
      var o=document.createElement('option');o.value=e.id;o.textContent=label;if(sel&&sel.id===e.id)o.selected=true;box.appendChild(o)
    });
    if(!sel)box.selectedIndex=0;
  }
  function refresh(p){
    if(!p.isConnected)return;
    optionsLayer(p);
    ['text','font','weight','align','spacing','fontSize','icon','shape','x','y','w','h','rotation','opacity','color','stroke','strokeWidth'].forEach(function(k){field(p,k)});
    var e=target(),info=$('[data-logo-info]',p);
    if(info)info.textContent=e?('تعديل: '+(e.type==='text'?(e.t||'نص'):e.type==='shape'?'شكل مستقل':e.type==='icon'?'أيقونة مستقلة':'صورة')+' · كل تغيير ينعكس مباشرة على اللوحة'):'اختر فكرة شعار أو انقر عنصرًا على اللوحة لبدء التحرير.';
  }
  function styleOnce(){
    if($('#logo-pro-style'))return;
    var s=document.createElement('style');s.id='logo-pro-style';s.textContent='.lp-pro{margin:12px 0;padding:13px;border:1px solid #c4b5fd;border-radius:14px;background:linear-gradient(180deg,#fff,#faf8ff);color:#172033}.lp-pro h3{margin:0 0 5px;font:800 1rem Cairo,sans-serif}.lp-pro p{margin:4px 0 10px;font-size:.78rem;color:#64748b}.lp-pro .lp-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.lp-pro .lp-field{display:flex;flex-direction:column;gap:3px;font-size:.75rem;color:#475569;min-width:0}.lp-pro .lp-field.wide{grid-column:1/-1}.lp-pro input,.lp-pro select{width:100%;min-width:0;padding:7px 8px;border:1px solid #d7d9e3;border-radius:8px;background:#fff;font:inherit;color:#172033}.lp-pro input[type=color]{height:36px;padding:2px}.lp-pro input[type=range]{padding:0;accent-color:#7c3aed}.lp-pro .lp-actions{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.lp-pro button{border:1px solid #ddd6fe;border-radius:8px;background:#fff;padding:7px 9px;color:#312e81;cursor:pointer;font:600 .76rem Cairo,sans-serif}.lp-pro button:hover{border-color:#7c3aed;background:#f5f3ff}.lp-pro .lp-mats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.lp-pro .lp-mat{min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:5px!important;text-align:center;line-height:1.2}.lp-pro .lp-mat i{width:28px;height:12px;border-radius:99px;display:block;border:1px solid #d1d5db}.lp-pro .lp-mat small{font-size:.62rem}.lp-pro [hidden]{display:none!important}.lp-pro .lp-note{margin:7px 0;padding:7px 8px;border-radius:8px;background:#f1f5f9;font-size:.72rem;color:#475569}.lp-pro .lp-brand{margin:9px 0;padding:10px;border:1px solid #ddd6fe;border-radius:11px;background:linear-gradient(135deg,#f5f3ff,#fff)}.lp-pro .lp-brand h4{margin:0 0 7px}.lp-pro .lp-brand p{margin:6px 0 0;font-size:.7rem}.lp-pro .lp-build{width:100%;margin-top:7px;border:0!important;background:linear-gradient(100deg,#5b21b6,#2563eb)!important;color:#fff!important;font-weight:800!important}.lp-pro .lp-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.lp-pro .lp-quick button{padding:6px 4px}.lp-pro .lp-export{background:#312e81;color:white;border-color:#312e81}.lp-pro .lp-lay{display:flex;gap:5px}.lp-pro .lp-lay select{flex:1}.lp-pro .lp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}@media(max-width:480px){.lp-pro .lp-fields{grid-template-columns:1fr 1fr}}';document.head.appendChild(s)
  }
  function markup(){
    var fontOpts=logoFonts.map(function(f){return'<option value="'+esc(f)+'">'+esc(f)+'</option>'}).join('');
    var iconOpts=(SD.icons||[]).map(function(i){return'<option value="'+esc(i[0])+'">'+esc(i[0])+'</option>'}).join('')+'<option value="⭐">نجمة</option><option value="💎">ماسة</option><option value="🌙">هلال</option><option value="☕">قهوة</option><option value="🛠">أدوات</option>';
    var shapeOpts=shapes.map(function(s){return'<option value="'+s[0]+'">'+s[1]+'</option>'}).join('');
    return '<section class="lp-pro" data-logo-pro><h3>ورشة تحرير الشعار — تحكم بكل عنصر</h3><p data-logo-info>اختر فكرة شعار لتظهر طبقاته، ثم عدّل كل طبقة على حدة. التغييرات تُحفظ ضمن مشروع التصميم.</p>'+
      '<div class="lp-brand"><h4>ابتكار شعار من اسم العلامة</h4><div class="lp-fields"><label class="lp-field wide">اسم العلامة<input data-logo-brand-name type="text" maxlength="36" placeholder="مثال: DIAMOND MARKET"></label><label class="lp-field wide">وصف قصير (اختياري)<input data-logo-brand-tagline type="text" maxlength="60" placeholder="جملة تعريفية قصيرة"></label><label class="lp-field wide">الأسلوب البصري<select data-logo-brand-style><option value="modern">عصري هندسي</option><option value="luxury">فاخر ذهبي</option><option value="tech">تقني</option><option value="natural">طبيعي هادئ</option><option value="creative">إبداعي جريء</option></select></label></div><button type="button" class="lp-build" data-logo-build>✨ أنشئ تكوين الشعار</button><p>ينشئ علامة ورمزًا واسمًا ووصفًا في طبقات مستقلة. سيطلب تأكيد استبدال محتوى اللوحة الحالي.</p></div>'+ 
      '<label class="lp-field wide">طبقات الشعار<select data-logo-layers></select></label>'+
      '<div class="lp-fields" style="margin-top:8px">'+
      '<label class="lp-field wide" data-text-wrap>نص الطبقة<input data-logo-field="text" type="text" placeholder="اسم العلامة أو الشعار اللفظي"></label>'+
      '<label class="lp-field" data-font-wrap>الخط<select data-logo-field="font">'+fontOpts+'</select></label>'+
      '<label class="lp-field" data-weight-wrap>سُمك الخط<select data-logo-field="weight"><option value="400">عادي</option><option value="600">متوسط</option><option value="700">عريض</option><option value="800">ثقيل</option><option value="900">ثقيل جدًا</option></select></label>'+
      '<label class="lp-field" data-align-wrap>محاذاة النص<select data-logo-field="align"><option value="right">يمين</option><option value="center">وسط</option><option value="left">يسار</option></select></label>'+
      '<label class="lp-field" data-spacing-wrap>تباعد الحروف<input data-logo-field="spacing" type="number" min="-10" max="50" step="1"></label>'+
      '<label class="lp-field" data-size-wrap>حجم الخط<input data-logo-field="fontSize" type="number" min="6" max="1000" step="1"></label>'+
      '<label class="lp-field" data-icon-wrap>رمز الأيقونة<select data-logo-field="icon">'+iconOpts+'</select></label>'+
      '<label class="lp-field" data-shape-wrap>شكل الطبقة<select data-logo-field="shape">'+shapeOpts+'</select></label>'+
      '<label class="lp-field">الموضع X<input data-logo-field="x" type="number" step="1"></label><label class="lp-field">الموضع Y<input data-logo-field="y" type="number" step="1"></label>'+
      '<label class="lp-field">العرض<input data-logo-field="w" type="number" min="1" step="1"></label><label class="lp-field">الارتفاع<input data-logo-field="h" type="number" min="1" step="1"></label>'+
      '<label class="lp-field">الدوران<input data-logo-field="rotation" type="number" min="-360" max="360" step="1"></label>'+
      '<label class="lp-field">الشفافية <span data-logo-opacity-label>100%</span><input data-logo-field="opacity" type="range" min="0" max="100" step="1"></label>'+
      '<label class="lp-field">اللون الرئيسي<input data-logo-field="color" type="color"></label><label class="lp-field">لون الحد<input data-logo-field="stroke" type="color"></label>'+
      '<label class="lp-field">سُمك الحد<input data-logo-field="strokeWidth" type="number" min="0" max="80" step="1"></label></div>'+
      '<h4>خامات وتشطيبات للشعار</h4><div class="lp-mats">'+mats.map(function(m){return'<button type="button" class="lp-mat" data-logo-mat="'+m.id+'"><i style="background:linear-gradient(90deg,'+m.a+','+m.b+')"></i>'+m.name+'<small>تطبيق على الطبقة</small></button>'}).join('')+'</div>'+
      '<div class="lp-actions"><button type="button" data-logo-mat="custom">🎨 اللون الحالي</button><button type="button" data-logo-mat="reset">إزالة التأثير</button></div><div class="lp-actions"><button type="button" data-logo-shadow="soft">ظل ناعم</button><button type="button" data-logo-shadow="strong">ظل بارز</button><button type="button" data-logo-shadow="off">إزالة الظل</button></div>'+
      '<h4>ترتيب ومكان الطبقة</h4><div class="lp-quick"><button type="button" data-logo-align="left">يسار</button><button type="button" data-logo-align="center">توسيط أفقي</button><button type="button" data-logo-align="right">يمين</button><button type="button" data-logo-align="top">أعلى</button><button type="button" data-logo-align="middle">توسيط عمودي</button><button type="button" data-logo-align="bottom">أسفل</button></div>'+
      '<div class="lp-actions"><button type="button" data-logo-action="front">إلى الأمام</button><button type="button" data-logo-action="back">إلى الخلف</button><button type="button" data-logo-action="duplicate">نسخ الطبقة</button><button type="button" data-logo-action="delete">حذف الطبقة</button>'+
      '<button type="button" data-logo-add="text">＋ نص</button><button type="button" data-logo-add="shape">＋ شكل</button><button type="button" data-logo-add="icon">＋ أيقونة</button></div>'+
      '<div class="lp-actions"><button type="button" class="lp-export" data-logo-export="png">تنزيل العنصر المحدد PNG شفاف</button><button type="button" class="lp-export" data-logo-export="pack">تنزيل حزمة الشعار</button></div>'+
      '<div class="lp-note">تتضمن الحزمة: PNG شفاف، أبيض، داكن، وأيقونة مربعة عالية الدقة. يمكن تعديل كل عنصر من اللوحة أو من قائمة الطبقات.</div></section>'
  }
  var brandStyles={
    modern:{name:'عصري هندسي',shape:'hex',icon:'✦',main:'#2563eb',deep:'#172554',accent:'#38bdf8',shadow:'rgba(37,99,235,.24)'},
    luxury:{name:'فاخر ذهبي',shape:'diamond',icon:'◆',main:'#b7791f',deep:'#422006',accent:'#f6d68a',shadow:'rgba(120,73,0,.28)'},
    tech:{name:'تقني',shape:'hex',icon:'⌘',main:'#0891b2',deep:'#164e63',accent:'#22d3ee',shadow:'rgba(8,145,178,.28)'},
    natural:{name:'طبيعي هادئ',shape:'ellipse',icon:'✿',main:'#15803d',deep:'#14532d',accent:'#86efac',shadow:'rgba(21,128,61,.22)'},
    creative:{name:'إبداعي جريء',shape:'star4',icon:'✦',main:'#7c3aed',deep:'#3b0764',accent:'#f0abfc',shadow:'rgba(124,58,237,.3)'}
  };
  function createBrandLogo(p){
    var a=api(),D=a.D(),name=$('[data-logo-brand-name]',p).value.trim(),tag=$('[data-logo-brand-tagline]',p).value.trim(),style=brandStyles[$('[data-logo-brand-style]',p).value]||brandStyles.modern;
    if(!name){a.toast('اكتب اسم العلامة أولًا');$('[data-logo-brand-name]',p).focus();return}
    if(!window.confirm('سيتم استبدال عناصر اللوحة الحالية بتكوين الشعار الجديد. هل تريد المتابعة؟'))return;
    var w=D.w,h=D.h,cx=w/2,shapeW=Math.min(w*.22,h*.29),shapeH=shapeW;
    D.els=[];
    var layers=[
      {id:a.nid(),type:'shape',k:style.shape,x:cx-shapeW/2,y:h*.10,w:shapeW,h:shapeH,fill:{g:[style.accent,style.main,135]},stroke:style.deep,sw:Math.max(1,w*.003),sh:{c:style.shadow,b:14,x:0,y:5},op:1,rot:0},
      {id:a.nid(),type:'icon',ic:style.icon,x:cx-shapeW*.30,y:h*.10+shapeH*.25,w:shapeW*.60,h:shapeH*.48,col:'#ffffff',op:1,rot:0},
      {id:a.nid(),type:'text',t:name,x:w*.07,y:h*.49,w:w*.86,h:h*.19,fs:Math.min(w*.105,h*.20),ff:'Cairo',fw:'800',col:style.deep,ta:'center',lh:1.12,op:1,rot:0,ls:0},
      {id:a.nid(),type:'shape',k:'round',x:w*.39,y:h*.715,w:w*.22,h:Math.max(2,h*.009),fill:style.accent,op:1,rot:0}
    ];
    if(tag)layers.push({id:a.nid(),type:'text',t:tag,x:w*.09,y:h*.755,w:w*.82,h:h*.105,fs:Math.min(w*.038,h*.065),ff:'Cairo',fw:'600',col:style.main,ta:'center',lh:1.2,op:1,rot:0,ls:0});
    D.els=layers;groupIds=[layers[0].id];targetId=layers[0].id;a.setSel([targetId]);a.push();a.draw();a.props();refresh(p);a.toast('تم إنشاء تكوين الشعار — اختر أي طبقة لتحريرها')
  }
  function downloadBlob(b,n){if(b)api().dl(b,n)}
  function cropProject(bg){
    var a=api(),D=a.D(),els=activeGroup();if(!els.length)els=ids().map(function(id){return D.els.filter(function(e){return e.id===id})[0]}).filter(Boolean);
    if(!els.length)els=D.els.slice();
    var x=Infinity,y=Infinity,r=-Infinity,b=-Infinity;
    els.forEach(function(e){x=Math.min(x,e.x||0);y=Math.min(y,e.y||0);r=Math.max(r,(e.x||0)+(e.w||1));b=Math.max(b,(e.y||0)+(e.h||1))});
    var pad=Math.max(24,Math.round(Math.min(r-x,b-y)*.08)),w=Math.max(1,r-x+pad*2),h=Math.max(1,b-y+pad*2);
    var scale=2048/Math.max(w,h),copy=a.clone(D);copy.w=w;copy.h=h;copy.bg=bg?{t:'solid',c:[bg]}:{t:'none',c:[]};copy.els=els.map(function(e){var q=a.clone(e);q.x=(q.x-x+pad);q.y=(q.y-y+pad);return q});return{D:copy,w:w,h:h,scale:scale}
  }
  function renderPng(bg,square){
    var a=api(),p=cropProject(bg),c=document.createElement('canvas');
    if(square){c.width=c.height=square;var sc=Math.min(square/p.w,square/p.h),x=c.getContext('2d');x.save();x.translate((square-p.w*sc)/2,(square-p.h*sc)/2);x.scale(sc,sc);a.render(x,p.D,p.w,p.h);x.restore()}
    else{c.width=Math.max(1,Math.round(p.w*p.scale));c.height=Math.max(1,Math.round(p.h*p.scale));var x2=c.getContext('2d');x2.save();x2.scale(p.scale,p.scale);a.render(x2,p.D,p.w,p.h);x2.restore()}
    return new Promise(function(res){c.toBlob(function(blob){res(blob)},'image/png')})
  }
  function exportOne(p){renderPng(null).then(function(b){downloadBlob(b,'logo-transparent.png')})}
  function exportPack(){
    var items=[['transparent',null],['white','#ffffff'],['dark','#111827']],files=[],i=0;
    function next(){if(i>=items.length){return renderPng(null,512).then(function(blob){return api().bytes(blob,'image/png')}).then(function(data){files.push({name:'favicon-512.png',data:data});downloadBlob(SD.zip(files),'brand-logo-kit.zip')})}
      var it=items[i++];renderPng(it[1]).then(function(blob){return api().bytes(blob,'image/png')}).then(function(data){files.push({name:'logo-'+it[0]+'.png',data:data});next()})}
    next()
  }
  function mutate(p,fn,record){
    var e=target();if(!e){api().toast('اختر طبقة على اللوحة أولًا');return}
    fn(e);if(record)api().push();api().draw();api().props();refresh(p)
  }
  function setField(p,k,v,record){
    mutate(p,function(e){
      var n=Number(v);
      if(k==='text')e.t=String(v);
      else if(k==='font'){e.ff=v;api().loadFont(v)}
      else if(k==='weight')e.fw=v;
      else if(k==='align')e.ta=v;
      else if(k==='spacing')e.ls=Math.max(-10,Math.min(50,n||0));
      else if(k==='fontSize')e.fs=Math.max(6,Math.min(1000,n||6));
      else if(k==='icon')e.ic=v;
      else if(k==='shape')e.k=v;
      else if(k==='x')e.x=n||0;else if(k==='y')e.y=n||0;
      else if(k==='w')e.w=Math.max(1,n||1);else if(k==='h')e.h=Math.max(1,n||1);
      else if(k==='rotation')e.rot=n||0;else if(k==='opacity')e.op=Math.max(0,Math.min(1,n/100));
      else if(k==='color'){if(e.type==='shape')e.fill=v;else e.col=v}
      else if(k==='stroke')e.stroke=v;else if(k==='strokeWidth'){e.sw=Math.max(0,n||0);if(!e.sw)e.stroke=null}
    },record)
  }
  function applyShadow(p,preset){
    var e=target();if(!e){api().toast('اختر طبقة أولًا');return}
    var c=colOf(e);
    if(preset==='off')e.sh=null;
    else if(preset==='soft')e.sh={c:'rgba(15,23,42,.22)',b:8,x:0,y:3};
    else e.sh={c:'rgba(15,23,42,.42)',b:18,x:0,y:7};
    api().push();api().draw();api().props();refresh(p)
  }
  function applyMaterial(p,id){
    var e=target();if(!e){api().toast('اختر طبقة على اللوحة أولًا');return}
    if(id==='custom'){var c=colOf(e);if(e.type==='shape')e.fill=c;else e.col=c;e.sh=null}
    else if(id==='reset'){if(e.type==='shape')e.fill='#7c3aed';else e.col='#7c3aed';e.stroke=null;e.sw=0;e.sh=null}
    else{var m=mats.filter(function(x){return x.id===id})[0];if(!m)return;
      var gradient={g:[m.a,m.b,m.ang]};
      if(e.type==='shape')e.fill=gradient;
      else if(e.type==='text')e.col=gradient;
      else e.col=m.b;
      if(e.type==='text'||e.type==='shape'){e.stroke=m.s;e.sw=id==='glass'?3:2}
      e.sh={c:m.sh,b:id==='neon'?22:10,x:0,y:id==='neon'?0:4}
    }
    api().push();api().draw();api().props();refresh(p)
  }
  function action(p,act){
    var a=api(),D=a.D(),e=target();if(!e){a.toast('اختر طبقة أولًا');return}
    var selected=ids(),all=activeGroup(),idx=D.els.findIndex(function(x){return x.id===e.id});
    if(act==='delete'){D.els=D.els.filter(function(x){return x.id!==e.id});groupIds=all.filter(function(x){return x.id!==e.id}).map(function(x){return x.id});targetId='';a.setSel([])}
    else if(act==='duplicate'){var n=a.clone(e);n.id=a.nid();n.x+=20;n.y+=20;if(n.gid)n.gid='g'+Date.now();D.els.push(n);groupIds=[n.id];targetId=n.id;a.setSel([n.id])}
    else if(act==='front'||act==='back'){var move=all.length>1&&selected.length>1?all:[e];var set=move.map(function(x){return x.id}),rest=D.els.filter(function(x){return set.indexOf(x.id)<0});D.els=act==='front'?rest.concat(move):move.concat(rest)}
    a.push();a.draw();a.props();refresh(p)
  }
  function align(p,mode){
    var e=target();if(!e)return;var D=currentD();
    if(mode==='left')e.x=0;else if(mode==='right')e.x=D.w-e.w;else if(mode==='center')e.x=(D.w-e.w)/2;else if(mode==='top')e.y=0;else if(mode==='bottom')e.y=D.h-e.h;else if(mode==='middle')e.y=(D.h-e.h)/2;
    api().push();api().draw();api().props();refresh(p)
  }
  function addElement(p,type){
    var a=api(),D=a.D(),e;
    if(type==='text')e={id:a.nid(),type:'text',t:'اسم الشعار',x:D.w*.12,y:D.h*.72,w:D.w*.76,h:D.h*.12,fs:D.w*.075,ff:'Cairo',fw:'800',col:'#14213d',ta:'center',lh:1.2,op:1,rot:0};
    else if(type==='shape')e={id:a.nid(),type:'shape',k:'round',x:D.w*.35,y:D.h*.35,w:D.w*.3,h:D.h*.3,fill:'#7c3aed',op:1,rot:0};
    else e={id:a.nid(),type:'icon',ic:(SD.icons[0]&&SD.icons[0][0])||'⭐',x:D.w*.4,y:D.h*.2,w:D.w*.2,h:D.h*.2,col:'#7c3aed',op:1,rot:0};
    D.els.push(e);groupIds=[e.id];targetId=e.id;a.setSel([e.id]);a.push();a.draw();a.props();refresh(p)
  }
  function bind(p){
    var panel=document.createElement('div');panel.innerHTML=markup();var node=panel.firstChild;p.appendChild(node);
    var box=$('[data-logo-layers]',node);
    box.onchange=function(){targetId=this.value;api().setSel([targetId]);refresh(node)};
    node.addEventListener('focusin',function(e){var k=e.target&&e.target.getAttribute('data-logo-field');if(k==='opacity'){}});
    node.addEventListener('input',function(ev){var k=ev.target.getAttribute('data-logo-field');if(k){var label=$('[data-logo-opacity-label]',node);if(k==='opacity'&&label)label.textContent=ev.target.value+'%';setField(node,k,ev.target.value,false)}});
    node.addEventListener('change',function(ev){var k=ev.target.getAttribute('data-logo-field');if(k)setField(node,k,ev.target.value,true)});
    node.addEventListener('click',function(ev){
      var b=ev.target.closest('button');if(!b)return;
      if(b.dataset.logoBuild){createBrandLogo(node);return}
      if(b.dataset.logoShadow){applyShadow(node,b.dataset.logoShadow);return}
      if(b.dataset.logoMat){applyMaterial(node,b.dataset.logoMat);return}
      if(b.dataset.logoAction){action(node,b.dataset.logoAction);return}
      if(b.dataset.logoAlign){align(node,b.dataset.logoAlign);return}
      if(b.dataset.logoAdd){addElement(node,b.dataset.logoAdd);return}
      if(b.dataset.logoBuild){createBrandLogo(node);return}
      if(b.dataset.logoShadow){applyShadow(node,b.dataset.logoShadow);return}
      if(b.dataset.logoExport==='png'){exportOne(node);return}
      if(b.dataset.logoExport==='pack'){exportPack();return}
    });
    p.addEventListener('click',function(ev){if(ev.target.closest('.st-tcard'))setTimeout(function(){var now=ids();if(now.length>1)groupIds=now.slice();else if(now.length)groupIds=now.slice();targetId=now.length===1?now[0]:(now[0]||'');refresh(node)},30)});
    window.addEventListener('pointerup',function(){setTimeout(function(){var now=ids();if(now.length>1){groupIds=now.slice();targetId=now[0]}else if(now.length===1){if(groupIds.indexOf(now[0])<0)groupIds=now.slice();targetId=now[0]}refresh(node)},30)});
    refresh(node)
  }
  SD.tabFn.logo=function(p){old(p);styleOnce();bind(p)}
})();