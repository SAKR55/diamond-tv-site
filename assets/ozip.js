/* ZIP بسيط (تخزين بلا ضغط للكتابة، وفك deflate-raw للقراءة) لملفات xlsx/docx */
(function(){
var CT=(function(){var t=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
var enc=new TextEncoder(),dec=new TextDecoder('utf-8');
function u16(v,n){v.push(n&255,(n>>8)&255)}function u32(v,n){v.push(n&255,(n>>8)&255,(n>>16)&255,(n>>>24)&255)}
function zip(files){/* files: [{name, data:string|Uint8Array}] */
 var parts=[],cd=[],off=0;
 files.forEach(function(f){var nb=enc.encode(f.name),d=typeof f.data==='string'?enc.encode(f.data):f.data,c=crc(d),h=[];
  u32(h,0x04034b50);u16(h,20);u16(h,0x0800);u16(h,0);u16(h,0);u16(h,0x21);u32(h,c);u32(h,d.length);u32(h,d.length);u16(h,nb.length);u16(h,0);
  parts.push(new Uint8Array(h),nb,d);
  var e=[];u32(e,0x02014b50);u16(e,20);u16(e,20);u16(e,0x0800);u16(e,0);u16(e,0);u16(e,0x21);u32(e,c);u32(e,d.length);u32(e,d.length);u16(e,nb.length);u16(e,0);u16(e,0);u16(e,0);u16(e,0);u32(e,0);u32(e,off);
  cd.push(new Uint8Array(e),nb);off+=h.length+nb.length+d.length});
 var cdSize=0;cd.forEach(function(x){cdSize+=x.length});var end=[];u32(end,0x06054b50);u16(end,0);u16(end,0);u16(end,files.length);u16(end,files.length);u32(end,cdSize);u32(end,off);u16(end,0);
 return new Blob(parts.concat(cd,[new Uint8Array(end)]),{type:'application/zip'})}
function inflate(buf){var ds=new DecompressionStream('deflate-raw'),w=ds.writable.getWriter();w.write(buf);w.close();return new Response(ds.readable).arrayBuffer().then(function(a){return new Uint8Array(a)})}
function unzip(ab){/* returns Promise<{name:Uint8Array}> */
 var u=new Uint8Array(ab),dv=new DataView(ab),e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)return Promise.reject(new Error('ملف غير صالح'));
 var n=dv.getUint16(e+10,true),p=dv.getUint32(e+16,true),jobs=[],out={};
 for(var i=0;i<n;i++){var meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=dec.decode(u.subarray(p+46,p+46+nl));
  (function(name,meth,csz,lo){var ln=dv.getUint16(lo+26,true),lx=dv.getUint16(lo+28,true),st=lo+30+ln+lx,raw=u.subarray(st,st+csz);
   if(meth===0)out[name]=raw;else jobs.push(inflate(raw).then(function(d){out[name]=d}))})(name,meth,csz,lo);
  p+=46+nl+xl+cl}
 return Promise.all(jobs).then(function(){return out})}
window.OZip={zip:zip,unzip:unzip,text:function(u8){return dec.decode(u8)}};
})();
