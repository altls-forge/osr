(() => {
'use strict';
const categories={recap:'Chronicles', person:'People', place:'Places', lead:'Rumors & leads'};
const names={recap:'Session',place:'Place',person:'Person',lead:'Lead'};
const anchors={recap:'recap',sessions:'recap',all:'recap',chronicle:'recap',person:'person',people:'person',place:'place',places:'place',lead:'lead',leads:'lead',rumors:'lead'};
let snapshot, records=[], indexed=[], filter='recap', query='', loading=false, statusFilter='';
const byTitle = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
const alphabetic = s => s.replace(/^the\s+/i,'');
const norm = s => s.toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const entryId = e => 'entry-' + encodeURIComponent(e.id);
const link = (e,text) => `<a href="#${esc(entryId(e))}">${esc(text)}</a>`;
const permalink = e => `<a class="permalink" href="#${esc(entryId(e))}" aria-label="Link to ${esc(e.title)}">${icon('link',16)}</a>`;
const label = e => e.status.split('·').at(-1).trim();
const closed = e => /^(resolved|completed|closed|failed|abandoned)$/i.test(label(e));
const rumor = e => /^rumou?r\b/i.test(e.status);
const session = s => s.match(/^session\s+(\d+)\b/i)?.[0];
const opening=`<article class="opening"><div class="eyebrow">${icon('quill',17)} Prologue</div>
 <h3>At the Drowned Lion</h3>
 <p>Rain drums on the carts inside the stone walls of the Drowned Lion. The two men at the gate have drawn lots for the dry side of the arch. From the yard you can hear Jane Luxton laughing.</p>
 <p>Inside, wet cloaks steam above the hearth. A drover with half an ear tears a loaf in two and passes the larger piece to the man who took the other half of his ear. Under Jane’s roof they have always eaten at the same table.</p>
 <p>Through a gap in the shutters you can see three lanterns coming down the hill. One goes out. A little farther on, the second goes out too.</p>
 <p>Jane sets a bowl in front of you. When you look again, everyone on your side of the table has turned round to watch the last light.</p><div class="fin" aria-hidden="true">◆</div></article>`;
$('#quick').innerHTML=quickNav()+`<div class="sidelink"><a href="tools.html#commands">${icon('copy',16)} Discord commands</a><a href="rules/02-At-the-Table.pdf">${icon('file',16)} Table reference · PDF</a></div>`;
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
 $('#campaign').textContent=s.title;document.title=s.title;
 const splitTitle=s.title.match(/^(.{1,32}) · (.{18,100})$/);
 if(splitTitle) $('#campaign').innerHTML='<span>'+esc(splitTitle[1])+' · </span>'+esc(splitTitle[2]);
 if(s.introduction!=='The chronicle of our Outcast Silver Raiders campaign.')$('#intro').textContent=s.introduction;
 else $('#intro').textContent='Five founders. One House. A dangerous road out of the Drowned Lion.';
 const link=characterLink(s.characterUrl);
 $('#notice').hidden=!(link||s.nextSession);
 $('#notice').innerHTML=(s.nextSession?`<strong>Next gathering</strong><span>${esc(s.nextSession)}</span>`:'')+link;
 $('#updated').textContent=s.entries.length?'Updated '+new Date(s.updatedAt).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'}):'';
}

$('#quick').insertAdjacentHTML('afterbegin','<section id="loose-ends" hidden></section>');
$('#filters').insertAdjacentHTML('afterend','<div id="journal-sub"></div>');
const searchBox = $('#journal-search');

function prepare(entries) {
  records = JournalFormat.records(entries);
  const groups = new Map();
  indexed = [];
  for (const e of records) {
    const key = e.kind + '/' + norm(e.title);
    const old = groups.get(key);
    // Newest first, as saved by the Desk. Retain older sightings and their links.
    if (old && e.kind !== 'recap' && !session(e.title)) {
      old.earlier.push(e);
      continue;
    }
    const row = {...e, earlier:[]};
    indexed.push(row);
    groups.set(key,row);
  }
  const leads = indexed.filter(e=>e.kind==='lead' && !closed(e)).sort((a,b)=>rumor(a)-rumor(b));
  const side = $('#loose-ends');
  side.hidden = !leads.length;
  side.innerHTML = `<div class="heading"><h2>Unfinished business</h2><a href="#leads" class="link">All ${icon('arrow',15)}</a></div>
    ${leads.slice(0,4).map(e=>`<a class="thread" href="#${esc(entryId(e))}"><span>${esc(e.title)}</span>
        <small>${esc(e.status.split('·')[0].trim())}</small></a>`).join('')}`;
}

function mapLink(e) {
  if(e.kind==='recap'){
    const n = /^session\s+(\d+)\b/i.exec(e.title)?.[1];
    return n ? `<a class="story-map" href="world.html#session-${Number(n)}">Session map ${icon('arrow',15)}</a>` : '';
  }
  return e.kind==='place' && /^visited$/i.test(label(e))
    ? `<a class="place-map" href="world.html#place-${esc(encodeURIComponent(e.id))}">View on map ${icon('arrow',14)}</a>` : '';
}
function story(e) {
  const title = e.title.match(/^(session\s+\d+)\s*[—–:\-·]\s*(.+)$/i);
  return `<article class="entry story" id="${esc(entryId(e))}">
    <div class="eyebrow">${icon('quill',17)} ${esc(title?.[1] || 'Session chronicle') }${e.status==='Known'?'':' · '+esc(e.status)} ${mapLink(e)} ${permalink(e)}</div>
    <h3>${esc(title?.[2] || e.title)}</h3>
    <div class="journal-text" data-record="${esc(e.id)}">${JournalFormat.markdown(e.body)}</div>
    </article>`;
}

function source(e) {
  if (e.title===e.sourceTitle) return '';
  const parent = indexed.find(row=>row.kind==='recap' && norm(row.title)===norm(e.sourceTitle));
  const text = session(e.sourceTitle) || e.sourceTitle;
  return `<span class="from-story">${parent ? link(parent,text) : esc(text)}</span>`;
}

function reference(e) {
  const shade = closed(e)||/^deceased$/i.test(label(e)) ? 'past' :
    /^(alive|visited|open)$/i.test(label(e)) ? 'active' : 'unknown';
  const stamp = e.kind==='person' ? `<span class="initial" aria-hidden="true">${esc(Array.from(alphabetic(e.title))[0]||'')}</span>` :
    e.kind==='place' ? '<svg aria-hidden="true" class="pin" width="26" height="32" viewBox="0 0 26 32" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M13 30C11 26 3 19 3 12a10 10 0 1 1 20 0c0 7-8 14-10 18Z"/><path fill="currentColor" d="m13 7 3.3 5-3.3 5-3.3-5z"/></svg>' : '';
  const previous = e.earlier.length ? `<details class="sightings" ${query?'open':''}><summary>Earlier mentions (${e.earlier.length})</summary>
     ${e.earlier.map(old=>`<section id="${esc(entryId(old))}"><div class="record-info">${esc(old.status)} ${source(old)} ${permalink(old)}</div>
       <div class="journal-text" data-record="${esc(old.id)}">${JournalFormat.markdown(old.body)}</div></section>`).join('')}</details>` : '';
  return `<article class="reference ${e.kind} ${shade}" id="${esc(entryId(e))}">${stamp}<div class="ref-copy">
    <div class="ref-name"><h3>${esc(e.title)}</h3>${permalink(e)}</div>
    <div class="record-info"><span>${esc(e.status)}</span> ${source(e)} ${mapLink(e)}</div>
    <div class="journal-text" data-record="${esc(e.id)}">${JournalFormat.markdown(e.body)}</div>${previous}
    </div></article>`;
}

// Link the first mention of an unambiguous name per article. Only touch text
// nodes, keeping user-authored Markdown links, code, and HTML escapes intact.
function crossReferences() {
  const targets = new Map();
  for (const e of indexed) {
    if (!['person','place'].includes(e.kind)) continue;
    for (const s of new Set([e.title,alphabetic(e.title)])) {
      const key = norm(s);
      if(key.length>=3 && key.length<=100)targets.set(key,targets.has(key)?null:e);
    }
  }
  const terms = [...targets.keys()].filter(k=>targets.get(k)).sort((a,b)=>b.length-a.length);
  if (!terms.length || terms.length>1200) return;
  const pattern = terms.map(s=>s.replace(/[.*+?^`{}()|[\]\\$]/g,'\\$&').replaceAll("'", "['’‘]")).join('|');
  const matcher = new RegExp("(?<![\\p{L}\\p{N}])(?:"+pattern+")(?![\\p{L}\\p{N}])",'giu');
  for (const body of all('#entries .journal-text')) {
    const seen = new Set([body.dataset.record]);
    const walker = document.createTreeWalker(body,NodeFilter.SHOW_TEXT);
    const nodes = [];
    while(walker.nextNode()) if(!walker.currentNode.parentElement.closest('a, code, pre'))nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.data;
      let last = 0;
      const fragment = document.createDocumentFragment();
      for (const m of text.matchAll(matcher)) {
        const row = targets.get(norm(m[0]));
        if (!row || seen.has(row.id)) continue;
        seen.add(row.id);
        const a = document.createElement('a');
        a.href = '#'+entryId(row);
        a.textContent = m[0];
        a.className='xref';
        fragment.append(text.slice(last,m.index),a);
        last=m.index+m[0].length;
      }
      if(last) { fragment.append(text.slice(last)); node.replaceWith(fragment); }
    }
  }
}

function renderEntries() {
  const current = query ? 'search' : filter;
  $('#filters').innerHTML=Object.entries(categories).map(([k,v])=>
    `<button data-kind="${k}" aria-pressed="${k===current}">${v} <span>${indexed.filter(e=>e.kind===k).length}</span></button>`).join('');
  const matches = e=>norm([e.title, e.body, e.status, e.sourceTitle].join(' ')).includes(query);
  const result = indexed.filter(e=>query ? matches(e)||e.earlier.some(matches) : e.kind===filter);
  const sub=$('#journal-sub');
  sub.innerHTML='';
  if (query) {
    sub.innerHTML=`<div class="search-info" role="status">${result.length} ${result.length===1?'match':'matches'} across the journal <button class="link" data-clear>Clear search ${icon('close',14)}</button></div>`;
  } else if (['person','place'].includes(filter)) {
    const states = [...new Set(result.map(label))];
    if(!states.includes(statusFilter)) statusFilter='';
    if(states.length>1) sub.innerHTML = `<div class="facets" role="group" aria-label="Filter by status">${['',...states].map(s=>
      `<button data-state="${esc(s)}" aria-pressed="${s===statusFilter}">${esc(s||'All')}</button>`).join('')}</div>`;
  }
  const list = [];
  for(const [kind,title] of Object.entries(categories)) {
    const rows = result.filter(e=>e.kind===kind && (query || !statusFilter || label(e)===statusFilter));
    if (!rows.length)continue;
    if(query)list.push(`<h3 class="result-section">${title}</h3>`);
    if(kind==='recap') {
      list.push(rows.map(story).join(''));
    } else if (kind==='lead') {
      const sections = [['Open leads',e=>!closed(e)&&!rumor(e)],['Rumors',e=>!closed(e)&&rumor(e)],['Completed & resolved',closed]];
      for(const [heading,test] of sections) {
        const group=rows.filter(test);
        if(group.length)list.push(`<section class="lead-group"><h3>${heading}</h3>${group.map(reference).join('')}</section>`);
      }
    } else {
      if(kind==='person')rows.sort((a,b)=>byTitle.compare(alphabetic(a.title),alphabetic(b.title)));
      list.push(rows.map(reference).join(''));
    }
  }
  if(!query && filter==='recap')list.push(list.length?`<details class="prologue"><summary>Prologue · At the Drowned Lion</summary>${opening}</details>`:opening);
  
  $('#entries').innerHTML=list.join('') || `<div class="empty"><p>${query?'No matching entries. Try another name or a shorter phrase.':'Nothing has been recorded here yet.'}</p><a class="link" href="#recap">Read the chronicles →</a></div>`;
  crossReferences();
}

function selectJournal(jump) {
  const h=location.hash.slice(1);
  const record = records.find(e=>entryId(e)===h);
  filter = record?.kind || (Object.hasOwn(anchors,h)?anchors[h]:'recap');
  query=searchBox.value=statusFilter='';
  renderEntries();
  if(jump && record) {
    const el=document.getElementById(h);
    const past=el?.closest('details');
    if(past)past.open=true;
    el?.scrollIntoView({block:'start'});
  } else if(jump && Object.hasOwn(anchors,h)) $('#chronicle').scrollIntoView();
}
$('#filters').addEventListener('click',ev=>{
  const b=ev.target.closest('[data-kind]');
  if(!b)return;
  const kind=b.dataset.kind;
  if(location.hash!=='#'+kind)history.pushState(null,'','#'+kind);
  selectJournal(false);
  $('#filters [aria-pressed=true]')?.focus({preventScroll:true});
});
$('#journal-sub').addEventListener('click',ev=>{
  const b=ev.target.closest('button');
  if(!b)return;
  if(b.hasAttribute('data-clear')) { query=searchBox.value='';searchBox.focus(); }
  else statusFilter=b.dataset.state;
  renderEntries();
  $('#journal-sub [aria-pressed=true]')?.focus({preventScroll:true});
});
searchBox.oninput=()=>{
  query=norm(searchBox.value);
  statusFilter='';
  renderEntries();
};
// The same hash can point to an entry hidden by the current search or a status filter.
document.addEventListener('click',ev=>{
  const a=ev.target.closest('a[href^="#"]');
  if(a && a.hash===location.hash && (query || statusFilter))selectJournal(true);
});
window.addEventListener('hashchange',()=>{
  if(location.hash==='#mast'||location.hash==='#main')return;
  selectJournal(true);
});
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
async function refresh() {
  if(loading||document.hidden)return;
  if(location.protocol==='file:') {
    notice('Open the online site for the latest journal.');
    $('#journal-status').insertAdjacentHTML('beforeend',' <a href="https://altls-forge.github.io/osr/">Open journal ↗</a>');
    return;
  }
  loading=true;
  try {
    const response=await fetch('journal.json',{cache:'no-cache',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(15000):undefined});
    if(!response.ok)throw Error('Offline');
    const s=validateJournal(await response.json());
    notice('');
    if(JSON.stringify(s)===JSON.stringify(snapshot))return;
    const initial=!snapshot;
    prepare(s.entries);
    snapshot=s;
    updateHeader();
    if(initial&&!query)selectJournal(!!location.hash);
    else {renderEntries();report('The journal has been updated.');}
  }catch{notice(snapshot?'Could not refresh. Showing the last journal loaded.':'The campaign journal did not load. The guides and rulebook are still available.');}
  finally{loading=false;}
}
selectJournal(false);
refresh();
if(location.protocol!=='file:'){document.addEventListener('visibilitychange',refresh);setInterval(refresh,120000);}
})();
