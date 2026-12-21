'use strict';
const book=window.BNS_CHAPTERS;
let group='';
$('#toc').innerHTML=book.map(c=>{
 const start=c.group!==group;group=c.group;
 return (start?`<h3 class="micro">${esc(c.group)}</h3>`:'')+`<a href="#p${c.n}"><span class="pg">${String(c.n).padStart(2,'0')}</span>${esc(c.title)}</a>`;
}).join('');
const toggleToc=open=>{
 $('.mobile-toc').setAttribute('aria-expanded',String(open));
 $('#contents').classList.toggle('expanded',open);
};
$('.mobile-toc').onclick=()=>toggleToc(!$('#contents').classList.contains('expanded'));
function showPage(jump){
 const c=book.find(p=>location.hash==='#p'+p.n)||book[0],n=c.n;
 toggleToc(false);
 document.title=c.title+' · p. '+n+' · Blood and Silver';
 $('#pdf').href=BNS+'Players.pdf#page='+(n+2);
 const turn=(pn,sym)=>book[pn-1]?`<a href="#p${pn}" aria-label="Page ${pn}, ${esc(book[pn-1].title)}">${icon(sym,17)}<span>${esc(book[pn-1].title)}</span></a>`:'<span></span>';
 const adjacent=`<nav class="turn" aria-label="Turn the page">${turn(n-1,'back')}<span>${n} / 22</span>${turn(n+1,'arrow')}</nav>`;
 $('#leaf').innerHTML=`<div class="leaf-top"><span class="eyebrow">${esc(c.group)}</span>${adjacent}</div><h2 tabindex="-1">${esc(c.title)}</h2><div class="folio">${c.html}</div>${adjacent}`;
 all('#toc a').forEach(a=>{if(a.hash==='#p'+n)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const toc=$('#toc'),active=$('#toc [aria-current]');
 if(toc.clientHeight&&active){
  const t=active.getBoundingClientRect().top-toc.getBoundingClientRect().top;
  if(t<0||t+active.offsetHeight>toc.clientHeight)toc.scrollTop+=t-toc.clientHeight*.4;
 }
 if(jump){
  $('#leaf h2').focus({preventScroll:true});
  $('.reading').scrollIntoView({block:'start'});
 }
}
window.addEventListener('hashchange',()=>showPage(true));
document.addEventListener('click',ev=>{
 const link=ev.target.closest('a');
 if(link&&link.pathname===location.pathname&&link.hash===location.hash&&/^#p\d+$/.test(link.hash)){
 ev.preventDefault();showPage(true);
 }
});
showPage(false);
