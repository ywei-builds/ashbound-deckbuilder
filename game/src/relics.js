// relics.js — twelve relics and six potions. Hooks are read by id in the
// battle and run code, so each entry here is pure data: name, icon, text.

const R = (id, name, icon, text, rarity = 'common') => ({ id, name, icon, text, rarity });

export const RELICS = [
  R('ember_heart', 'Ember Heart', 'heart', 'Heal 6 HP after each combat.', 'starter'),
  R('venom_vial', 'Venom Vial', 'vial', 'At the start of combat, apply 3 Poison to ALL enemies.', 'starter'),
  R('iron_acorn', 'Iron Acorn', 'acorn', 'At the start of combat, gain 10 Block.', 'starter'),
  R('lantern_dawn', 'Lantern of Dawn', 'lantern', 'Draw 1 extra card on the first turn of combat.'),
  R('war_drum', 'War Drum', 'drum', 'Start each combat with 1 Strength.'),
  R('thorn_crown', 'Thorn Crown', 'thorn', 'Gain 3 Thorns at the start of combat.', 'uncommon'),
  R('coin_purse', 'Bottomless Purse', 'coin', 'Gain 30% more Gold from combats.'),
  R('blood_chalice', 'Blood Chalice', 'chalice', 'Heal 2 HP whenever you play a Power.', 'uncommon'),
  R('swift_boots', 'Swift Boots', 'boot', 'The first card you play each combat costs 0.', 'uncommon'),
  R('star_chart', 'Star Chart', 'chart', 'Card rewards offer 4 choices instead of 3.', 'rare'),
  R('phoenix_feather', 'Phoenix Feather', 'feather', 'The first time you would die, revive at 30% HP instead.', 'rare'),
  R('greedy_idol', 'Greedy Idol', 'idol', 'Gain 1 Gold for every card you play.', 'rare'),
  R('crown_ash', 'Crown of the Fallen', 'crown', 'Gain 1 Energy at the start of each turn. Max HP +10.', 'boss'),
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map(r => [r.id, r]));
export function rollRelic(rng, owned, tier = 'normal') {
  const pool = RELICS.filter(r => !owned.includes(r.id) && r.rarity !== 'starter' && r.rarity !== 'boss');
  if (!pool.length) return null;
  if (tier === 'elite') {
    const fancy = pool.filter(r => r.rarity !== 'common');
    if (fancy.length && rng.next() < 0.75) return rng.pick(fancy).id;
  }
  return rng.pick(pool).id;
}

const P = (id, name, color, text, fx) => ({ id, name, color, text, fx });
export const POTIONS = [
  P('fire', 'Fire Potion', '#ff7a33', 'Deal 20 damage to an enemy.', { dmg: 20, target: true }),
  P('block', 'Stone Potion', '#7ab8ff', 'Gain 12 Block.', { block: 12 }),
  P('energy', 'Ember Draught', '#ffd23e', 'Gain 2 Energy.', { energy: 2 }),
  P('heal', 'Mending Tonic', '#8ee6a5', 'Heal 15 HP.', { heal: 15 }),
  P('poison', 'Venom Flask', '#9be15d', 'Apply 8 Poison to an enemy.', { poison: 8, target: true }),
  P('strength', 'Giant\'s Brew', '#ff9dc4', 'Gain 2 Strength.', { strength: 2 }),
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map(p => [p.id, p]));

export function potionSvg(color) {
  return `<svg viewBox="0 0 26 32"><path d="M10 1h6v4l3.4 4.4A8.6 8.6 0 1 1 6.6 9.4L10 5V1Z" fill="rgba(200,220,255,.28)" stroke="#c8d2ea" stroke-width="1.6"/>
  <path d="M7.6 17.5a7.4 7.4 0 1 0 10.8 0c-1.8-1.6-3.6-2.4-5.4-2.4s-3.6.8-5.4 2.4Z" fill="${color}"/>
  <circle cx="10.5" cy="21" r="1.7" fill="rgba(255,255,255,.75)"/><rect x="9" y="0" width="8" height="3.4" rx="1.4" fill="#8a5a2e"/></svg>`;
}
