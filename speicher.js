// Verbindet die App mit dem Konto: Anmeldung, gemeinsamer Speicherstand in Firebase, PDFs über das Teilen-Menü.
(()=>{
const ALT='gripsholm-daten-v1',CS=['bookings','prices','settings'],L=new Set(),F=new Set(),W=window.wolke;
let D={},cache={},bad=null,ich=null;
const copy=x=>JSON.parse(JSON.stringify(x)),col=p=>p.split('/')[0],has=p=>!!D[p]&&!D[p]._x,pure=p=>{const{_t,_x,...d}=D[p];return copy(d)};
const live=()=>CS.every(c=>cache[c]===false),fire=()=>L.forEach(f=>f());
const snap=p=>({id:p.split('/').pop(),exists:has(p),data:()=>has(p)?pure(p):undefined,metadata:{fromCache:cache[col(p)]!==false}});
const tr=e=>{throw{code:e?.code==='permission-denied'?'invalid_argument':e?.code||'unknown'}},go=p=>p.catch(tr);
const sub=(c,f,cb,er)=>{const g=()=>{if(bad)return er?.();if(c in cache)cb(f())};L.add(g);setTimeout(g);return()=>L.delete(g)};
const db={doc:p=>({get:async()=>{try{const d=await W.fresh(p);if(d)D[p]=d;return{...snap(p),metadata:{fromCache:false}}}catch{return{...snap(p),metadata:{fromCache:true}}}},
  set:d=>go(W.set(p,{...copy(d),_t:Date.now()})),update:async d=>{if(!has(p))throw{code:'unknown'};await go(W.update(p,{...copy(d),_t:Date.now()}))},delete:()=>go(W.set(p,{_x:1,_t:Date.now()})),
  next:(k,min)=>W.next(p,k,min).catch(()=>{throw{msg:'Für eine neue Rechnungsnummer brauchst du eine Internetverbindung.'}}),onSnapshot:(cb,er)=>sub(col(p),()=>snap(p),cb,er)}),
 collection:c=>({onSnapshot:(cb,er)=>sub(c,()=>({docs:Object.keys(D).filter(k=>col(k)===c&&has(k)).sort().map(snap),metadata:{fromCache:cache[c]!==false}}),cb,er)})};
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
const mime={pdf:'application/pdf',csv:'text/csv',json:'application/json'};
const frage=(text,ja,nein)=>new Promise(ok=>{const d=el('dialog'),p=el('p',{textContent:text}),b=el('button',{textContent:ja,className:'go'}),c=el('button',{textContent:nein});d.style.cssText='padding:20px;border-radius:12px;width:min(340px,90%);height:fit-content;margin:auto;text-align:center';b.style.cssText=c.style.cssText='width:100%;margin-top:12px';d.append(p,b,c);document.body.append(d);d.showModal();const end=v=>{d.close();d.remove();ok(v)};b.onclick=()=>end(true);c.onclick=()=>end(false);d.oncancel=e=>{e.preventDefault();end(false)}});
// Teilen braucht einen frischen Fingertipp; ist er abgelaufen, erscheint ein Knopf
const ask=file=>new Promise((ok,no)=>{const d=document.createElement('dialog');d.style.cssText='padding:20px;border-radius:12px;width:min(340px,90%);height:fit-content;margin:auto;text-align:center';const p=document.createElement('p'),b=document.createElement('button'),c=document.createElement('button');p.textContent=file.name.endsWith('.pdf')?'Das PDF ist fertig.':'Die Datei ist fertig.';b.textContent='Jetzt teilen';b.className='go';b.style.cssText=c.style.cssText='width:100%;margin-top:12px';c.textContent='Abbrechen';d.append(p,b,c);document.body.append(d);d.showModal();const end=f=>{d.close();d.remove();f()};b.onclick=()=>navigator.share({files:[file]}).then(()=>end(ok),e=>end(()=>no({code:'declined'})));c.onclick=()=>end(()=>no({code:'declined'}));d.oncancel=e=>{e.preventDefault();end(()=>no({code:'declined'}))}});
const downloads={save:async({filename,data})=>{const file=new File([data],filename,{type:mime[filename.split('.').pop()]||'application/octet-stream'});
 if(navigator.canShare?.({files:[file]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')throw{code:'declined'};await ask(file)}}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}return{status:'saved'}}};

// Sicherung und alte Gerätedaten: je Eintrag gewinnt die neuere Fassung
const neuer=daten=>{const l=[];for(const[p,e]of Object.entries(daten)){if(!/^(bookings|prices|settings)\/[\w.~:@+-]+$/.test(p)||typeof e?.t!=='number'||!(e.x||e.d&&typeof e.d==='object'))continue;
  if(p==='settings/invoices'){const o=has(p)?pure(p):{},m={...o};let n=0;for(const y in e.d||{})if((+e.d[y]||0)>(+o[y]||0)){m[y]=+e.d[y];n=1}if(n)l.push([p,{...m,_t:Date.now()}]);continue}
  if(D[p]?e.t>(D[p]._t||0):!e.x)l.push([p,e.x?{_x:1,_t:e.t}:{...e.d,_t:e.t}])}return l};
const zahl=l=>l.filter(([p])=>p!=='settings/invoices').length;
window.sicherung={export:async()=>{if(!live())throw{};await downloads.save({filename:'Gripsholm-Sicherung-'+new Date().toLocaleDateString('sv')+'.json',data:JSON.stringify({art:'gripsholm-sicherung',version:1,daten:Object.fromEntries(Object.keys(D).map(p=>[p,D[p]._x?{x:1,t:D[p]._t}:{d:pure(p),t:D[p]._t||0}]))})})},
 import:async file=>{const no={say:'Diese Datei ist keine Gripsholm-Sicherung.'};let j;try{j=JSON.parse(await file.text())}catch{throw no}if(j?.art!=='gripsholm-sicherung'||!j.daten||typeof j.daten!=='object')throw no;if(!live())throw{say:'Dafür brauchst du eine Internetverbindung.'};const l=neuer(j.daten);
  try{await W.many(l)}catch{throw{say:'Das Speichern im Konto hat nicht geklappt. Bitte versuche es noch einmal.'}}return zahl(l)}};
let altDran=false;const altes=async()=>{if(altDran||!live())return;altDran=true;let a;try{a=JSON.parse(localStorage.getItem(ALT)||'null')}catch{}if(!a)return;const l=neuer(a),weg=()=>{try{localStorage.removeItem(ALT)}catch{}};if(!l.length)return weg();
 if(await frage('Auf diesem Gerät liegen noch Daten aus der Zeit vor dem Konto. Sollen sie in das Konto übernommen werden?','In das Konto übernehmen','Später'))try{await W.many(l);weg()}catch{await frage('Das Übernehmen hat nicht geklappt. Beim nächsten Öffnen fragt die App noch einmal.','OK','Schließen')}};

// Anmeldung
const tor=el('div',{id:'tor'});tor.setAttribute('role','dialog');tor.setAttribute('aria-modal','true');tor.setAttribute('aria-label','Anmelden');
document.head.append(el('style',{textContent:'#tor{position:fixed;inset:0;z-index:50;background:var(--bg);overflow:auto}#tor form,#tor .mo{max-width:420px;margin:auto;padding:28px 16px 40px}#tor h2{margin-bottom:6px}#tor label{margin-top:16px}#tor header p{position:relative;font-size:13px;font-weight:600;line-height:1.3}#tor .go{width:100%;margin-top:20px}#tor .li{width:100%;margin-top:10px;border-color:transparent;background:none;text-decoration:underline;font-weight:500}'}));
const kopf=document.querySelector('header').cloneNode(true),warte=el('p',{className:'mo mute',textContent:'Einen Moment …'});kopf.querySelector('#ver').removeAttribute('id');kopf.querySelector('h1').outerHTML='<h1 aria-hidden="true">Gripsholm</h1>';tor.append(kopf,warte);document.body.append(tor);
const sperre=an=>{tor.hidden=!an;document.documentElement.style.overflow=an?'hidden':'';for(const e of document.body.children)if(e!==tor)e.inert=an};
document.addEventListener('DOMContentLoaded',()=>{if(!tor.hidden)sperre(true)});sperre(true);
const FE={'auth/too-many-requests':'Zu viele Versuche. Warte ein paar Minuten und versuche es dann noch einmal.','auth/network-request-failed':'Keine Verbindung. Prüfe dein Internet.','auth/user-disabled':'Dieses Konto ist gesperrt.','auth/operation-not-allowed':'In Firebase ist die Anmeldung mit E-Mail und Passwort noch nicht eingeschaltet.','auth/configuration-not-found':'In Firebase ist die Anmeldung mit E-Mail und Passwort noch nicht eingeschaltet.'};
const maske=()=>{if(document.getElementById('torF'))return;const f=el('form',{id:'torF',noValidate:true});f.innerHTML='<h2>Anmelden</h2><p class="mute">Melde dich mit deinem Konto an, um die Buchungen zu sehen.</p><label>E-Mail-Adresse<input id="torE" type="email" autocomplete="username" autocapitalize="none" spellcheck="false"></label><label>Passwort<input id="torP" type="password" autocomplete="current-password"></label><p id="torM" role="alert" style="font-weight:600;margin-top:14px"></p><button class="go" id="torB">Anmelden</button><button type="button" class="li" id="torR">Passwort vergessen</button>';warte.replaceWith(f);
 const g=i=>document.getElementById(i),m=t=>g('torM').textContent=t;
 f.onsubmit=async e=>{e.preventDefault();const a=g('torE').value.trim(),p=g('torP').value;if(!a||!p)return m('Gib E-Mail-Adresse und Passwort ein.');m('');g('torB').disabled=true;g('torB').textContent='Wird angemeldet …';try{await W.login(a,p);g('torP').value=''}catch(x){m(FE[x?.code]||(/credential|password|user-not-found|invalid-email/.test(x?.code)?'E-Mail-Adresse oder Passwort stimmt nicht.':'Die Anmeldung hat nicht geklappt. Bitte versuche es noch einmal.'))}g('torB').disabled=false;g('torB').textContent='Anmelden'};
 g('torR').onclick=async()=>{const a=g('torE').value.trim();if(!/^\S+@\S+\.\S+$/.test(a))return m('Gib zuerst deine E-Mail-Adresse ein.');try{await W.reset(a)}catch(x){if(!/user-not-found/.test(x?.code))return m(FE[x?.code]||'Das hat nicht geklappt. Bitte versuche es noch einmal.')}m('Wenn es dieses Konto gibt, kommt gleich eine E-Mail mit einem Link für ein neues Passwort. Sieh auch im Spam-Ordner nach.')}};
const drin=new Promise(ok=>{if(!W){warte.textContent='Die Anmeldung konnte nicht geladen werden. Öffne die App noch einmal.';return}
 W.user(u=>{if(!u){if(ich)return location.reload();return maske()}if(ich)return ich.uid===u.uid||location.reload();ich=u;
  for(const c of CS)W.listen(c,(docs,fc)=>{for(const k in D)if(col(k)===c)delete D[k];Object.assign(D,docs);cache[c]=fc;fire();altes()},()=>{bad=true;fire()});
  sperre(false);const w=document.getElementById('kW');if(w)w.textContent=u.email;ok(db)})});
window.konto={mail:()=>ich?.email||'',abmelden:async()=>{const s=await Promise.race([W.synced().then(()=>true,()=>false),new Promise(r=>setTimeout(r,5000,false))]);if(!s&&!await frage('Deine letzten Änderungen sind noch nicht im Konto gespeichert, vermutlich fehlt das Internet. Beim Abmelden gehen sie verloren.','Trotzdem abmelden','Abbrechen'))return;ich=null;sperre(true);await W.logout();location.reload()}};
window.nurMailto=true;
window.claude={use:async n=>n==='db'?drin:n==='downloads'?downloads:null};
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
