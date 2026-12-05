(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  let imported=null,lastReport=null,fileText='';
  function tab(which){const manual=which==='manual';$('manualTab').setAttribute('aria-selected',String(manual));$('importTab').setAttribute('aria-selected',String(!manual));$('manualPane').classList.toggle('hide',!manual);$('importPane').classList.toggle('hide',manual)}
  $('manualTab').addEventListener('click',()=>tab('manual'));$('importTab').addEventListener('click',()=>tab('import'));
  function num(id){const v=$(id).value.trim();if(!v)return null;const n=Number(v);return Number.isFinite(n)&&n>=0?n:null}
  function fieldSet(){return {lcp:num('fLcp'),inp:num('fInp'),cls:num('fCls'),ttfb:num('fTtfb')}}
  function labSet(){return {lcp:num('lLcp'),cls:num('lCls'),tbt:num('lTbt'),score:num('lScore')}}
  function metricFrom(metrics,keys,scale=1){for(const k of keys){const m=metrics&&metrics[k];if(m&&Number.isFinite(Number(m.percentile)))return Number(m.percentile)/scale;}return null}
  function auditValue(audits,key){const x=audits&&audits[key];return x&&Number.isFinite(Number(x.numericValue))?Number(x.numericValue):null}
  function importPSI(data){
    const page=data.loadingExperience&&data.loadingExperience.metrics||{};
    const origin=data.originLoadingExperience&&data.originLoadingExperience.metrics||{};
    const hasPage=Object.keys(page).length>0;
    const fm=hasPage?page:origin;
    const field={lcp:metricFrom(fm,['LARGEST_CONTENTFUL_PAINT_MS']),inp:metricFrom(fm,['INTERACTION_TO_NEXT_PAINT','INP']),cls:metricFrom(fm,['CUMULATIVE_LAYOUT_SHIFT_SCORE'],100),ttfb:metricFrom(fm,['EXPERIMENTAL_TIME_TO_FIRST_BYTE'])};
    const lh=data.lighthouseResult||{},audits=lh.audits||{},cats=lh.categories||{};
    const lab={lcp:auditValue(audits,'largest-contentful-paint'),cls:auditValue(audits,'cumulative-layout-shift'),tbt:auditValue(audits,'total-blocking-time'),score:cats.performance&&cats.performance.score!==null&&cats.performance.score!==undefined&&Number.isFinite(Number(cats.performance.score))?Number(cats.performance.score)*100:null};
    const url=lh.finalUrl||lh.requestedUrl||data.id||data.loadingExperience&&data.loadingExperience.id||'';
    const form=lh.configSettings&&lh.configSettings.formFactor||lh.settings&&lh.settings.emulatedFormFactor||'';
    const device=form.toLowerCase().includes('desktop')?'desktop':form?'mobile':'mobile';
    const notes=[];
    if(!hasPage&&Object.keys(origin).length)notes.push('لم تتوفر بيانات للحالة المحددة؛ استُخدمت بيانات النطاق (Origin) بدل الصفحة.');
    if(!field.lcp&&!field.inp&&!field.cls)notes.push('لم يُعثر على بيانات CrUX للصفحة أو النطاق ضمن ملف PSI.');
    if(!lab.lcp&&!lab.cls&&!lab.tbt)notes.push('لم يُعثر على قياسات Lighthouse المختبرية في الملف.');
    return {field,lab,url,device,fieldSource:hasPage?'URL':Object.keys(origin).length?'Origin':'غير متوفر',notes};
  }
  function status(value,good,poor){if(value==null)return {key:'none',text:'لا توجد بيانات'};if(value<=good)return {key:'good',text:'جيد'};if(value<=poor)return {key:'mid',text:'يحتاج تحسينًا'};return {key:'bad',text:'ضعيف'};}
  const metas={
    lcp:{label:'LCP · أكبر محتوى مرئي',unit:'ms',good:2500,poor:4000,explain:'الوقت حتى ظهور أكبر عنصر محتوى. الجيد 2.5 ثانية أو أقل.',fix:'حسّن وقت استجابة الخادم، حمّل صورة العنصر الرئيسي مبكرًا، واضغط الصورة وأزل موارد العرض الحاجبة.'},
    inp:{label:'INP · استجابة التفاعل',unit:'ms',good:200,poor:500,explain:'زمن الاستجابة للتفاعلات الفعلية. الجيد 200 مللي ثانية أو أقل.',fix:'قلّل مهام JavaScript الطويلة، جزّئ العمل الثقيل، وخفّف المعالجات البرمجية غير الضرورية.'},
    cls:{label:'CLS · ثبات التخطيط',unit:'',good:.1,poor:.25,explain:'مقدار تحرك العناصر المرئية دون توقع. الجيد 0.1 أو أقل.',fix:'حدّد أبعاد الصور والإعلانات، احجز مساحة للمحتوى المتأخر، وراجع تحميل الخطوط.'},
    ttfb:{label:'TTFB · أول بايت (تجريبي)',unit:'ms',good:800,poor:1800,explain:'زمن استجابة الخادم قبل أول بايت. مؤشر تشخيصي تجريبي.',fix:'راجع التخزين المؤقت، وقت الخادم وقاعدة البيانات، وشبكة توزيع المحتوى CDN.'}
  };
  function fmt(k,v){if(v==null)return '—';return k==='cls'?Number(v).toFixed(3):Math.round(v).toLocaleString('en-US')+' ms';}
  function el(tag,cls,text){const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;}
  function pushMetric(container,key,value,source){const card=el('div','wv-metric');if(key==='tbt'){card.append(el('div','name','TBT · حجب الخيط الرئيسي'));card.append(el('strong','',value==null?'—':Math.round(value).toLocaleString('en-US')+' ms'));card.append(el('span','wv-status-pill','تشخيص مختبري · لا يساوي INP'));container.append(card);return;}const m=metas[key],st=status(value,m.good,m.poor);card.append(el('div','name',m.label));card.append(el('strong','',fmt(key,value)));const badge=el('span','wv-status-pill '+(st.key==='none'?'':st.key),st.text+' · '+source);card.append(badge);container.append(card);}
  function recommendations(report){
    const out=[];const f=report.field,l=report.lab;
    [['lcp',f.lcp],['inp',f.inp],['cls',f.cls],['ttfb',f.ttfb]].forEach(([k,v])=>{const st=status(v,metas[k].good,metas[k].poor);if(v!=null&&st.key!=='good')out.push({kind:st.key,title:metas[k].label+' · '+metas[k].explain,fix:metas[k].fix,source:'بيانات المستخدمين (p75)'});});
    if(l.tbt!=null&&l.tbt>200)out.push({kind:l.tbt>600?'bad':'mid',title:'TBT مرتفع · '+Math.round(l.tbt)+' ms في الاختبار المختبري',fix:'افحص المهام الطويلة في JavaScript، وقلّل أو أجّل الشيفرات غير الضرورية. TBT مؤشر مختبري ولا يساوي INP.',source:'Lighthouse'});
    if(f.lcp==null&&f.inp==null&&f.cls==null)out.unshift({kind:'info',title:'لا تتوفر بيانات مستخدمين حقيقيين',fix:'استخدم نتائج PSI للحقل إن توفرت. نتيجة المختبر مفيدة للتشخيص لكنها لا تعوّض قياسات المستخدمين.',source:'البيانات'});
    if(!out.length)out.push({kind:'good',title:'المؤشرات المتاحة ضمن الحدود الجيدة',fix:'حافظ على القياس منفصلًا للهاتف والكمبيوتر وراقب التغير بعد التحديثات.',source:'البيانات'});
    return out;
  }
  function render(report){
    lastReport=report;$('results').classList.remove('hide');
    const hasField=['lcp','inp','cls'].every(k=>report.field[k]!=null);
    const assessments=['lcp','inp','cls'].map(k=>status(report.field[k],metas[k].good,metas[k].poor));
    const allGood=hasField&&assessments.every(x=>x.key==='good');
    const fieldStatus=!hasField?'لا تتوفر كل قياسات p75 للحكم على المؤشرات الثلاثة.':allGood?'مؤشرات الحقل الثلاثة ضمن المستوى الجيد.':'هناك مؤشر حقل واحد أو أكثر يحتاج إلى تحسين.';
    $('assessment').textContent=(report.fieldSource==='Origin'?'بيانات الحقل من النطاق لا الصفحة. ':'')+fieldStatus;
    $('resultTitle').textContent='تقرير مؤشرات الأداء';
    $('resultMeta').textContent=(report.url||'صفحة بلا رابط')+' · '+(report.device==='desktop'?'كمبيوتر':'هاتف')+' · مصدر الحقل: '+report.fieldSource;
    const grid=$('metrics');grid.replaceChildren();pushMetric(grid,'lcp',report.field.lcp,'Field p75');pushMetric(grid,'inp',report.field.inp,'Field p75');pushMetric(grid,'cls',report.field.cls,'Field p75');pushMetric(grid,'lcp',report.lab.lcp,'Lighthouse lab');pushMetric(grid,'cls',report.lab.cls,'Lighthouse lab');pushMetric(grid,'ttfb',report.field.ttfb,'Field · تجريبي');
    if(report.lab.tbt!=null)pushMetric(grid,'tbt',report.lab.tbt,'Lighthouse · تشخيص فقط');
    if(report.lab.score!=null){const c=el('div','wv-metric');c.append(el('div','name','درجة أداء Lighthouse'));c.append(el('strong','',Math.round(report.lab.score)+'/100'));c.append(el('span','wv-status-pill '+(report.lab.score>=90?'good':report.lab.score>=50?'mid':'bad'),'درجة مختبرية'));grid.append(c);}
    const host=$('recommendations');host.replaceChildren();recommendations(report).forEach(item=>{const box=el('article','wv-item '+item.kind);box.append(el('strong','',item.title));box.append(el('p','',item.fix));box.append(el('span','wv-hint',item.source));host.append(box);});
    if(report.notes&&report.notes.length){report.notes.forEach(n=>{const box=el('div','wv-item info',n);host.append(box);});}
    $('results').scrollIntoView({behavior:'smooth',block:'start'});
  }
  $('analyze').addEventListener('click',()=>{
    const f=fieldSet(),l=labSet();if(Object.values(f).every(v=>v==null)&&Object.values(l).every(v=>v==null)){ $('manualStatus').textContent='أدخل قياسًا واحدًا على الأقل.';return; }
    render({field:f,lab:l,url:$('pageUrl').value.trim(),device:$('device').value,fieldSource:Object.values(f).some(v=>v!=null)?'يدوي p75':'غير متوفر',notes:[]});$('manualStatus').textContent='اكتمل التحليل.';
  });
  $('example').addEventListener('click',()=>{[['fLcp','3200'],['fInp','240'],['fCls','0.14'],['fTtfb','930'],['lLcp','3550'],['lCls','0.18'],['lTbt','540'],['lScore','58']].forEach(([id,v])=>$(id).value=v);$('pageUrl').value='https://example.com/';$('manualStatus').textContent='هذا مثال تجريبي؛ استبدل القيم بنتائج موقعك.';});
  $('reset').addEventListener('click',()=>{document.querySelectorAll('.wv-num').forEach(x=>x.value='');$('pageUrl').value='';$('results').classList.add('hide');$('manualStatus').textContent='';$('importStatus').textContent='';$('jsonInput').value='';fileText='';imported=null;});
  $('pageUrl').addEventListener('input',()=>{const u=$('pageUrl').value.trim();$('psiLink').href=u?'https://pagespeed.web.dev/analysis?url='+encodeURIComponent(u):'https://pagespeed.web.dev/';});
  function parseAndRender(text){let data;try{data=JSON.parse(text)}catch(e){throw new Error('تعذر قراءة JSON: '+e.message);}const report=importPSI(data);imported=report;if(report.url)$('pageUrl').value=report.url;$('device').value=report.device;render(report);return report;}
  $('parse').addEventListener('click',()=>{const txt=fileText||$('jsonInput').value.trim();if(!txt){$('importStatus').textContent='الصق ملف JSON أو ارفعه أولًا.';return;}try{const r=parseAndRender(txt);$('importStatus').textContent='تم استخراج القياسات محليًا. بيانات الحقل: '+r.fieldSource+'.';}catch(e){$('importStatus').textContent=e.message;}});
  $('jsonFile').addEventListener('change',async e=>{fileText='';const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>8*1024*1024){$('importStatus').textContent='الحد الأقصى لحجم التقرير 8 ميغابايت.';e.target.value='';return;}try{fileText=await f.text();$('importStatus').textContent='قُرئ الملف محليًا؛ اضغط «حلّل التقرير». لم يتم رفعه.';}catch(_){$('importStatus').textContent='تعذرت قراءة الملف.';}});
  $('download').addEventListener('click',()=>{if(!lastReport)return;const blob=new Blob([JSON.stringify(lastReport,null,2)],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='core-web-vitals-report.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  $('print').addEventListener('click',()=>window.print());
})();
