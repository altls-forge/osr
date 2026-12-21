'use strict';
// Local arithmetic for a player's own rolls. Nothing is stored or transmitted.
const conLevels=[1,3,5,7,9];
const signed=n=>n>0?'+'+n:String(n);
const hpChange=n=>n===0?'No HP change.':`${n>0?'Add':'Remove'} ${Math.abs(n)} HP across remaining parts. Adjust current and maximum HP together.${n<0?' Check for injuries.':''}`;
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
   const chest=1+Math.min(0,con),spare=roll+con;
   if(spare<0)return `Chest starts at ${chest} and ends at ${chest+roll}. Record this founder among the fallen. No replacement roll.`;
   const start=con<0?`Chest starts at ${chest}. Put ${-con} of the roll there to reach 1. `:'Each part starts at 1. ';
   const place=spare?`Distribute ${spare} more HP.`:'Every part now has 1 HP.';
   return `Best 4 begins with ${roll}. Write ${signed(con)} in CON box 1. ${start}${place} Total starting HP is ${6+spare}.`;
  }
 },
 'level-4':{
  title:'Check the Hit die and odd-level CON',hint:'Enter your new character level and the die face alone. If CON also changed, include the result of step 5 before adjusting HP.',
  fields:[['New level',2,10],['New roll',1,8],['CON',-3,3],['Lowest old die',1,8,level=>level>=5]],
  result:([level,roll,con,low])=>{
   const gain=level<=4?roll:Math.max(0,roll-low);
   const die=level<=4?`Record ${roll} in Best 4.`:gain?`Replace ${low} with ${roll}.`:'Keep your four old dice.';
   const odd=conLevels.includes(level);
   const box=odd?`Write ${signed(con)} in CON box ${level}.`:'No new CON box.';
   return `${die} The die gives ${gain} HP. ${box} ${hpChange(gain+(odd?con:0))}`;
  }
 },
 'level-5':{
  title:'Check a permanent CON change',hint:'Use your character level when CON changed and the old and new modifiers. This checks the filled boxes only.',
  fields:[['Total level',1,10],['Old CON',-3,3],['New CON',-3,3]],
  result:([level,old,now])=>{
   if(old===now)return 'CON is unchanged. Leave your boxes and HP alone.';
   const filled=conLevels.filter(n=>n<=level);
   const boxes=filled.length===1?'box 1':'boxes '+filled.join(', ');
   return `Write ${signed(now)} in CON ${boxes}. The change is ${signed(now-old)} per box. ${hpChange((now-old)*filled.length)}`;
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
 return `<details class="aid" data-aid="${key}"><summary>${esc(c.title)}</summary><p class="hint">${esc(c.hint)}</p><div class="aid-fields">${c.fields.map(([label,a,b,show])=>`<label${show?' hidden':''}>${esc(label)}${Array.isArray(a)?`<select required><option value="">Die</option>${a.map(d=>'<option>'+d+'</option>').join('')}</select>`:`<input type="number" required${show?' disabled':''} min="${a}" max="${b}" step="1" placeholder="${a} to ${b}">`}</label>`).join('')}</div><output aria-live="polite"></output></details>`;
}
document.addEventListener('input',ev=>{
 const box=ev.target.closest('[data-aid]');if(!box)return;
 const c=checks[box.dataset.aid],fields=all('input, select',box);
 c.fields.forEach(([,,,show],i)=>{
  if(!show)return;
  const field=fields[i];
  field.closest('label').hidden=field.disabled=!show(fields[0].valueAsNumber);
  if(field.disabled)field.value='';
 });
 const valid=fields.every(el=>el.disabled||el.validity.valid);
 $('output',box).textContent=valid?c.result(fields.map(f=>f.tagName==='INPUT'?f.valueAsNumber:f.value)):
 fields.some(el=>el.value&&!el.validity.valid)?'Check each value against its range. Use whole numbers.':'';
});
