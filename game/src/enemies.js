// enemies.js — ten creatures of the ash road, their intent move-sets and the
// encounter tables for normal rooms, elites and the Ashen King himself.
// Move kinds: attack (dmg x hits), block, buff (strength), debuff (weak/vuln),
// poison, heal, summon, charge (telegraphed heavy blow next turn).

const E = (id, name, art, hp, moves) => ({ id, name, art, hp, moves });

export const ENEMIES = {
  imp: E('imp', 'Cinder Imp', 'imp', [26, 32], [
    { kind: 'attack', dmg: 6, weight: 5, label: 'Scratch' },
    { kind: 'attack', dmg: 4, hits: 2, weight: 3, label: 'Flurry' },
    { kind: 'buff', strength: 2, weight: 2, label: 'Stoke' },
  ]),
  slime: E('slime', 'Ash Slime', 'slime', [38, 46], [
    { kind: 'attack', dmg: 8, weight: 5, label: 'Slam' },
    { kind: 'debuff', weak: 1, weight: 2, label: 'Slick' },
    { kind: 'block', block: 9, weight: 2, label: 'Harden' },
  ]),
  bat: E('bat', 'Gloom Bat', 'bat', [20, 25], [
    { kind: 'attack', dmg: 5, weight: 6, label: 'Bite' },
    { kind: 'attack', dmg: 3, hits: 3, weight: 3, label: 'Swarm' },
  ]),
  skeleton: E('skeleton', 'Bone Archer', 'skeleton', [34, 42], [
    { kind: 'attack', dmg: 9, weight: 5, label: 'Loose' },
    { kind: 'attack', dmg: 5, hits: 2, weight: 3, label: 'Twin Shot' },
    { kind: 'debuff', vuln: 1, weight: 2, label: 'Pin' },
  ]),
  cultist: E('cultist', 'Ash Cultist', 'cultist', [40, 48], [
    { kind: 'buff', strength: 3, weight: 3, label: 'Ritual', first: true },
    { kind: 'attack', dmg: 7, weight: 6, label: 'Dark Strike' },
    { kind: 'debuff', weak: 2, weight: 2, label: 'Hex' },
  ]),
  wolf: E('wolf', 'Thorn Hound', 'wolf', [44, 54], [
    { kind: 'attack', dmg: 10, weight: 5, label: 'Maul' },
    { kind: 'attack', dmg: 6, hits: 2, weight: 3, label: 'Ravage' },
    { kind: 'buff', strength: 2, thorns: 3, weight: 2, label: 'Bristle' },
  ]),
  witch: E('witch', 'Plague Witch', 'witch', [46, 56], [
    { kind: 'poison', poison: 4, weight: 4, label: 'Venom Hex' },
    { kind: 'attack', dmg: 9, weight: 4, label: 'Thorn Bolt' },
    { kind: 'debuff', weak: 2, vuln: 1, weight: 2, label: 'Curse' },
    { kind: 'heal', heal: 10, weight: 1, label: 'Brew' },
  ]),
  golem: E('golem', 'Ember Golem', 'golem', [88, 100], [
    { kind: 'attack', dmg: 13, weight: 5, label: 'Crush' },
    { kind: 'block', block: 16, weight: 3, label: 'Stone Skin' },
    { kind: 'charge', weight: 2, label: 'Gathering Heat' },
    { kind: 'attack', dmg: 24, weight: 0, label: 'Magma Slam', charged: true },
  ]),
  knight: E('knight', 'Dread Knight', 'knight', [92, 106], [
    { kind: 'attack', dmg: 12, weight: 5, label: 'Cleave' },
    { kind: 'attack', dmg: 7, hits: 2, weight: 3, label: 'Twin Arc' },
    { kind: 'block', block: 14, strength: 2, weight: 2, label: 'Oath' },
    { kind: 'debuff', vuln: 2, weight: 2, label: 'Doom Mark' },
  ]),
  ashking: E('ashking', 'The Ashen King', 'ashking', [178, 178], [
    { kind: 'attack', dmg: 14, weight: 4, label: 'Royal Cleave' },
    { kind: 'attack', dmg: 7, hits: 3, weight: 3, label: 'Ashen Blades' },
    { kind: 'summon', weight: 2, label: 'Raise Court' },
    { kind: 'buff', strength: 3, block: 12, weight: 2, label: 'Crown of Cinders' },
    { kind: 'charge', weight: 2, label: 'The Sky Darkens' },
    { kind: 'attack', dmg: 27, weight: 0, label: 'Falling Throne', charged: true },
  ]),
};

// Encounter tables by depth band. Each entry is a list of enemy ids.
const EARLY = [['imp'], ['slime'], ['bat', 'bat'], ['imp', 'bat'], ['skeleton'], ['cultist']];
const MID = [['wolf'], ['skeleton', 'imp'], ['witch'], ['bat', 'bat', 'bat'], ['cultist', 'imp'], ['wolf', 'bat'], ['slime', 'slime']];
const LATE = [['witch', 'wolf'], ['skeleton', 'skeleton'], ['cultist', 'witch'], ['wolf', 'wolf'], ['witch', 'bat', 'bat']];
const ELITES = [['golem'], ['knight'], ['golem'], ['knight']];

export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['ashking'];
  if (kind === 'elite') return [...rng.pick(ELITES)];
  const table = floor <= 3 ? EARLY : floor <= 7 ? MID : LATE;
  return [...rng.pick(table)];
}

// Spawn a live combatant with floor scaling.
export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const scale = id === 'ashking' ? 1 : 1 + Math.max(0, floor - 1) * 0.045;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    uid: Math.random().toString(36).slice(2, 8), def, name: def.name, art: def.art,
    hp, maxHp: hp, block: 0, poison: 0, weak: 0, vuln: 0, strength: 0, thorns: 0,
    intent: null, charged: false, turnsAlive: 0, lastKind: null, sameKindStreak: 0, dead: false,
    dmgScale: 1 + Math.max(0, floor - 1) * 0.02,
  };
}

// Choose the next intent: scripted openers and charged blows first, then a
// weighted roll that refuses to repeat the same kind three turns running.
export function rollIntent(rng, e) {
  const moves = e.def.moves;
  if (e.charged) { e.charged = false; return moves.find(m => m.charged) || moves[0]; }
  if (e.turnsAlive === 0) {
    const opener = moves.find(m => m.first);
    if (opener) return opener;
  }
  let options = moves.filter(m => m.weight > 0);
  if (e.sameKindStreak >= 2) options = options.filter(m => m.kind !== e.lastKind);
  if (e.hp > e.maxHp * 0.85) options = options.filter(m => m.kind !== 'heal');
  if (!options.length) options = moves.filter(m => m.weight > 0);
  return rng.weighted(options.map(m => [m, m.weight]));
}

export function intentDamage(e, move) {
  if (!move || move.kind !== 'attack') return 0;
  let dmg = Math.round(move.dmg * e.dmgScale) + e.strength;
  if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}
