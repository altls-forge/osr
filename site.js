'use strict';
const $ = (q, parent=document) => parent.querySelector(q);
const all = (q, parent=document) => Array.from(parent.querySelectorAll(q));
const esc = t => String(t).replace(/[&<>"']/g, ch => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch]);
const BNS = 'rules/Blood-and-Silver-0.9-';
const icons = {
 arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7', next:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0zm-2 6 6 6',
 book:'M12 6C8 3 6 3 2 4v15c4-1 6-1 10 2 4-3 6-3 10-2V4c-4-1-6-1-10 2v15',
 shield:'M4 4c4 0 6-1 8-2 2 1 4 2 8 2v7c0 5-3 8-8 11-5-3-8-6-8-11V4Zm8-2v20M4 10h16',
 die:'M12 2 2 8l1 10 9 4 9-4 1-10L12 2Zm0 0L6 15h12L12 2Zm-10 6 4 7-3 3M22 8l-4 7 3 3M6 15l6 7 6-7',
 swords:'M2 2l4 1 13 13-3 3L3 6 2 2Zm11 18 7-7m-2 5 4 4m-14-7-3 3m2 1 3-3m4-8 5-5 3-1-1 4-4 4M4 13l7 7m-5-2-4 4',
 level:'m3 11 9-7 9 7m-18 6 9-7 9 7m-18 5 9-7 9 7',
 file:'M5 2h10l5 5v15H5V2Zm10 0v6h5M8 12h9M8 16h7',
 list:'M8 5h13M8 12h13M8 19h13M3 5h1M3 12h1M3 19h1',
 download:'M12 2v13m-6-6 6 6 6-6M3 15v6h18v-6',
 compare:'M2 7h19l-5-5m6 15H3l5 5',
 copy:'M8 8h13v13H8zM3 16V3h13v2',
 tick:'m3 12 6 6L21 5',close:'M5 5l14 14M19 5 5 19',link:'m9 15 6-6m-4-2 3-3a4.5 4.5 0 0 1 6 6l-3 3m-4 4-3 3a4.5 4.5 0 0 1-6-6l3-3',
 coins:'M17 6c0 4-14 4-14 0s14-4 14 0ZM3 6v9c0 4 14 4 14 0V6m-14 5c0 4 14 4 14 0m4-1v8c0 2-6 4-11 3',
 quill:'M3 22 16 9m-9 9C5 8 15 4 22 2l-3 8-5 1 3 1c-3 5-6 6-10 6Z',
};
const icon = (name,size=19) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const quick = [
 ['house','Found a House','shield'],['character','Make a character','die'],['level','Gain a level','level'],
 ['combat','Resolve a fight','swords'],['changes','What’s changed?','compare']
];
function quickNav(){
 return `<section class="side-links"><h2>Player guides</h2>${quick.map(([id,name,sym])=>`<a href="start.html#${id}">${icon(sym,21)}<span>${name}</span>${icon('next',14)}</a>`).join('')}</section>`;
}
const section = document.body.dataset.section;
$('#mast').innerHTML=`<div class="wrap mast"><a class="brand" href="index.html"><img src="mark.svg" width="35" height="44" alt="">Blood and Silver</a><nav aria-label="Main">${[
 ['journal','index','Journal'],['world','world','World map'],['guide','start','Player guides'],['rules','rules','Rulebook'],['tools','tools','Sheets & tools']
].map(([id,path,label])=>`<a href="${path}.html" ${id===section?'aria-current="page"':''}>${label}</a>`).join('')}</nav>
<button id="open-search" aria-label="Search rules" aria-haspopup="dialog">${icon('search',17)}<span>Search rules</span><kbd>/</kbd></button></div>`;
$('#foot').innerHTML=`<div class="footmark"><span>The Lucksmith</span><span>Blood and Silver &nbsp; / &nbsp; 0.9</span><a href="#mast">Back to top ↑</a></div>
<p>Adapted from Old School Death Squad Rulez by Rubin Corbay and Friends. Blood and Silver is an independent production by the campaign table and is not affiliated with Esoteric Ludology. It is published under the Outcast Silver Raiders Third Party License. Outcast Silver Raiders is copyright Esoteric Ludology, LLC. <a href="OFL.txt">Font license</a></p>`;
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
document.body.insertAdjacentHTML('beforeend',`<dialog aria-labelledby="find-title" id="lookup"><div class="search-top"><h2 id="find-title">Search the rulebook</h2><button id="dismiss" aria-label="Close search">${icon('close',22)}</button></div>
<label class="field">${icon('search')}<input id="query" placeholder="Try flanking, CON, boons or a page number" type="search" aria-label="Search all 22 pages"></label>
<div id="hits"></div></dialog><div role="status" id="toast"></div>`);
let toastTimer;
function report(text){
 const el=$('#toast');el.textContent=text;clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{el.textContent='';},2600);
}
async function copyText(s,el){
 try {await navigator.clipboard.writeText(s);report('Copied to clipboard.');}
 catch {
  const r=document.createRange(),sel=window.getSelection();r.selectNodeContents(el);sel.removeAllRanges();sel.addRange(r);
  report('Text selected. Use your device’s Copy command.');
 }
}
function command(s){return `<button class="copy" data-copy aria-label="Copy ${esc(s)}"><code>${esc(s)}</code>${icon('copy',15)}</button>`;}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-copy]');if(!b)return;
 const el=b.dataset.copy?document.getElementById(b.dataset.copy):$('code',b);
 copyText(el.textContent.trim(),el);
});
const lookup=$('#lookup'), query=$('#query'), hits=$('#hits');
const ruleIndex=(window.BNS_CHAPTERS||[]).map(c=>{
 const el=document.createElement('div');el.innerHTML=c.html;
 all('td,th,h3,p,dd,dt,li,aside,br',el).forEach(n=>n.after(' '));
 return {n:c.n,title:c.title,heads:all('h3, strong, dt',el).map(x=>x.textContent.toLowerCase()).join(' '),body:el.textContent.replace(/\s+/g,' ').trim()};
});
function results(){
 const q=query.value.trim().toLowerCase().replace(/^p(?:age)?\.?\s*(\d+)$/, '$1');
 const words=q.split(/\s+/).filter(Boolean);
 const quickPages=[2,3,6,10,12,16,19];
 const matched=ruleIndex.map(c=>{
  const title=c.title.toLowerCase(),body=c.body.toLowerCase();
  const pos=body.indexOf(q);
  const weight=!q?quickPages.indexOf(c.n)<0?0:10-quickPages.indexOf(c.n):q===String(c.n)?90:title.includes(q)?60:pos>=0?40+(c.heads.includes(q)?8:0)+Math.min(10,body.split(q).length-1):words.every(w=>(title+' '+body).includes(w))?20:0;
  return {...c,weight,pos:pos<0?Math.max(0,body.indexOf(words[0])):pos};
 }).filter(c=>c.weight>0).sort((a,b)=>b.weight-a.weight);
 hits.innerHTML=`<p class="micro" aria-live="polite">${!q?'Quick reference':matched.length+' matching '+(matched.length===1?'page':'pages')}</p>`+
 (matched.map(c=>{
  const start=Math.max(0,c.pos-34),raw=c.body.slice(start,start+128);
  const literal=raw.toLowerCase().indexOf(q);
  const snippet=literal<0?esc(raw):esc(raw.slice(0,literal))+'<mark>'+esc(raw.slice(literal,literal+q.length))+'</mark>'+esc(raw.slice(literal+q.length));
  return `<a href="rules.html#p${c.n}"><span class="pg">${String(c.n).padStart(2,'0')}</span><span><b>${esc(c.title)}</b>${q?'<small>'+(start?'…':'')+snippet+'…</small>':''}</span>${icon('next',16)}</a>`;
 }).join('')||'<p>Try a shorter term or <a href="rules.html">browse the contents</a>.</p>');
 hits.scrollTop=0;
}
function search(){query.value='';results();lookup.showModal();query.focus();}
$('#open-search').onclick=search;
$('#dismiss').onclick=()=>lookup.close();
query.oninput=results;
lookup.addEventListener('click',e=>{if(e.target.closest('a')||e.target===lookup)lookup.close();});
document.addEventListener('keydown',e=>{
 if(lookup.open){
  if(e.key==='Enter'&&e.target===query){e.preventDefault();$('a',hits)?.click();}
  if(['ArrowDown','ArrowUp'].includes(e.key)){
    const links=all('a',hits),i=links.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1);
    e.preventDefault();(links[i]||query).focus();
  }
 }else if((e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,select,textarea,[contenteditable]'))||((e.ctrlKey||e.metaKey)&&e.key==='k')){
  e.preventDefault();search();
 }
});
