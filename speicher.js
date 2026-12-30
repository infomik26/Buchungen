// Ersatz für die Claude-Umgebung: Daten liegen auf diesem Gerät, PDFs gehen über das Teilen-Menü raus.
(()=>{
const KEY='gripsholm-daten-v1',L=new Set();let D={};
const load=()=>{try{D=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{D={}}};load();
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){load();throw{code:'quota_exceeded',message:'Speicher voll oder gesperrt'}}};
const has=p=>!!D[p]&&!D[p].x,copy=x=>JSON.parse(JSON.stringify(x));
const snap=p=>({id:p.split('/').pop(),exists:has(p),data:()=>has(p)?copy(D[p].d):undefined,metadata:{fromCache:false,hasPendingWrites:false}});
const fire=()=>L.forEach(f=>f()),put=(p,d)=>{const old=D[p];D[p]={d:copy(d),t:Date.now()};try{keep()}catch(e){D[p]=old;throw e}fire()};
const sub=(f,cb)=>{const g=()=>cb(f());L.add(g);setTimeout(g);return()=>L.delete(g)};
addEventListener('storage',e=>{if(e.key===KEY){load();fire()}});
const db={doc:p=>({get:async()=>snap(p),set:async d=>put(p,d),update:async d=>{if(!has(p))throw{code:'invalid_argument'};put(p,{...D[p].d,...d})},delete:async()=>{D[p]={x:1,t:Date.now()};keep();fire()},onSnapshot:cb=>sub(()=>snap(p),cb)}),
 collection:c=>({onSnapshot:cb=>sub(()=>({docs:Object.keys(D).filter(k=>k.startsWith(c+'/')&&has(k)).sort().map(snap),metadata:{fromCache:false}}),cb)})};
const mime={pdf:'application/pdf',csv:'text/csv',json:'application/json'};
// Teilen braucht einen frischen Fingertipp; ist er abgelaufen, erscheint ein Knopf
const ask=file=>new Promise((ok,no)=>{const d=document.createElement('dialog');d.style.cssText='padding:20px;border-radius:12px;width:min(340px,90%);height:auto;margin:auto;text-align:center';const p=document.createElement('p'),b=document.createElement('button'),c=document.createElement('button');p.textContent='Das PDF ist fertig.';if(!file.name.endsWith('.pdf'))p.textContent='Die Datei ist fertig.';b.textContent='Jetzt teilen';b.className='go';b.style.cssText=c.style.cssText='width:100%;margin-top:12px';c.textContent='Abbrechen';d.append(p,b,c);document.body.append(d);d.showModal();const end=f=>{d.close();d.remove();f()};b.onclick=()=>navigator.share({files:[file]}).then(()=>end(ok),e=>end(()=>no({code:'declined'})));c.onclick=()=>end(()=>no({code:'declined'}));d.oncancel=e=>{e.preventDefault();end(()=>no({code:'declined'}))}});
const downloads={save:async({filename,data})=>{const file=new File([data],filename,{type:mime[filename.split('.').pop()]||'application/octet-stream'});
 if(navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')throw{code:'declined'};await ask(file)}}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}return{status:'saved'}}};
window.nurMailto=true;
window.claude={use:async n=>n==='db'?db:n==='downloads'?downloads:null};
// Sichern und Übertragen: je Eintrag gewinnt die neuere Fassung, auch bei gelöschten Buchungen
window.sicherung={export:()=>downloads.save({filename:'Gripsholm-Sicherung-'+new Date().toLocaleDateString('sv')+'.json',data:JSON.stringify({art:'gripsholm-sicherung',version:1,daten:D})}),
 import:async file=>{let j;try{j=JSON.parse(await file.text())}catch{throw{say:'Diese Datei ist keine Gripsholm-Sicherung.'}}if(j?.art!=='gripsholm-sicherung'||typeof j.daten!=='object')throw{say:'Diese Datei ist keine Gripsholm-Sicherung.'};let n=0;const old=copy(D);
  for(const[p,e]of Object.entries(j.daten)){if(!/^(bookings|prices|settings)\/[\w.~:@+-]+$/.test(p)||typeof e?.t!=='number'||!(e.x||e.d&&typeof e.d==='object'))continue;if(p==='settings/invoices'){const m={...(has(p)?D[p].d:{})};for(const y in e.d||{})m[y]=Math.max(+m[y]||0,+e.d[y]||0);D[p]={d:m,t:Math.max(e.t,D[p]?.t||0)};continue}if(!D[p]||e.t>D[p].t){D[p]=e.x?{x:1,t:e.t}:{d:e.d,t:e.t};n++}}
  try{keep()}catch(x){D=old;throw{say:'Der Speicher auf diesem Gerät ist voll oder gesperrt.'}}fire();return n}};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
