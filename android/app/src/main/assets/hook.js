(function(){
  if(window.__dhHook||!window.AndroidBridge)return;window.__dhHook=1;
  function send(blob,name){
    var r=new FileReader();
    r.onload=function(){
      var s=String(r.result),b64=s.substring(s.indexOf(',')+1);
      AndroidBridge.begin(name||'diamond-file',blob.type||'application/octet-stream');
      for(var p=0;p<b64.length;p+=524288)AndroidBridge.chunk(b64.substring(p,p+524288));
      AndroidBridge.end();
    };
    r.readAsDataURL(blob);
  }
  function handle(a){
    if(!a||!a.href||a.href.indexOf('blob:')!==0)return false;
    var nm=a.getAttribute('download');if(nm===null)return false;
    fetch(a.href).then(function(x){return x.blob()}).then(function(b){send(b,nm||'diamond-file')});
    return true;
  }
  var oc=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){if(handle(this))return;return oc.apply(this,arguments)};
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a'):null;if(a&&handle(a)){e.preventDefault();e.stopPropagation()}},true);
})();
