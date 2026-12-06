/* DIAMOND HUB — تحكم دقيق بالأشكال والسحب والتحويل */
(function(){
var attempts=0;
function boot(){
 var SD=window.SD,Studio=window.Studio;
 if(!SD||!Studio||!Studio.api||!Studio.api.props){if(attempts++<160)setTimeout(boot,100);return}
 if(SD.__objectControlsReady)return;SD.__objectControlsReady=true;
 var css='.st-obj-controls{margin:12px 0;padding:12px;border:1px solid #c4b5fd;border-radius:12px;background:linear-gradient(145deg,#faf5ff,#f8fafc)}.st-obj-controls h4{margin:0 0 8px;color:#5b21b6}.st-obj-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.st-obj-field{display:flex;flex-direction:column;gap:4px;color:#475569;font:12px Cairo,sans-serif}.st-obj-field input{width:100%;min-width:0;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:7px;padding:7px;color:#0f172a;font:13px Cairo,sans-serif}.st-obj-check{display:flex;align-items:center;gap:7px;margin:9px 0;color:#334155;font:12px Cairo,sans-serif}.st-obj-hint{margin:7px 0 0;color:#64748b;font:11px/1.6 Cairo,sans-serif}@media(max-width:620px){.st-obj-controls{padding:9px}.st-obj-grid{gap:5px}}';
 if(!document.getElementById('st-obj-controls-css')){var st=document.createElement('style');st.id='st-obj-controls-css';st.textContent=css;document.head.appendChild(st)}
 var prevHtml=SD.propHtml,prevWire=SD.propWire;
 function radial(k){return['star5','star4','burst','badge'].indexOf(k)>=0}
 function polygon(k){return['pent','hex','oct','star5','star4','burst','badge'].indexOf(k)>=0}
 function defaults(k){return k==='star4'?{n:4,i:30}:k==='burst'?{n:14,i:80}:k==='badge'?{n:20,i:90}:k==='hex'?{n:6,i:0}:k==='oct'?{n:8,i:0}:k==='pent'?{n:5,i:0}:{n:5,i:42}}
 function field(label,id,value,step,min,max){return'<label class="st-obj-field">'+label+'<input type="number" id="'+id+'" value="'+Math.round(value*100)/100+'" step="'+step+'" min="'+min+'" max="'+max+'"></label>'}
 SD.propHtml=function(e,E){
  var h=prevHtml?prevHtml(e,E):'';
  if(!e||!E||E.length!==1)return h;
  h+='<section class="st-obj-controls"><h4>⌖ تحكم دقيق بالحجم والموقع</h4><div class="st-obj-grid">'+field('الموضع الأفقي X','p-ocx',e.x,1,-6000,6000)+field('الموضع الرأسي Y','p-ocy',e.y,1,-6000,6000)+field('العرض','p-ocw',e.w,1,1,6000)+field('الارتفاع','p-och',e.h,1,1,6000)+field('الدوران بالدرجات','p-ocr',e.rot||0,0.1,-360,360)+'</div><label class="st-obj-check"><input type="checkbox" id="p-okr" '+(e.keepRatio?'checked':'')+'>حافظ على تناسب الشكل عند تغيير الحجم</label><p class="st-obj-hint">اسحب العنصر لتحريكه. اسحب مقابض الزوايا لتغيير الحجم، واستخدم Shift للحفاظ على التناسب مؤقتًا. Alt يعطّل الالتقاط والمحاذاة الذكية أثناء السحب.</p>';
  if(e.type==='shape'){
   h+='<h4>▱ هندسة الشكل</h4><div class="st-obj-grid">';
   if(polygon(e.k)){var d=defaults(e.k);h+=field('عدد الرؤوس','p-opt-pts',e.points||d.n,1,3,48)}
   if(radial(e.k)){var d2=defaults(e.k);h+=field('عمق النجمة %','p-opt-inner',e.inner==null?d2.i:e.inner,1,10,95)}
   h+='</div><p class="st-obj-hint">عدّل عدد الرؤوس وعمق النجمة، ثم غيّر الشكل من قائمة النوع لتجربة أشكال أخرى.</p>';
  }
  h+='</section>';return h
 };
 SD.propWire=function(P,E){
  if(prevWire)prevWire(P,E);
  if(!E||E.length!==1)return;
  var e=E[0],api=Studio.api,ratio=e.h?e.w/e.h:1;
  function input(id,fn){var x=P.querySelector('#'+id);if(!x)return;x.oninput=function(){var v=parseFloat(x.value);if(!Number.isFinite(v))return;fn(v);api.draw()};x.onchange=function(){api.push();api.draw();api.props()}}
  input('p-ocx',function(v){e.x=v});input('p-ocy',function(v){e.y=v});
  input('p-ocw',function(v){e.w=Math.max(1,v);if(e.keepRatio){e.h=Math.max(1,e.w/ratio);var h=P.querySelector('#p-och');if(h)h.value=Math.round(e.h*100)/100}});
  input('p-och',function(v){e.h=Math.max(1,v);if(e.keepRatio){e.w=Math.max(1,e.h*ratio);var w=P.querySelector('#p-ocw');if(w)w.value=Math.round(e.w*100)/100}});
  input('p-ocr',function(v){e.rot=v});
  var check=P.querySelector('#p-okr');if(check){check.onchange=function(){e.keepRatio=check.checked;api.push();api.draw();api.props()}}
  input('p-opt-pts',function(v){e.points=Math.max(3,Math.min(48,Math.round(v)))});
  input('p-opt-inner',function(v){e.inner=Math.max(10,Math.min(95,v))});
 };
}
boot();
})();