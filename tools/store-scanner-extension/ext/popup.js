var R=null,$=function(s){return document.querySelector(s)};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
$('#go').onclick=function(){$('#o').textContent='⏳ جارٍ الفحص…';chrome.tabs.query({active:true,currentWindow:true},function(t){var tab=t[0];if(!tab||!/^https?:/.test(tab.url||'')){$('#o').textContent='افتح صفحة متجر (http/https) أولًا.';return}
 chrome.scripting.executeScript({target:{tabId:tab.id},files:['scan.js']},function(res){if(chrome.runtime.lastError||!res||!res[0]||!res[0].result){$('#o').textContent='تعذّر فحص هذه الصفحة.';return}R=res[0].result;
  $('#o').innerHTML='<b>'+esc(R.nm)+'</b><br><span class="sw" style="background:'+esc(R.c1)+'"></span>'+esc(R.c1)+' <span class="sw" style="background:'+esc(R.c2||'#fff')+'"></span>'+esc(R.c2)+'<br>الخلفية: '+(R.bg==='dark'?'داكنة':'فاتحة')+' · الخط: '+esc(R.fontRaw||'—')+' · الاستدارة: '+esc(R.rd)+'px<br>منتجات: '+R.P.length+' · بنرات: '+R.B.length+(R.wa?' · واتساب ✔':'');
  ['cp','dl','op'].forEach(function(i){$('#'+i).style.display='block'})})})};
$('#cp').onclick=function(){navigator.clipboard.writeText(JSON.stringify(R)).then(function(){$('#cp').textContent='✔ تم النسخ — الصقها في المصمم'})};
$('#dl').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(R)],{type:'application/json'}));a.download='store-scan.json';a.click()};
$('#op').onclick=function(){navigator.clipboard.writeText(JSON.stringify(R)).finally(function(){chrome.tabs.create({url:'https://diamond-tv.shop/tools/landing-page-builder/#scan'})})};
