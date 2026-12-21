'use strict';
// Local arithmetic for a player's own rolls. Nothing is stored or transmitted.
const conPoints=(level,con)=>con<0?con:con*Math.floor(level/2);
const checks={
 'house-5':{
  title:'Check your starting Rank',hint:'Use the number who survived out of five. Honor and Shame both start at 0.',
  fields:[['Living founders',0,5]],
  result:([living])=>{
   const rank=Math.floor(living/5);
   return `Strength ${living} · Rank ${rank} · Capacity ${5+rank} · ${rank+1} active boon${rank?'s':''}. `+(living===0?'Record the fallen and ask the referee how to continue.':rank?'Keep both boons active.':'The Rank 1 boon goes dormant.');
  }
 },
 'character-3':{
  title:'Check starting HP',hint:'Enter the modifier and the die face alone. Use your class’s Hit die.',
  fields:[['CON',-3,3],['Hit die',['d4','d6','d8']],['Roll',1,8]],
  result:([con,die,roll])=>{
   if(roll>Number(die.slice(1)))return 'This roll exceeds the chosen die.';
   const adj=conPoints(1,con),chest=1+adj,spare=roll+adj;
   if(spare<0)return `Chest starts at ${chest} and ends at ${chest+roll}. Record this founder among the fallen. No replacement roll.`;
   return `Best 4 begins with ${roll}. CON HP is ${adj}. `+(adj?`Chest starts at ${chest}. Put ${-adj} there to reach 1. `:'Each part starts at 1. ')+`Distribute ${spare} more HP. Your six maximums should total ${6+spare}.`;
  }
 },
 'level-4':{
  title:'Check a Best 4 replacement',hint:'At level 5 or higher, compare the new die with the lowest die currently on the sheet.',
  fields:[['Lowest face',1,8],['New roll',1,8]],
  result:([low,roll])=>roll>low?`Replace ${low} with ${roll}. Gain ${roll-low} HP before the separate CON adjustment.`:'Keep all four old rolls. Gain 0 HP from this die. Check CON separately.'
 },
 'level-5':{
  title:'Check your CON adjustment',hint:'Use the level and CON after advancement or training. Previous CON HP is the signed amount in the box on your sheet.',
  fields:[['Total level',1,10],['Final CON',-3,3],['Previous CON HP',-3,15]],
  result:([l,c,old])=>{
   const now=conPoints(l,c),delta=now-old;
   const sentences=[`New CON HP is ${now}. Change of ${delta>0?'+':''}${delta}.`];
   if(!delta)return sentences[0]+' Leave your allocation alone.';
   const chest=Math.min(now,0)-Math.min(old,0),free=Math.max(now,0)-Math.max(old,0);
   if(free<0)sentences.push(`Undo ${-free} HP where assigned. Ignore points already lost with a limb.`);
   if(chest)sentences.push(`${chest>0?'Restore':'Subtract'} ${Math.abs(chest)} chest HP.`);
   if(free>0)sentences.push(`Place ${free} additional HP freely.`);
   return sentences.join(' ');
  }
 },
 'combat-4':{
  title:'Find the overage die',hint:'Use the attack total after bonuses and escalation. This check is for an ordinary attack. Apply natural 1, natural 20 and class exceptions separately.',
  fields:[['Attack total',-99,999],['Enemy AC',-99,999]],
  result:([total,ac])=>{
   const margin=total-ac,die=[12,10,8,6,4].find(d=>margin>=d);
   if(margin<0)return 'Miss. Deal only listed Shock, if any. No overage.';
   return `Hit by ${margin}. Roll weapon damage${die?' plus d'+die:' with no extra die'}. No Shock.`;
  }
 }
};
function aid(key){
 const c=checks[key];if(!c)return '';
 return `<details class="aid" data-aid="${key}"><summary>${esc(c.title)}</summary><p class="hint">${esc(c.hint)}</p><div class="aid-fields">${c.fields.map(([label,a,b])=>`<label>${esc(label)}${Array.isArray(a)?`<select required><option value="">Die</option>${a.map(d=>'<option>'+d+'</option>').join('')}</select>`:`<input type="number" required min="${a}" max="${b}" step="1" placeholder="${a} to ${b}">`}</label>`).join('')}</div><output aria-live="polite"></output></details>`;
}
document.addEventListener('input',ev=>{
 const box=ev.target.closest('[data-aid]');if(!box)return;
 const c=checks[box.dataset.aid],fields=all('input, select',box);
 const valid=fields.every(el=>el.validity.valid);
 $('output',box).textContent=valid?c.result(fields.map(f=>f.tagName==='INPUT'?f.valueAsNumber:f.value)):
 fields.some(el=>el.value&&!el.validity.valid)?'Check each value against its range. Use whole numbers.':'';
});
