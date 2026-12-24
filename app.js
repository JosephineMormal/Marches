{
const {pd,iso,addD,addM,diff,rid,schedule,generate,meetings,withMeetings,leadDays}=window.CORE;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const t0=new Date();const TODAY=new Date(t0.getFullYear(),t0.getMonth(),t0.getDate());
const fd=d=>d?d.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'}):'–';
const fds=d=>d?d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'–';
const eur=n=>(+n||0).toLocaleString('fr-FR',{style:'currency',currency:'EUR',maximumFractionDigits:0});
const eurK=n=>{n=+n||0;return n>=1e6?(n/1e6).toLocaleString('fr-FR',{maximumFractionDigits:1})+' M€':Math.round(n/1e3).toLocaleString('fr-FR')+' k€'};
const toast=m=>{const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3800)};
const opts=(list,cur,blank)=>(blank!=null?`<option value="">${esc(blank)}</option>`:'')+list.map(x=>{const[v,l]=Array.isArray(x)?x:[x,x];return`<option value="${esc(v)}"${String(cur??'')===String(v)?' selected':''}>${esc(l)}</option>`}).join('');
/* ---------- calendrier en français : remplace tous les champs date (saisie jj/mm/aaaa ou clic) ---------- */
const VD=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
const frD=i=>{const d=pd(i);return d?`${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`:''};
const parseFr=t=>{const m=/^\s*(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})\s*$/.exec(t||'');if(!m)return'';let y=+m[3];if(y<100)y+=2000;const d=new Date(y,m[2]-1,+m[1]);return d.getMonth()===m[2]-1&&d.getDate()===+m[1]?iso(d):''};
function upgrade(el){if(el.dataset.dp)return;const v=VD.get.call(el);el.type='text';el.dataset.dp='1';el.classList.add('dp');el.inputMode='numeric';el.autocomplete='off';if(!el.placeholder)el.placeholder='jj/mm/aaaa';
  el.dataset.iso=v||'';VD.set.call(el,frD(v));
  Object.defineProperty(el,'value',{configurable:true,get(){return this.dataset.iso||''},set(x){this.dataset.iso=x||'';VD.set.call(this,frD(x))}});}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches?.('input[type=date]'))upgrade(n);n.querySelectorAll?.('input[type=date]').forEach(upgrade)}}).observe(document.body,{childList:true,subtree:true});
document.querySelectorAll('input[type=date]').forEach(upgrade);
document.addEventListener('input',e=>{const el=e.target;if(!el.dataset?.dp)return;const t=VD.get.call(el);el.dataset.iso=t.trim()?parseFr(t):'';if(t.trim()&&!el.dataset.iso)e.stopImmediatePropagation()},true);
document.addEventListener('change',e=>{const el=e.target;if(el.dataset?.dp){const t=VD.get.call(el);if(t.trim()&&!parseFr(t)){VD.set.call(el,frD(el.dataset.iso));toast('Date non reconnue : utilisez jj/mm/aaaa.')}}},true);
const DPM=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const dpBox=document.createElement('div');dpBox.id='dpk';dpBox.hidden=true;document.body.appendChild(dpBox);let dpEl=null,dpMonth=null;
function dpOpen(el){if(el.disabled||el.readOnly)return;dpEl=el;const d=pd(el.dataset.iso)||TODAY;dpMonth=new Date(d.getFullYear(),d.getMonth(),1);dpDraw();dpBox.hidden=false;dpPlace()}
function dpPlace(){if(!dpEl)return;const r=dpEl.getBoundingClientRect();const h=dpBox.offsetHeight,w=dpBox.offsetWidth;let top=r.bottom+4;if(top+h>innerHeight-4)top=Math.max(4,r.top-h-4);dpBox.style.top=top+'px';dpBox.style.left=Math.max(4,Math.min(r.left,innerWidth-w-4))+'px'}
function dpDraw(){const y=dpMonth.getFullYear(),m=dpMonth.getMonth();const first=(new Date(y,m,1).getDay()+6)%7;const nd=new Date(y,m+1,0).getDate();const sel=dpEl?.dataset.iso;
  let c='';for(let i=0;i<first;i++)c+='<span></span>';
  for(let d=1;d<=nd;d++){const dt=new Date(y,m,d);const k=iso(dt);const we=dt.getDay()===0||dt.getDay()===6||window.CORE.isHoliday(dt);c+=`<button type="button" data-d="${k}" class="${k===sel?'on ':''}${k===iso(TODAY)?'td ':''}${we?'we':''}">${d}</button>`}
  dpBox.innerHTML=`<div class="dph"><button type="button" data-m="-1" aria-label="Mois précédent">‹</button><b>${DPM[m]} ${y}</b><button type="button" data-m="1" aria-label="Mois suivant">›</button></div><div class="dpg">${['lu','ma','me','je','ve','sa','di'].map(x=>`<i>${x}</i>`).join('')}${c}</div><div class="dpf"><button type="button" data-t="1">Aujourd’hui</button><button type="button" data-x="1">Effacer</button></div>`}
function dpSet(v){const el=dpEl;if(!el)return;el.value=v;dpClose();el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
function dpClose(){dpBox.hidden=true;dpEl=null}
dpBox.addEventListener('mousedown',e=>e.preventDefault());
dpBox.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.m){dpMonth=new Date(dpMonth.getFullYear(),dpMonth.getMonth()+(+b.dataset.m),1);dpDraw();return}if(b.dataset.d)dpSet(b.dataset.d);if(b.dataset.t)dpSet(iso(TODAY));if(b.dataset.x)dpSet('')});
document.addEventListener('click',e=>{const el=e.target.closest?.('input.dp');if(el){if(dpEl!==el)dpOpen(el);return}if(!e.target.closest('#dpk'))dpClose()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dpBox.hidden){dpClose();e.stopPropagation()}},true);
addEventListener('scroll',()=>dpPlace(),true);addEventListener('resize',dpPlace);

const JOURS=['Dim.','Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.'];
const LOCS=['Pays de Mormal','Département','Région','National'];
const NATURES=["Fournitures","Services","Travaux","Prestations intellectuelles"];
const STATUTS=["À faire","En cours","Fait"];
const ACTEURS=[["Marchés","Service marchés"],["Prescripteur","Service prescripteur"],["Jalon","Jalon"],["Réunion","Réunion marchés / prescripteur"]];
const CONDS=[["toujours","Toujours"],["visite","Si visite de site"],["negociation","Si négociation"],["lots","Si plusieurs lots"],["complexe","Si marché complexe"]];
const ECTYPES=["Conseil communautaire","Envoi des délibérations","Commission d’appel d’offres"];
const ecCls=t=>t==="Conseil communautaire"?"ev-c":t==="Envoi des délibérations"?"ev-d":t==="Commission d’appel d’offres"?"ev-a":"ev-o";

const OPT0=[{id:'negociation',nom:'Négociation'},{id:'sourcing',nom:'Sourcing'},{id:'benchmark',nom:'Benchmark'}];
const S={SV:[],O:OPT0,admin:null,me:null,db:null,auth:null,profil:null,M:[],C:[],A:[],E:[],T:[],U:[],K:[],P:null,lues:{},loaded:new Set(),
  pscale:'trimestre',cscale:'semestre',cview:'gantt',open:new Set(),openInit:false,tpSel:null,tpDraft:null};
const NEED=['marches','contrats','agents','echeances','modeles','utilisateurs'];
const monAgent=()=>S.profil?.agentId||S.A.find(a=>a.userId&&a.userId===S.me)?.id||'';
const compte=uid=>S.U.find(u=>u.id===uid);
let SCHED=new Map();
const byId=a=>Object.fromEntries(a.map(x=>[x.id,x]));
const agent=id=>S.A.find(a=>a.id===id);
const nom=id=>agent(id)?.nom||'';
const tplOf=id=>S.T.find(t=>t.id===id);

/* ---------- calculs ---------- */
function recompute(){
  SCHED=new Map();const A=byId(S.A),E=byId(S.E);for(const m of S.M)SCHED.set(m.id,schedule(m,A,E));
}
const isMs=t=>t.acteur==='Jalon'||t.acteur==='Réunion';
const lateT=t=>t.statut!=='Fait'&&t.fin&&t.fin<TODAY&&!isMs(t);
function infoM(m){
  const s=SCHED.get(m.id);
  if(m.contratAttribueId&&S.C.some(c=>c.id===m.contratAttribueId))return{s,st:'Notifié',cl:'t-green',late:[],done:true};
  if(!s||!s.ok)return{s,st:'Date d’ancrage à saisir',cl:'t-grey',late:[]};
  const late=s.T.filter(lateT);const todo=s.T.filter(t=>t.statut!=='Fait'&&!isMs(t));
  let st,cl;
  if(!todo.length){st='Terminé';cl='t-green'}
  else if(s.conflit){st=`Échéance compromise (+${s.conflit} j)`;cl='t-red'}
  else if(late.length){st=late.length+(late.length>1?' tâches en retard':' tâche en retard');cl='t-red'}
  else if(s.T.some(t=>t.statut==='En cours')){st='En cours';cl='t-blue'}
  else if(s.debut<=addD(TODAY,14)){st='Démarre bientôt';cl='t-amber'}
  else{st='Planifié';cl='t-green'}
  return{s,st,cl,late,done:!todo.length}
}
function infoC(c){
  const fin=pd(c.dateFin),deb=pd(c.dateDebut);const reco=Math.max(0,+c.reconductionsRestantes||0);const dur=+c.dureeReconductionMois||12;
  const finMax=fin?addM(fin,reco*dur):null;const dec=fin&&reco>0?addM(fin,-(+c.preavisMois||0)):null;
  const lie=S.M.find(m=>m.contratId===c.id&&!infoM(m).done);
  const rec=c.type!=='Ponctuel';const lead=leadDays(tplOf(c.modele))+60;
  let st,cl,date=finMax,txt;
  if(!fin){st='Dates à compléter';cl='t-grey'}
  else if(finMax<TODAY){st=rec?'Échu':'Terminé';cl=rec?'t-red':'t-grey';txt=rec?'Contrat récurrent échu : vérifier la continuité du besoin':null}
  else if(dec&&dec<=addD(TODAY,90)){st=dec<TODAY?'Décision de reconduction en retard':'Reconduction à décider';cl=dec<TODAY?'t-red':'t-amber';date=dec;txt=`Décider de la reconduction (préavis ${+c.preavisMois||0} mois)`}
  else if(rec&&lie){st='Renouvellement en cours';cl='t-blue'}
  else if(rec&&finMax<=addD(TODAY,lead)){st='Renouvellement à lancer';cl='t-red';date=addD(finMax,-lead+60);txt='Lancer la procédure de renouvellement'}
  else if(!rec&&finMax<=addD(TODAY,90)){st='Fin prochaine';cl='t-grey'}
  else{st='En cours';cl='t-green'}
  return{deb,fin,finMax,dec,reco,dur,lie,st,cl,date,txt,rec}
}

/* ---------- Gantt ---------- */
const SC={semaine:{l:'Semaine',ppd:34,tick:'day',pad:[7,42]},mois:{l:'Mois',ppd:9,tick:'week',pad:[21,120]},trimestre:{l:'Trimestre',ppd:3,tick:'month',pad:[45,330]},semestre:{l:'Semestre',ppd:1.4,tick:'month',pad:[90,700]},annee:{l:'Année',ppd:.6,tick:'quarter',pad:[200,1500]}};
const MO=['janv','févr','mars','avr','mai','juin','juil','août','sept','oct','nov','déc'];
function ticks(start,end,k){
  const out=[];let d;
  if(k==='day'){for(d=start;d<=end;d=addD(d,1))out.push([d,d.getDate()===1?MO[d.getMonth()]:(d.getDay()===1?JOURS[1]+' '+d.getDate():String(d.getDate())),d.getDate()===1])}
  else if(k==='week'){d=addD(start,(8-start.getDay())%7);for(;d<=end;d=addD(d,7))out.push([d,d.getDate()+' '+MO[d.getMonth()],false])}
  else if(k==='month'){d=new Date(start.getFullYear(),start.getMonth()+1,1);for(;d<=end;d=addM(d,1))out.push([d,d.getMonth()===0?String(d.getFullYear()):MO[d.getMonth()],d.getMonth()===0])}
  else{d=new Date(start.getFullYear(),Math.floor(start.getMonth()/3)*3+3,1);for(;d<=end;d=addM(d,3))out.push([d,'T'+(d.getMonth()/3+1)+' '+d.getFullYear(),d.getMonth()===0])}
  return out;
}
function gantt(el,rows,scale,marks,keep){
  const sc=SC[scale];const ds=rows.flatMap(r=>r.bars.flatMap(b=>[b.a,b.b])).filter(Boolean);
  let start=addD(TODAY,-sc.pad[0]),end=addD(TODAY,sc.pad[1]);
  if(ds.length){const mn=new Date(Math.min(...ds)),mx=new Date(Math.max(...ds));if(mn<start)start=addD(mn,-7);if(mx>end)end=addD(mx,14)}
  if(diff(end,start)>4000)end=addD(start,4000);
  const W=Math.round((diff(end,start)+1)*sc.ppd);const x=d=>Math.round(diff(d,start)*sc.ppd);
  const tk=ticks(start,end,sc.tick);
  let layer=tk.map(([d,,y])=>`<span class="tk" style="left:${x(d)}px${y?';border-color:var(--soft)':''}"></span>`).join('');
  if(sc.ppd>=8)for(let d=start;d<=end;d=addD(d,1)){const w=d.getDay();if(w===6)layer+=`<span class="we" style="left:${x(d)}px;width:${2*sc.ppd}px"></span>`}
  for(const e of marks||[]){const d=pd(e.date);if(d&&d>=start&&d<=end)layer+=`<span class="ec" style="left:${x(d)+Math.round(sc.ppd/2)}px" ></span>`}
  layer+=`<span class="td" style="left:${x(TODAY)+Math.round(sc.ppd/2)}px"></span>`;
  const head=`<div class="gr gh"><div class="gl">${esc(rows.headLabel||'')}</div><div class="gt" style="width:${W}px">${tk.map(([d,l,y])=>`<span class="${y?'y':''}" style="left:${x(d)}px">${esc(l)}</span>`).join('')}${(marks||[]).filter(e=>{const d=pd(e.date);return d&&d>=start&&d<=end}).map(e=>`<span title="${esc((e.libelle||e.type)+' – '+fd(pd(e.date)))}" style="left:${x(pd(e.date))}px;top:18px;color:var(--amber);font-weight:700">▾</span>`).join('')}</div></div>`;
  const body=rows.map(r=>`<div class="gr${r.group?' gg':''}${r.cls?' '+r.cls:''}"${r.attrs||''}><div class="gl">${r.label}</div><div class="gt" style="width:${W}px">${r.bars.map(b=>{
      if(!b.a)return'';
      if(b.ms)return`<span class="ms ${b.cls||''}" style="left:${x(b.a)+Math.round(sc.ppd/2)}px" title="${esc(b.title||'')}"></span>`;
      return`<span class="bar ${b.cls||''}" style="left:${x(b.a)}px;width:${Math.max(3,Math.round((diff(b.b,b.a)+1)*sc.ppd))}px" title="${esc(b.title||'')}"></span>`}).join('')}</div></div>`).join('');
  const prev=el.dataset.scale===scale?el.scrollLeft:null;
  el.innerHTML=`<div class="gi" style="width:calc(var(--lw) + ${W}px)"><div class="layer" style="left:var(--lw);width:${W}px">${layer}</div>${head}${body||'<div class="empty" style="position:sticky;left:0;width:min(100%,600px)">Rien à afficher avec ces filtres.</div>'}</div>`;
  el.dataset.scale=scale;
  const lw=el.querySelector('.gh .gl')?.offsetWidth||0;
  el._today=()=>{el.scrollLeft=Math.max(0,x(TODAY)-60)};
  if(prev!=null&&keep)el.scrollLeft=prev;else el.scrollLeft=Math.max(0,x(TODAY)-60);
  void lw;
}
function segScale(id,cur,cb){$(id).innerHTML=Object.entries(SC).map(([k,v])=>`<button type="button" data-s="${k}" aria-pressed="${k===cur}">${v.l}</button>`).join('');$(id).onclick=e=>{const b=e.target.closest('[data-s]');if(b)cb(b.dataset.s)}}

/* ---------- navigation ---------- */
const VIEWS_ADMIN=[['ensemble','Vue d’ensemble'],['planification','Planification'],['contrats','Contrats en cours'],['parametres','Paramètres']];
const VIEWS_AGENT=[['planification','Mon planning'],['contrats','Contrats de mon service']];
const views=()=>S.admin===false?VIEWS_AGENT:VIEWS_ADMIN;
function route(){
  const V=views();const h=location.hash.slice(1)==='equipe'?'parametres':location.hash.slice(1);const v=V.some(x=>x[0]===h)?h:V[0][0];
  $('#nav').innerHTML=V.map(([k,l])=>`<a href="#${k}" ${k===v?'aria-current="page"':''}>${esc(l)}</a>`).join('');
  for(const k of ['ensemble','planification','contrats','parametres'])$('#v-'+k).hidden=k!==v;
  S.view=v;render();
}
addEventListener('hashchange',route);

function render(){
  recompute();
  document.querySelectorAll('.adm').forEach(b=>b.hidden=!S.admin);
  const v=S.view;
  if(v==='ensemble')renderEnsemble();
  if(v==='planification')renderPlan(true);
  if(v==='contrats')renderContrats(true);
  if(v==='parametres'){renderParams();renderEquipe();renderPieces();renderModele();}
  renderBell();
}

/* ---------- vue d'ensemble ---------- */
function renderEnsemble(){
  const al=[];
  for(const m of S.M){const i=infoM(m);if(!i.s?.ok){al.push({d:null,t:'Date d’ancrage à saisir',o:m.objet,cl:'t-grey',k:'m',id:m.id});continue}
    if(i.s.conflit)al.push({d:i.s.anc,t:`Retard de ${i.s.conflit} j : l’échéance du ${fd(i.s.anc)} n’est plus tenable`,o:m.objet+' · rattraper le retard ou viser une date ultérieure',cl:'t-red',k:'m',id:m.id});
    for(const t of i.late)al.push({d:t.fin,t:'En retard : '+t.nom,o:m.objet+(t.agentId?' · '+nom(t.agentId):''),cl:'t-red',k:'m',id:m.id});
    for(const t of i.s.T)if(t.acteur==='Réunion'&&t.statut!=='Fait'&&t.debut>=addD(TODAY,-7)&&t.debut<=addD(TODAY,21))al.push({d:t.debut,t:'Réunion à organiser : '+t.nom.replace(/^Réunion marchés \/ prescripteur : /,''),o:m.objet+' · service marchés et service prescripteur',cl:'t-amber',k:'m',id:m.id});
    for(const t of i.s.T)if(t.statut==='À faire'&&!isMs(t)&&t.debut>=TODAY&&t.debut<=addD(TODAY,14))al.push({d:t.debut,t:'À démarrer : '+t.nom,o:m.objet+(t.agentId?' · '+nom(t.agentId):' · non affecté'),cl:'t-amber',k:'m',id:m.id});}
  for(const c of S.C){const i=infoC(c);if(i.txt)al.push({d:i.date,t:i.txt,o:(c.numero?c.numero+' · ':'')+c.objet,cl:i.cl,k:'c',id:c.id});
    for(const x of avAlerts(c))al.push({d:null,t:`Avenants cumulés : ${pct(x.pct)} du montant initial`,o:c.objet+(x.u.label?' · '+x.u.label:'')+` · limite de ${LIM(c).max} % (${LIM(c).txt})`,cl:'t-red',k:'c',id:c.id})}
  if(S.loaded.has('modeles')&&!S.T.length)al.push({d:null,t:'Premier lancement : chargez les procédures types',o:'Paramètres › Premier lancement (et, si vous le souhaitez, le jeu d’exemple fictif)',cl:'t-amber',k:'s',id:'seed'});
  for(const u of S.U)if(u.role==='demande')al.push({d:null,t:'Demande d’accès : '+(u.nom||u.email),o:u.email+' · attribuez un rôle dans Paramètres › Agents',cl:'t-amber',k:'u',id:u.id});
  al.sort((a,b)=>(a.d||0)-(b.d||0));
  const n=al.filter(a=>a.cl==='t-red'||!a.d||a.d<=addM(TODAY,3)).length;
  $('#h-n').textContent=n;$('#h-t').textContent=n>1?'Points d’attention dans les 3 prochains mois':'Point d’attention dans les 3 prochains mois';
  const act=S.C.filter(c=>{const i=infoC(c);return i.finMax&&i.finMax>=TODAY});
  $('#k1').textContent=S.M.filter(m=>!infoM(m).done).length;
  $('#k2').textContent=S.M.reduce((s,m)=>s+infoM(m).late.length,0);
  $('#k3').textContent=act.length;{const norm=t=>String(t||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\s.,'’-]+/g,' ').trim();
    const T=new Map();for(const c of act)for(const u of unites(c)){const k=norm(u.titulaire);if(k)T.set(k,(T.get(k)||0)+1)}
    const U=act.flatMap(unites);const kn=U.filter(u=>u.pme===true||u.pme===false);const np=kn.filter(u=>u.pme).length;
    $('#k6').textContent=kn.length?Math.round(np/kn.length*100)+' %':'–';$('#k6t').textContent=`Des contrats en cours attribués à des PME${kn.length?` · ${np} sur ${kn.length}${U.length>act.length?' (lots compris)':''}`:''}${U.length-kn.length?` · ${U.length-kn.length} non renseigné${U.length-kn.length>1?'s':''}`:''}`;const multi=[...T.values()].filter(n=>n>1).length;
    $('#k5').textContent=T.size;$('#k5t').textContent=(T.size>1?'Titulaires différents':'Titulaire')+' sur les contrats en cours'+(multi?` · dont ${multi} avec plusieurs contrats`:'');}$('#k4').textContent=eurK(act.reduce((s,c)=>s+montantActuel(c),0));
  $('#alerts').innerHTML=al.length?al.slice(0,14).map(a=>`<li data-k="${a.k}" data-id="${esc(a.id)}" tabindex="0"><time class="${a.cl}">${fd(a.d)}</time><span><b>${esc(a.t)}</b><span class="sub">${esc(a.o)}</span></span><span class="tag ${a.cl}">${a.k==='c'?'Contrat':a.k==='u'?'Compte':a.k==='s'?'Paramètres':'Marché'}</span></li>`).join(''):'<li class="empty" style="display:block">Rien d’urgent pour le moment.</li>';
  const ne=S.E.filter(e=>pd(e.date)>=TODAY).sort((a,b)=>a.date<b.date?-1:1).slice(0,5);
  $('#next-ec').innerHTML=ne.length?`<ul class="alerts">${ne.map(e=>{const ms=S.M.filter(m=>m.echeanceId===e.id);return`<li style="cursor:default"><time>${fd(pd(e.date))}</time><span><b>${esc(e.type)}</b><span class="sub">${ms.length?esc(ms.map(m=>m.objet).join(' · ')):'Aucun marché ancré'}</span></span><span class="tag t-amber">${ms.length}</span></li>`}).join('')}</ul>`:'<p class="note">Aucune instance à venir. Ajoutez-les dans Paramètres.</p>';
  const end=addD(TODAY,30);const ch={};
  for(const m of S.M){const s=SCHED.get(m.id);if(!s?.ok)continue;for(const t of s.T){if(t.statut==='Fait'||!t.agentId||isMs(t)||t.debut>end||t.fin<TODAY)continue;const a=agent(t.agentId);if(!a)continue;ch[a.id]=ch[a.id]||{n:0,a};ch[a.id].n++}}
  const L=Object.values(ch).sort((a,b)=>b.n-a.n);const mx=Math.max(1,...L.map(x=>x.n));
  $('#charge').innerHTML=L.map(({a,n})=>`<div><span>${esc(a.nom)}</span><span class="b"><i style="width:${n/mx*100}%;background:var(${a.equipe==='Marchés'?'--green':'--rose'})"></i></span><b>${n}</b></div>`).join('')||'<p class="note">Aucune tâche dans les 30 prochains jours.</p>';
}

/* ---------- planification ---------- */
function planFilters(){
  const svc=[...new Set(S.M.map(m=>m.service).filter(Boolean))].sort();
  const fs=$('#pf-s'),fa=$('#pf-a');const cs=fs.value,ca=fa.value;
  fs.innerHTML=opts(svc,cs,'Tous les services');
  fa.innerHTML=opts([...S.A].sort((a,b)=>a.nom.localeCompare(b.nom)).map(a=>[a.id,a.nom+(a.equipe==='Marchés'?' (marchés)':'')]),ca,'Toutes les personnes');
}
function renderPlan(full){
  if(full){planFilters();segScale('#ps',S.pscale,s=>{S.pscale=s;renderPlan()});}
  $('#p-title').textContent=S.admin?'Planification des marchés':'Mon planning';
  $('#p-intro').hidden=!S.admin;
  const q=$('#pf-q').value.trim().toLowerCase(),fs=$('#pf-s').value,fa=$('#pf-a').value,fr=$('#pf-r').value;
  if(!S.openInit&&S.M.length){S.openInit=true;S.M.forEach(m=>{if(!infoM(m).done)S.open.add(m.id)})}
  const list=S.M.map(m=>[m,infoM(m)]).filter(([m,i])=>(!q||(m.objet+' '+(m.service||'')).toLowerCase().includes(q))&&(!fs||m.service===fs)&&(!fa||(m.taches||[]).some(t=>t.agentId===fa)))
    .sort((a,b)=>(a[1].s?.debut||Infinity)-(b[1].s?.debut||Infinity));
  const rows=[];rows.headLabel=list.length+' marché'+(list.length>1?'s':'');
  for(const [m,i] of list){
    const open=S.open.has(m.id);const tpl=tplOf(m.modele);
    rows.push({group:true,attrs:` data-tog="${esc(m.id)}"`,label:`<span class="tw">${S.admin?`<button type="button" class="ico tg" data-edit="${esc(m.id)}" aria-label="Modifier le marché" title="Modifier">✎</button>`:''}<b>${open?'▾':'▸'} ${esc(m.objet)}</b></span><span class="sub"><span class="tag ${i.cl} tg">${esc(i.st)}</span>${esc([m.service,tpl?.nom||m.procedure].filter(Boolean).join(' · '))}</span>`,
      bars:i.s?.ok?[{a:i.s.debut,b:i.s.fin,cls:'b-sum',title:fd(i.s.debut)+' → '+fd(i.s.fin)},{a:i.s.anc,ms:true,title:'Ancre : '+fd(i.s.anc)}]:[]});
    if(!open||!i.s)continue;
    for(const t of i.s.T){
      if(fr&&t.acteur!==fr&&!isMs(t))continue;
      if(fa&&t.agentId!==fa&&!isMs(t))continue;
      const late=lateT(t);
      const rt=+t.retard||0;const moved=t.debutPrevu&&(+t.debutPrevu!==+t.debut||+t.finPrevu!==+t.fin);
      rows.push({attrs:S.admin?` data-k="m" data-id="${esc(m.id)}" style="cursor:pointer"`:'',cls:'gtk',label:`<span class="tw" title="${esc(t.nom+(t.agentId?' – '+nom(t.agentId):''))}">${t.niveau==='sous'?'<span class="t-grey">↳ </span>':''}${!isMs(t)?`<span class="who" style="background:var(${t.acteur==='Marchés'?'--green':'--rose'})"></span>`:t.acteur==='Réunion'?'<span class="star">★</span> ':'<span class="dot"></span>'}${esc(t.nom)}${t.statut==='Fait'?' <span class="t-grey">✓</span>':''}${late?' <b class="t-red">· en retard</b>':''}${rt>0?` <b class="t-red">· +${rt} j</b>`:rt<0?` <b class="t-green">· ${rt} j</b>`:''}${t.conflit?` <b class="t-red">· dépassé de ${t.conflit} j</b>`:''}</span>`,
        bars:[...(moved&&!isMs(t)&&+t.duree?[{a:t.debutPrevu,b:t.finPrevu,cls:'b-ghost',title:`Prévu initialement : ${fd(t.debutPrevu)} → ${fd(t.finPrevu)}`}]:[]),isMs(t)||!(+t.duree)?{a:t.debut,ms:true,cls:t.conflit?'conf':t.acteur==='Réunion'?'reu':'',title:t.nom+' – '+fd(t.debut)+(t.conflit?` (dépassé de ${t.conflit} j)`:'')}:{a:t.debut,b:t.fin,cls:(t.acteur==='Marchés'?'b-M':'b-P')+(late?' b-late':'')+(t.statut==='Fait'?' b-done':''),title:`${t.nom} : ${fd(t.debut)} → ${fd(t.fin)} (${t.duree} j ${t.unite==='calendaires'?'calendaires':'ouvrés'})`}]});
    }
  }
  gantt($('#pg'),rows,S.pscale,S.E,!full);
  // mes tâches (agent)
  const meA=monAgent();
  if(!S.admin&&meA){const mine=[];for(const m of S.M){const s=SCHED.get(m.id);for(const t of s?.T||[])if(t.agentId===meA&&t.statut!=='Fait'&&!isMs(t))mine.push([m,t])}
    mine.sort((a,b)=>a[1].debut-b[1].debut);
    $('#mytasks').innerHTML=`<h3>Mes prochaines tâches</h3>`+(mine.length?`<ul class="alerts wide" style="margin-bottom:18px">${mine.slice(0,8).map(([m,t])=>`<li style="cursor:default"><time class="${lateT(t)?'t-red':''}">${fds(t.debut)} → ${fds(t.fin)}</time><span><b>${esc(t.nom)}</b><span class="sub">${esc(m.objet)}</span></span><span class="tag ${lateT(t)?'t-red':t.statut==='En cours'?'t-blue':'t-grey'}">${esc(lateT(t)?'En retard':t.statut)}</span></li>`).join('')}</ul>`:'<p class="note">Aucune tâche en attente.</p>');
  } else $('#mytasks').innerHTML='';
}
$('#pg').addEventListener('click',e=>{
  const ed=e.target.closest('[data-edit]');if(ed){e.stopPropagation();return openMarche(ed.dataset.edit)}
  const g=e.target.closest('[data-tog]');if(g&&e.target.closest('.gl')){const id=g.dataset.tog;S.open.has(id)?S.open.delete(id):S.open.add(id);renderPlan();}
});
['#pf-q','#pf-s','#pf-a','#pf-r'].forEach(s=>$(s).addEventListener('input',()=>renderPlan()));
$('#p-open').onclick=()=>{S.M.forEach(m=>S.open.add(m.id));renderPlan()};
$('#p-close').onclick=()=>{S.open.clear();renderPlan()};
$('#p-today').onclick=()=>$('#pg')._today?.();
$('#c-today').onclick=()=>$('#cg')._today?.();

/* ---------- contrats ---------- */
function cFiltered(){
  const q=$('#cf-q').value.trim().toLowerCase(),s=$('#cf-s').value,t=$('#cf-t').value,e=$('#cf-e').value;
  return S.C.map(c=>[c,infoC(c)]).filter(([c,i])=>(!q||[c.numero,c.objet,c.titulaire,c.service].join(' ').toLowerCase().includes(q))&&(!s||c.service===s)&&(!t||(c.type||'Récurrent')===t)&&(!e||i.st===e)).sort((a,b)=>(a[1].finMax||0)-(b[1].finMax||0));
}
function renderContrats(full){
  if(full){const fs=$('#cf-s'),fe=$('#cf-e');const a=fs.value,b=fe.value;
    fs.innerHTML=opts([...new Set(S.C.map(c=>c.service).filter(Boolean))].sort(),a,'Tous les services');
    fe.innerHTML=opts([...new Set(S.C.map(c=>infoC(c).st))].sort(),b,'Toutes situations');
    segScale('#cs',S.cscale,s=>{S.cscale=s;renderContrats()});}
  $('#c-title').textContent=S.admin?'Contrats en cours':'Contrats de mon service';
  document.querySelectorAll('#cv button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S.cview));
  const L=cFiltered();const g=S.cview==='gantt';
  $('#cg').hidden=!g;$('#cs').hidden=!g;$('#c-today').hidden=!g;$('#ct-wrap').hidden=g;
  if(g){const rows=L.map(([c,i])=>({attrs:` data-k="c" data-id="${esc(c.id)}" style="cursor:pointer"`,label:`<span class="tw" title="${esc(c.objet)}"><span class="tag ${i.cl} tg">${esc(i.st)}</span><b>${esc(c.objet)}</b></span><span class="sub">${esc([aLots(c)?c.lots.length+' lots':'',c.titulaire,c.service,c.type||'Récurrent'].filter(Boolean).join(' · '))}</span>`,
      bars:[{a:i.deb||i.fin,b:i.fin,cls:i.rec?'b-rec':'b-pon',title:`Période en cours : ${fd(i.deb)} → ${fd(i.fin)} · ${eur(c.montantHT)} HT`},i.reco?{a:addD(i.fin,1),b:i.finMax,cls:'b-opt',title:`${i.reco} reconduction(s) possible(s) jusqu’au ${fd(i.finMax)}`}:{},i.dec?{a:i.dec,ms:true,cls:'dec',title:'Décision de reconduction avant le '+fd(i.dec)}:{}]}));
    rows.headLabel=L.length+' contrat'+(L.length>1?'s':'');gantt($('#cg'),rows,S.cscale,null,!full);}
  else $('#ct tbody').innerHTML=L.map(([c,i])=>`<tr class="click" data-k="c" data-id="${esc(c.id)}" tabindex="0"><td><b>${esc(c.objet)}</b><span class="sub">${esc([c.numero,c.service,c.type||'Récurrent'].filter(Boolean).join(' · '))}</span></td><td>${esc(c.titulaire)}${aLots(c)?`<span class="sub">${c.lots.length} lots</span>`:''}</td><td class="r">${eur(montantActuel(c))}${avAlerts(c).length?'<span class="sub t-red">Avenants : '+pct(Math.max(...avAlerts(c).map(x=>x.pct)))+'</span>':(c.avenants||[]).length?`<span class="sub">${c.avenants.length} avenant${c.avenants.length>1?'s':''}</span>`:''}</td><td>${fd(i.fin)}</td><td>${i.reco?i.reco+' × '+i.dur+' mois':'aucune'}</td><td>${fd(i.finMax)}</td><td><span class="tag ${i.cl}">${esc(i.st)}</span></td></tr>`).join('')||'<tr><td colspan="7" class="empty">Aucun contrat.</td></tr>';
  $('#c-tot').textContent=`${L.length} contrat(s) · ${eur(L.reduce((s,[c])=>s+montantActuel(c),0))} HT`;
}
['#cf-q','#cf-s','#cf-t','#cf-e'].forEach(s=>$(s).addEventListener('input',()=>renderContrats()));
$('#cv').onclick=e=>{const b=e.target.closest('[data-v]');if(b){S.cview=b.dataset.v;renderContrats()}};

/* ---------- équipe ---------- */
async function renderEquipe(){
  if(document.activeElement?.matches('#at input'))return;
  const sv=services();const ld=$('#seed-box');if(ld)ld.hidden=!(S.admin&&S.loaded.has('modeles')&&!S.T.length);
  const fs=$('#ag-form [name=service]');if(fs&&document.activeElement!==fs){const c=fs.value;fs.innerHTML=opts(sv,c,'Service…')}
  const rows=[...S.A].sort((a,b)=>(a.equipe===b.equipe?0:a.equipe==='Marchés'?-1:1)||a.nom.localeCompare(b.nom)).map(a=>{
    const u=a.userId?compte(a.userId):null;const live=u&&u.role!=='supprime';const self=a.userId===S.me;
    const abs=(a.absences||[]).filter(x=>x.au>=iso(TODAY));const indis=[(a.joursOff||[]).length?'temps partiel':'',abs.length?abs.length+' absence'+(abs.length>1?'s':'')+' à venir':''].filter(Boolean).join(' · ');
    return`<tr><td>${live?`<b>${esc(u.email)}</b>${u.role==='demande'?'<span class="sub t-amber">Demande d’accès en attente</span>':''}`:`<input type="email" data-mail="${esc(a.id)}" placeholder="Ajouter un e-mail" aria-label="Adresse e-mail de ${esc(a.nom)}">`}</td>
     <td><button type="button" class="nm" data-k="a" data-id="${esc(a.id)}">${esc(a.nom)}</button>${indis?`<span class="sub">${esc(indis)}</span>`:''}</td>
     <td>${live?`<select data-role="${esc(u.id)}"${self?' disabled title="Vous ne pouvez pas modifier votre propre rôle"':''} aria-label="Rôle">${opts(ROLES,u.role)}</select>`:'<span class="t-grey">Sans accès</span>'}</td>
     <td><select data-ags="${esc(a.id)}" aria-label="Service">${opts(services([a.service]),a.service,'Choisir…')}</select></td>
     <td><select data-age="${esc(a.id)}" aria-label="Équipe">${opts(ACTEURS.slice(0,2),a.equipe)}</select></td>
     <td class="r" style="white-space:nowrap">${live?`<button type="button" class="sm" data-reset="${esc(u.email)}" title="Envoyer un lien pour choisir un nouveau mot de passe">Mot de passe</button> `:''}${self?'':`<button type="button" class="sm" data-rmag="${esc(a.id)}">Supprimer</button>`}</td></tr>`});
  const orph=S.U.filter(u=>u.role!=='supprime'&&!S.A.some(a=>a.userId===u.id)).map(u=>`<tr><td><b>${esc(u.email)}</b><span class="sub t-amber">${u.role==='demande'?'Demande d’accès en attente':'Fiche agent en cours de création'}</span></td><td>${esc(u.nom||'–')}</td>
     <td><select data-role="${esc(u.id)}"${u.id===S.me?' disabled':''} aria-label="Rôle">${opts(ROLES,u.role)}</select></td><td colspan="2" class="note">La fiche agent est créée dès qu’un rôle Agent ou Éditeur est attribué.</td>
     <td class="r">${u.id===S.me?'':`<button type="button" class="sm" data-rmu="${esc(u.id)}">Supprimer</button>`}</td></tr>`);
  $('#at tbody').innerHTML=[...orph,...rows].join('')||'<tr><td colspan="6" class="empty">Aucun agent.</td></tr>';
}

/* ---------- calendrier des instances ---------- */
const MOIS=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
function renderCal(){
  const liste=(S.ecv||'liste')==='liste';$('#et-wrap').hidden=!liste;$('#ec-cal').hidden=liste;
  document.querySelectorAll('#ec-v [data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===(S.ecv||'liste')));
  if(liste)return;const y=S.ecy||TODAY.getFullYear();const by={};for(const e of S.E)(by[e.date]=by[e.date]||[]).push(e);
  let h=`<div class="ycal-h"><button type="button" class="ico" data-ecy="-1" aria-label="Année précédente">‹</button><b>${y}</b><button type="button" class="ico" data-ecy="1" aria-label="Année suivante">›</button>
    <div class="legend" style="margin:0 0 0 12px">${ECTYPES.map(t=>`<span><i class="${ecCls(t)}" style="border-radius:50%"></i>${esc(t)}</span>`).join('')}</div></div><div class="ycal">`;
  for(let m=0;m<12;m++){const first=(new Date(y,m,1).getDay()+6)%7,nd=new Date(y,m+1,0).getDate();let g='<i>L</i><i>M</i><i>M</i><i>J</i><i>V</i><i>S</i><i>D</i>'+'<span></span>'.repeat(first);const li=[];
    for(let d=1;d<=nd;d++){const dt=new Date(y,m,d),k=iso(dt),ev=by[k]||[];const we=dt.getDay()===0||dt.getDay()===6||window.CORE.isHoliday(dt);
      if(ev.length){g+=`<span class="ev ${ecCls(ev[0].type)}${k===iso(TODAY)?' td':''}" title="${esc(ev.map(e=>e.type).join(' · '))}">${d}</span>`;ev.forEach(e=>li.push(`${d} : ${esc(e.type)}`))}
      else g+=`<button type="button" class="${we?'we':''}${k===iso(TODAY)?' td':''}" data-ecd="${k}" title="Ajouter une instance le ${fd(dt)}">${d}</button>`}
    h+=`<div class="mo"><b>${MOIS[m]}</b><div class="g">${g}</div>${li.length?`<ul class="ylist">${li.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}</div>`}
  $('#ec-cal').innerHTML=h+'</div>';
}
$('#ec-v').onclick=e=>{const b=e.target.closest('[data-v]');if(b){S.ecv=b.dataset.v;renderCal()}};
$('#ec-cal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ecy){S.ecy=(S.ecy||TODAY.getFullYear())+(+b.dataset.ecy);renderCal()}
  if(b.dataset.ecd){const f=$('#ec-form');f.elements.date.value=b.dataset.ecd;f.scrollIntoView({block:'center'});f.elements.type.focus();toast('Choisissez le type d’instance puis cliquez sur « Ajouter l’instance ».')}});

/* ---------- paramètres ---------- */
function renderParams(){
  $('#et tbody').innerHTML=[...S.E].sort((a,b)=>a.date<b.date?-1:1).map(e=>{const ms=S.M.filter(m=>m.echeanceId===e.id);const past=pd(e.date)<TODAY;
    return`<tr${past?' style="opacity:.6"':''}><td><input type="date" data-ec="${esc(e.id)}" data-k="date" value="${esc(e.date)}" aria-label="Date"></td><td><select data-ec="${esc(e.id)}" data-k="type" aria-label="Type">${opts(ECTYPES.includes(e.type)?ECTYPES:[...ECTYPES,e.type],e.type)}</select></td><td>${ms.map(m=>esc(m.objet)).join('<br>')||'–'}</td><td><button type="button" class="sm" data-del-ec="${esc(e.id)}"${ms.length?' disabled title="Des marchés sont ancrés sur cette date"':''}>Supprimer</button></td></tr>`}).join('')||'<tr><td colspan="4" class="empty">Aucune instance.</td></tr>';
  renderCal();
  const T=[...S.T].sort((a,b)=>(a.ordre||9)-(b.ordre||9));
  if(!S.tpSel||!tplOf(S.tpSel))S.tpSel=T[0]?.id;
  $('#tp-sel').innerHTML=opts(T.map(t=>[t.id,t.nom]),S.tpSel);
  if(!S.tpDraft||S.tpDraft.id!==S.tpSel){const t=tplOf(S.tpSel);S.tpDraft=t?normTpl(JSON.parse(JSON.stringify(t))):null}
  renderTpl();
  if(!document.activeElement?.closest('#op-list'))renderOpts();
  renderSv();
}
const ouvres=t=>t.unite==='calendaires'?Math.max(1,Math.round((+t.duree||0)*5/7)):(+t.duree||0);
function normTpl(d){for(const t of d.taches||[]){t.duree=ouvres(t);t.unite='ouvres';t.parallele=false}return d}
function renderTpl(){
  const d=S.tpDraft;if(!d){$('#tp-edit').innerHTML='<p class="empty">Aucune procédure paramétrée.</p>';return}
  const OPTS=[['','Toujours'],...S.O.map(o=>[o.id,'Si '+o.nom.toLowerCase()])];
  const tot=(d.taches||[]).filter(t=>!t.option).reduce((x,t)=>x+(+t.duree||0)*7/5,0);
  $('#tp-edit').innerHTML=`<div class="fgrid"><label class="two">Nom de la procédure<input data-tf="nom" value="${esc(d.nom)}"></label><label>Date d’ancrage<select data-tf="ancre">${opts([['conseil','Date d’un conseil communautaire'],['date','Date de notification saisie']],d.ancre)}</select></label></div>
  ${(tplOf(d.id)?.taches||[]).some(t=>t.unite==='calendaires')?'<p class="note t-amber">Les délais saisis auparavant en jours calendaires ont été convertis en jours ouvrés (× 5/7). Enregistrez la procédure pour valider la conversion.</p>':''}<p class="note">Durée totale sans option : environ ${(Math.round(tot/30.4*10)/10).toLocaleString("fr-FR")} mois. Les sous-étapes liées à une option ne sont générées que si l’option est cochée à la création du marché.</p>
  <div class="scroll"><table class="tt"><thead><tr><th>Étape</th><th>Niveau</th><th>Générée</th><th>Qui</th><th>Durée (j ouvrés)</th><th>Ancre</th><th>Réunion clé à la fin</th><th></th></tr></thead><tbody>${(d.taches||[]).map((t,i)=>`<tr>
   <td${t.niveau==='sous'?' style="padding-left:22px"':''}><input data-ti="${i}" data-k="nom" value="${esc(t.nom)}" aria-label="Étape"></td>
   <td><select data-ti="${i}" data-k="niveau" aria-label="Niveau">${opts([['etape','Étape'],['sous','Sous-étape']],t.niveau||'etape')}</select></td>
   <td><select data-ti="${i}" data-k="option" aria-label="Générée">${opts(OPTS,t.option||'')}</select></td>
   <td><select data-ti="${i}" data-k="acteur" aria-label="Qui">${opts(ACTEURS.slice(0,3),t.acteur)}</select></td>
   <td><input class="dur" type="number" min="0" data-ti="${i}" data-k="duree" value="${+t.duree||0}" aria-label="Durée"></td>
   <td style="text-align:center"><input type="radio" name="tpanc" data-ti="${i}" data-k="ancre"${t.ancre?' checked':''} aria-label="Ancre"></td>
   <td><div style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-ti="${i}" data-k="reunion"${t.reunion?' checked':''} aria-label="Réunion clé"><input data-ti="${i}" data-k="reunionObjet" value="${esc(t.reunionObjet||'')}" placeholder="Objet de la réunion" style="min-width:13em" aria-label="Objet de la réunion"></div></td>
   <td style="white-space:nowrap"><button type="button" class="ico" data-tmv="${i}:-1" aria-label="Monter">↑</button><button type="button" class="ico" data-tmv="${i}:1" aria-label="Descendre">↓</button><button type="button" class="ico" data-tdel="${i}" aria-label="Supprimer">✕</button></td></tr>`).join('')}</tbody></table></div>
  <div class="acts"><span class="left"><button type="button" id="tp-add">Ajouter une étape</button><button type="button" id="tp-adds">Ajouter une sous-étape</button></span><button type="button" id="tp-reset">Annuler les modifications</button><button type="button" class="pri" id="tp-save">Enregistrer la procédure</button></div>`;
}
function renderOpts(){
  $('#op-list').innerHTML=S.O.map((o,i)=>{const n=S.T.reduce((x,t)=>x+(t.taches||[]).filter(e=>e.option===o.id).length,0);
    return`<div class="filters" style="grid-template-columns:minmax(0,2fr) minmax(0,2fr) auto;margin:4px 0;align-items:center"><input data-op="${i}" value="${esc(o.nom)}" aria-label="Nom de l’option"><span class="note">${n} sous-étape${n>1?'s':''} paramétrée${n>1?'s':''}</span><button type="button" class="sm" data-opdel="${i}"${n?' disabled title="Retirez d’abord ses sous-étapes"':''}>Supprimer</button></div>`}).join('');
}
$('#tp-edit').addEventListener('input',e=>{const d=S.tpDraft;const el=e.target;
  if(el.dataset.tf){d[el.dataset.tf]=el.value;return}
  const i=+el.dataset.ti,k=el.dataset.k;if(isNaN(i))return;
  if(k==='ancre'){d.taches.forEach((t,j)=>t.ancre=j===i);return}
  d.taches[i][k]=el.type==='checkbox'?el.checked:el.type==='number'?+el.value:el.value;
  if(k==='option'&&el.value&&d.taches[i].niveau!=='sous'){d.taches[i].niveau='sous';renderTpl()}
  if(k==='niveau')renderTpl();});
$('#tp-edit').addEventListener('click',async e=>{const d=S.tpDraft;const t=e.target;
  if(t.dataset.tmv){const[i,dir]=t.dataset.tmv.split(':').map(Number);const j=i+dir;if(j<0||j>=d.taches.length)return;[d.taches[i],d.taches[j]]=[d.taches[j],d.taches[i]];renderTpl()}
  if(t.dataset.tdel){d.taches.splice(+t.dataset.tdel,1);renderTpl()}
  if(t.id==='tp-add'){d.taches.push({nom:'Nouvelle étape',acteur:'Marchés',duree:5,unite:'ouvres',niveau:'etape',option:'',parallele:false,ancre:false,reunion:false,reunionObjet:''});renderTpl()}
  if(t.id==='tp-adds'){d.taches.push({nom:'Nouvelle sous-étape',acteur:'Marchés',duree:5,unite:'ouvres',niveau:'sous',option:S.O[0]?.id||'',parallele:false,ancre:false,reunion:false,reunionObjet:''});renderTpl()}
  if(t.id==='tp-reset'){S.tpDraft=null;renderParams()}
  if(t.id==='tp-save'){if(!d.taches.some(x=>x.ancre))return toast('Choisissez une tâche d’ancrage.');const{id,...body}=d;if(await put('modeles/'+id,body))toast('Processus enregistré.')}
});
$('#tp-sel').onchange=e=>{S.tpSel=e.target.value;S.tpDraft=null;renderParams()};
$('#tp-new').onclick=async()=>{const d=S.tpDraft;if(!d)return;const id='tp'+rid();const{id:_,...body}=JSON.parse(JSON.stringify(d));body.nom=d.nom+' (copie)';body.ordre=(d.ordre||9)+.5;if(await put('modeles/'+id,body)){S.tpSel=id;S.tpDraft=null;toast('Processus dupliqué : renommez-le puis enregistrez.')}};
$('#ec-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);const date=e.target.elements.date.value;if(!pd(date))return toast('Indiquez une date.');
  if(await put('echeances/e'+rid(),{type:f.get('type'),date})){e.target.elements.date.value='';toast('Instance ajoutée.')}});
$('#et').addEventListener('change',async e=>{const el=e.target;const id=el.dataset.ec;if(!id)return;const ec=S.E.find(x=>x.id===id);if(!ec)return;const v=el.value;if(el.dataset.k==='date'&&!pd(v))return toast('Date invalide.');
  const{id:_,libelle:__,...b}={...ec,[el.dataset.k]:v};if(await put('echeances/'+id,b))toast('Instance mise à jour : les plannings sont recalculés.')});
$('#et').addEventListener('click',async e=>{const b=e.target.closest('[data-del-ec]');if(!b)return;if(!b.dataset.c){b.dataset.c=1;b.textContent='Confirmer';return}try{await S.db.doc('echeances/'+b.dataset.delEc).delete();toast('Échéance supprimée.')}catch{toast('Suppression refusée.')}});

function renderSv(){if(document.activeElement?.closest('#sv-list'))return;
  $('#sv-list').innerHTML=S.SV.map((v,i)=>{const n=S.A.filter(a=>a.service===v).length+S.M.filter(m=>m.service===v).length+S.C.filter(c=>c.service===v).length;
    return`<div class="filters" style="grid-template-columns:minmax(0,2fr) minmax(0,2fr) auto;margin:4px 0;align-items:center"><input data-sv="${i}" value="${esc(v)}" aria-label="Nom du service"><span class="note">${n} utilisation${n>1?'s':''} (agents, marchés, contrats)</span><button type="button" class="sm" data-svdel="${i}">Retirer</button></div>`}).join('')||'<p class="note">Aucun service : ajoutez-en ci-dessous.</p>';}
async function saveSv(list){if(await put('config/services',{services:list}))toast('Services enregistrés.')}
$('#sv-list').addEventListener('change',async e=>{const i=e.target.dataset.sv;if(i==null)return;const old=S.SV[+i],v=e.target.value.trim();if(!v||v===old)return;
  const L=[...S.SV];L[+i]=v;await saveSv(L);
  for(const a of S.A.filter(x=>x.service===old)){const{id,...b}=a;await put('agents/'+id,{...b,service:v})}
  for(const m of S.M.filter(x=>x.service===old)){const{id,...b}=m;await put('marches/'+id,{...b,service:v})}
  for(const c of S.C.filter(x=>x.service===old)){const{id,...b}=c;await put('contrats/'+id,{...b,service:v})}});
$('#sv-list').addEventListener('click',e=>{const i=e.target.dataset.svdel;if(i==null)return;if(!e.target.dataset.c){e.target.dataset.c=1;e.target.textContent='Confirmer';return}saveSv(S.SV.filter((_,j)=>j!==+i))});
$('#sv-form').addEventListener('submit',e=>{e.preventDefault();const v=String(new FormData(e.target).get('nom')||'').trim();if(!v)return;if(S.SV.includes(v))return toast('Ce service existe déjà.');saveSv([...S.SV,v]);e.target.reset()});
const PTABS=['s-inst','s-svc','s-ag','s-proc','s-opt','s-pie'];
function ptab(id){if(id)S.ptab=id;const cur=PTABS.includes(S.ptab)?S.ptab:'s-inst';
  for(const k of PTABS){const el=document.getElementById(k);if(el)el.hidden=k!==cur}
  document.querySelectorAll('.ptabs [data-go]').forEach(a=>a.setAttribute('aria-selected',a.dataset.go===cur))}
document.querySelector('#v-parametres').addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();ptab(a.dataset.go)});
ptab();
async function saveOpts(list){if(await put('config/options',{options:list}))toast('Options enregistrées.')}
$('#op-list').addEventListener('change',e=>{const i=e.target.dataset.op;if(i==null)return;const v=e.target.value.trim();if(!v)return;const L=S.O.map(o=>({...o}));L[+i].nom=v;saveOpts(L)});
$('#op-list').addEventListener('click',e=>{const i=e.target.dataset.opdel;if(i==null)return;const L=S.O.filter((_,j)=>j!==+i);saveOpts(L)});
$('#op-form').addEventListener('submit',e=>{e.preventDefault();const v=String(new FormData(e.target).get('nom')||'').trim();if(!v)return;const id=v.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'opt'+rid();
  if(S.O.some(o=>o.id===id))return toast('Cette option existe déjà.');saveOpts([...S.O,{id,nom:v}]);e.target.reset()});

/* ---------- écriture ---------- */
async function put(path,body){
  if(!S.db||(!S.admin&&!path.startsWith('commentaires/'))){toast('Modification impossible : accès en lecture seule.');return false}
  body={...body,updatedAt:new Date().toISOString()};if(S.me)body.updatedBy=S.me;
  if(path.startsWith('marches/'))body.membres=membresOf(body);
  try{await S.db.doc(path).set(body);return true}
  catch(e){toast(e?.code==='quota_exceeded'?'Capacité de la base atteinte.':'Enregistrement refusé ('+(e?.code||'erreur')+').');return false}
}

/* ---------- boîte de dialogue ---------- */
let cur=null;
function openDlg(title,body,{ok='Enregistrer',extra=''}={}){
  $('#dlg-h').textContent=title;$('#dlg-body').innerHTML=body;$('#xacts').innerHTML=extra;$('#ok').textContent=ok;$('#ok').hidden=!S.admin;$('#meta').textContent='';
  $('#dlg').classList.add('on');$('#dlg-body input,#dlg-body select')?.focus();
}
const close=()=>{$('#dlg').classList.remove('on');cur=null};
$('#cancel').onclick=close;
$('#dlg').addEventListener('mousedown',e=>{if(e.target.id==='dlg')close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)close();if(e.key==='Enter'&&e.target.matches('[data-k][tabindex]'))e.target.click()});
async function showMeta(d){if(!d?.updatedAt)return;const u=compte(d.updatedBy);const who=u?(u.nom||u.email):'';
  if(cur)$('#meta').textContent=`Dernière modification le ${new Date(d.updatedAt).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})}${who?' par '+who:''}.`}
const services=extra=>[...new Set([...S.SV,...(extra||[])].filter(Boolean))].sort((a,b)=>a.localeCompare(b));
const svcSel=(name,cur,ro='')=>`<select name="${name}"${ro}>${opts(services([cur]),cur,'Choisir un service…')}</select>`;
const agentsOf=eq=>[...S.A].filter(a=>a.equipe===eq).sort((a,b)=>a.nom.localeCompare(b.nom)).map(a=>[a.id,a.nom+(a.service&&eq==='Prescripteur'?' – '+a.service:'')]);
const conseils=sel=>S.E.filter(e=>e.type==='Conseil communautaire'&&(pd(e.date)>=TODAY||e.id===sel)).sort((a,b)=>a.date<b.date?-1:1).map(e=>[e.id,fd(pd(e.date))+' – '+e.type]);

/* Nouveau marché */
function openNew(pre={}){
  const T=[...S.T].sort((a,b)=>(a.ordre||9)-(b.ordre||9));
  cur={kind:'new',d:{objet:'',service:'',nature:'Services',modele:T[0]?.id,besoin:'Ponctuel',options:[],gm:'',ref:'',echeanceId:'',ancreDate:'',contratId:'',skip:[],meetDates:{},...pre}};
  openDlg('Nouveau marché : rétroplanning automatique','<div id="nw"></div>',{ok:'Créer le marché et son planning'});renderNew();
}
function renderNew(){
  const d=cur.d;const tpl=tplOf(d.modele);const T=[...S.T].sort((a,b)=>(a.ordre||9)-(b.ordre||9));const ao=tpl?.ancre==='conseil';
  const svcs=[...new Set([...S.A.map(a=>a.service),...S.C.map(c=>c.service),...S.M.map(m=>m.service)].filter(Boolean))].sort();
  const optHas=o=>(tpl?.taches||[]).some(t=>t.option===o.id);
  $('#nw').innerHTML=`<div class="fgrid">
   <label class="full">Objet du marché<input name="objet" value="${esc(d.objet)}" required></label>
   <label>Service prescripteur<select name="service">${opts(services(svcs),d.service,'Choisir un service…')}</select></label>
   <label>Nature<select name="nature">${opts(NATURES,d.nature)}</select></label>
   <label>Type de besoin<select name="besoin">${opts(['Récurrent','Ponctuel'],d.besoin)}</select></label>
   <label>Procédure<select name="modele">${opts(T.map(t=>[t.id,t.nom]),d.modele)}</select></label>
   <label>Conseil communautaire qui attribue<select name="echeanceId"${ao?'':' disabled'}>${ao?opts(conseils(d.echeanceId),d.echeanceId,'Choisir une date…'):'<option>Seulement pour un appel d’offres</option>'}</select></label>
   <label>Date de démarrage souhaitée<input type="date" name="ancreDate" value="${esc(ao?'':d.ancreDate)}"${ao?' disabled placeholder="Fixée par le conseil"':''}></label>
   <div class="lab full">Démarches prévues<div class="tools">${S.O.map(o=>{const ok=optHas(o);return`<label class="chk"${ok?'':' title="Aucune sous-étape paramétrée pour cette procédure"'}><input type="checkbox" data-opt="${esc(o.id)}"${d.options.includes(o.id)&&ok?' checked':''}${ok?'':' disabled'}>${esc(o.nom)}${ok?'':' <span class="t-grey">(non prévu pour cette procédure)</span>'}</label>`}).join('')}</div></div>
   <label>Gestionnaire (service marchés)<select name="gm">${opts(agentsOf('Marchés'),d.gm,'Non affecté')}</select></label>
   <label>Référent (service prescripteur)<select name="ref">${opts(agentsOf('Prescripteur'),d.ref,'Non affecté')}</select></label>
   <label>Remplace le contrat<select name="contratId">${opts(S.C.map(c=>[c.id,(c.numero?c.numero+' · ':'')+c.objet]),d.contratId,'Aucun (nouveau besoin)')}</select></label>
  </div><div class="calc" id="nw-meet"></div><div class="calc" id="nw-prev"></div>`;
  previewNew();
}
function newPlan(){const d=cur.d;return withMeetings(newTasks(),d.skip).map(t=>t.acteur==='Réunion'&&d.meetDates[t.apres]?{...t,debutFixe:d.meetDates[t.apres]}:t)}
function newTasks(){const d=cur.d;const tpl=tplOf(d.modele);if(!tpl)return[];
  if(!cur.gen||cur.genKey!==JSON.stringify([d.modele,d.options,d.gm,d.ref])){cur.gen=generate(tpl,d);cur.genKey=JSON.stringify([d.modele,d.options,d.gm,d.ref]);d.skip=[];d.meetDates={}}
  return cur.gen;}
function previewNew(){
  const d=cur.d;const tpl=tplOf(d.modele);if(!tpl){$('#nw-prev').textContent='Aucune procédure paramétrée.';return}
  const base=newTasks();const ao=tpl.ancre==='conseil';
  const m={taches:newPlan(),echeanceId:ao?d.echeanceId:'',ancreDate:ao?'':d.ancreDate};
  const s=schedule(m,byId(S.A),byId(S.E));
  const mt=meetings(base);const at=id=>s.T.find(t=>t.id===id);
  $('#nw-meet').innerHTML=mt.length?`<b>Moments clés : réunions service marchés / service prescripteur à organiser</b><p class="note" style="margin:2px 0 6px">Décochez celles que vous ne souhaitez pas tenir. La date proposée est la fin de l’étape concernée : remplacez-la par la date que vous vous fixez.</p>${mt.map(t=>{const r=at(t.id+'-r');const on=!d.skip.includes(t.id);return`<div class="filters" style="grid-template-columns:minmax(0,3fr) minmax(0,1fr);margin:4px 0;align-items:center"><label class="chk" style="min-height:36px"><input type="checkbox" data-meet="${esc(t.id)}"${on?' checked':''}><span><b>${esc(t.reunionObjet||t.nom)}</b> <span class="t-grey">· après « ${esc(t.nom)} »</span></span></label>${on?`<input type="date" data-md="${esc(t.id)}" value="${esc(d.meetDates[t.id]||iso(r?.debut))}" aria-label="Date de la réunion">`:'<span></span>'}</div>`}).join('')}`:'<span class="note">Aucune réunion clé paramétrée pour cette procédure.</span>';
  if(!s.ok){$('#nw-prev').innerHTML=`<b>${m.taches.length} tâches</b> seront créées. ${ao?'Choisissez le conseil communautaire':'Indiquez la date de démarrage souhaitée'} pour calculer le rétroplanning.`;return}
  const warn=s.debut<TODAY?`<p class="t-red" style="margin:6px 0"><b>Attention : le planning aurait dû démarrer le ${fd(s.debut)}.</b> Choisissez une date plus lointaine ou raccourcissez des étapes ci-dessous.</p>`:'';
  const cf=s.T.find(t=>t.conflitPrevu);
  const anyFix=newPlan().some(t=>t.debutFixe||t.finFixe);
  $('#nw-prev').innerHTML=`<div class="row" style="margin:0"><b>Rétroplanning : du ${fd(s.debut)} au ${fd(s.fin)} (${m.taches.length} tâches)</b>${anyFix?'<button type="button" class="sm" id="nw-reset">Revenir aux dates calculées</button>':''}</div>${warn}${cf?`<p class="t-red" style="margin:6px 0"><b>Les dates saisies dépassent l’échéance du ${fd(cf.debut)} de ${cf.conflitPrevu} jour(s).</b></p>`:''}<p class="note" style="margin:4px 0">Modifiez une date si besoin : les tâches suivantes sont décalées d’autant (une avance ne les avance pas).</p>
  <div class="scroll"><table class="tt" style="margin-top:4px"><thead><tr><th>Étape</th><th>Agent</th><th>Début</th><th>Fin</th><th>Durée</th></tr></thead><tbody>${s.T.map(t=>{
    const lab=`${t.niveau==='sous'?'<span class="t-grey">↳ </span>':''}${t.acteur==='Réunion'?'<span class="star">★</span> ':isMs(t)?'<span class="dot"></span>':`<span class="who" style="background:var(${t.acteur==='Marchés'?'--green':'--rose'})"></span>`}${esc(t.nom)}`;
    const fixed=t.ancre&&!t.parallele;const one=isMs(t)||!(+t.duree);
    const din=t.acteur==='Réunion'?`<input type="date" data-md="${esc(t.apres)}" value="${esc(iso(t.debut))}" aria-label="Date de la réunion">`:fixed?`<b>${fd(t.debut)}</b>`:`<input type="date" data-pt="${esc(t.id)}" data-k="debutFixe" value="${esc(iso(t.debut))}" aria-label="Début">`;
    const fin=one?'':`<input type="date" data-pt="${esc(t.id)}" data-k="finFixe" value="${esc(iso(t.fin))}" aria-label="Fin">`;
    return`<tr><td style="min-width:16em">${lab}${t.conflitPrevu?' <b class="t-red">dépassé</b>':''}</td><td>${esc(nom(t.agentId)||(isMs(t)?'':'non affecté'))}</td><td>${din}</td><td>${fin}</td><td style="white-space:nowrap">${+t.duree?t.duree+' j '+(t.unite==='calendaires'?'cal.':'ouvrés'):''}</td></tr>`}).join('')}</tbody></table></div>`;
}
function readNew(){const d=cur.d;for(const el of document.querySelectorAll('#nw [name]'))if(!el.disabled)d[el.name]=el.value;
  d.options=[...document.querySelectorAll('#nw [data-opt]')].filter(x=>x.checked).map(x=>x.dataset.opt);
  const mk=[...document.querySelectorAll('#nw [data-meet]')];if(mk.length)d.skip=mk.filter(x=>!x.checked).map(x=>x.dataset.meet);}

/* Marché existant : ajustement */
function openMarche(id){
  const m=S.M.find(x=>x.id===id);if(!m)return;
  cur={kind:'m',id,d:JSON.parse(JSON.stringify(m))};
  const notifie=m.contratAttribueId&&S.C.some(c=>c.id===m.contratAttribueId);
  openDlg('Marché : '+m.objet,(S.admin?`<div class="topacts"><span class="note">Étapes finales :</span><button type="button" class="stepb" id="m-att"><b>1</b> Attribution<small>Courriers aux attributaires pressentis</small></button><button type="button" class="stepb pri" id="m-attr">${notifie?'<b>2</b> Voir le contrat notifié<small>Onglet Contrats en cours</small>':'<b>2</b> Notification<small>Crée le contrat en cours</small>'}</button></div>`:'')+'<div id="me"></div>',{extra:S.admin?`<button type="button" id="m-del">Supprimer le marché</button><button type="button" id="m-regen">Régénérer depuis le processus type</button>`:''});
  renderMarche();showMeta(m);
}
function renderMarche(){
  const d=cur.d;const tpl=tplOf(d.modele);const ro=!S.admin?' disabled':'';
  const s=schedule(d,byId(S.A),byId(S.E));
  $('#me').innerHTML=`<div class="fgrid">
   <label class="two">Objet<input name="objet" value="${esc(d.objet)}"${ro}></label>
   <label>Service prescripteur${svcSel('service',d.service,ro)}</label>
   <label>Nature<select name="nature"${ro}>${opts(NATURES,d.nature)}</select></label>
   <label>Montant estimé HT (€)<input name="montant" type="number" min="0" step="any" value="${esc(d.montant)}"${ro}></label>
   <label>Type de besoin<select name="besoin"${ro}>${opts(['Récurrent','Ponctuel'],d.besoin)}</select></label>
   ${tpl?.ancre==='conseil'||d.echeanceId?`<label>Conseil communautaire qui attribue<select name="echeanceId"${ro}>${opts(conseils(d.echeanceId),d.echeanceId,'Choisir…')}</select></label>`:`<label>Date d’ancrage<input type="date" name="ancreDate" value="${esc(d.ancreDate)}"${ro}></label>`}
   <label class="two">Remplace le contrat<select name="contratId"${ro}>${opts(S.C.map(c=>[c.id,(c.numero?c.numero+' · ':'')+c.objet]),d.contratId,'Aucun')}</select></label>
   <label class="full">Notes<textarea name="notes" rows="2"${ro}>${esc(d.notes)}</textarea></label></div>
   <div class="calc" id="me-sum"></div>
   ${d.contratId&&comsOf(d.contratId).length?`<details class="rex"><summary>Retours d’expérience du contrat précédent (${comsOf(d.contratId).length})</summary>${comHtml(comsOf(d.contratId),false)}</details>`:''}
   <div class="scroll"><table class="tt"><thead><tr><th>Tâche</th><th>Qui</th><th>Agent</th><th>Durée</th><th>Unité</th><th title="Démarre avec la tâche précédente">Parallèle</th><th>Statut</th><th>Début prévu</th><th>Fin prévue</th><th>Début réel</th><th>Fin réelle</th><th>Recalé</th><th></th></tr></thead><tbody>${(d.taches||[]).map((t,i)=>`<tr>
    <td${t.niveau==='sous'?' style="padding-left:22px"':''}><input data-ti="${i}" data-k="nom" value="${esc(t.nom)}"${ro} aria-label="Tâche">${t.ancre?'<span class="sub">◆ ancre</span>':t.niveau==='sous'?'<span class="sub">sous-étape</span>':''}</td>
    <td><select data-ti="${i}" data-k="acteur"${ro} aria-label="Qui">${opts(ACTEURS,t.acteur)}</select></td>
    <td><select data-ti="${i}" data-k="agentId"${ro} aria-label="Agent">${isMs(t)?'<option value="">–</option>':opts(agentsOf(t.acteur),t.agentId,'Non affecté')}</select></td>
    <td><input class="dur" type="number" min="0" data-ti="${i}" data-k="duree" value="${+t.duree||0}"${ro} aria-label="Durée"></td>
    <td><select data-ti="${i}" data-k="unite"${ro} aria-label="Unité">${opts([['ouvres','ouvrés'],['calendaires','calendaires']],t.unite)}</select></td>
    <td style="text-align:center"><input type="checkbox" data-ti="${i}" data-k="parallele"${t.parallele?' checked':''}${ro} aria-label="En parallèle"></td>
    <td><select data-ti="${i}" data-k="statut"${ro} aria-label="Statut">${opts(STATUTS,t.statut)}</select></td>
    <td>${t.ancre&&!t.parallele?`<b>${fd(s.T[i]?.debutPrevu)}</b>`:`<input type="date" data-ti="${i}" data-k="debutFixe" value="${esc(t.debutFixe||iso(s.T[i]?.debutPrevu))}"${ro} aria-label="Début prévu">`}</td>
    <td>${isMs(t)||!(+t.duree)?'':`<input type="date" data-ti="${i}" data-k="finFixe" value="${esc(t.finFixe||iso(s.T[i]?.finPrevu))}"${ro} aria-label="Fin prévue">`}</td>
    <td><input type="date" data-ti="${i}" data-k="debutReel" value="${esc(t.debutReel||'')}"${ro} aria-label="Début réel"></td>
    <td><input type="date" data-ti="${i}" data-k="finReel" value="${esc(t.finReel||'')}"${ro} aria-label="Fin réelle"></td>
    <td id="dt${i}" style="white-space:nowrap;font-size:13px"></td>
    <td style="white-space:nowrap">${S.admin?`<button type="button" class="ico" data-mv="${i}:-1" aria-label="Monter">↑</button><button type="button" class="ico" data-mv="${i}:1" aria-label="Descendre">↓</button><button type="button" class="ico" data-del="${i}" aria-label="Supprimer">✕</button>`:''}</td></tr>`).join('')}</tbody></table></div>
   ${S.admin?'<div class="tools" style="margin-top:8px"><button type="button" id="m-add">Ajouter une tâche</button><button type="button" id="m-addr">Ajouter une réunion</button></div>':''}`;
  datesMarche(s);
}
function datesMarche(s){
  s=s||schedule(cur.d,byId(S.A),byId(S.E));
  const rng=(a,b,n)=>a?(n?fds(a)+' → '+fds(b):fds(a)):'–';
  s.T.forEach((t,i)=>{const c=$('#dt'+i);if(!c)return;const moved=t.debutPrevu&&(+t.debutPrevu!==+t.debut||+t.finPrevu!==+t.fin);
    c.innerHTML=moved?`<b class="${(+t.retard||0)>0?'t-red':'t-green'}">${esc(rng(t.debut,t.fin,+t.duree))}${t.retard?` (${t.retard>0?'+':''}${t.retard} j)`:''}</b>`:(t.conflit?`<b class="t-red">dépassé de ${t.conflit} j</b>`:'<span class="t-grey">conforme</span>');
    c.className=lateT(t)?'t-red':''});
  $('#me-sum').innerHTML=s.ok?`Du <b>${fd(s.debut)}</b> au <b>${fd(s.fin)}</b> · ancre le ${fd(s.anc)}${s.conflit?` · <b class="t-red">retard de ${s.conflit} j sur l’échéance : rattrapez-le en réduisant des durées ou choisissez une date ultérieure</b>`:''}${s.debut<TODAY&&s.T.every(t=>t.statut==='À faire')?' · <b class="t-red">démarrage déjà dépassé</b>':''}`:'Indiquez la date d’ancrage pour calculer les dates.';
}
function readMarcheHead(){for(const el of document.querySelectorAll('#me .fgrid [name]'))cur.d[el.name]=el.value;}

/* Contrat : lots, avenants, journal */
const NUMF=['montantHT','reconductionsRestantes','dureeReconductionMois','preavisMois','nouveauMontant'];
const LIM=c=>c?.nature==='Travaux'?{alerte:12.5,max:15,txt:'travaux'}:{alerte:7.5,max:10,txt:'fournitures et services'};
const pct=n=>(n>0?'+':'')+n.toLocaleString('fr-FR',{maximumFractionDigits:1})+' %';
const aLots=c=>Array.isArray(c?.lots)&&c.lots.length>0;
const cm=c=>({dates:true,reco:true,titulaire:false,...(c?.communs||{})});
const lotLab=l=>'Lot '+(l.numero||'?')+(l.intitule?' – '+l.intitule:'');
/* chaque lot est une attribution ; un marché non alloti en compte une */
function unites(c){
  if(!aLots(c))return[{id:'',label:'',titulaire:c.titulaire,pme:c.pme,localisation:c.localisation,init:+c.montantHT||0}];
  const k=cm(c);return c.lots.map(l=>({id:l.id,label:lotLab(l),titulaire:k.titulaire?c.titulaire:l.titulaire,pme:k.titulaire?c.pme:l.pme,localisation:k.titulaire?c.localisation:l.localisation,init:+l.montantHT||0}));
}
function avInfo(c,u){
  const rows=(c.avenants||[]).filter(a=>(a.lotId||'')===(u.id||'')).sort((a,b)=>(+a.numero||0)-(+b.numero||0));let prev=u.init;
  const R=rows.map(a=>{if(a.financier&&a.nouveauMontant!=null&&a.nouveauMontant!==''){const imp=+a.nouveauMontant-prev;prev=+a.nouveauMontant;return{a,imp}}return{a,imp:null}});
  return{init:u.init,actuel:prev,pct:u.init?(prev-u.init)/u.init*100:0,R};
}
const montantActuel=c=>unites(c).reduce((s,u)=>s+avInfo(c,u).actuel,0);
function avAlerts(c){const L=LIM(c);return unites(c).map(u=>({u,...avInfo(c,u)})).filter(x=>x.pct>=L.alerte)}
const avMsg=(c,x)=>{const L=LIM(c);return`${x.u.label?x.u.label+' : ':''}les avenants cumulés représentent <b>${pct(x.pct)}</b> du montant initial (${eur(x.init)} → ${eur(x.actuel)} HT). `+(x.pct>=L.max?`<b>La limite de ${L.max} % est dépassée</b> pour une modification de faible montant en ${L.txt} (article R. 2194-8 du code de la commande publique).`:`Vous approchez de la limite de ${L.max} % applicable aux ${L.txt} (article R. 2194-8 du code de la commande publique).`)};

function openContrat(id,pre,notif){
  const c=id?S.C.find(x=>x.id===id):null;if(id&&!c)return;
  const d=JSON.parse(JSON.stringify(c||pre||{type:'Récurrent',nature:'Services',reconductionsRestantes:0,dureeReconductionMois:12,preavisMois:3}));
  d.lots=d.lots||[];d.avenants=d.avenants||[];d.communs=cm(d);
  cur={kind:'c',id:id||null,d,notif:notif||null,ol:d.lots.length===1?0:null};
  const i=c?infoC(c):null;const nk=S.K.filter(k=>k.contratId===id).length;
  openDlg(notif?'Notification : '+d.objet:c?'Contrat : '+c.objet:'Nouveau contrat','<div id="cf"></div>',
    {ok:notif?'Notifier et créer le contrat':'Enregistrer',extra:(c?`<button type="button" id="c-com">Journal du contrat${nk?' ('+nk+')':''}</button>`:'')+(notif?'<button type="button" id="at-back">Retour au marché</button>':'')+(S.admin&&c?`<button type="button" id="c-del">Supprimer</button>${i.reco?'<button type="button" id="c-reco">Reconduire</button><button type="button" id="c-noreco">Ne pas reconduire</button>':''}${i.rec&&!i.lie?'<button type="button" id="c-renew">Planifier le renouvellement</button>':''}`:'')});
  renderCF();showMeta(c);
}
function renderCF(){
  const d=cur.d,ro=!S.admin?' disabled':'',k=d.communs,L=d.lots,lots=L.length>0;const c=cur.id?S.C.find(x=>x.id===cur.id):null;
  const T=[...S.T].sort((a,b)=>(a.ordre||9)-(b.ordre||9));
  const f=(n,l,t='text',cls='')=>`<label${cls?` class="${cls}"`:''}>${l}<input name="${n}" type="${t}" value="${esc(d[n])}"${t==='number'?' min="0" step="any"':''}${ro}></label>`;
  const lf=(i,n,l,t='text',cls='')=>`<label${cls?` class="${cls}"`:''}>${l}<input data-li="${i}" data-lf="${n}" type="${t}" value="${esc(L[i][n])}"${t==='number'?' min="0" step="any"':''}${ro}></label>`;
  const tit=(get,attr)=>`<label class="two">Titulaire<input ${attr('titulaire')} value="${esc(get('titulaire'))}" list="tits" autocomplete="off"${ro}></label><label>Localisation du titulaire<select ${attr('localisation')}${ro}>${opts(LOCS,get('localisation'),'Non renseignée')}</select></label><div class="lab"><span>Taille de l’entreprise</span><label class="chk"><input type="checkbox" ${attr('pme')}${get('pme')?' checked':''}${ro}>Le titulaire est une PME</label></div>`;
  const dates=(get,attr)=>`<label>Date de notification<input type="date" ${attr('dateDebut')} value="${esc(get('dateDebut'))}"${ro}></label><label>Fin de la période en cours<input type="date" ${attr('dateFin')} value="${esc(get('dateFin'))}"${ro}></label>`;
  const reco=(get,attr)=>`<label>Reconductions restantes<input type="number" min="0" ${attr('reconductionsRestantes')} value="${esc(get('reconductionsRestantes'))}"${ro}></label><label>Durée d’une reconduction (mois)<input type="number" min="0" ${attr('dureeReconductionMois')} value="${esc(get('dureeReconductionMois'))}"${ro}></label><label>Préavis de non-reconduction (mois)<input type="number" min="0" ${attr('preavisMois')} value="${esc(get('preavisMois'))}"${ro}></label>`;
  const M=n=>`name="${n}"`,G=n=>d[n];
  const head=cur.notif?`<p class="note">Le contrat reprend l’objet, le service, la nature, la procédure et le type de besoin du marché. Ajoutez un lot par attribution si le marché est alloti.</p><div class="fgrid">${f('numero','N° de marché')}`
    :`<div class="fgrid">${f('numero','N° de marché')}${f('objet','Objet','text','two')}<label>Service bénéficiaire${svcSel('service',d.service,ro)}</label>
    <label>Nature<select name="nature"${ro}>${opts(NATURES,d.nature)}</select></label>
    <label>Type de besoin<select name="type"${ro}>${opts(['Récurrent','Ponctuel'],d.type||'Récurrent')}</select></label>
    ${f('procedure','Procédure de passation')}<label>Processus type pour le renouvellement<select name="modele"${ro}>${opts(T.map(t=>[t.id,t.nom]),d.modele,'–')}</select></label>`;
  const who=`<label>Gestionnaire (service marchés)<select name="gestionnaireId"${ro}>${opts(agentsOf('Marchés'),d.gestionnaireId,'Non désigné')}</select></label><label>Référent (service prescripteur)<select name="referentId"${ro}>${opts(agentsOf('Prescripteur'),d.referentId,'Non désigné')}</select></label>`;
  const lotCards=L.map((l,i)=>{const op=cur.ol===i;const u=unites(d)[i];const ai=avInfo(d,u);
    const sum=[k.titulaire?'':l.titulaire,l.montantHT!=null&&l.montantHT!==''?eur(ai.actuel)+' HT':''].filter(Boolean).join(' · ');
    return`<div class="lot${op?' on':''}"><div class="loth"><button type="button" class="lotb" data-lo="${i}" aria-expanded="${op}"><b>${esc(lotLab(l))}</b><span>${esc(sum||'À compléter')}</span></button>${S.admin?`<button type="button" class="ico" data-lodel="${i}" aria-label="Retirer le lot">✕</button>`:''}</div>
     ${op?`<div class="fgrid lotf"><label>N° du lot<input data-li="${i}" data-lf="numero" value="${esc(l.numero)}"${ro}></label>${lf(i,'intitule','Intitulé du lot','text','two')}
       ${k.titulaire?'':tit(n=>l[n],n=>`data-li="${i}" data-lf="${n}"`)}${lf(i,'montantHT','Montant HT sur toute la durée (€)','number')}
       ${k.dates?'':dates(n=>l[n],n=>`data-li="${i}" data-lf="${n}"`)}${k.reco?'':reco(n=>l[n],n=>`data-li="${i}" data-lf="${n}"`)}</div>`:''}</div>`}).join('');
  const lotsBox=`<h3>Lots</h3>${lots?`<div class="lab"><span>Informations communes à tous les lots</span><div class="tools">${[['titulaire','Titulaire'],['dates','Dates'],['reco','Reconductions']].map(([x,l])=>`<label class="chk"><input type="checkbox" data-cm="${x}"${k[x]?' checked':''}${ro}>${l}</label>`).join('')}</div></div><div class="lots">${lotCards}</div>`:'<p class="note">Marché non alloti. Ajoutez des lots si chaque lot a son titulaire ou son montant.</p>'}
    ${S.admin?'<button type="button" class="sm" id="lot-add">Ajouter un lot</button>':''}`;
  const common=`<div class="fgrid">${!lots||k.titulaire?tit(G,M):''}${lots?'':f('montantHT','Montant HT sur toute la durée (€)','number')}${!lots||k.dates?dates(G,M):''}${!lots||k.reco?reco(G,M):''}</div>`;
  const i=c?infoC(c):null;
  $('#cf').innerHTML=`<div id="cf-al"></div>${head}${who}</div><datalist id="tits">${[...new Set(S.C.flatMap(x=>unites(x).map(u=>u.titulaire)).filter(Boolean))].sort().map(t=>`<option value="${esc(t)}">`).join('')}</datalist>
    ${lotsBox}${lots?`<h3>${k.titulaire||k.dates||k.reco?'Communes à tous les lots':'Durée'}</h3>`:''}${common}
    ${cur.notif?'':`<label class="full">Notes<textarea name="notes" rows="2"${ro}>${esc(d.notes)}</textarea></label>`}
    ${c?'<div id="cf-av"></div>':''}
    ${i?`<div class="calc">Terme définitif : <b>${fd(i.finMax)}</b>${i.dec?` · décision de reconduction avant le <b>${fd(i.dec)}</b>`:''} · situation : <span class="${i.cl}">${esc(i.st)}</span>${i.lie?' · renouvellement : '+esc(i.lie.objet):''}</div>`:''}`;
  if(c)renderAv();else renderAvAlert();
}
function renderAvAlert(){const el=$('#cf-al');if(!el)return;const A=avAlerts(cur.d);el.innerHTML=A.map(x=>`<div class="warn">${avMsg(cur.d,x)}</div>`).join('')}
function renderAv(){
  const d=cur.d,ro=!S.admin?' disabled':'',lots=d.lots.length>0;const U=unites(d);
  const rows=[];for(const u of U){const ai=avInfo(d,u);for(const{a,imp}of ai.R)rows.push({a,imp,u})}
  rows.sort((x,y)=>(+x.a.numero||0)-(+y.a.numero||0));
  const idx=a=>d.avenants.indexOf(a);
  $('#cf-av').innerHTML=`<h3>Avenants</h3>${rows.length?`<div class="scroll"><table class="tt av"><thead><tr><th>N°</th><th>Date</th>${lots?'<th>Lot</th>':''}<th>Objet</th><th>Impact financier</th><th>Nouveau montant HT</th><th>Impact</th><th></th></tr></thead><tbody>${rows.map(({a,imp})=>{const j=idx(a);return`<tr>
    <td><input class="dur" data-av="${j}" data-ak="numero" value="${esc(a.numero)}"${ro} aria-label="N°"></td>
    <td><input type="date" data-av="${j}" data-ak="date" value="${esc(a.date)}"${ro} aria-label="Date"></td>
    ${lots?`<td><select data-av="${j}" data-ak="lotId"${ro} aria-label="Lot">${opts(d.lots.map(l=>[l.id,'Lot '+(l.numero||'?')]),a.lotId)}</select></td>`:''}
    <td><input data-av="${j}" data-ak="objet" value="${esc(a.objet)}" placeholder="Objet succinct"${ro} aria-label="Objet" style="min-width:220px"></td>
    <td style="text-align:center"><input type="checkbox" data-av="${j}" data-ak="financier"${a.financier?' checked':''}${ro} aria-label="Impact financier"></td>
    <td>${a.financier?`<input type="number" min="0" step="any" data-av="${j}" data-ak="nouveauMontant" value="${esc(a.nouveauMontant)}"${ro} aria-label="Nouveau montant" style="width:140px">`:'<span class="t-grey">–</span>'}</td>
    <td style="white-space:nowrap">${imp!=null?`<b class="${imp>0?'t-red':'t-green'}">${imp>0?'+':''}${eur(imp)}</b>`:'<span class="t-grey">–</span>'}</td>
    <td>${S.admin?`<button type="button" class="ico" data-avdel="${j}" aria-label="Supprimer l’avenant">✕</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="note">Aucun avenant.</p>'}
    <p class="note">${U.map(u=>{const ai=avInfo(d,u);return`${u.label?esc(u.label)+' : ':''}montant initial ${eur(ai.init)} · montant actuel <b>${eur(ai.actuel)}</b> HT${ai.pct?` (<span class="${ai.pct>=LIM(d).alerte?'t-red':''}">${pct(ai.pct)}</span>)`:''}`}).join('<br>')}</p>
    ${S.admin?'<button type="button" class="sm" id="av-add">Ajouter un avenant</button>':''}`;
  renderAvAlert();
}
function readCF(){const d=cur.d;
  for(const el of document.querySelectorAll('#cf [name]')){if(el.type==='checkbox'){d[el.name]=el.checked;continue}const v=el.value;d[el.name]=NUMF.includes(el.name)?(v===''?null:+v):v.trim()}
  for(const el of document.querySelectorAll('#cf [data-lf]')){const l=d.lots[+el.dataset.li];const n=el.dataset.lf;if(!l)continue;if(el.type==='checkbox'){l[n]=el.checked;continue}const v=el.value;l[n]=NUMF.includes(n)?(v===''?null:+v):v.trim()}
  for(const el of document.querySelectorAll('#cf [data-av]')){const a=d.avenants[+el.dataset.av];const n=el.dataset.ak;if(!a)continue;if(el.type==='checkbox'){a[n]=el.checked;continue}const v=el.value;a[n]=NUMF.includes(n)?(v===''?null:+v):v.trim()}
  return d}
/* champs du contrat déduits des lots (pour l'affichage, le Gantt et les alertes) */
function finalCF(){const d=readCF();const o=JSON.parse(JSON.stringify(d));
  if(!o.lots.length){delete o.communs;return o}
  const k=o.communs;o.montantHT=o.lots.reduce((s,l)=>s+(+l.montantHT||0),0);
  if(!k.titulaire){const T=[...new Set(o.lots.map(l=>l.titulaire).filter(Boolean))];o.titulaire=T.join(' / ');o.pme=null;o.localisation=''}
  else for(const l of o.lots){delete l.titulaire;delete l.pme;delete l.localisation}
  if(!k.dates){const D=o.lots.map(l=>l.dateDebut).filter(Boolean).sort(),F=o.lots.map(l=>l.dateFin).filter(Boolean).sort();o.dateDebut=D[0]||'';o.dateFin=F[F.length-1]||''}
  else for(const l of o.lots){delete l.dateDebut;delete l.dateFin}
  if(!k.reco){const best=[...o.lots].sort((a,b)=>(+b.reconductionsRestantes||0)-(+a.reconductionsRestantes||0))[0];for(const n of['reconductionsRestantes','dureeReconductionMois','preavisMois'])o[n]=best?.[n]??o[n]}
  else for(const l of o.lots)for(const n of['reconductionsRestantes','dureeReconductionMois','preavisMois'])delete l[n];
  return o}
$('#frm').addEventListener('change',e=>{if(cur?.kind!=='c')return;const el=e.target;
  if(el.dataset.cm){readCF();cur.d.communs[el.dataset.cm]=el.checked;
    if(el.dataset.cm==='titulaire'&&!el.checked)for(const l of cur.d.lots)if(!l.titulaire){l.titulaire=cur.d.titulaire||'';l.pme=cur.d.pme;l.localisation=cur.d.localisation}
    if(el.dataset.cm==='dates'&&!el.checked)for(const l of cur.d.lots){l.dateDebut=l.dateDebut||cur.d.dateDebut||'';l.dateFin=l.dateFin||cur.d.dateFin||''}
    if(el.dataset.cm==='reco'&&!el.checked)for(const l of cur.d.lots)for(const n of['reconductionsRestantes','dureeReconductionMois','preavisMois'])l[n]=l[n]??cur.d[n];
    renderCF();return}
  if(el.dataset.av!=null){readCF();renderAv();return}
  if(el.dataset.lf==='montantHT'||el.dataset.lf==='titulaire'||el.dataset.lf==='numero'||el.dataset.lf==='intitule'){readCF();const i=+el.dataset.li;const b=document.querySelector(`[data-lo="${i}"] span`);const l=cur.d.lots[i];
    const bb=document.querySelector(`[data-lo="${i}"] b`);if(bb)bb.textContent=lotLab(l);
    if(b)b.textContent=[cur.d.communs.titulaire?'':l.titulaire,l.montantHT!=null&&l.montantHT!==''?eur(avInfo(cur.d,unites(cur.d)[i]).actuel)+' HT':''].filter(Boolean).join(' · ')||'À compléter';if($('#cf-av'))renderAv()}
});
$('#frm').addEventListener('click',e=>{if(cur?.kind!=='c')return;const t=e.target.closest('button');if(!t)return;const d=cur.d;
  if(t.dataset.lo!=null){readCF();const i=+t.dataset.lo;cur.ol=cur.ol===i?null:i;renderCF();return}
  if(t.id==='lot-add'){readCF();const n=d.lots.length;const l={id:'l'+rid(),numero:String(n+1),intitule:'',montantHT:null};
    if(!n){l.montantHT=d.montantHT??null;if(!d.communs.titulaire){l.titulaire=d.titulaire||'';l.pme=d.pme;l.localisation=d.localisation||''}for(const a of d.avenants)a.lotId=l.id}
    if(!d.communs.dates){l.dateDebut=d.dateDebut||'';l.dateFin=d.dateFin||''}
    d.lots.push(l);cur.ol=n;renderCF();return}
  if(t.dataset.lodel!=null){readCF();const i=+t.dataset.lodel;const l=d.lots[i];if(d.avenants.some(a=>a.lotId===l.id))return toast('Ce lot a des avenants : supprimez-les d’abord.');
    if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer';return}d.lots.splice(i,1);
    if(!d.lots.length){for(const a of d.avenants)a.lotId='';if(!d.communs.titulaire){d.titulaire=l.titulaire||'';d.pme=l.pme;d.localisation=l.localisation||''}d.montantHT=l.montantHT??null}
    cur.ol=null;renderCF();return}
  if(t.id==='av-add'){readCF();const n=Math.max(0,...d.avenants.map(a=>+a.numero||0))+1;d.avenants.push({id:'v'+rid(),numero:String(n),date:iso(TODAY),lotId:d.lots[0]?.id||'',objet:'',financier:false,nouveauMontant:null});renderAv();return}
  if(t.dataset.avdel!=null){readCF();if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer';return}d.avenants.splice(+t.dataset.avdel,1);renderAv();return}
  if(t.id==='c-com'){const id=cur.id;readCF();openJournal(id);return}
  if(t.id==='at-back'&&cur.notif){const id=cur.notif;close();openMarche(id)}
});
async function saveContrat(){
  const o=finalCF();if(!o.objet)return toast('L’objet est obligatoire.');
  for(const l of o.lots)if(!String(l.numero||'').trim())return toast('Chaque lot doit avoir un numéro.');
  if(cur.notif){const tits=unites(o).map(u=>u.titulaire);if(tits.some(t=>!String(t||'').trim()))return toast(o.lots.length?'Indiquez le titulaire de chaque lot.':'Le nom du titulaire est obligatoire.');
    if(!o.dateDebut||!o.dateFin)return toast('Renseignez les dates de notification et de fin.');}
  if(o.dateDebut&&o.dateFin&&o.dateFin<o.dateDebut)return toast('La date de fin doit suivre la date de notification.');
  const{id,...b}=o;const cid=cur.id||'c'+rid();const mid=cur.notif;
  if(!await put('contrats/'+cid,b))return;
  if(mid){const m=S.M.find(x=>x.id===mid);if(m){const{id:_,...mb}=m;await put('marches/'+m.id,{...mb,contratAttribueId:cid})}toast('Marché notifié : contrat créé dans Contrats en cours.')}
  else toast('Contrat enregistré.');
  close();
}

/* Notification : marché → contrat en cours (pré-rempli depuis l'attribution) */
function openNotif(m){
  const s=SCHED.get(m.id);const nt=s?.T?.find(t=>/notification/i.test(t.nom));const tpl=tplOf(m.modele);
  const pre={numero:'',objet:m.objet,service:m.service||'',nature:m.nature||'Services',type:m.besoin||'Récurrent',procedure:tpl?.nom||m.procedure||'',modele:m.modele||'',
    titulaire:'',localisation:'',pme:false,montantHT:m.montant??null,dateDebut:iso(nt?.fin)||'',dateFin:'',reconductionsRestantes:0,dureeReconductionMois:12,preavisMois:3,marcheId:m.id,notes:'',
    gestionnaireId:m.params?.gm||'',referentId:m.params?.ref||'',lots:[],avenants:[],communs:{dates:true,reco:true,titulaire:false}};
  const A=(m.attribution?.attributaires||[]).filter(a=>a.nom);
  const nums=a=>String(a.lots||'').split(/\s*(?:,|;|\/|\bet\b)\s*/i).map(x=>x.trim().replace(/^lots?\s*(n°\s*)?/i,'')).filter(Boolean);
  if(A.some(a=>nums(a).length)){for(const a of A)for(const n of nums(a))pre.lots.push({id:'l'+rid(),numero:n,intitule:'',titulaire:a.nom,montantHT:nums(a).length===1&&a.montant!=null&&a.montant!==''?+a.montant:null});
    pre.lots.sort((x,y)=>String(x.numero).localeCompare(String(y.numero),'fr',{numeric:true}));pre.montantHT=null}
  else if(A.length===1){pre.titulaire=A[0].nom;if(A[0].montant!=null&&A[0].montant!=='')pre.montantHT=+A[0].montant}
  openContrat(null,pre,m.id);
}

/* Journal du contrat : retours d'expérience, ouverts aux agents */
const SENS=[['positif','Ça se passe bien'],['negatif','Point de vigilance'],['info','Information']];
const comsOf=id=>S.K.filter(k=>k.contratId===id).sort((a,b)=>a.date<b.date?1:-1);
const comHtml=(L,del)=>L.length?`<ul class="coms">${L.map(k=>`<li class="cm-${esc(k.sens||'info')}"><div><span class="tag">${esc((SENS.find(s=>s[0]===k.sens)||SENS[2])[1])}</span><b>${esc(k.auteurNom||'')}</b><time>${k.date?new Date(k.date).toLocaleDateString('fr-FR'):''}</time>${del&&(S.admin||k.auteur===S.me)?`<button type="button" class="ico" data-kdel="${esc(k.id)}" aria-label="Supprimer le commentaire">✕</button>`:''}</div><p>${esc(k.texte)}</p></li>`).join('')}</ul>`:'<p class="note">Aucun commentaire pour le moment.</p>';
function openJournal(id){const c=S.C.find(x=>x.id===id);if(!c)return;
  cur={kind:'k',id,sens:'positif'};
  openDlg('Journal : '+c.objet,'<div id="kj"></div>',{ok:'Ajouter le commentaire',extra:'<button type="button" id="k-back">Retour au contrat</button>'});$('#ok').hidden=false;renderJournal();
}
function renderJournal(){const c=S.C.find(x=>x.id===cur.id);if(!c)return;const txt=$('#kj [name=texte]')?.value||'';
  $('#kj').innerHTML=`<p class="note">Notez au fil du contrat ce qui se passe bien ou non : ces retours seront repris lors du renouvellement du marché.</p>
   <div class="seg" role="group" aria-label="Nature du commentaire">${SENS.map(([v,l])=>`<button type="button" data-sens="${v}" aria-pressed="${cur.sens===v}">${l}</button>`).join('')}</div>
   <label class="full" style="margin-top:10px">Commentaire<textarea name="texte" rows="3" placeholder="Par exemple : délais d’intervention respectés, factures à reprendre…">${esc(txt)}</textarea></label>
   <h3>Historique</h3>${comHtml(comsOf(c.id),true)}`;
}
$('#frm').addEventListener('click',async e=>{if(cur?.kind!=='k')return;const t=e.target.closest('button');if(!t)return;
  if(t.dataset.sens){cur.sens=t.dataset.sens;document.querySelectorAll('#kj [data-sens]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sens===cur.sens));return}
  if(t.id==='k-back'){const id=cur.id;close();openContrat(id);return}
  if(t.dataset.kdel){if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer';return}try{await S.db.doc('commentaires/'+t.dataset.kdel).delete();toast('Commentaire supprimé.')}catch{toast('Suppression refusée.')}}
});
async function saveJournal(){const c=S.C.find(x=>x.id===cur.id);const v=($('#kj [name=texte]')?.value||'').trim();if(!v)return toast('Écrivez votre commentaire.');
  const me=S.U.find(u=>u.id===S.me)||S.profil||{};const a=agent(monAgent());
  const body={contratId:c.id,service:c.service||'',auteur:S.me,auteurNom:a?.nom||me.nom||me.email||'',sens:cur.sens,texte:v,date:new Date().toISOString()};
  if(await put('commentaires/k'+rid(),body)){toast('Commentaire ajouté.');$('#kj [name=texte]').value='';setTimeout(()=>{if(cur?.kind==='k')renderJournal()},300)}
}

/* Attribution : courriers aux attributaires pressentis */
const PIECES0=[{id:'urssaf',nom:'Attestation de vigilance URSSAF de moins de 6 mois'},{id:'fiscal',nom:'Attestation de régularité fiscale'},{id:'kbis',nom:'Extrait Kbis (ou équivalent) de moins de 3 mois'},
  {id:'rcpro',nom:'Attestation d’assurance responsabilité civile professionnelle en cours de validité'},{id:'decennale',nom:'Attestation d’assurance décennale (travaux)'},{id:'etrangers',nom:'Liste nominative des salariés étrangers soumis à autorisation de travail (article D. 8254-2 du code du travail)'},
  {id:'cp',nom:'Attestation de la caisse des congés payés (BTP)'},{id:'ae',nom:'Acte d’engagement signé'},{id:'pouvoir',nom:'Pouvoir du signataire'},{id:'rib',nom:'Relevé d’identité bancaire'}];
const P0={pieces:PIECES0,delai:10,entete:'Communauté de communes du Pays de Mormal\nService des marchés publics',signataire:'Le Président',lieu:''};
const PC=()=>({...P0,...(S.P||{})});
/* champs du modèle de courrier : {CHAMP} dans le document Word */
const CHAMPS=[['ATTRIBUTAIRE','Nom de l’attributaire pressenti'],['SIRET','N° SIRET'],['ADRESSE','Adresse'],['CODE_POSTAL','Code postal'],['COMMUNE','Commune'],
  ['OBJET','Objet du marché'],['LOTS','Lot(s) concerné(s), par exemple « lot n° 1 »'],['REFERENCE','Référence de la consultation'],['MONTANT','Montant de l’offre HT'],
  ['DATE','Date du courrier'],['DELAI','Délai de production en jours'],['DATE_LIMITE','Date limite de production des pièces'],
  ['PIECES','Pièces manquantes (seul sur sa ligne : une ligne par pièce, avec le style de cette ligne)'],['SIGNATAIRE','Signataire (Paramètres › Courriers)'],['LIEU','Lieu']];
const fdl=d=>d?d.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'';
const newAtt=()=>({id:'t'+rid(),nom:'',siret:'',adresse:'',cp:'',commune:'',lots:'',montant:null,pieces:[]});
function openAttribution(m){
  const a=m.attribution?JSON.parse(JSON.stringify(m.attribution)):{date:iso(TODAY),delai:PC().delai,attributaires:[]};
  if(!a.attributaires.length)a.attributaires.push(newAtt());
  cur={kind:'att',id:m.id,d:a};
  openDlg('Attribution : '+m.objet,'<div id="att"></div>',{ok:'Enregistrer',extra:'<button type="button" id="att-all">Télécharger tous les courriers</button><button type="button" id="at-back2">Retour au marché</button>'});renderAttribution();
}
function renderAttribution(){const d=cur.d;const P=PC().pieces;
  const f=(i,k,l,cls='',ph='',t='text')=>`<label${cls?` class="${cls}"`:''}>${l}<input data-ai="${i}" data-af="${k}" type="${t}" value="${esc(d.attributaires[i][k])}"${ph?` placeholder="${esc(ph)}"`:''}${t==='number'?' min="0" step="any"':''}${k==='nom'?' list="tits2" autocomplete="off"':''}></label>`;
  $('#att').innerHTML=`<p class="note">Un courrier par attributaire pressenti, établi à partir de votre modèle (Paramètres › Courriers). Cochez les pièces administratives manquantes : le courrier les demande dans le délai indiqué. Les attributaires et leurs lots seront repris à la notification.</p>
   <div class="fgrid"><label>Date du courrier<input type="date" name="date" value="${esc(d.date)}"></label><label>Délai de production (jours)<input type="number" min="1" name="delai" value="${esc(d.delai)}"></label><label>Référence de la consultation<input name="reference" value="${esc(d.reference||'')}" placeholder="Facultatif"></label></div>
   ${d.attributaires.map((a,i)=>`<div class="attc"><div class="fgrid">${f(i,'nom','Nom de l’attributaire pressenti','two')}${f(i,'siret','N° SIRET','','14 chiffres')}
     ${f(i,'adresse','Adresse','two','N° et rue')}${f(i,'cp','Code postal')}${f(i,'commune','Commune','two')}${f(i,'lots','Lot(s) concerné(s)','','Ex. 1, 3 (vide si non alloti)')}${f(i,'montant','Montant de l’offre HT (€)','','','number')}</div>
     <div class="lab"><span>Pièces manquantes à demander</span><div class="pcs">${P.map(p=>`<label class="chk"><input type="checkbox" data-ai="${i}" data-pc="${esc(p.id)}"${(a.pieces||[]).includes(p.id)?' checked':''}>${esc(p.nom)}</label>`).join('')||'<span class="note">Aucune pièce paramétrée (Paramètres › Courriers).</span>'}</div></div>
     <div class="tools"><button type="button" class="pri sm" data-gen="${i}">Télécharger le courrier (Word)</button>${d.attributaires.length>1?`<button type="button" class="sm" data-attdel="${i}">Retirer</button>`:''}</div></div>`).join('')}
   <datalist id="tits2">${[...new Set(S.C.flatMap(x=>unites(x).map(u=>u.titulaire)).filter(Boolean))].sort().map(t=>`<option value="${esc(t)}">`).join('')}</datalist>
   <button type="button" class="sm" id="att-add">Ajouter un attributaire</button>`;
}
function readAttribution(){const d=cur.d;for(const el of document.querySelectorAll('#att .fgrid > label > [name]'))d[el.name]=el.name==='delai'?(+el.value||PC().delai):el.value.trim();
  for(const el of document.querySelectorAll('#att [data-af]')){const a=d.attributaires[+el.dataset.ai];const v=el.value;a[el.dataset.af]=el.dataset.af==='montant'?(v===''?null:+v):v.trim()}
  for(const a of d.attributaires)a.pieces=[];for(const el of document.querySelectorAll('#att [data-pc]:checked'))d.attributaires[+el.dataset.ai].pieces.push(el.dataset.pc);return d}
async function saveAttribution(quiet){const d=readAttribution();const m=S.M.find(x=>x.id===cur.id);if(!m)return false;const{id,...mb}=m;
  const ok=await put('marches/'+m.id,{...mb,attribution:JSON.parse(JSON.stringify(d))});if(ok&&!quiet)toast('Attribution enregistrée.');return ok}
$('#frm').addEventListener('click',async e=>{if(cur?.kind!=='att')return;const t=e.target.closest('button');if(!t)return;const d=cur.d;
  if(t.id==='att-add'){readAttribution();d.attributaires.push(newAtt());renderAttribution();return}
  if(t.dataset.attdel!=null){readAttribution();d.attributaires.splice(+t.dataset.attdel,1);renderAttribution();return}
  if(t.id==='at-back2'){const id=cur.id;close();openMarche(id);return}
  if(t.dataset.gen!=null){readAttribution();const a=d.attributaires[+t.dataset.gen];if(!a.nom)return toast('Indiquez le nom de l’attributaire.');await courrier(a);saveAttribution(true);return}
  if(t.id==='att-all'){readAttribution();const L=d.attributaires.filter(a=>a.nom);if(!L.length)return toast('Indiquez au moins un attributaire.');for(const a of L){await courrier(a);await new Promise(r=>setTimeout(r,600))}saveAttribution(true)}
});
const dlBlob=(blob,fn)=>{const l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download=fn;document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(l.href);l.remove()},1500)};
const DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
/* modèle par défaut : un document Word avec les champs {…} */
function modeleDefaut(){const P=PC();const X=XL.x;
  const run=(t,o={})=>`<w:r><w:rPr>${o.b?'<w:b/>':''}</w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const p=(t,o={})=>`<w:p><w:pPr>${o.right?'<w:jc w:val="right"/>':''}${o.just?'<w:jc w:val="both"/>':''}<w:spacing w:after="${o.after??120}"/>${o.ind?'<w:ind w:left="567" w:hanging="283"/>':''}</w:pPr>${(Array.isArray(t)?t:[[t,o]]).map(([x,y])=>run(x,y||{})).join('')}</w:p>`;
  const lines=(s,o)=>String(s||'').split('\n').filter(x=>x.trim()).map((x,i)=>p(x,{...o,after:0,b:o.b&&i===0})).join('');
  const body=lines(P.entete,{b:true})+p('',{after:240})
   +p('{ATTRIBUTAIRE}',{right:true,b:true,after:0})+p('SIRET : {SIRET}',{right:true,after:0})+p('{ADRESSE}',{right:true,after:0})+p('{CODE_POSTAL} {COMMUNE}',{right:true,after:240})
   +p('{LIEU}, le {DATE}',{right:true,after:360})
   +p([['Objet : ',{b:true}],['{OBJET} {LOTS}']])+p([['Référence : ',{b:true}],['{REFERENCE}']])+p('',{after:120})
   +p('Madame, Monsieur,',{after:200})
   +p('Dans le cadre de la consultation citée en objet, j’ai le plaisir de vous informer que votre offre {LOTS} est susceptible d’être retenue.',{just:true})
   +p('Avant l’attribution définitive du marché, et conformément aux articles R. 2144-1 à R. 2144-7 du code de la commande publique, je vous remercie de bien vouloir me transmettre, dans un délai de {DELAI} jours à compter de la date du présent courrier, soit au plus tard le {DATE_LIMITE}, les pièces suivantes :',{just:true})
   +p('{PIECES}',{ind:true,after:60})+p('',{after:60})
   +p('À défaut de production de ces pièces dans le délai imparti, votre candidature sera déclarée irrecevable et votre offre écartée, conformément à l’article R. 2144-7 du code de la commande publique.',{just:true})
   +p('Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.',{just:true,after:600})+p('{SIGNATAIRE}',{right:true});
  const W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  return XL.zip([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
    ['word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['word/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults></w:styles>`],
    ['word/document.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${W}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1418" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`]],DOCX);
}
/* modèle importé (config/courrier, en base64) ou modèle par défaut */
let MODELE=null;
const b64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function modeleBytes(){await chargerModele();if(MODELE?.data)return unb64(MODELE.data);return new Uint8Array(await modeleDefaut().arrayBuffer())}
/* remplace les {CHAMPS} d'un document Word, même quand Word a coupé un champ en plusieurs morceaux */
function remplir(xml,V,pieces){const doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.querySelector('parsererror'))throw new Error('xml');
  const WNS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  for(const p of [...doc.getElementsByTagNameNS(WNS,'p')]){const ts=[...p.getElementsByTagNameNS(WNS,'t')];if(!ts.length)continue;const full=ts.map(t=>t.textContent).join('');if(!full.includes('{'))continue;
    if(full.trim()==='{PIECES}'){const L=pieces.length?pieces:['Aucune pièce complémentaire n’est demandée : votre dossier administratif est complet.'];
      for(const x of L){const q=p.cloneNode(true);const qt=[...q.getElementsByTagNameNS(WNS,'t')];qt[0].textContent=x;qt.slice(1).forEach(t=>t.textContent='');p.parentNode.insertBefore(q,p)}p.parentNode.removeChild(p);continue}
    const starts=[];let o=0;for(const t of ts){starts.push(o);o+=t.textContent.length}
    const re=/\{([A-Z_]+)\}/g;const ms=[...full.matchAll(re)].filter(m=>m[1] in V).reverse();
    for(const m of ms){const s=m.index,e=s+m[0].length;const val=m[1]==='PIECES'?pieces.join(', '):String(V[m[1]]??'');
      let a=0;while(a<ts.length-1&&starts[a+1]<=s)a++;let b=a;while(b<ts.length-1&&starts[b+1]<e)b++;
      const ta=ts[a].textContent,tb=ts[b].textContent;
      if(a===b)ts[a].textContent=ta.slice(0,s-starts[a])+val+ta.slice(e-starts[a]);
      else{ts[a].textContent=ta.slice(0,s-starts[a])+val;for(let k=a+1;k<b;k++)ts[k].textContent='';ts[b].textContent=tb.slice(e-starts[b])}
      for(const t of ts)t.setAttribute('xml:space','preserve');}
    const f0=ts.find(t=>t.textContent.trim());if(f0&&/^\s*,\s*le\s/.test(f0.textContent))f0.textContent=f0.textContent.replace(/^\s*,\s*le\s/,'Le ');}
  return new XMLSerializer().serializeToString(doc)}
async function courrier(a){const m=S.M.find(x=>x.id===cur.id);const d=cur.d;const P=PC();const dt=pd(d.date)||TODAY;const lim=addD(dt,+d.delai||P.delai);
  const pcs=(a.pieces||[]).map(id=>P.pieces.find(p=>p.id===id)?.nom).filter(Boolean);const lots=String(a.lots||'').trim();
  const V={ATTRIBUTAIRE:a.nom,SIRET:a.siret||'',ADRESSE:a.adresse||'',CODE_POSTAL:a.cp||'',COMMUNE:a.commune||'',OBJET:m?.objet||'',LOTS:lots?((/[,;/]| et /.test(lots)?'pour les lots n° ':'pour le lot n° ')+lots):'',
    REFERENCE:d.reference||'',MONTANT:a.montant!=null&&a.montant!==''?eur(a.montant)+' HT':'',DATE:fdl(dt),DELAI:String(+d.delai||P.delai),DATE_LIMITE:fdl(lim),SIGNATAIRE:P.signataire||'',LIEU:P.lieu||''};
  if(!P.lieu)V.LIEU='';
  try{const files=await XL.unzip(await modeleBytes());const dec=new TextDecoder(),enc=new TextEncoder();
    const out=files.map(([n,u])=>/^word\/(document|header\d*|footer\d*)\.xml$/.test(n)?[n,enc.encode(remplir(dec.decode(u),V,pcs))]:[n,u]);
    const fn=('Courrier attribution - '+a.nom+(lots?' - lot '+lots:'')).replace(/[\\/:*?"<>|]+/g,' ').slice(0,90)+'.docx';
    dlBlob(XL.zip(out,DOCX),fn);toast('Courrier téléchargé : '+fn);
  }catch(e){console.warn(e);toast('Le modèle de courrier est illisible : réimportez-le au format Word (.docx).')}
}
/* Paramètres › Courriers : export et import du modèle */
let modeleSub=null;async function chargerModele(){if(MODELE!==null&&modeleSub)return MODELE;return new Promise(r=>{let done=false;setTimeout(()=>{if(!done){done=true;MODELE=MODELE||{};r(MODELE)}},5000);modeleSub=S.db.doc('config/courrier').onSnapshot(s=>{if(s.metadata?.fromCache&&!s.exists&&!done)return;MODELE=s.exists?s.data():{};if(!done){done=true;r(MODELE)}else renderModele()},()=>{MODELE={};if(!done){done=true;r(MODELE)}})})}
async function renderModele(){const el=$('#mc-etat');if(!el)return;const tb=$('#mc-champs');if(tb&&!tb.rows.length)tb.innerHTML='<tbody>'+CHAMPS.map(([k,l])=>`<tr><td><code>{${k}}</code></td><td>${esc(l)}</td></tr>`).join('')+'</tbody>';const M=await chargerModele();
  el.innerHTML=M?.data?`Modèle utilisé : <b>${esc(M.nom||'modèle importé')}</b>, importé le ${M.date?new Date(M.date).toLocaleDateString('fr-FR'):'–'}.`:'Modèle utilisé : <b>modèle par défaut de l’outil</b>.';$('#mc-reset').hidden=!M?.data}
$('#mc-dl').onclick=async()=>{await chargerModele();dlBlob(new Blob([await modeleBytes()],{type:DOCX}),MODELE?.data?(MODELE.nom||'modele-courrier-attribution.docx'):'modele-courrier-attribution.docx');toast('Modèle téléchargé : modifiez-le dans Word puis réimportez-le.')};
$('#mc-imp').onclick=()=>$('#mc-file').click();
$('#mc-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  const u=new Uint8Array(await f.arrayBuffer());if(u.length>700000)return toast('Fichier trop lourd (700 Ko au plus) : allégez le logo ou les images.');
  let files;try{files=await XL.unzip(u)}catch{return toast('Fichier illisible : enregistrez-le au format Word (.docx).')}
  const doc=files.find(([n])=>n==='word/document.xml');if(!doc)return toast('Ce fichier n’est pas un document Word (.docx).');
  const dec=new TextDecoder();const txt=files.filter(([n])=>/^word\/(document|header\d*|footer\d*)\.xml$/.test(n)).map(([,b])=>dec.decode(b).replace(/<[^>]+>/g,'')).join(' ');
  const found=CHAMPS.filter(([k])=>txt.includes('{'+k+'}')).map(([k])=>k);
  if(!found.includes('ATTRIBUTAIRE'))return toast('Le champ {ATTRIBUTAIRE} est introuvable dans ce modèle : vérifiez qu’il est écrit tel quel, accolades comprises.');
  const body={nom:f.name,data:b64(u),date:new Date().toISOString(),champs:found};
  if(await put('config/courrier',body)){MODELE=body;renderModele();toast(`Modèle importé : ${found.length} champs reconnus${found.includes('PIECES')?'':' (attention : {PIECES} absent)'}.`)}};
$('#mc-reset').onclick=async e=>{const t=e.target;if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer';return}delete t.dataset.c;t.textContent='Revenir au modèle par défaut';
  try{await S.db.doc('config/courrier').delete();MODELE={};renderModele();toast('Modèle par défaut rétabli.')}catch{toast('Suppression refusée.')}};

/* Agent */
function openAgent(id){
  const a=id?S.A.find(x=>x.id===id):null;
  cur={kind:'a',id:id||null,d:a?JSON.parse(JSON.stringify(a)):{nom:'',equipe:'Prescripteur',service:'',joursOff:[],absences:[],userId:''}};
  openDlg(a?'Agent : '+a.nom:'Nouvel agent','<p class="note">Adresse e-mail, rôle, service et équipe se modifient directement dans le tableau des agents.</p><div id="ag"></div>');renderAgent();showMeta(a);
}
async function renderAgent(){
  const d=cur.d;
  $('#ag').innerHTML=`<div class="fgrid"><label>Nom<input name="nom" value="${esc(d.nom)}"></label>
   <label>Fonction / profil<input name="fonction" list="fcts" value="${esc(d.fonction||'')}" placeholder="Acheteur, juriste, technicien…"><datalist id="fcts">${[...new Set(['Acheteur','Juriste marchés','Responsable marchés','Assistant(e) marchés','Chef de projet','Technicien','Responsable de service',...S.A.map(a=>a.fonction)].filter(Boolean))].map(f=>`<option value="${esc(f)}">`).join('')}</datalist></label>
   <div class="lab full">Jours non travaillés (temps partiel)<div class="tools">${[1,2,3,4,5].map(j=>`<label class="chk"><input type="checkbox" data-off="${j}"${(d.joursOff||[]).includes(j)?' checked':''}>${JOURS[j]}</label>`).join('')}</div></div>
   <div class="lab full">Absences (congés, formation…)<div id="abs">${(d.absences||[]).map((x,i)=>`<div class="filters" style="margin:4px 0"><input type="date" data-ab="${i}" data-k="du" value="${esc(x.du)}" aria-label="Du"><input type="date" data-ab="${i}" data-k="au" value="${esc(x.au)}" aria-label="Au"><input data-ab="${i}" data-k="motif" value="${esc(x.motif)}" placeholder="Motif" aria-label="Motif"><button type="button" class="sm" data-abdel="${i}">Retirer</button></div>`).join('')}</div><button type="button" class="sm" id="ab-add" style="justify-self:start">Ajouter une absence</button></div>
</div>`;
}
function readAgent(){const d=cur.d;for(const el of document.querySelectorAll('#ag .fgrid > label [name]'))d[el.name]=el.value.trim();
  d.joursOff=[...document.querySelectorAll('[data-off]')].filter(x=>x.checked).map(x=>+x.dataset.off);
  document.querySelectorAll('[data-ab]').forEach(el=>{d.absences[+el.dataset.ab][el.dataset.k]=el.value});}

/* événements de la boîte de dialogue */
$('#frm').addEventListener('input',e=>{
  if(!cur)return;const el=e.target;
  if(cur.kind==='new'&&(el.dataset.pt||el.dataset.md))return;
  if(cur.kind==='new'){if(el.name==='modele'){cur.d.modele=el.value;cur.d.options=[];renderNew();return}readNew();previewNew();}
  if(cur.kind==='m'){
    if(el.dataset.ti!=null&&(el.dataset.k==='debutFixe'||el.dataset.k==='finFixe'))return;
    if(el.dataset.ti!=null){const t=cur.d.taches[+el.dataset.ti];const k=el.dataset.k;t[k]=el.type==='checkbox'?el.checked:el.type==='number'?+el.value:el.value;
      if(k==='acteur'){if(isMs(t))t.agentId='';renderMarche();return}
      if(k==='statut'){const sc=schedule(cur.d,byId(S.A),byId(S.E)).T[+el.dataset.ti];const today=iso(TODAY);
        if(t.statut!=='À faire'&&!t.debutReel)t.debutReel=iso(sc.debut&&sc.debut<TODAY?sc.debut:TODAY);
        if(t.statut==='Fait'&&!t.finReel)t.finReel=today;
        if(t.statut==='À faire'){delete t.debutReel;delete t.finReel}
        if(t.statut!=='Fait')delete t.finReel;
        renderMarche();return}
      if(k==='debutReel'||k==='finReel'){if(!el.value)delete t[k];else if(k==='finReel')t.statut='Fait';else if(t.statut==='À faire')t.statut='En cours';renderMarche();return}}
    else readMarcheHead();
    datesMarche();
  }
});
$('#frm').addEventListener('change',e=>{if(!cur)return;const el=e.target;
  if(cur.kind==='new'){const d=cur.d;
    if(el.dataset.pt){const t=cur.gen.find(x=>x.id===el.dataset.pt);if(!t)return;
      const sc=schedule({taches:newPlan(),echeanceId:d.echeanceId,ancreDate:d.ancreDate},byId(S.A),byId(S.E)).T.find(x=>x.id===t.id);
      if(!el.value)delete t[el.dataset.k];else{t[el.dataset.k]=el.value;if(el.dataset.k==='debutFixe'&&!t.finFixe&&sc&&+t.duree){/* garder la durée */}
        if(el.dataset.k==='finFixe'&&!t.debutFixe&&sc)t.debutFixe=iso(sc.debut);}
      previewNew();}
    if(el.dataset.md){if(el.value)d.meetDates[el.dataset.md]=el.value;else delete d.meetDates[el.dataset.md];previewNew();}}
  if(cur.kind==='m'&&el.dataset.ti!=null&&(el.dataset.k==='debutFixe'||el.dataset.k==='finFixe')){const t=cur.d.taches[+el.dataset.ti];
    const sc=schedule(cur.d,byId(S.A),byId(S.E)).T[+el.dataset.ti];
    if(!el.value)delete t[el.dataset.k];else{t[el.dataset.k]=el.value;if(el.dataset.k==='finFixe'&&!t.debutFixe&&sc)t.debutFixe=iso(sc.debutPrevu)}
    renderMarche();}
});
$('#frm').addEventListener('click',e=>{if(e.target.id==='nw-reset'&&cur?.kind==='new'){cur.gen.forEach(t=>{delete t.debutFixe;delete t.finFixe});cur.d.meetDates={};previewNew()}});
$('#frm').addEventListener('click',async e=>{
  if(!cur)return;const t=e.target;
  if(cur.kind==='m'&&S.admin){const d=cur.d;
    if(t.dataset.mv){const[i,dir]=t.dataset.mv.split(':').map(Number);const j=i+dir;if(j<0||j>=d.taches.length)return;[d.taches[i],d.taches[j]]=[d.taches[j],d.taches[i]];renderMarche()}
    if(t.dataset.del){d.taches.splice(+t.dataset.del,1);renderMarche()}
    if(t.id==='m-addr'){d.taches.push({id:rid(),nom:'Réunion marchés / prescripteur : ',acteur:'Réunion',duree:0,unite:'ouvres',parallele:true,ancre:false,niveau:'sous',agentId:'',statut:'À faire'});renderMarche()}
    if(t.id==='m-add'){d.taches.push({id:rid(),nom:'Nouvelle tâche',acteur:'Marchés',duree:5,unite:'ouvres',parallele:false,ancre:false,agentId:'',statut:'À faire'});renderMarche()}
    if(t.id==='m-regen'){if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer : remplacer les tâches';return}const tpl=tplOf(d.modele);if(!tpl)return toast('Processus type introuvable.');
      const p={...(d.params||{})};p.gm=p.gm||d.taches.find(x=>x.acteur==='Marchés'&&x.agentId)?.agentId||'';p.ref=p.ref||d.taches.find(x=>x.acteur==='Prescripteur'&&x.agentId)?.agentId||'';
      d.taches=withMeetings(generate(tpl,p));t.textContent='Tâches régénérées';delete t.dataset.c;renderMarche()}
    if(t.id==='m-attr'){const m=S.M.find(x=>x.id===cur.id);if(!m)return;const ex=m.contratAttribueId&&S.C.find(c=>c.id===m.contratAttribueId);close();if(ex)openContrat(ex.id);else openNotif(m);return}
    if(t.id==='m-att'){const m=S.M.find(x=>x.id===cur.id);if(!m)return;readMarcheHead();close();openAttribution(m);return}
    if(t.id==='m-del'){if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer la suppression';return}try{await S.db.doc('marches/'+cur.id).delete();toast('Marché supprimé.');close()}catch{toast('Suppression refusée.')}}
  }
  if(cur.kind==='c'&&S.admin){
    if(t.id==='c-del'){if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer la suppression';return}try{await S.db.doc('contrats/'+cur.id).delete();toast('Contrat supprimé.');close()}catch{toast('Suppression refusée.')}}
    if(t.id==='c-reco'){const o=finalCF();const f=pd(o.dateFin);if(!f)return toast('Fin de période manquante.');o.dateFin=iso(addM(f,+o.dureeReconductionMois||12));o.reconductionsRestantes=Math.max(0,(+o.reconductionsRestantes||0)-1);const{id,...b}=o;if(await put('contrats/'+cur.id,b)){toast('Reconduction enregistrée.');close()}}
    if(t.id==='c-noreco'){const o=finalCF();o.reconductionsRestantes=0;o.notes=((o.notes||'')+`\nNon reconduit (décision du ${fd(TODAY)}).`).trim();const{id,...b}=o;if(await put('contrats/'+cur.id,b)){toast('Non-reconduction enregistrée.');close()}}
    if(t.id==='c-renew'){const c=S.C.find(x=>x.id===cur.id);close();renew(c)}
  }
  if(cur.kind==='a'){const d=cur.d;
    if(t.id==='ab-add'){readAgent();d.absences.push({du:'',au:'',motif:''});renderAgent()}
    if(t.dataset.abdel){readAgent();d.absences.splice(+t.dataset.abdel,1);renderAgent()}
    if(t.id==='a-del'){const used=S.M.some(m=>(m.taches||[]).some(x=>x.agentId===cur.id));if(used)return toast('Cet agent a des tâches : réaffectez-les d’abord.');if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer la suppression';return}try{await S.db.doc('agents/'+cur.id).delete();toast('Agent supprimé.');close()}catch{toast('Suppression refusée.')}}
  }
});
function renew(c){if(!c)return;const i=infoC(c);openNew({objet:'Renouvellement – '+c.objet,service:c.service,nature:c.nature,modele:c.modele||S.T[0]?.id,besoin:'Récurrent',contratId:c.id,ancreDate:i.finMax?iso(addD(i.finMax,-30)):''})}
$('#frm').addEventListener('submit',async e=>{e.preventDefault();if(!cur||(!S.admin&&cur.kind!=='k'))return;
  if(cur.kind==='new'){readNew();const d=cur.d;if(!d.objet.trim())return toast('L’objet est obligatoire.');const tpl=tplOf(d.modele);if(!tpl)return toast('Choisissez une procédure.');const ao=tpl.ancre==='conseil';
    if(ao&&!d.echeanceId)return toast('Choisissez le conseil communautaire qui attribue.');if(!ao&&!pd(d.ancreDate))return toast('Indiquez la date de notification souhaitée.');
    const body={objet:d.objet.trim(),service:d.service.trim(),nature:d.nature,modele:d.modele,procedure:tpl.nom,besoin:d.besoin,contratId:d.contratId,
      echeanceId:ao?d.echeanceId:'',ancreDate:ao?'':d.ancreDate,params:{options:d.options,gm:d.gm,ref:d.ref},taches:newPlan(),notes:''};
    const id='m'+rid();if(await put('marches/'+id,body)){S.open.add(id);toast('Marché créé : ajustez ses tâches si besoin.');close();location.hash='#planification'}}
  else if(cur.kind==='m'){readMarcheHead();const{id,...b}=cur.d;if(b.montant!==''&&b.montant!=null)b.montant=+b.montant;if(await put('marches/'+cur.id,b)){toast('Marché enregistré.');close()}}
  else if(cur.kind==='att'){if(await saveAttribution())close()}
  else if(cur.kind==='k'){await saveJournal()}
  else if(cur.kind==='imp'){await saveImport()}
  else if(cur.kind==='c'){await saveContrat()}
  else if(cur.kind==='a'){readAgent();const d=cur.d;if(!d.nom)return toast('Le nom est obligatoire.');d.absences=(d.absences||[]).filter(x=>x.du&&x.au);const{id,...b}=d;if(await put('agents/'+(cur.id||'a'+rid()),b)){toast('Agent enregistré.');close()}}
});

/* clics dans les vues */
document.querySelector('main').addEventListener('click',e=>{
  const t=e.target.closest('[data-k][data-id]');if(!t||e.target.closest('#dlg'))return;
  if(e.target.closest('.gl')&&t.closest('#pg')&&!S.admin)return;
  const k=t.dataset.k,id=t.dataset.id;
  if(k==='m')openMarche(id);else if(k==='c')openContrat(id);else if(k==='a')openAgent(id);
  else if(k==='u'||k==='s'){if(k==='u')ptab('s-ag');location.hash='#parametres';window.scrollTo(0,0)}
});
$('#add-m').onclick=()=>openNew();$('#add-c').onclick=()=>openContrat(null);

/* copier pour Excel */
const tsv=rows=>rows.map(r=>r.map(v=>String(v??'').replace(/[\t\n]/g,' ')).join('\t')).join('\n');
async function copy(txt){try{await navigator.clipboard.writeText(txt);toast('Copié : collez dans Excel.')}catch{toast('Copie impossible dans ce navigateur.')}}
$('#cp-c').onclick=()=>copy(tsv([["N°","Objet","Service","Type","Nature","Procédure","Titulaire","PME","Localisation du titulaire","Lots","Montant HT actuel","Début","Fin période","Reconductions restantes","Terme définitif","Situation"],...cFiltered().map(([c,i])=>[c.numero,c.objet,c.service,c.type,c.nature,c.procedure,c.titulaire,c.pme?'Oui':(c.pme===false?'Non':''),c.localisation||'',aLots(c)?c.lots.length:'',montantActuel(c),fd(i.deb),fd(i.fin),i.reco,fd(i.finMax),i.st])]));
$('#cp-p').onclick=()=>{const r=[["Marché","Service","Procédure","Tâche","Qui","Agent","Début prévu","Fin prévue","Début (réel ou recalé)","Fin (réelle ou recalée)","Retard (j)","Durée","Unité","Statut"]];for(const m of S.M){const s=SCHED.get(m.id);for(const t of s?.T||[])r.push([m.objet,m.service,tplOf(m.modele)?.nom||m.procedure,t.nom,t.acteur,nom(t.agentId),fd(t.debutPrevu),fd(t.finPrevu),fd(t.debut),fd(t.fin),t.retard||0,t.duree,t.unite,t.statut])}copy(tsv(r))};

/* ---------- comptes et droits d'accès ---------- */
const ROLES=[['demande','Sans accès'],['agent','Agent'],['editeur','Éditeur']];
const membresOf=m=>[...new Set((m.taches||[]).map(t=>agent(t.agentId)?.userId).filter(Boolean))].sort();
/* crée (ou réactive) un compte de connexion et renvoie son identifiant ; la personne reçoit un e-mail pour choisir son mot de passe */
async function creerCompte(email,nomU,role){
  email=String(email||'').trim().toLowerCase();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){toast('Adresse e-mail invalide.');return null}
  const old=S.U.find(u=>(u.email||'').toLowerCase()===email);
  if(old&&old.role!=='supprime'){if(S.A.some(a=>a.userId===old.id)){toast('Cette adresse est déjà utilisée par un autre agent.');return null}return old.id}
  if(old){const{id,...ob}=old;if(!await put('utilisateurs/'+old.id,{...ob,nom:nomU||ob.nom,role}))return null;try{await S.auth.sendPasswordResetEmail(email)}catch{}toast('Accès réactivé : '+email+' reçoit un e-mail pour choisir son mot de passe.');return old.id}
  const sec=firebase.apps.find(a=>a.name==='creation')||firebase.initializeApp(window.FIREBASE_CONFIG,'creation');
  await sec.auth().setPersistence(firebase.auth.Auth.Persistence.NONE);
  const pw=[...crypto.getRandomValues(new Uint8Array(24))].map(x=>x.toString(36)).join('')+'aA1!';
  let uid;
  try{const c=await sec.auth().createUserWithEmailAndPassword(email,pw);uid=c.user.uid;await sec.auth().signOut()}
  catch(err){toast(err?.code==='auth/email-already-in-use'?'Cette adresse a déjà un compte Firebase : demandez à la personne de se connecter une fois, sa demande apparaîtra ici.':'Création impossible ('+(err?.code||'erreur')+').');return null}
  if(!await put('utilisateurs/'+uid,{email,nom:nomU,role,agentId:'',service:''}))return null;
  try{await S.auth.sendPasswordResetEmail(email)}catch{}
  toast('Accès créé : '+email+' reçoit un e-mail pour choisir son mot de passe.');return uid;
}
$('#ag-form').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;const nomA=f.elements.nom.value.trim();if(!nomA)return toast('Le nom est obligatoire.');
  const btn=f.querySelector('button');btn.disabled=true;
  try{let uid='';const mail=f.elements.email.value.trim();if(mail){uid=await creerCompte(mail,nomA,f.elements.role.value);if(!uid)return}
    if(await put('agents/a'+rid(),{nom:nomA,equipe:f.elements.equipe.value,service:f.elements.service.value,fonction:'',joursOff:[],absences:[],userId:uid||''})){f.reset();if(!mail)toast('Agent ajouté.')}}
  finally{btn.disabled=false}});
$('#at').addEventListener('change',async e=>{const el=e.target;
  if(el.dataset.role){const u=compte(el.dataset.role);if(!u)return;const{id,...b}=u;if(await put('utilisateurs/'+id,{...b,role:el.value}))toast('Rôle mis à jour : il s’applique à la prochaine ouverture de l’outil par cette personne.');return}
  const aid=el.dataset.ags||el.dataset.age||el.dataset.mail;const a=aid&&S.A.find(x=>x.id===aid);if(!a)return;const{id,...b}=a;
  if(el.dataset.ags){if(await put('agents/'+id,{...b,service:el.value}))toast('Service mis à jour.')}
  if(el.dataset.age){if(await put('agents/'+id,{...b,equipe:el.value}))toast('Équipe mise à jour.')}
  if(el.dataset.mail&&el.value.trim()){el.disabled=true;const uid=await creerCompte(el.value,a.nom,'agent');el.disabled=false;if(uid)await put('agents/'+id,{...b,userId:uid})}});
$('#at').addEventListener('click',async e=>{const t=e.target;
  if(t.dataset.reset){try{await S.auth.sendPasswordResetEmail(t.dataset.reset);toast('E-mail envoyé à '+t.dataset.reset+'.')}catch(err){toast('Envoi impossible ('+(err?.code||'erreur')+').')}return}
  const rmA=t.dataset.rmag,rmU=t.dataset.rmu;if(!rmA&&!rmU)return;
  const a=rmA&&S.A.find(x=>x.id===rmA);const uid=a?a.userId:rmU;
  if(a&&S.M.some(m=>(m.taches||[]).some(x=>x.agentId===a.id)))return toast('Cet agent a des tâches : réaffectez-les d’abord.');
  if(uid===S.me)return;
  if(!t.dataset.c){t.dataset.c=1;t.textContent='Confirmer';return}t.disabled=true;
  const u=uid&&compte(uid);if(u){const{id,...ub}=u;await put('utilisateurs/'+id,{...ub,role:'supprime',agentId:'',service:''})}
  if(a){try{await S.db.doc('agents/'+a.id).delete()}catch{return toast('Suppression refusée.')}}
  toast((a?a.nom:u?.email||'Compte')+' supprimé'+(u?' : plus aucun accès à l’outil.':'.'));});

/* ---------- procédures : export et import Excel (.xlsx), sans bibliothèque externe ---------- */
const XL={
  crcT:(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})(),
  crc(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=XL.crcT[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0},
  x:v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,''),
  col:i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26}return s},
  zip(files,mime){const enc=new TextEncoder();const parts=[],cent=[];let off=0;
    for(const[name,txt]of files){const nb=enc.encode(name),data=typeof txt==='string'?enc.encode(txt):txt,crc=XL.crc(data);
      const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,nb.length,true);
      parts.push(new Uint8Array(h.buffer),nb,data);
      const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,nb.length,true);c.setUint32(42,off,true);
      cent.push(new Uint8Array(c.buffer),nb);off+=30+nb.length+data.length}
    const cs=cent.reduce((a,b)=>a+b.length,0);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
    return new Blob([...parts,...cent,new Uint8Array(e.buffer)],{type:mime||'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})},
  async unzip(buf){const u=buf instanceof Uint8Array?buf:new Uint8Array(buf);const dv=new DataView(u.buffer,u.byteOffset,u.byteLength);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
    const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out=[];const dec=new TextDecoder();
    for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
      const name=dec.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;if(name.endsWith('/'))continue;const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);const raw=u.subarray(ds,ds+csz);
      out.push([name,meth===0?raw.slice():new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())])}
    return out},
  build(sheets){const f=[];const ws=sheets.map((sh,n)=>{
      const rows=sh.rows.map((r,ri)=>`<row r="${ri+1}">${r.map((v,ci)=>{const ref=XL.col(ci)+(ri+1);const st=ri===0&&sh.hdr?' s="1"':'';
        return typeof v==='number'?`<c r="${ref}"${st}><v>${v}</v></c>`:`<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${XL.x(v)}</t></is></c>`}).join('')}</row>`).join('');
      const dv=(sh.lists||[]).map(([c,l])=>`<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${c}2:${c}400"><formula1>"${XL.x(l.join(','))}"</formula1></dataValidation>`).join('');
      return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">${sh.hdr?'<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>':''}</sheetView></sheetViews><cols>${(sh.widths||[]).map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows}</sheetData>${dv?`<dataValidations count="${sh.lists.length}">${dv}</dataValidations>`:''}</worksheet>`});
    f.push(['[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`]);
    f.push(['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>']);
    f.push(['xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((sh,i)=>`<sheet name="${XL.x(sh.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`]);
    f.push(['xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`]);
    f.push(['xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2E5978"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs></styleSheet>']);
    ws.forEach((w,i)=>f.push([`xl/worksheets/sheet${i+1}.xml`,w]));return XL.zip(f)},
  async read(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
    const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const files={};const dec=new TextDecoder();
    for(let i=0;i<n;i++){const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true);
      const name=dec.decode(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;if(!/\.(xml|rels)$/.test(name))continue;
      const ds=lo+30+dv.getUint16(lo+26,true)+dv.getUint16(lo+28,true);const raw=u.subarray(ds,ds+csz);
      files[name]=meth===0?dec.decode(raw):meth===8?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text():''}
    const X=t=>new DOMParser().parseFromString(t||'<x/>','application/xml');const T=(el,tag)=>[...el.getElementsByTagNameNS('*',tag)];
    const ss=T(X(files['xl/sharedStrings.xml']),'si').map(si=>T(si,'t').map(t=>t.textContent).join(''));
    const rels={};for(const r of T(X(files['xl/_rels/workbook.xml.rels']),'Relationship'))rels[r.getAttribute('Id')]=r.getAttribute('Target');
    return T(X(files['xl/workbook.xml']),'sheet').map(sh=>{const tg=String(rels[sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')]||'').replace(/^\/?(xl\/)?/,'');
      const rows=[];for(const c of T(X(files['xl/'+tg]),'c')){const ref=c.getAttribute('r')||'';const m=/^([A-Z]+)(\d+)$/.exec(ref);if(!m)continue;
        let ci=0;for(const ch of m[1])ci=ci*26+ch.charCodeAt(0)-64;ci--;const ri=+m[2]-1;const t=c.getAttribute('t');const v=T(c,'v')[0]?.textContent;
        const val=t==='s'?ss[+v]:t==='inlineStr'?T(c,'t').map(x=>x.textContent).join(''):t==='str'||t==='b'?v:v==null?'':(isNaN(+v)?v:+v);
        (rows[ri]=rows[ri]||[])[ci]=val}
      return{name:sh.getAttribute('name'),rows:Array.from(rows,r=>Array.from(r||[],x=>x??''))}})}
};
const XCOLS=['Nom de l’étape','Niveau','Générée','Qui','Durée (jours ouvrés)','Réunion clé','Objet de la réunion','Ancre'];
const QUI=[['Marchés','Service marchés'],['Prescripteur','Service prescripteur'],['Jalon','Jalon']];
const sheetName=(nom,used)=>{let b=String(nom||'Procédure').replace(/[\\\/?*\[\]:]/g,' ').slice(0,31).trim()||'Procédure';let n=b,i=2;while(used.has(n.toLowerCase()))n=b.slice(0,28)+' '+i++;used.add(n.toLowerCase());return n};
function exportTpl(){
  const used=new Set(['aide']);const T=[...S.T].sort((a,b)=>(a.ordre||9)-(b.ordre||9));
  const gen=['Toujours',...S.O.map(o=>'Si '+o.nom)];
  const sheets=T.map(tp=>{const d=normTpl(JSON.parse(JSON.stringify(tp)));return{name:sheetName(tp.nom,used),hdr:true,widths:[46,12,22,22,12,12,40,9],
    lists:[['B',['Étape','Sous-étape']],['C',gen],['D',QUI.map(q=>q[1])],['F',['Oui','Non']],['H',['Oui','Non']]],
    rows:[XCOLS,...(d.taches||[]).map(t=>[t.nom,t.niveau==='sous'?'Sous-étape':'Étape',t.option?'Si '+(S.O.find(o=>o.id===t.option)?.nom||t.option):'Toujours',QUI.find(q=>q[0]===t.acteur)?.[1]||t.acteur,+t.duree||0,t.reunion?'Oui':'Non',t.reunionObjet||'',t.ancre?'Oui':'Non'])]}});
  sheets.push({name:'Aide',widths:[110],rows:[['Une feuille par procédure : son nom est celui de l’onglet de la feuille. Ajoutez une feuille pour créer une nouvelle procédure.'],['Remplissez une ligne par étape, dans l’ordre chronologique. Les menus déroulants indiquent les valeurs acceptées.'],['Niveau : Étape ou Sous-étape. Générée : Toujours, ou Si + nom de l’option (la sous-étape n’est créée que si l’option est cochée).'],['Qui : Service marchés, Service prescripteur ou Jalon. Durée : en jours ouvrés (0 pour un jalon).'],['Réunion clé : Oui pour proposer une réunion Marchés / Prescripteur à la fin de l’étape. Ancre : Oui sur une seule ligne par procédure (le conseil d’attribution ou la notification).'],['Réimportez ensuite le fichier dans Paramètres › Procédures › Importer depuis Excel.']]});
  const a=document.createElement('a');a.href=URL.createObjectURL(XL.build(sheets));a.download='procedures-marches.xlsx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);toast('Fichier Excel téléchargé.');
}
const nrm=v=>String(v??'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,"'").replace(/\s+/g,' ');
async function importTpl(file){
  let sheets;try{sheets=await XL.read(await file.arrayBuffer())}catch{return toast('Fichier illisible : enregistrez-le au format Excel (.xlsx).')}
  const used=new Set(['aide']);const byName=new Map(S.T.slice().sort((a,b)=>(a.ordre||9)-(b.ordre||9)).map(t=>[nrm(sheetName(t.nom,used)),t]));
  const res=[],errs=[];
  for(const sh of sheets){if(nrm(sh.name)==='aide')continue;const H=(sh.rows[0]||[]).map(nrm);const ix=k=>H.findIndex(h=>h.startsWith(nrm(k)));
    const c={nom:ix('Nom'),niv:ix('Niveau'),gen:ix('Générée'),qui:ix('Qui'),dur:ix('Durée'),reu:ix('Réunion'),obj:ix('Objet'),anc:ix('Ancre')};
    if(c.nom<0||c.dur<0){errs.push(`« ${sh.name} » : colonnes « Nom de l’étape » et « Durée » introuvables, feuille ignorée.`);continue}
    const taches=[];
    sh.rows.slice(1).forEach((r,k)=>{const L=k+2,g=i=>i<0?'':r[i]??'';const nomE=String(g(c.nom)).trim();if(!nomE)return;
      const qv=nrm(g(c.qui));const acteur=!qv||qv.includes('marche')?'Marchés':qv.includes('prescri')?'Prescripteur':qv.includes('jalon')?'Jalon':null;
      if(!acteur)errs.push(`« ${sh.name} » ligne ${L} : « Qui » doit être Service marchés, Service prescripteur ou Jalon.`);
      const gv=nrm(g(c.gen)).replace(/^si /,'');let option='';if(gv&&gv!=='toujours'){const o=S.O.find(o=>nrm(o.nom)===gv||o.id===gv);if(o)option=o.id;else errs.push(`« ${sh.name} » ligne ${L} : option « ${g(c.gen)} » inconnue (créez-la d’abord dans Options).`)}
      const dur=+String(g(c.dur)).replace(',','.');if(String(g(c.dur)).trim()!==''&&!(dur>=0))errs.push(`« ${sh.name} » ligne ${L} : durée « ${g(c.dur)} » invalide.`);
      const niv=nrm(g(c.niv)).startsWith('sous')||option?'sous':'etape';
      taches.push({nom:nomE,acteur:acteur||'Marchés',duree:dur>=0?Math.round(dur):0,unite:'ouvres',niveau:niv,option,parallele:false,ancre:nrm(g(c.anc))==='oui',reunion:nrm(g(c.reu))==='oui',reunionObjet:String(g(c.obj)).trim()})});
    const na=taches.filter(t=>t.ancre).length;if(taches.length&&na!==1)errs.push(`« ${sh.name} » : indiquez « Oui » dans la colonne Ancre sur une seule ligne (${na} trouvée${na>1?'s':''}).`);
    if(!taches.length){errs.push(`« ${sh.name} » : aucune étape, feuille ignorée.`);continue}
    const tp=byName.get(nrm(sh.name));res.push({tp,nom:tp?tp.nom:sh.name,taches})}
  cur={kind:'imp',res,errs};
  openDlg('Importer les procédures',`${errs.length?`<div class="calc" style="background:#f6e7e1"><b class="t-red">À corriger dans le fichier avant import :</b><ul>${errs.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
    <ul>${res.map(r=>`<li><b>${esc(r.nom)}</b> : ${r.taches.length} étapes ${r.tp?`(remplace les ${(r.tp.taches||[]).length} étapes actuelles)`:'<span class="t-green">(nouvelle procédure)</span>'}</li>`).join('')||'<li>Aucune procédure trouvée dans le fichier.</li>'}</ul>
    <p class="note">Les marchés déjà créés ne sont pas modifiés : les nouvelles étapes s’appliquent aux marchés créés ensuite.</p>`,{ok:'Importer'});
  if(errs.length||!res.length)$('#ok').hidden=true;
}
async function saveImport(){let n=0;
  for(const r of cur.res){if(r.tp){const{id,...b}=r.tp;if(await put('modeles/'+id,{...b,taches:r.taches}))n++}
    else if(await put('modeles/tp'+rid(),{nom:r.nom,ancre:/appel d.offres/i.test(r.nom)?'conseil':'date',ordre:9,taches:r.taches}))n++}
  S.tpDraft=null;toast(n+' procédure'+(n>1?'s':'')+' importée'+(n>1?'s':'')+'.');close()}
$('#tp-xls').onclick=exportTpl;
$('#tp-imp').onclick=()=>$('#tp-file').click();
$('#tp-file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importTpl(f)};

/* ---------- premier lancement : procédures types et données d'exemple ---------- */
async function loadSeed(withExample){
  const D=window.SEED;if(!D)return toast('Fichier seed-data.js introuvable.');
  const cols=withExample?['modeles','config','agents','echeances','contrats','marches','commentaires']:['modeles','config'];
  let n=0;for(const col of cols)for(const[id,doc]of Object.entries(D[col]||{})){
    if(col==='config'&&id==='services'&&!withExample&&S.SV.length)continue;
    if(await put(col+'/'+id,JSON.parse(JSON.stringify(doc))))n++;}
  toast(n+' éléments chargés.');
}
$('#seed-base').onclick=()=>loadSeed(false);
$('#seed-all').onclick=()=>loadSeed(true);

/* ---------- maintien des droits : membres de chaque marché, service et agent de chaque compte ---------- */
let syncT=null,syncing=false;
function scheduleSync(){if(!S.admin||!NEED.every(k=>S.loaded.has(k)))return;clearTimeout(syncT);syncT=setTimeout(syncDroits,1500)}
async function syncDroits(){
  if(syncing){scheduleSync();return}syncing=true;
  try{
    for(const m of S.M){const w=membresOf(m);if(JSON.stringify(w)!==JSON.stringify(m.membres||[])){try{await S.db.doc('marches/'+m.id).update({membres:w})}catch(e){console.warn('membres',e?.code)}}}
    for(const u of S.U){if((u.role==='agent'||u.role==='editeur')&&!S.A.some(x=>x.userId===u.id)){try{await S.db.doc('agents/a-'+u.id).set({nom:u.nom||String(u.email||'').split('@')[0],equipe:u.role==='editeur'?'Marchés':'Prescripteur',service:'',fonction:'',joursOff:[],absences:[],userId:u.id,updatedAt:new Date().toISOString(),updatedBy:S.me})}catch(e){console.warn('fiche',e?.code)}}}
    for(const u of S.U){const a=S.A.find(x=>x.userId===u.id);const w={agentId:a?.id||'',service:a?.service||''};
      if((u.agentId||'')!==w.agentId||(u.service||'')!==w.service){try{await S.db.doc('utilisateurs/'+u.id).update(w)}catch(e){console.warn('compte',e?.code)}}}
  }finally{syncing=false}
}

/* ---------- notifications (cloche) ---------- */
function notifs(){const me=monAgent();const out=[];
  if(me)for(const c of S.C){if(c.gestionnaireId!==me&&c.referentId!==me)continue;const deb=pd(c.dateDebut);const i=infoC(c);if(!deb||(i.finMax&&i.finMax<TODAY))continue;
    let a=new Date(TODAY.getFullYear(),deb.getMonth(),deb.getDate());if(a>TODAY)a=new Date(TODAY.getFullYear()-1,deb.getMonth(),deb.getDate());
    const n=a.getFullYear()-deb.getFullYear();if(n<1||diff(TODAY,a)>30)continue;
    out.push({id:`anniv-${c.id}-${a.getFullYear()}`,d:a,t:`${n} an${n>1?'s':''} de contrat : ${c.objet}`,o:'Prenez 10 minutes pour faire le point sur ce contrat, et organisez une réunion de suivi si nécessaire.',k:'c',ref:c.id,cl:'n-anniv'})}
  for(const m of S.M){const s=SCHED.get(m.id);if(!s?.ok||infoM(m).done)continue;
    s.T.forEach((t,j)=>{if(!lateT(t))return;if(!(me&&t.agentId===me)&&!(S.admin&&!t.agentId))return;
      out.push({id:`retard-${m.id}-${t.id||j}`,d:t.fin,t:'Tâche en retard : '+t.nom,o:m.objet+' · prévue au plus tard le '+fd(t.fin)+(t.agentId?'':' · non affectée'),k:'m',ref:m.id,cl:'n-late'})})}
  for(const c of S.C){if(!(S.admin||c.gestionnaireId===me))continue;for(const x of avAlerts(c))out.push({id:`av-${c.id}-${x.u.id}-${x.pct.toFixed(1)}`,d:null,t:'Avenants : '+pct(x.pct)+' sur '+c.objet,o:(x.u.label?x.u.label+' · ':'')+'limite de '+LIM(c).max+' % pour les '+LIM(c).txt,k:'c',ref:c.id,cl:'n-late'})}
  return out.sort((a,b)=>(b.d||TODAY)-(a.d||TODAY));
}
function renderBell(){const b=$('#bell');if(!b)return;const L=notifs();const lu=S.lues||{};const n=L.filter(x=>!lu[x.id]).length;
  b.hidden=!started;$('#bell-n').textContent=n>9?'9+':n;$('#bell-n').hidden=!n;b.setAttribute('aria-label',n?n+' notification'+(n>1?'s':'')+' non lue'+(n>1?'s':''):'Notifications');
  const p=$('#npanel');if(p.hidden)return;
  p.innerHTML=`<div class="nph"><b>Notifications</b>${n?'<button type="button" class="lnk" id="n-all">Tout marquer comme lu</button>':''}</div>${L.length?`<ul>${L.map(x=>`<li class="${lu[x.id]?'':'unread '}${x.cl}" data-nid="${esc(x.id)}" tabindex="0"><i></i><span><b>${esc(x.t)}</b><span class="sub">${esc(x.o)}</span>${x.d?`<time>${fd(x.d)}</time>`:''}</span></li>`).join('')}</ul>`:'<p class="note" style="padding:12px 16px">Aucune notification.</p>'}`;
}
async function markRead(ids){const L=notifs();const keep=new Set(L.map(x=>x.id));const lu={};for(const[k,v]of Object.entries(S.lues||{}))if(keep.has(k))lu[k]=v;for(const id of ids)lu[id]=iso(TODAY);S.lues=lu;renderBell();
  try{await S.db.doc('notifs/'+S.me).set({lues:lu,updatedAt:new Date().toISOString()})}catch(e){console.warn('notifs',e?.code)}}
$('#bell').addEventListener('click',e=>{e.stopPropagation();const p=$('#npanel');p.hidden=!p.hidden;$('#bell').setAttribute('aria-expanded',!p.hidden);renderBell()});
$('#npanel').addEventListener('click',e=>{e.stopPropagation();if(e.target.id==='n-all'){markRead(notifs().map(x=>x.id));return}
  const li=e.target.closest('[data-nid]');if(!li)return;const x=notifs().find(n=>n.id===li.dataset.nid);markRead([li.dataset.nid]);$('#npanel').hidden=true;if(!x)return;if(x.k==='c')openContrat(x.ref);else openMarche(x.ref)});
$('#npanel').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.nid)e.target.click()});
document.addEventListener('click',()=>{const p=$('#npanel');if(!p.hidden){p.hidden=true;$('#bell').setAttribute('aria-expanded','false')}});

/* ---------- paramètres : courriers d'attribution ---------- */
function renderPieces(){if(document.activeElement?.closest('#s-pie'))return;const P=PC();
  $('#pc-list').innerHTML=P.pieces.map((p,i)=>`<div class="filters" style="grid-template-columns:minmax(0,1fr) auto;margin:4px 0"><input data-pci="${i}" value="${esc(p.nom)}" aria-label="Pièce"><button type="button" class="sm" data-pcdel="${i}">Retirer</button></div>`).join('')||'<p class="note">Aucune pièce.</p>';
  for(const n of['delai','entete','signataire','lieu']){const el=$('#pc-'+n);if(el)el.value=P[n]??''}}
async function savePieces(patch){const P={...PC(),...patch};if(await put('config/pieces',{pieces:P.pieces,delai:+P.delai||10,entete:P.entete,signataire:P.signataire,lieu:P.lieu}))toast('Paramètres des courriers enregistrés.')}
$('#pc-list').addEventListener('change',e=>{const i=e.target.dataset.pci;if(i==null)return;const v=e.target.value.trim();if(!v)return;const L=PC().pieces.map(p=>({...p}));L[+i].nom=v;savePieces({pieces:L})});
$('#pc-list').addEventListener('click',e=>{const i=e.target.dataset.pcdel;if(i==null)return;savePieces({pieces:PC().pieces.filter((_,j)=>j!==+i)})});
$('#pc-form').addEventListener('submit',e=>{e.preventDefault();const v=String(new FormData(e.target).get('nom')||'').trim();if(!v)return;e.target.reset();savePieces({pieces:[...PC().pieces,{id:'p'+rid(),nom:v}]})});
for(const n of['delai','entete','signataire','lieu'])$('#pc-'+n).addEventListener('change',e=>savePieces({[n]:e.target.value}));

/* ---------- connexion (Firebase Authentication) ---------- */
const show=(id)=>{for(const k of ['login','noacc'])$('#'+k).hidden=k!==id;document.querySelector('main').hidden=!!id;$('#nav').hidden=!!id;$('#acct').hidden=id==='login'};
function loginMsg(t,ok){const m=$('#lg-msg');m.textContent=t;m.className='note '+(ok?'t-green':'t-red')}
const AUTH_ERR={'auth/invalid-credential':'Adresse ou mot de passe incorrect.','auth/wrong-password':'Adresse ou mot de passe incorrect.','auth/user-not-found':'Adresse ou mot de passe incorrect.','auth/invalid-email':'Adresse e-mail invalide.','auth/too-many-requests':'Trop de tentatives : réessayez dans quelques minutes.','auth/network-request-failed':'Pas de connexion internet.','auth/user-disabled':'Ce compte est désactivé.'};
$('#lg-form').addEventListener('submit',async e=>{e.preventDefault();const f=new FormData(e.target);loginMsg('');
  try{await S.auth.signInWithEmailAndPassword(String(f.get('email')).trim(),String(f.get('pw')))}catch(err){loginMsg(AUTH_ERR[err?.code]||'Connexion impossible ('+(err?.code||'erreur')+').')}});
$('#lg-forgot').onclick=async()=>{const m=String($('#lg-form [name=email]').value||'').trim();if(!m)return loginMsg('Saisissez d’abord votre adresse e-mail.');
  try{await S.auth.sendPasswordResetEmail(m);loginMsg('Si ce compte existe, un e-mail de réinitialisation vient d’être envoyé.',true)}catch(err){loginMsg(AUTH_ERR[err?.code]||'Envoi impossible.')}};
$('#logout').onclick=()=>S.auth.signOut();
$('#na-out').onclick=()=>S.auth.signOut();

let unsubs=[],started=false;
function stopAll(){unsubs.forEach(f=>{try{f()}catch{}});unsubs=[];started=false;S.loaded=new Set();S.M=[];S.C=[];S.A=[];S.E=[];S.T=[];S.U=[];S.K=[];S.lues={};S.profil=null;S.admin=null;if(modeleSub){try{modeleSub()}catch{}modeleSub=null}MODELE=null}
function start(p){
  started=true;S.admin=p.role==='editeur';show(null);route();
  const db=S.db;const timer=setTimeout(()=>$('#sync').textContent='Base injoignable pour l’instant : données peut-être incomplètes (hors ligne).',10000);
  const err=e=>{clearTimeout(timer);$('#sync').textContent='Connexion à la base interrompue ('+(e?.code||'erreur')+').'};
  const done=col=>{S.loaded.add(col);if(NEED.every(k=>S.loaded.has(k))){clearTimeout(timer);$('#sync').textContent=S.admin?'Synchronisé en direct · éditeur':'Synchronisé · vos marchés uniquement'}};
  const sub=(q,col,map)=>unsubs.push(q.onSnapshot({includeMetadataChanges:true},s=>{map(s.docs.map(d=>({...d.data(),id:d.id})));if(!s.metadata.fromCache)done(col);render();scheduleSync()},err));
  sub(db.collection('agents'),'agents',a=>S.A=a);sub(db.collection('echeances'),'echeances',a=>S.E=a);sub(db.collection('modeles'),'modeles',a=>S.T=a);
  unsubs.push(db.doc('config/services').onSnapshot(s=>{S.SV=(s.exists&&Array.isArray(s.data().services))?s.data().services:[];render()},()=>{}));
  unsubs.push(db.doc('config/pieces').onSnapshot(s=>{S.P=s.exists?s.data():null;render()},()=>{}));
  unsubs.push(db.doc('notifs/'+S.me).onSnapshot(s=>{S.lues=(s.exists&&s.data().lues)||{};renderBell()},()=>{}));
  unsubs.push(db.doc('config/options').onSnapshot(s=>{if(s.exists&&Array.isArray(s.data().options))S.O=s.data().options;render()},()=>{}));
  if(S.admin){
    sub(db.collection('marches'),'marches',a=>S.M=a);sub(db.collection('contrats'),'contrats',a=>S.C=a);sub(db.collection('utilisateurs'),'utilisateurs',a=>S.U=a);
    unsubs.push(db.collection('commentaires').onSnapshot(s=>{S.K=s.docs.map(d=>({...d.data(),id:d.id}));render();if(cur?.kind==='k')renderJournal()},()=>{}));
  }else{
    S.loaded.add('utilisateurs');
    sub(db.collection('marches').where('membres','array-contains',S.me),'marches',a=>{S.M=a;if(!a.length)setTimeout(()=>{if(!S.M.length&&$('#mytasks'))$('#mytasks').innerHTML='<p class="empty">Aucun marché ne vous est encore attribué. Le service des marchés doit lier votre compte à votre fiche agent.</p>'},0)});
    if(p.service){sub(db.collection('contrats').where('service','==',p.service),'contrats',a=>S.C=a);
      unsubs.push(db.collection('commentaires').where('service','==',p.service).onSnapshot(s=>{S.K=s.docs.map(d=>({...d.data(),id:d.id}));render();if(cur?.kind==='k')renderJournal()},()=>{}))}else{S.C=[];S.loaded.add('contrats')}
  }
}

route();
if(!window.firebase||!window.FIREBASE_CONFIG||/A_REMPLACER/.test(JSON.stringify(window.FIREBASE_CONFIG))){
  show('login');$('#lg-form').hidden=true;loginMsg('Configuration Firebase manquante : renseignez le fichier firebase-config.js (voir le guide d’installation).');$('#sync').textContent='';
}else{
  firebase.initializeApp(window.FIREBASE_CONFIG);
  S.auth=firebase.auth();S.db=firebase.firestore();
  S.db.enablePersistence({synchronizeTabs:true}).catch(()=>{});
  $('#sync').textContent='Connexion…';
  S.auth.onAuthStateChanged(u=>{
    stopAll();
    if(!u){show('login');$('#sync').textContent='';$('#who').textContent='';return}
    S.me=u.uid;$('#who').textContent=u.email;$('#sync').textContent='Chargement…';
    const ref=S.db.doc('utilisateurs/'+u.uid);
    unsubs.push(ref.onSnapshot({includeMetadataChanges:true},async s=>{
      const p=s.exists?s.data():null;
      if(!p){if(s.metadata.fromCache)return;
        try{await ref.set({email:u.email,nom:'',role:'demande',agentId:'',service:'',createdAt:new Date().toISOString()})}catch(e){console.warn('demande',e?.code)}
        return}
      const prev=S.profil;S.profil=p;
      if(p.role!=='agent'&&p.role!=='editeur'){
        if(started){location.reload();return}
        show('noacc');$('#na-mail').textContent=u.email;$('#na-uid').textContent=u.uid;$('#sync').textContent='';return}
      if(!started){start(p);return}
      if(prev&&(prev.role!==p.role||(p.role==='agent'&&(prev.service!==p.service))))location.reload();
      else render();
    },e=>{show('noacc');$('#na-mail').textContent=u.email;$('#na-uid').textContent=u.uid;$('#sync').textContent='Lecture du profil refusée ('+(e?.code||'erreur')+').'}));
  });
}

/* application installable (Chrome) */
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
