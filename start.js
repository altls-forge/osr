'use strict';
const guideKeys=quick.map(row=>row[0]);
const tabs=$('#guide-tabs'),walk=$('#walk');
const prepKey='lucksmith-osr:first-expedition:0.9';
let completed=new Set(),localOK=true;
try{
 const raw=JSON.parse(localStorage.getItem(prepKey)||'[]');
 if(Array.isArray(raw))completed=new Set(raw);
}catch{localOK=false;}
const checklist=()=>`<section class="check"><h3>Before the session</h3><div class="progress"><progress max="7" value="0" aria-label="Preparation"></progress><span class="micro" id="complete"></span></div>
 <label><input type="checkbox" value="house"> House recorded</label>
 <fieldset><legend>Five founders accounted for</legend><div>${[1,2,3,4,5].map(i=>`<label><input type="checkbox" value="founder${i}" aria-label="Founder ${i}"><span>${i}</span></label>`).join('')}</div></fieldset>
 <label><input type="checkbox" value="gear"> Gear and party chosen</label>
 <small id="local-note"></small></section>`;
function progress(){
 let count=0;
 all('.check input').forEach(c=>{c.checked=completed.has(c.value);if(c.checked)count++;});
 $('.check progress').value=count;
 $('#complete').textContent=count+'/7';
 $('#local-note').textContent=(count===7?'Ready to play. ':'')+(localOK?'Saved in this browser.':'Saved for this visit.');
}
walk.addEventListener('change',ev=>{
 const b=ev.target;if(!b.matches('.check input'))return;
 if(b.checked)completed.add(b.value);else completed.delete(b.value);
 try{localStorage.setItem(prepKey,JSON.stringify([...completed]));}catch{localOK=false;}
 progress();
});
const resources={
 house:[['House sheet',BNS+'House-Sheet.pdf'],['Starting market','rules/01-Start-Here.pdf#page=3'],['House forum post','tools.html#templates']],
 character:[['Character sheet',BNS+'Character-Sheet-Lite.pdf'],['Discord rolls','tools.html#commands'],['Character forum post','tools.html#templates']],
 level:[['Level-up card',BNS+'Level-Up.pdf'],['XP thresholds','rules.html#p18'],['Training','rules.html#p22']],
 combat:[['At the table','rules/02-At-the-Table.pdf'],['Hit locations','rules.html#p14'],['First Aid and death','rules.html#p16']]
};
const folioLink=n=>`<a class="page-link" href="rules.html#p${n}" aria-label="Rulebook page ${n}">p. ${n} ↗</a>`;
function pathStep(s,i,id){
 const key=id+'-'+(i+1);
 const branches=s.choices?.map(c=>`<div class="branch"><dt>${esc(c.when)}</dt><dd>${esc(c.then)}${c.command?command(c.command):''}</dd></div>`).join('');
 return `<li id="${key}"><span class="num" aria-hidden="true">${i+1}</span><div class="step-head"><h3>${esc(s.title)}</h3>${folioLink(s.page)}</div>
 <p>${esc(s.text)}</p>${(s.commands||[]).map(command).join('')}
 ${branches?`<dl class="branches">${branches}</dl>`:''}
 ${s.note?`<p class="note">${esc(s.note)}</p>`:''}
 ${aid(key)}
 ${key==='house-4'?'<a class="btn" href="#character">Make a character '+icon('arrow')+'</a>':''}</li>`;
}
function comparePage(){
 return `<header class="block"><div class="eyebrow">For returning players</div><h2>From Old School Death Squad</h2><p class="lead">You still defend your outcast, roll for location and watch your armor wear away. Here’s what to do differently at the table.</p>
 <p>Already rolled in 0.8 or the original 0.9? <a href="${BNS}Conversion.pdf">Move to the five CON boxes without rerolling ↗</a></p></header>
 <div class="comparison"><div class="comphead"><span>At the table</span><span>Old School Death Squad</span><span>Blood and Silver 0.9</span></div>
 ${window.BNS_CHANGES.map(x=>`<article><div><h3>${esc(x.title)}</h3>${folioLink(x.page)}</div><p><b>Old School Death Squad</b>${esc(x.before)}</p><p><b>Blood and Silver 0.9</b>${esc(x.now)}</p></article>`).join('')}</div>
 <a class="btn red" href="#house">Found a House ${icon('arrow')}</a>`;
}
function guide(jump){
 const hash=location.hash.slice(1);
 const legacy={commands:'tools.html#commands',rules:'tools.html#guides','forum-posts':'tools.html#templates'};
 if(Object.hasOwn(legacy,hash)){location.replace(legacy[hash]);return;}
 const key=hash.split('-')[0],id=guideKeys.includes(key)?key:'house';
 tabs.innerHTML=quick.map(([slug,title,sym])=>`<a href="#${slug}" ${slug===id?'aria-current="page"':''}>${icon(sym,18)}${title}</a>`).join('');
 const path=window.BNS_PATHS.find(p=>p.id===id);
 document.title=(path?.title||'From Old School Death Squad')+' · Blood and Silver';
 if(id==='changes'){walk.innerHTML=comparePage();}
 else {
  const rolling=['house','character'].includes(id);
  const next={
   character:['Back to the House roll','#house-5'],house:['Discord posts & rolls','tools.html#commands'],
   combat:['Return to initiative order','#combat-2'],level:['Update your House','rules.html#p17']
  }[id];
  walk.innerHTML=`<div class="columns guide">
   <section><h2>${esc(path.title)}</h2><p class="lead">${esc(path.intro)}</p>
    <ol class="path">${path.steps.map((s,i)=>pathStep(s,i,id)).join('')}</ol>
    <div class="actions">${id==='character'?'<a class="btn" href="#character-1">Roll the next founder</a>':''}<a class="btn red" href="${next[1]}">${next[0]} ${icon('arrow')}</a></div>
   </section><aside>
    ${rolling?checklist():''}
    <section class="side-links"><h3>Keep handy</h3>${resources[id].map(([title,url])=>`<a href="${url}">${icon('file',18)}<span>${title}</span>${icon('next',15)}</a>`).join('')}</section>
    <div class="note">${rolling?'Roll by hand or click any command to copy it into #bns-rolls. Bring your sheets to Discord voice and the Tavern Room in Tabletop Simulator.':'The page numbers beside each step open the full rule. Press / to search from anywhere.'}</div>
    ${rolling||id==='level'?`<a class="small" href="${BNS}Conversion.pdf">Old 0.8 or 0.9 sheet? Update your HP without rerolling ↗</a>`:''}
   </aside></div>`;
  if(rolling)progress();
 }
 if(jump||hash.includes('-'))(document.getElementById(hash)||tabs).scrollIntoView();
}
window.addEventListener('hashchange',()=>guide(true));guide(false);
