/* Mein Kochbuch – iPhone-Brücke (vor pre.js). Ersetzt die Android-Schnittstelle KochbuchApp
   durch Web-Technik: Fotos in IndexedDB, Sicherung per Teilen-Menü, Timer mit Ton. */
(function(){
const PK='kb_ios_photos';
const lsGet=()=>{try{return JSON.parse(localStorage.getItem(PK)||'[]')||[]}catch(e){return[]}};
const lsSet=a=>{try{localStorage.setItem(PK,JSON.stringify([...new Set(a)]))}catch(e){}};
const okId=id=>/^[A-Za-z0-9_-]{1,80}$/.test(String(id||''));
const kb=()=>window.KB||{};

/* ---------- IndexedDB für Fotos ---------- */
let dbp=null;
function db(){if(!dbp)dbp=new Promise((res,rej)=>{const r=indexedDB.open('kochbuch',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbp}
function tx(mode,fn){return db().then(d=>new Promise((res,rej)=>{const t=d.transaction('photos',mode),s=t.objectStore('photos');let out;
 const r=fn(s);if(r)r.onsuccess=()=>{out=r.result};t.oncomplete=()=>res(out);t.onerror=t.onabort=()=>rej(t.error)}))}
const idbGet=id=>tx('readonly',s=>s.get(id));
const idbPut=(id,b)=>tx('readwrite',s=>s.put(b,id));
const idbDel=id=>tx('readwrite',s=>s.delete(id));
const idbKeys=()=>tx('readonly',s=>s.getAllKeys());
const idbClear=()=>tx('readwrite',s=>s.clear());

try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* Aufräumen: Fotos, die nicht mehr in der Liste stehen, löschen */
setTimeout(()=>{idbKeys().then(ks=>{const keep=new Set(lsGet());for(const k of ks||[])if(!keep.has(k))idbDel(k).catch(()=>{})}).catch(()=>{})},4000);

/* ---------- Eigene Fotos anzeigen: img/<id>.jpg -> Bild aus IndexedDB ---------- */
const URLS={};
const RX=/^img\/([A-Za-z0-9_-]+)\.jpg(\?|$)/;
function fix(img){const s=img.getAttribute('src')||'';const m=RX.exec(s);if(!m)return;const id=m[1];
 if(!lsGet().includes(id))return;
 if(URLS[id]){img.src=URLS[id];return}
 img.style.visibility='hidden';
 idbGet(id).then(b=>{if(b){URLS[id]=URLS[id]||URL.createObjectURL(b);img.src=URLS[id]}img.style.visibility=''}).catch(()=>{img.style.visibility=''})}
function scan(n){if(n.nodeType!==1)return;if(n.tagName==='IMG')fix(n);else n.querySelectorAll&&n.querySelectorAll('img').forEach(fix)}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes')fix(m.target);else m.addedNodes.forEach(scan)}})
 .observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['src']});

/* ---------- Foto aufnehmen / wählen ---------- */
function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
 im.onload=()=>{try{const max=1800,w=im.naturalWidth,h=im.naturalHeight,f=Math.min(1,max/Math.max(w,h));
  const c=document.createElement('canvas');c.width=Math.round(w*f);c.height=Math.round(h*f);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
  c.toBlob(b=>b?res(b):rej(new Error('blob')),'image/jpeg',0.85)}catch(e){rej(e)}};
 im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u})}
function filePicker(accept,capture,cb){const i=document.createElement('input');i.type='file';if(accept)i.accept=accept;if(capture)i.setAttribute('capture',capture);
 i.style.cssText='position:fixed;left:-9999px;opacity:0';document.body.appendChild(i);
 i.addEventListener('change',()=>{const f=i.files&&i.files[0];i.remove();if(f)cb(f)});i.click()}

/* ---------- Dialog (gleiches Aussehen wie die App-Dialoge) ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let pendingFile=null;
function askShare(file){pendingFile=file;const old=document.getElementById('kbask');if(old)old.remove();
 const w=document.createElement('div');w.id='kbask';
 w.innerHTML=`<div class="kbbox"><p>Deine Sicherung ist fertig (${esc((file.size/1048576).toFixed(1).replace('.',','))} MB). Tippe auf „Sichern“ und wähle dann z. B. „In Dateien sichern“ (iCloud Drive) oder schick sie dir selbst.</p><div class="acts"><button class="btn" id="kbios_share">Sichern</button><button class="btn sec" id="kbno">Abbrechen</button></div></div>`;
 document.body.appendChild(w)}
function download(file){const u=URL.createObjectURL(file),a=document.createElement('a');a.href=u;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('#kbios_share');if(!t)return;e.stopImmediatePropagation();e.preventDefault();
 const f=pendingFile,w=document.getElementById('kbask');if(w)w.remove();if(!f)return;pendingFile=null;
 if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Kochbuch-Sicherung'})
  .then(()=>kb().exported&&kb().exported(true)).catch(err=>{if(err&&err.name==='AbortError')kb().exported&&kb().exported(false);else{download(f);kb().exported&&kb().exported(true)}})}
 else{download(f);kb().exported&&kb().exported(true)}},true);

const b64=blob=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=()=>rej(r.error);r.readAsDataURL(blob)});
function unb64(s){const bin=atob(s),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:'image/jpeg'})}
const pad=n=>String(n).padStart(2,'0');

/* ---------- Timer mit Ton (auch bei Lautlos-Schalter) ---------- */
let ac=null;const TM=new Map(),RING=new Set();let tick=null,beeper=null,autoStop=null;
function audio(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
  const b=ac.createBuffer(1,1,22050),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start(0)}catch(e){}}
function beep(){if(!ac)return;try{if(ac.state!=='running')ac.resume();const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
 o.frequency.value=880;o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0,t);
 for(let k=0;k<3;k++){g.gain.setValueAtTime(.35,t+k*.35);g.gain.setValueAtTime(0,t+k*.35+.2)}o.start(t);o.stop(t+1.1)}catch(e){}}
function stopRing(){RING.clear();clearInterval(beeper);beeper=null;clearTimeout(autoStop)}
function check(){const now=Date.now();for(const [id,t] of TM)if(t.end<=now){TM.delete(id);RING.add(id);
  if(!beeper){beep();beeper=setInterval(beep,1500);clearTimeout(autoStop);autoStop=setTimeout(stopRing,60000)}
  try{navigator.vibrate&&navigator.vibrate([400,200,400])}catch(e){}
  kb().timerDone&&kb().timerDone(id)}
 if(!TM.size){clearInterval(tick);tick=null}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(ac&&ac.state!=='running')ac.resume().catch(()=>{});check()}});

/* ---------- Die Schnittstelle, die die App-Erweiterung erwartet ---------- */
window.KochbuchApp={
 photos(){return JSON.stringify(lsGet())},
 deletePhoto(id){lsSet(lsGet().filter(x=>x!==id));if(URLS[id]){URL.revokeObjectURL(URLS[id]);delete URLS[id]}idbDel(id).catch(()=>{})},
 pickPhoto(id,mode){if(!okId(id))return;
  filePicker('image/*',mode==='camera'?'environment':null,f=>{
   shrink(f).then(b=>idbPut(id,b)).then(()=>{lsSet(lsGet().concat(id));if(URLS[id]){URL.revokeObjectURL(URLS[id]);delete URLS[id]}kb().photoDone&&kb().photoDone(id)})
    .catch(()=>{kb().photoFailed&&kb().photoFailed('Foto konnte nicht geladen werden')})})},
 exportBackup(storageJson){(async()=>{const photos={};
   for(const id of lsGet()){try{const b=await idbGet(id);if(b)photos[id]=await b64(b)}catch(e){}}
   const d=new Date(),created=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
   const json=JSON.stringify({app:'Mein Kochbuch',version:1,created,storage:storageJson,photos});
   askShare(new File([json],`Kochbuch-Sicherung-${created.slice(0,10)}.json`,{type:'application/json'}))
  })().catch(()=>kb().exported&&kb().exported(false))},
 importBackup(){filePicker('',null,f=>{(async()=>{let o;try{o=JSON.parse(await f.text())}catch(e){throw new Error('bad')}
   if(!o||o.app!=='Mein Kochbuch'||typeof o.storage!=='string')throw new Error('bad');
   const st=JSON.parse(o.storage);if(!st||typeof st!=='object')throw new Error('bad');
   const ids=[];await idbClear();
   for(const id in (o.photos||{})){if(!okId(id))continue;try{await idbPut(id,unb64(o.photos[id]));ids.push(id)}catch(e){}}
   st[PK]=JSON.stringify(ids);
   kb().restore&&kb().restore(JSON.stringify(st))
  })().catch(()=>kb().importFailed&&kb().importFailed('Die Datei ist keine gültige Kochbuch-Sicherung'))})},
 startTimer(id,sec,label){audio();TM.set(id,{end:Date.now()+Math.max(1,sec)*1000,label});RING.delete(id);if(!tick)tick=setInterval(check,500)},
 cancelTimer(id){TM.delete(id);RING.delete(id);if(!RING.size)stopRing()}
};

/* ---------- Offline-Modus ---------- */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
