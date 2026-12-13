// cards.js — the 39-card pool: three archetypes (Ember, Venom, Bastion) plus
// neutral tools. fx is the effect table the battle engine reads; fxUp overrides
// values for the upgraded (+) version. [tokens] in text fill from fx.

const C = (id, name, cost, type, rarity, icon, colors, text, fx, fxUp = {}) =>
  ({ id, name, cost, type, rarity, icon, colors, text, fx, fxUp });

export const CARDS = [
  // ---- starters & basics ----
  C('strike', 'Strike', 1, 'attack', 'common', 'sword', ['#5c2e3e', '#2a1420', '#ff8a6b'],
    'Deal [dmg] damage.', { dmg: 6 }, { dmg: 9 }),
  C('defend', 'Defend', 1, 'skill', 'common', 'shield', ['#2e4468', '#141e33', '#7ab8ff'],
    'Gain [block] Block.', { block: 5 }, { block: 8 }),
  C('ember_jab', 'Ember Jab', 0, 'attack', 'common', 'flame', ['#7a3418', '#33150a', '#ffb37a'],
    'Deal [dmg] damage. Draw [draw] card.', { dmg: 4, draw: 1 }, { dmg: 6 }),
  C('venom_dart', 'Venom Dart', 0, 'attack', 'common', 'drop', ['#33512a', '#16240f', '#9be15d'],
    'Deal [dmg] damage. Apply [poison] Poison.', { dmg: 3, poison: 3 }, { dmg: 4, poison: 5 }),
  C('iron_guard', 'Iron Guard', 1, 'skill', 'common', 'shield', ['#3d4a63', '#1a2033', '#bcd4ff'],
    'Gain [block] Block and [thorns] Thorns.', { block: 6, thorns: 2 }, { block: 9, thorns: 3 }),

  // ---- ember attacks ----
  C('heavy_blow', 'Heavy Blow', 2, 'attack', 'common', 'claw', ['#6e2434', '#2c0f18', '#ff9d7a'],
    'Deal [dmg] damage.', { dmg: 14 }, { dmg: 19 }),
  C('twin_fang', 'Twin Fang', 1, 'attack', 'common', 'claw', ['#5c2e4a', '#26121f', '#ff9dc4'],
    'Deal [dmg] damage [hits] times.', { dmg: 4, hits: 2 }, { dmg: 5, hits: 2 }),
  C('ember_arc', 'Ember Arc', 1, 'attack', 'common', 'flame', ['#7a3418', '#33150a', '#ffb37a'],
    'Deal [dmg] damage to ALL enemies.', { dmg: 7, aoe: true }, { dmg: 10 }),
  C('backstab', 'Backstab', 1, 'attack', 'uncommon', 'sword', ['#3a2a5c', '#1a1230', '#b388ff'],
    'Deal [dmg] damage. If it is the first card played this turn, deal [bonus] more.',
    { dmg: 8, firstBonus: 8 }, { dmg: 11, firstBonus: 11 }),
  C('execute', 'Execute', 2, 'attack', 'uncommon', 'skull', ['#4a1f2e', '#200c14', '#ff6b7a'],
    'Deal [dmg] damage. If the enemy is below half health, deal [bonus] more.',
    { dmg: 10, executeBonus: 14 }, { dmg: 13, executeBonus: 20 }),
  C('leech_blade', 'Leech Blade', 1, 'attack', 'uncommon', 'heart', ['#5c2438', '#28101b', '#ff8aa5'],
    'Deal [dmg] damage. Heal [heal] HP.', { dmg: 7, heal: 3 }, { dmg: 10, heal: 4 }),
  C('whirlwind', 'Whirlwind', 0, 'attack', 'uncommon', 'wind', ['#2e4a5c', '#12222e', '#7ad4ff'],
    'Spend all Energy. Deal [dmg] damage to ALL enemies per Energy spent.',
    { dmg: 5, aoe: true, spendAll: true }, { dmg: 7 }),
  C('flurry', 'Flurry of Ash', 2, 'attack', 'uncommon', 'wind', ['#6e4a2e', '#2e1e12', '#ffc46b'],
    'Deal [dmg] damage [hits] times.', { dmg: 3, hits: 4 }, { dmg: 4, hits: 4 }),
  C('meteor', 'Meteor Call', 3, 'attack', 'rare', 'star', ['#7a2e12', '#331208', '#ffd23e'],
    'Deal [dmg] damage to ALL enemies. Exhaust.', { dmg: 24, aoe: true, exhaust: true }, { dmg: 32 }),
  C('soul_harvest', 'Soul Harvest', 1, 'attack', 'rare', 'moon', ['#33254f', '#17102a', '#cdb2ff'],
    'Deal [dmg] damage. If this kills, gain [gold] Gold and heal [heal] HP.',
    { dmg: 9, killGold: 25, killHeal: 6 }, { dmg: 13, killGold: 35 }),

  // ---- venom ----
  C('venom_strike', 'Venom Strike', 1, 'attack', 'common', 'drop', ['#33512a', '#16240f', '#9be15d'],
    'Deal [dmg] damage. Apply [poison] Poison.', { dmg: 5, poison: 4 }, { dmg: 7, poison: 6 }),
  C('toxic_cloud', 'Toxic Cloud', 1, 'skill', 'uncommon', 'drop', ['#2e4a33', '#12221a', '#8ee6a5'],
    'Apply [poison] Poison to ALL enemies.', { poison: 5, aoe: true }, { poison: 8 }),
  C('catalyst', 'Catalyst', 1, 'skill', 'rare', 'vial', ['#3f5c1e', '#1c2a0c', '#c4f56b'],
    'Double an enemy\'s Poison. Exhaust.', { doublePoison: true, exhaust: true }, { cost: 0 }),
  C('plague_touch', 'Plague Touch', 2, 'attack', 'uncommon', 'skull', ['#3d4a1e', '#1c240c', '#b8e65d'],
    'Deal [dmg] damage. Apply [poison] Poison and [weak] Weak.',
    { dmg: 8, poison: 6, weak: 2 }, { dmg: 11, poison: 9, weak: 3 }),

  // ---- bastion ----
  C('shield_bash', 'Shield Bash', 1, 'attack', 'uncommon', 'shield', ['#2e4468', '#141e33', '#7ab8ff'],
    'Deal damage equal to your Block, plus [dmg].', { dmg: 4, dmgFromBlock: true }, { dmg: 8 }),
  C('iron_wall', 'Iron Wall', 2, 'skill', 'common', 'shield', ['#3d4a63', '#1a2033', '#bcd4ff'],
    'Gain [block] Block.', { block: 13 }, { block: 18 }),
  C('fortify', 'Fortify', 1, 'skill', 'uncommon', 'thorn', ['#2e4a4a', '#122222', '#3fd0c9'],
    'Gain [block] Block and [thorns] Thorns.', { block: 7, thorns: 4 }, { block: 10, thorns: 6 }),
  C('body_slam', 'Avalanche', 2, 'attack', 'rare', 'claw', ['#4a3a63', '#201830', '#cdb2ff'],
    'Deal [dmg] damage to ALL enemies. Gain [block] Block.',
    { dmg: 12, aoe: true, block: 8 }, { dmg: 16, block: 11 }),

  // ---- control & utility ----
  C('hamstring', 'Hamstring', 1, 'attack', 'common', 'sword', ['#4a3a2e', '#241a12', '#ffc46b'],
    'Deal [dmg] damage. Apply [weak] Weak.', { dmg: 6, weak: 2 }, { dmg: 8, weak: 3 }),
  C('rend', 'Rend', 1, 'attack', 'common', 'claw', ['#5c2e3e', '#2a1420', '#ff8a6b'],
    'Deal [dmg] damage. Apply [vuln] Vulnerable.', { dmg: 6, vuln: 2 }, { dmg: 8, vuln: 3 }),
  C('smoke_bomb', 'Smoke Bomb', 1, 'skill', 'uncommon', 'wind', ['#3a3f52', '#1a1c28', '#a8aec6'],
    'Apply [weak] Weak to ALL enemies. Gain [block] Block.',
    { weak: 2, aoe: true, block: 5 }, { weak: 3, block: 8 }),
  C('curse_of_ash', 'Curse of Ash', 1, 'skill', 'uncommon', 'flame', ['#4a2438', '#22101a', '#ff9dc4'],
    'Apply [vuln] Vulnerable to ALL enemies.', { vuln: 2, aoe: true }, { vuln: 3 }),
  C('dodge', 'Dodge Roll', 1, 'skill', 'common', 'wind', ['#2e4a5c', '#12222e', '#7ad4ff'],
    'Gain [block] Block. Draw [draw] card.', { block: 5, draw: 1 }, { block: 7, draw: 2 }),
  C('second_wind', 'Second Wind', 1, 'skill', 'common', 'wind', ['#2e5c4a', '#12302a', '#7ae6c4'],
    'Draw [draw] cards.', { draw: 3 }, { draw: 4 }),
  C('battle_trance', 'Battle Trance', 0, 'skill', 'uncommon', 'eye', ['#33254f', '#17102a', '#b388ff'],
    'Draw [draw] cards. Exhaust.', { draw: 3, exhaust: true }, { draw: 4 }),
  C('focus', 'Kindle Focus', 0, 'skill', 'uncommon', 'bolt', ['#7a5a12', '#33250a', '#ffd23e'],
    'Gain [energy] Energy. Draw [draw] card. Exhaust.', { energy: 2, draw: 1, exhaust: true }, { energy: 2, draw: 2 }),
  C('blood_pact', 'Blood Pact', 0, 'skill', 'rare', 'heart', ['#5c1e2e', '#280c14', '#ff6b7a'],
    'Lose [self] HP. Gain [energy] Energy and draw [draw] cards. Exhaust.',
    { self: 3, energy: 2, draw: 3, exhaust: true }, { self: 2, draw: 4 }),
  C('mend', 'Field Mend', 1, 'skill', 'uncommon', 'heart', ['#2e5c3a', '#12301e', '#8ee6a5'],
    'Heal [heal] HP. Exhaust.', { heal: 8, exhaust: true }, { heal: 12 }),
  C('greed', 'Grave Robber', 0, 'skill', 'uncommon', 'coin', ['#6e5a1e', '#2e250c', '#ffe1a0'],
    'Gain [gold] Gold. Exhaust.', { gold: 30, exhaust: true }, { gold: 45 }),
  C('war_cry', 'War Cry', 1, 'skill', 'uncommon', 'fist', ['#6e3418', '#2e160a', '#ffb37a'],
    'Gain [strength] Strength.', { strength: 2 }, { strength: 3 }),

  // ---- powers ----
  C('ember_aura', 'Ember Aura', 1, 'power', 'rare', 'flame', ['#7a3418', '#33150a', '#ffb37a'],
    'At the start of your turn, gain [strength] Strength.', { power: { strPerTurn: 1 } }, { power: { strPerTurn: 2 } }),
  C('venom_mastery', 'Venom Mastery', 1, 'power', 'rare', 'vial', ['#33512a', '#16240f', '#9be15d'],
    'Poison you apply is increased by [amp].', { power: { poisonAmp: 2 } }, { power: { poisonAmp: 3 } }),
  C('iron_skin', 'Iron Skin', 1, 'power', 'uncommon', 'shield', ['#3d4a63', '#1a2033', '#bcd4ff'],
    'At the start of your turn, gain [block] Block.', { power: { blockPerTurn: 4 } }, { power: { blockPerTurn: 6 } }),
  C('phoenix_form', 'Phoenix Form', 2, 'power', 'rare', 'feather', ['#7a2e12', '#331208', '#ffd23e'],
    'At the start of your turn, heal [heal] HP and gain [strength] Strength.',
    { power: { healPerTurn: 3, strPerTurn: 1 } }, { cost: 1 }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// The three starting decks offered on the title screen.
export const ARCHETYPES = [
  {
    id: 'ember', name: 'Ember Blade', arche: 'Aggression · burst',
    blurb: 'Strike fast, burn bright. Cheap attacks, extra draw and a heavy finisher — kill them before the lantern gutters.',
    deck: ['strike', 'strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'ember_jab', 'ember_jab', 'heavy_blow'],
    relic: 'ember_heart',
  },
  {
    id: 'venom', name: 'Venom Court', arche: 'Poison · patience',
    blurb: 'A slow green death. Stack Poison, hide behind Block and Weak, and watch whole rooms melt on schedule.',
    deck: ['strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'venom_dart', 'venom_dart', 'venom_strike', 'toxic_cloud'],
    relic: 'venom_vial',
  },
  {
    id: 'bastion', name: 'Iron Bastion', arche: 'Block · thorns',
    blurb: 'Be the wall they break on. Towering Block, Thorns for every attacker, and a shield that hits back.',
    deck: ['strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'iron_guard', 'iron_guard', 'shield_bash'],
    relic: 'iron_acorn',
  },
];

// Reward pool excludes pure starters; rarity weights shift on elite floors.
export function rewardPool() {
  const starters = new Set(['strike', 'defend', 'ember_jab', 'venom_dart', 'iron_guard']);
  return CARDS.filter(c => !starters.has(c.id));
}
export function rollRewardCards(rng, count, elite = false) {
  const pool = rewardPool();
  const weights = elite ? [['common', 34], ['uncommon', 44], ['rare', 22]] : [['common', 58], ['uncommon', 33], ['rare', 9]];
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const rarity = rng.weighted(weights);
    const options = pool.filter(c => c.rarity === rarity && !out.includes(c.id));
    if (!options.length) continue;
    out.push(rng.pick(options).id);
  }
  return out;
}

// Effective values of a card instance {id, up}.
export function cardFx(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? { ...def.fx, ...def.fxUp } : { ...def.fx };
}
export function cardCost(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up && def.fxUp.cost !== undefined ? def.fxUp.cost : def.cost;
}
export function cardName(inst) { return CARD_BY_ID[inst.id].name + (inst.up ? '+' : ''); }
export function cardText(inst) {
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  const vals = {
    dmg: fx.dmg, hits: fx.hits, block: fx.block, draw: fx.draw, energy: fx.energy,
    poison: fx.poison, weak: fx.weak, vuln: fx.vuln, strength: fx.strength ?? fx.power?.strPerTurn,
    thorns: fx.thorns, heal: fx.heal ?? fx.power?.healPerTurn, gold: fx.gold ?? fx.killGold,
    self: fx.self, bonus: fx.firstBonus ?? fx.executeBonus, amp: fx.power?.poisonAmp,
  };
  if (fx.power?.blockPerTurn) vals.block = fx.power.blockPerTurn;
  return def.text.replace(/\[(\w+)\]/g, (_, k) => {
    const v = vals[k];
    const changed = inst.up && def.fxUp[k] !== undefined || (inst.up && fx.power && def.fxUp.power);
    return v === undefined ? '' : `<b class="${changed ? 'up' : ''}">${v}</b>`;
  }).replace(/\b(Poison|Weak|Vulnerable|Block|Strength|Thorns|Exhaust|Energy)\b/g, '<span class="kw">$1</span>');
}
export function needsTarget(inst) {
  const fx = cardFx(inst);
  if (fx.aoe) return false;
  return !!(fx.dmg || fx.poison || fx.weak || fx.vuln || fx.doublePoison);
}
