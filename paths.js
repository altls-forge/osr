'use strict';

// Page numbers refer to the printed folios of the 0.9 player edition.
window.BNS_PATHS = [
  {
    id: 'house',
    title: 'Found a House',
    intro: 'One House sheet, five human founders and one shared treasury. Roll by hand or use the commands in #bns-rolls.',
    steps: [
      {
        title: 'Give the House a name and words',
        text: 'Write a motto your outcasts might swear by. Roll 1d12 for a Virtue and another for a Taboo. If you have a strong idea, write either or both yourself.',
        page: 1,
        commands: ['/r bnshouse'],
        note: 'Run this once. It also rolls your boon choices and starting silver for the next two steps.'
      },
      {
        title: 'Open the treasury',
        text: 'Add five d10s and multiply the sum by 30 silver pieces. Record that amount once. Wait until you know who survived before shopping.',
        page: 1,
        note: 'Start with Living 5, Strength 5, Honor 0 and Shame 0. That gives Rank 1, capacity 6 and two active boons.'
      },
      {
        title: 'Pick one boon from each row',
        text: 'Roll 2d6 twice and keep one result for the founding boon. Repeat for Rank 1. Keep duplicates. Add passive bonuses together, but spend at most one use of the same boon per roll.',
        page: 1,
        note: 'House Training in shortbow twice gives each founder 2 shortbow XP, enough for +1 to hit.'
      },
      {
        title: 'Make five founders',
        text: 'Follow “Make a character” once per founder on a fresh sheet. Stop after five attempts, even if someone died in childhood. Then come back here.',
        page: 2,
        choices: [
          { when: 'Survived', then: 'Add the founder to the sworn companions. Choose a living head of House after all five rolls.' },
          { when: 'Died in childhood', then: 'Write their name among the fallen. Keep all the starting silver. Leave their place open.' }
        ],
        note: 'Each survivor names another founder and finishes the sentence “I owe them because…” Record the bond on the House sheet.'
      },
      {
        title: 'Count the survivors',
        text: 'Living is the headcount. Strength is the sum of their levels, including members at home. Add Honor to Strength, subtract Shame, divide by 5 and round down. Rank cannot fall below 0.',
        page: 17,
        choices: [
          { when: 'Rank 1', then: 'Both boons stay active. You have room for six sworn members.' },
          { when: 'Rank 0', then: 'Only the founding boon stays active. Keep any XP or heirloom already gained. Capacity drops to five.' }
        ]
      },
      {
        title: 'Equip the first party',
        text: 'All survivors may travel. Choose one or two per player to go into danger and leave a guard at camp. Buy weapons, armor and supplies from the shared treasury. Put each item on one sheet only.',
        page: 8,
        note: 'A short sword, shield and full leather cost 450 sp. A shortbow and arrows cost 275 sp. Coins left in the House coffers take no slots.'
      }
    ]
  },
  {
    id: 'character',
    title: 'Make a character',
    intro: 'Make one founder at a time. Start a fresh sheet with a name, House, level 1, 0 XP and a next level at 1,000 XP.',
    steps: [
      {
        title: 'Roll the six abilities in order',
        text: 'Roll 3d6 each for CHA, CON, DEX, INT, STR and WIS. Copy only the modifiers. Then roll one d10 for Dragon’s Blood and one for Sacred Experience. Keep both for life.',
        page: 2,
        commands: ['/r bnsnew'],
        note: 'Discord gives the modifiers directly. By hand, 3 gives −3, 4–5 gives −2, 6–8 gives −1, 9–12 gives 0, 13–15 gives +1, 16–17 gives +2 and 18 gives +3.'
      },
      {
        title: 'Choose one eligible class',
        text: 'Check which optional classes are in play. Before rolling for a Warrior, Sorcerer or Priest, declare whether you’ll pick or roll starting skills. Roll the chosen Hit die or run its command once.',
        page: 4,
        choices: [
          { when: 'Warrior', then: 'Open to all. d8 hit die, +2 base attack, STR and CON saves.', command: '/r bnswarup' },
          { when: 'Rogue', then: 'Open to all. d6 hit die, +1 base attack, DEX and INT saves.', command: '/r bnsrogup' },
          { when: 'Ranger (optional)', then: 'Open to all. d6 hit die, +1 base attack, DEX and WIS saves.', command: '/r bnsranup' },
          { when: 'Sorcerer', then: 'Dragon’s Blood 10. d4 hit die, +1 base attack, CHA and WIS saves.', command: '/r bnssorup' },
          { when: 'Priest (optional)', then: 'Sacred Experience 10. d6 hit die, +0 base attack, CON and WIS saves.', command: '/r bnspriup' }
        ],
        note: 'Use the creation lines. Save the even-level instructions for later.'
      },
      {
        title: 'Fill the first Best 4 and CON boxes',
        text: 'Record the Hit die roll by itself in Best 4. Write your CON, including its sign or a zero, in the level 1 CON box. Leave the other four CON boxes blank. Each body part starts at 1 HP.',
        page: 2,
        choices: [
          { when: 'CON of 0 or higher', then: 'Add CON to your roll. Divide those points among the six parts.' },
          { when: 'Negative CON', then: 'Reduce chest HP by the penalty. If you used bnsnew, use the chest HP it shows. The penalty is already included. Spend rolled points to bring the chest to 1 first, then place the rest freely.' },
          { when: 'After allocating', then: 'Copy each total to current and maximum HP. If the chest is still below 1, record a childhood death. Do not roll a replacement.' }
        ],
        note: 'With CON −2 and a roll of 3, the chest starts at −1. Two points bring it to 1. Place the last point anywhere.'
      },
      {
        title: 'Add practice XP',
        text: 'Include House Training. Sorcerers also get 2 Literacy XP and Priests get 2 First Aid XP. Add duplicate awards before finding each bonus.',
        page: 3,
        choices: [
          { when: 'Warrior or caster · pick', then: 'Choose two different skills for 2 XP each.' },
          { when: 'Warrior or caster · roll', then: 'Use two d10 rolls on the skill table or the command results. Give the first skill 2 XP and the second 4 XP.' },
          { when: 'Rogue', then: 'Take 2 Stealth XP. Divide 6 more XP among any skills, including Stealth.' },
          { when: 'Ranger', then: 'Take 8 Survival XP.' }
        ],
        note: 'Each skill or weapon starts at +0. At 2, 4, 8 and 16 XP the bonus becomes +1, +2, +3 and +4. Keep doubling the threshold.'
      },
      {
        title: 'Fill in saves and gifts',
        text: 'Copy each modifier to its save, then add 1 to both class saves. Defense starts at DEX. Copy your base attack and class gifts from pages 4–5. A new Sorcerer has maximum Potency 4. A Priest needs a vow.',
        page: 5,
        note: 'Speak one local tongue plus one per positive INT point. Read and write one language per point of Literacy bonus.'
      },
      {
        title: 'Pack six slots',
        text: 'Record a pack, bedroll, fire and cooking kit, preserved food (d8), water (d8) and purse. A worn pack gives 14 + STR slots in total and −2 Stealth. A purse takes one slot even empty and holds 200 coins.',
        page: 8,
        note: 'After five attempts, return to the House sheet to shop. Add STR to base attack for melee or DEX for missiles, then add weapon practice and class bonuses. Copy damage and Shock.'
      }
    ]
  },
  {
    id: 'level',
    title: 'Gain a level',
    intro: 'Use total character level for HP, saves and ability rolls. Use the level of each class for its features.',
    steps: [
      {
        title: 'Count the haul at session end',
        text: 'Count treasure safely back at camp or in town. Split 1 XP per silver piece equally among the living outcasts who earned that find. Round down. An object awards its full listed XP once on sale to the original earners.',
        page: 18,
        choices: [
          { when: 'Below the threshold', then: 'Keep your running total. Level 2 takes 1,000 XP. Each threshold doubles after that.' },
          { when: 'Reached the threshold', then: 'Take one earned level now or at the start of the next session. Keep all XP. Advance at most once per session, up to level 10.' }
        ]
      },
      {
        title: 'Choose the class to advance',
        text: 'Advance a class you know or enter one you learned in play. The original eligibility rolls still apply. Add one class level and one total level. Skip all creation awards, even for a new class.',
        page: 20,
        note: 'A Warrior 3 taking Ranger 1 becomes level 4. They gain bow training and Fieldcraft, but no starting Survival XP or extra save specialties.'
      },
      {
        title: 'Roll your Hit die every level',
        text: 'Roll by hand or run your class command once. At even character levels, add 1 to every save and choose an eligible ability below +3 before rolling if possible. At odd levels, skip the ability and save increases.',
        page: 19,
        choices: [
          { when: 'Warrior', then: 'd8. Choose CON, DEX or STR.', command: '/r bnswarup' },
          { when: 'Rogue', then: 'd6. Choose any ability.', command: '/r bnsrogup' },
          { when: 'Ranger (optional)', then: 'd6. Choose any ability.', command: '/r bnsranup' },
          { when: 'Sorcerer', then: 'd4. Choose CHA, INT or WIS.', command: '/r bnssorup' },
          { when: 'Priest (optional)', then: 'd6. Choose CON, INT or WIS.', command: '/r bnspriup' }
        ],
        note: 'For the ability attempt, roll 1d4 minus 1d4 or use the displayed difference. Meet or beat the modifier to raise it and its save by 1.'
      },
      {
        title: 'Update Best 4 and the CON boxes',
        text: 'Use only the die face in Best 4. Work out how many HP the die gives you, then apply CON if this level has a box.',
        page: 19,
        choices: [
          { when: 'Levels 1–4', then: 'Fill the next empty box and gain the full roll.' },
          { when: 'Levels 5–10', then: 'Replace the lowest roll only if you beat it. A 7 replacing a 2 adds 5 HP. A tie or lower roll adds 0.' },
          { when: 'Levels 1, 3, 5, 7 and 9', then: 'Write your CON in the new box. Add that signed number to the HP from the die, even if the die gave you 0.' },
          { when: 'Apply the total once', then: 'Include any change from step 5. Divide the net gain or loss among remaining parts and adjust current and maximum HP together. Check injuries after a loss. Only at creation must a penalty go to the chest.' }
        ],
        note: 'At level 5, your new roll ties your lowest die. With CON −2, write −2 in the level 5 box and lose 2 HP.'
      },
      {
        title: 'If CON changes permanently',
        text: 'Whenever training, an ability roll or another permanent effect changes CON, update every filled box. Count only the difference per box. At level-up, combine this with step 4. Between levels, adjust current and maximum HP immediately.',
        page: 19,
        note: 'At level 6, improving CON from +1 to +2 changes three boxes (1, 3 and 5). Gain 1 HP per box, for 3 extra HP.'
      },
      {
        title: 'Update character and House',
        text: 'Apply class features and skill XP from page 19. Use the highest class base attack. Update weapon totals and the next XP threshold. Add 1 to House Strength, then check Rank, capacity and boons on page 17.',
        page: 19,
        commands: ['/r bnsboon'],
        note: 'Roll a boon only for a new Rank. Regaining a previous Rank restores the same dormant boon.'
      }
    ]
  },
  {
    id: 'combat',
    title: 'Resolve a fight',
    intro: 'Roll initiative once. Finish one turn at a time. Each time an enemy attacks your outcast, you roll Defense and location together.',
    steps: [
      {
        title: 'Find the first side',
        text: 'Each side rolls one d10. Reroll ties. The higher side acts first every round. Start escalation at 0. If caught unaware, pass a WIS save or lose your first turn.',
        page: 10,
        note: 'Resolve Warrior reflexes first. Allies choose their order each round.'
      },
      {
        title: 'Take one action of each kind',
        text: 'Choose either order and finish one action before the next. Speak briefly, point or drop something for free. Moving draws no free attacks.',
        page: 10,
        choices: [
          { when: 'Movement', then: 'Move up to 15 ft at normal speed, Aim, Guard (+1 Defense), raise a shield (+3 total), ready gear, change stance or Hold a combat action.' },
          { when: 'Combat', then: 'Attack, cast, use an item, help, give First Aid, defend an ally, try a stunt or Run after moving.' }
        ],
        note: 'One casting per round across all classes, including Aid. Blood costs come from one attached body part. See page 6 before paying.'
      },
      {
        title: 'Check position before rolling',
        text: 'Cancel opposing advantage and disadvantage dice one for one. Add a d20 per remaining source. Use the highest with advantage or lowest with disadvantage. Only that die counts.',
        page: 11,
        choices: [
          { when: 'Flank', then: 'Stand directly opposite an ally through the target’s center. Both must threaten in melee. Each pair gets melee advantage, once per attacker.' },
          { when: 'Shoot', then: 'Within 5 ft of the target, take disadvantage. Farther away, a clear shot rolls normally even with an enemy beside you.' },
          { when: 'Aim', then: 'Spend movement for +2 on one shot this turn or reroll target selection once if someone screens the target.' }
        ]
      },
      {
        title: 'When you attack',
        text: 'Roll d20 + the weapon’s To Hit + escalation. Apply situational bonuses. A deciding natural 1 or 20 earns 1 weapon XP. Only the first arrow in a volley can earn it.',
        page: 12,
        choices: [
          { when: 'Natural 1', then: 'Deal zero. The foe may counterattack. A declared Mighty Blow still hits and prevents the counter.' },
          { when: 'Natural 20', then: 'Hit automatically. Maximize the base damage dice and roll any overage.' },
          { when: 'Meet or beat AC', then: 'Roll weapon damage. For beating AC by 4, 6, 8, 10 or 12+, add a d4, d6, d8, d10 or d12 respectively. Use the highest threshold reached.' },
          { when: 'Ordinary miss', then: 'Deal only listed Shock, if any. A called shot cannot direct Shock.' }
        ]
      },
      {
        title: 'When you defend',
        text: 'Roll d20 + Defense and one d8 for location. Reverse enemy advantage. Escalation is already in the target the referee gives you.',
        page: 13,
        choices: [
          { when: 'Natural 20', then: 'Take no damage. You may counterattack immediately.' },
          { when: 'Natural 1', then: 'Take maximum base damage plus any rolled overage.' },
          { when: 'Meet or beat the target', then: 'Take only listed Shock at the original d8 location.' },
          { when: 'Below the target', then: 'Report the shortfall. Take weapon damage plus the overage die for that margin.' }
        ],
        note: 'Counter with one free strike or shot if a ready weapon can reach the attacker. Counters cannot trigger more counters.'
      },
      {
        title: 'Apply armor, then injury',
        text: 'On the d8, 1–2 hit legs, 3–4 arms, 5–7 chest and 8 head. Odd limb rolls hit left. A missing limb sends the blow to the chest.',
        page: 15,
        choices: [
          { when: 'Armor', then: 'Stop up to current protection, including Shock. Unfitted mail stops at most 3, plate 4. Reduce armor by half the amount stopped, rounded up.' },
          { when: 'HP', then: 'Subtract the rest. Double physical head damage after armor, never Shock. A limb stops working at 0. At negative maximum it is lost. Excess hits the chest directly.' }
        ],
        note: 'Head or chest at negative maximum means immediate death. At 0 or below but above that limit, fall unconscious and mark that part dying.'
      },
      {
        title: 'Rescue allies and end the round',
        text: 'Any adjacent ally can spend a combat action on First Aid. After all allies act, roll once for each head or chest still dying on that side.',
        page: 16,
        choices: [
          { when: 'First Aid', then: 'Roll d6 + WIS + First Aid for 6 or more. Failure costs the action.' },
          { when: 'Death roll', then: 'Roll d6 + CON for 6 or more. With negative CON, roll 2d6 and only double sixes succeed. Failure costs 1 HP.' },
          { when: 'Either succeeds', then: 'Restore 1 HP up to 0. Reaching 0 or succeeding there stabilizes that part. Only magical healing can wake you in combat, with both vital parts above 0.' }
        ],
        note: 'After both sides act, raise escalation by 1. Keep the same initiative order.'
      }
    ]
  }
];
