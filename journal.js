'use strict';
// Public entries are text. No campaign backup or remote HTML enters the reader.
const categories={all:'All',recap:'Sessions',place:'Places',person:'People',lead:'Leads'};
const names={recap:'Session',place:'Place',person:'Person',lead:'Lead'};
let snapshot,filter='all',journalQuery='',loading=false;
const anchors={...Object.fromEntries(Object.keys(categories).map(k=>[k,k])),people:'person',sessions:'recap',places:'place',leads:'lead'};
const opening=`<article class="opening"><div class="eyebrow">${icon('quill',17)} Prologue</div>
 <h3>At the Drowned Lion</h3>
 <p>Rain drums on the carts inside the stone walls of the Drowned Lion. The two men at the gate have drawn lots for the dry side of the arch. From the yard you can hear Jane Luxton laughing.</p>
 <p>Inside, wet cloaks steam above the hearth. A drover with half an ear tears a loaf in two and passes the larger piece to the man who took the other half of his ear. Under Jane’s roof they have always eaten at the same table.</p>
 <p>Through a gap in the shutters you can see three lanterns coming down the hill. One goes out. A little farther on, the second goes out too.</p>
 <p>Jane sets a bowl in front of you. When you look again, everyone on your side of the table has turned round to watch the last light.</p><div class="fin" aria-hidden="true">◆</div></article>`;
$('#quick').innerHTML=quickNav()+`<div class="sidelink"><a href="tools.html#commands">${icon('copy',16)} Discord commands</a><a href="rules/02-At-the-Table.pdf">${icon('file',16)} Table reference · PDF</a></div>`;
$('#filters').innerHTML=Object.entries(categories).map(([k,v])=>`<button data-kind="${k}">${v}</button>`).join('')+`<button class="push" id="find-entry" aria-label="Search journal" aria-expanded="false">${icon('search',18)}</button>`;
$('#filters').insertAdjacentHTML('afterend',`<div id="journal-box" hidden><label class="field">${icon('search')}<input type="search" placeholder="Search recaps, names, places and leads" aria-label="Search journal text"></label></div>`);
function notice(text){
 const el=$('#journal-status');el.hidden=!text;el.textContent=text;
 if(text&&location.protocol!=='file:'){
  const b=document.createElement('button');b.textContent='Retry';b.className='link';b.onclick=refresh;el.append(' ',b);
 }
}
function characterLink(s){
 if(!s)return '';
 try{
  const u=new URL(s);
  if(['http:','https:'].includes(u.protocol)&&!u.username&&!u.password)return `<a class="link" target="_blank" rel="noopener noreferrer" href="${esc(u.href)}">Character roster ↗</a>`;
 }catch{}
 return '';
}
function updateHeader(){
 const s=snapshot;
 $('.hero-copy').classList.toggle('long',s.title.length>18||s.introduction.length>105);
 $('#campaign').textContent=s.title;document.title=s.title+' · Blood and Silver';
 if(s.introduction!=='The chronicle of our Outcast Silver Raiders campaign.')$('#intro').textContent=s.introduction;
 else $('#intro').textContent='Five founders. One House. A dangerous road out of the Drowned Lion.';
 const link=characterLink(s.characterUrl);
 $('#notice').hidden=!(link||s.nextSession);
 $('#notice').innerHTML=(s.nextSession?`<strong>Next gathering</strong><span>${esc(s.nextSession)}</span>`:'')+link;
 $('#updated').textContent=s.entries.length?'Updated '+new Date(s.updatedAt).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'}):'';
}
function entryId(e){return 'entry-'+encodeURIComponent(e.id);}
function renderEntries(){
 all('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(filter===b.dataset.kind)));
 const matches=s=>s.toLowerCase().includes(journalQuery.toLowerCase());
 const entries=(snapshot?.entries||[]).filter(e=>(filter==='all'||filter===e.kind)&&matches([e.title,e.body,e.status,names[e.kind]].join(' ')));
 const prologue=filter==='all'&&matches(opening.replace(/<[^>]*>/g,' '))?opening:'';
 const empty={
  recap:'The first session recap will appear here after the party sets out.',
  place:'When the party learns of a place, its story will go here.',
  person:'The people you meet on the road will be recorded here.',
  lead:'Open questions, rumors and resolved leads will appear here.'
 };
 $('#entries').innerHTML=entries.map(e=>`<article class="entry" id="${esc(entryId(e))}"><div class="eyebrow">${names[e.kind]} <span class="badge">${esc(e.status)}</span></div><h3>${esc(e.title)} <a class="permalink" aria-label="Link to entry" href="#${esc(entryId(e))}">${icon('link',17)}</a></h3><p>${esc(e.body)}</p></article>`).join('')+prologue||
  `<div class="empty"><p>${journalQuery?'No matching entries. Try another name or a shorter phrase.':empty[filter]}</p><a class="link" href="#all">View all entries →</a></div>`;
}
function selectJournal(jump){
 const h=location.hash.slice(1);
 filter=Object.hasOwn(anchors,h)?anchors[h]:'all';
 journalQuery='';$('#journal-box input').value='';
 renderEntries();
 if(jump&&h.startsWith('entry-'))document.getElementById(h)?.scrollIntoView();
 else if(jump&&Object.hasOwn(anchors,h))$('#chronicle').scrollIntoView();
}
$('#filters').addEventListener('click',ev=>{
 const b=ev.target.closest('[data-kind]');if(!b)return;
 filter=b.dataset.kind;
 history.replaceState(null,'','#'+filter);renderEntries();
});
$('#find-entry').onclick=()=>{
 const el=$('#journal-box');el.hidden=!el.hidden;
 $('#find-entry').setAttribute('aria-expanded',String(!el.hidden));
 if(el.hidden){$('#journal-box input').value=journalQuery='';renderEntries();}
 else $('#journal-box input').focus();
};
$('#journal-box input').oninput=e=>{journalQuery=e.target.value.trim();renderEntries();};
$('#entries').addEventListener('click',e=>{
 if(e.target.closest('a[href="#all"]')){e.preventDefault();history.replaceState(null,'','#all');selectJournal(false);}
});
window.addEventListener('hashchange',()=>selectJournal(true));
function validateJournal(s){
 const text=v=>typeof v==='string';
 const seen=new Set();
 if(!s||s.schema!==1||![s.title,s.introduction,s.nextSession,s.characterUrl,s.updatedAt].every(text)||
 !s.title.trim()||!Number.isFinite(Date.parse(s.updatedAt))||!Array.isArray(s.entries))throw Error('Journal unavailable');
 for(const e of s.entries){
  if(!e||!Object.hasOwn(names,e.kind)||!['Known','Rumor','Open','Resolved'].includes(e.status)||
  ![e.id,e.title,e.body].every(text)||seen.has(e.id))throw Error('Invalid entry');
  seen.add(e.id);
 }
 return s;
}
async function refresh(){
 if(loading||document.hidden)return;
 if(location.protocol==='file:'){notice('Open the online site to read the latest campaign updates.');$('#journal-status').insertAdjacentHTML('beforeend',' <a href="https://altls-forge.github.io/osr/">Open journal ↗</a>');return;}
 loading=true;
 try{
  const response=await fetch('journal.json',{cache:'no-cache',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined});
  if(!response.ok)throw Error('Offline');
  const s=validateJournal(await response.json());
  notice('');
  if(JSON.stringify(s)===JSON.stringify(snapshot))return;
  const initial=!snapshot;snapshot=s;
  updateHeader();renderEntries();
  if(initial&&location.hash.startsWith('#entry-'))document.getElementById(location.hash.slice(1))?.scrollIntoView();
  if(!initial)report('The journal has been updated.');
 }catch{notice(snapshot?'Couldn’t refresh. Showing the last journal loaded.':'The campaign journal did not load. The guides and rulebook are still available.');}
 finally{loading=false;}
}
selectJournal(true);refresh();
if(location.protocol!=='file:'){document.addEventListener('visibilitychange',refresh);setInterval(refresh,120000);}
