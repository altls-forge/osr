'use strict';
const files={
 sheets:['Fillable sheets',[
  ['Character sheet · Lite','One page per outcast with four Hit dice and five CON boxes. Start with five copies.',BNS+'Character-Sheet-Lite.pdf'],
  ['House sheet','One roster and one roll of the fallen.',BNS+'House-Sheet.pdf'],
  ['Character sheet · full','Three pages with space for gifts, magic and advancement.',BNS+'Character-Sheet.pdf'],
  ['Expedition log','One log per party for watches, supplies and shares.',BNS+'Expedition-Log.pdf']
 ]],
 guides:['Rules & handouts',[
  ['Player edition','Complete 0.9 rules with clickable contents.',BNS+'Players.pdf'],
  ['Start here','Three pages for the House, founders and market.','rules/01-Start-Here.pdf'],
  ['At the table','Two pages for combat, checks, class gifts and the road.','rules/02-At-the-Table.pdf'],
  ['Gain a level','Check XP, class bonuses, Best 4 and odd-level CON.',BNS+'Level-Up.pdf'],
  ['Move to the five CON boxes','Keep existing rolls, wounds and gear from 0.8 or the original 0.9.',BNS+'Conversion.pdf'],
  ['Discord command cards','Keep these handy for creation and advancement.','rules/DiceParser-Commands.txt']
 ]]
};
$('#library').innerHTML=Object.entries(files).map(([id,[name,items]])=>`<section id="${id}"><h2>${name}</h2>${items.map(([title,info,url])=>`<a class="resource" href="${url}">${icon('file',22)}<span><b>${title}</b><small>${info}</small></span><span class="micro">${url.split('.').at(-1).toUpperCase()} ↗</span></a>`).join('')}</section>`).join('');
$('#tool-side').innerHTML=`<div class="check"><div class="eyebrow">${icon('coins',22)} Expedition tool</div><h3>Can we carry it?</h3><p>Compare loose coins with purses, see what fits at normal speed and divide the silver for XP.</p><a class="btn" href="${BNS}Hauls.html">Haul calculator ${icon('arrow',18)}</a></div>
<h3>Before your first session</h3><p>Unzip the player pack for five separate founder files. Each already has the six starting items. Open each file in a PDF reader and save it under the outcast’s name.</p><a class="link" href="start.html">Walk through creation →</a>`;
const rolls=[
 ['Found a House','bnshouse'],['Roll a founder','bnsnew'],['New House boon','bnsboon'],
 ['Warrior','bnswarup'],['Rogue','bnsrogup'],['Ranger (optional)','bnsranup'],
 ['Sorcerer · Dragon’s Blood 10','bnssorup'],['Priest (optional) · Sacred Experience 10','bnspriup']
];
$('#commands').innerHTML=`<h2>Discord rolls</h2><p>Copy a command into <strong>#bns-rolls</strong>. Each takes no arguments. Use one class command at creation and again whenever you advance that class.</p><div class="grid2">
${rolls.map(([title,cmd])=>`<div class="roll"><span>${title}</span>${command('/r '+cmd)}</div>`).join('')}</div>
<p class="note">For a new Warrior, Sorcerer or Priest, announce “pick” or “roll” for starting skills before the command. At even levels, choose your ability before rolling. Skip all creation awards when adding a class.</p>
<p>Use the die face alone for Best 4. Fill a CON box at levels 1, 3, 5, 7 and 9. At creation, <code>bnsnew</code> already includes negative CON in the chest. <a href="start.html#character-3">Check starting HP</a> or <a href="start.html#level-4">work out a level change</a>.</p>`;
const posts=[
 ['House',`**House [name]** · “[words]”
Head [name] · Keeper of the keys [name]
Virtue [virtue] · Taboo [taboo]
Living [ ] · Strength [ ] · Rank [ ] · Capacity [ ]
Honor [ ] · Shame [ ]
Active boons [ ] · Dormant boons [ ]
Treasury [ ] sp · Shared gear [items]
Founders [names] · Fallen [names]
First party [one or two names]`],
 ['Character',`**[Name]** · House [name] · [class] 1
CHA [ ] · CON [ ] · DEX [ ] · INT [ ] · STR [ ] · WIS [ ]
Dragon’s Blood [ ]/10 · Sacred Experience [ ]/10
Best 4 [die face only] / — / — / —
CON HP · 1 [CON] · 3 [ ] · 5 [ ] · 7 [ ] · 9 [ ]
XP 0 / 1,000
HP now/max · Head [ ] · Chest [ ]
L arm [ ] · R arm [ ] · L leg [ ] · R leg [ ]
Gear [weapons, armor and other items]
I owe [another founder] because [bond].`]
];
$('#templates').innerHTML=`<h2>Forum templates</h2><p>Make one post for your House and a separate one for each outcast. Replace the brackets in Discord. Fill only the first CON box at creation.</p><div class="grid2">${posts.map(([title,s],i)=>`<section><div class="heading"><h3>${title}</h3><button class="copy" data-copy="post${i}">Copy ${title.toLowerCase()} ${icon('copy',15)}</button></div><pre id="post${i}">${esc(s)}</pre></section>`).join('')}</div>`;
if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
