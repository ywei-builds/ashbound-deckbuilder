// battle.js — turn-based combat: energy, hand, draw/discard piles, enemy
// intents, statuses (Poison, Weak, Vulnerable, Strength, Thorns), powers,
// potions and relic hooks. Renders combatants and the fanned hand.

import { CARD_BY_ID, cardCost, cardFx, needsTarget } from './cards.js';
import { rollEncounter, spawnEnemy, rollIntent } from './enemies.js';
import { POTION_BY_ID } from './relics.js';
import { heroArt, enemyArt, icon } from './art.js';
import { sfx } from './audio.js';
import { $, el, wait, cardElement, floatNum, slashFx, shakeStage, statusChip, intentBadge, bindTips, toast } from './ui.js';

export let activeBattle = null;
const HERO_POS = { x: 196, y: 300 };
const ENEMY_SLOTS = { 1: [880], 2: [726, 1006], 3: [648, 880, 1112] };

export function startBattle(ctx) {
  const { run, kind } = ctx;
  const rng = run.rng;
  const battle = {
    ctx, run, kind, turn: 0, busy: false, over: false,
    enemies: rollEncounter(rng, run.floor, kind).map(id => spawnEnemy(rng, id, run.floor)),
    drawPile: rng.shuffle(run.deck.map(c => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 0, maxEnergy: run.relics.includes('crown_ash') ? 4 : 3,
    hero: { block: 0, strength: 0, thorns: 0, weak: 0, vuln: 0, poison: 0 },
    powers: { strPerTurn: 0, blockPerTurn: 0, poisonAmp: 0, healPerTurn: 0 },
    cardsThisTurn: 0, cardsThisCombat: 0, selected: -1, selectedPotion: -1,
  };
  activeBattle = battle;

  // Opening relic effects.
  if (run.relics.includes('iron_acorn')) battle.hero.block += 10;
  if (run.relics.includes('war_drum')) battle.hero.strength += 1;
  if (run.relics.includes('thorn_crown')) battle.hero.thorns += 3;
  if (run.relics.includes('venom_vial')) battle.enemies.forEach(e => e.poison += 3);
  battle.enemies.forEach(e => { e.intent = rollIntent(rng, e); });

  if (ctx.preset) { ctx.preset(battle); renderAll(battle); return battle; }
  renderAll(battle);
  (async () => {
    banner(kind === 'boss' ? 'THE ASHEN KING' : kind === 'elite' ? 'ELITE ENEMY' : `FLOOR ${run.floor}`);
    await wait(650);
    await startPlayerTurn(battle, true);
  })();
  return battle;
}

function banner(text) {
  const b = el('div', 'turnbanner show', text);
  $('#fx').appendChild(b);
  setTimeout(() => b.remove(), 1250);
}
function enemyPos(battle, e) {
  const alive = battle.enemies.filter(x => !x.dead);
  const idx = alive.indexOf(e);
  const slots = ENEMY_SLOTS[Math.min(3, alive.length)] || ENEMY_SLOTS[1];
  return { x: slots[Math.min(idx, slots.length - 1)], y: 292 };
}

// ---------- rendering ----------
function renderAll(battle) { renderArena(battle); renderHand(battle); battle.ctx.renderTopbar(); bindTips(); }

function combatantHtml(battle, e) {
  const pos = enemyPos(battle, e);
  const hpPct = Math.max(0, (e.hp / e.maxHp) * 100);
  const targetable = (battle.selected >= 0 || battle.selectedPotion >= 0) && !e.dead && !battle.busy;
  return `<div class="combatant ${e.dead ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-uid="${e.uid}"
      style="left:${pos.x - 125}px; top:118px; ${e.def.id === 'ashking' ? 'transform:scale(1.14); transform-origin:50% 100%;' : ''}">
    ${e.dead ? '' : intentBadge(e)}
    <div class="sprite">${enemyArt(e.art)}</div>
    <div class="shadow"></div>
    <div class="nameplate">
      <div class="cname2">${e.name}</div>
      <div class="hpwrap">
        ${e.block > 0 ? `<span class="blockbadge">${icon('shield', '#fff')}${e.block}</span>` : ''}
        <div class="hpbar"><i style="width:${hpPct}%"></i></div>
        <span class="hpnum">${Math.max(0, e.hp)}/${e.maxHp}</span>
      </div>
      <div class="statusrow">
        ${statusChip('poison', e.poison)}${statusChip('weak', e.weak)}${statusChip('vulnerable', e.vuln)}
        ${statusChip('strength', e.strength)}${statusChip('thorns', e.thorns)}
      </div>
    </div>
  </div>`;
}

function renderArena(battle) {
  const { run, hero } = battle;
  const screen = $('#screen');
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  screen.innerHTML = `<div class="battle">
    <div class="arenafloor"></div>
    <div class="combatant hero" data-uid="hero" style="left:71px; top:118px;">
      <div class="sprite">${heroArt()}</div>
      <div class="shadow"></div>
      <div class="nameplate">
        <div class="cname2">Lantern-Bearer</div>
        <div class="hpwrap">
          ${hero.block > 0 ? `<span class="blockbadge">${icon('shield', '#fff')}${hero.block}</span>` : ''}
          <div class="hpbar"><i style="width:${hpPct}%"></i></div>
          <span class="hpnum">${Math.max(0, run.hp)}/${run.maxHp}</span>
        </div>
        <div class="statusrow">
          ${statusChip('poison', hero.poison)}${statusChip('weak', hero.weak)}${statusChip('vulnerable', hero.vuln)}
          ${statusChip('strength', hero.strength)}${statusChip('thorns', hero.thorns)}
          ${battle.powers.strPerTurn ? statusChip('strength', 0) : ''}
        </div>
      </div>
    </div>
    ${battle.enemies.map(e => combatantHtml(battle, e)).join('')}
    ${battle.selected >= 0 || battle.selectedPotion >= 0 ? '<div class="targethint">Choose a target — right-click or Esc to cancel</div>' : ''}
  </div>`;
  screen.querySelectorAll('.combatant[data-uid]').forEach(node => {
    if (node.dataset.uid === 'hero') return;
    node.addEventListener('click', () => {
      const e = battle.enemies.find(x => x.uid === node.dataset.uid);
      if (e && !e.dead) onEnemyClicked(battle, e);
    });
  });
}

function effectiveCost(battle, inst) {
  if (battle.run.relics.includes('swift_boots') && battle.cardsThisCombat === 0) return 0;
  return cardCost(inst);
}

function renderHand(battle) {
  const zone = $('#handzone');
  zone.innerHTML = '';
  const energy = el('div', 'energyorb',
    `<div class="orb"></div><div class="enum">${battle.energy}/${battle.maxEnergy}</div><div class="elabel">Energy</div>`);
  energy.dataset.tip = 'Energy|Spend Energy to play cards. It refills every turn.';
  zone.appendChild(energy);

  const mkPile = (cls, label, count, ic, tip) => {
    const p = el('div', `pile ${cls}`, `<div class="stack">${icon(ic, '#c8d2ea')}<span class="pnum">${count}</span></div><div class="plabel">${label}</div>`);
    p.dataset.tip = tip;
    p.addEventListener('click', () => battle.ctx.viewPile(cls, cls === 'draw' ? battle.drawPile : cls === 'discard' ? battle.discard : battle.exhaust));
    zone.appendChild(p);
  };
  mkPile('draw', 'Draw', battle.drawPile.length, 'cards', 'Draw pile|Cards you will draw. Click to inspect (shuffled order hidden).');
  if (battle.exhaust.length) mkPile('exhaust', 'Exhaust', battle.exhaust.length, 'flame', 'Exhaust pile|Gone for this combat.');
  mkPile('discard', 'Discard', battle.discard.length, 'cards', 'Discard pile|Played and discarded cards. Click to inspect.');

  const end = el('div', 'endturn', `<button ${battle.busy || battle.over ? 'disabled' : ''}>End Turn ▸</button>`);
  end.querySelector('button').addEventListener('click', () => endTurn(battle));
  zone.appendChild(end);

  const hand = el('div', 'hand');
  battle.hand.forEach((inst, i) => {
    const cost = effectiveCost(battle, inst);
    const card = cardElement(inst, {
      fan: i, fanCount: battle.hand.length,
      unaffordable: cost > battle.energy,
      selected: battle.selected === i,
      onClick: () => onCardClicked(battle, i),
    });
    if (battle.run.relics.includes('swift_boots') && battle.cardsThisCombat === 0) {
      card.querySelector('.cost').textContent = '0';
    }
    hand.appendChild(card);
  });
  zone.appendChild(hand);
}

// ---------- interaction ----------
function onCardClicked(battle, idx) {
  if (battle.busy || battle.over) return;
  const inst = battle.hand[idx];
  if (!inst) return;
  if (effectiveCost(battle, inst) > battle.energy) { toast('Not enough Energy'); return; }
  battle.selectedPotion = -1;
  if (needsTarget(inst) && battle.enemies.filter(e => !e.dead).length > 1) {
    battle.selected = battle.selected === idx ? -1 : idx;
    sfx.card(); renderAll(battle);
    return;
  }
  const target = battle.enemies.find(e => !e.dead);
  playCard(battle, idx, needsTarget(inst) ? target : null);
}
function onEnemyClicked(battle, enemy) {
  if (battle.busy || battle.over) return;
  if (battle.selectedPotion >= 0) { usePotion(battle, battle.selectedPotion, enemy); return; }
  if (battle.selected >= 0) {
    const idx = battle.selected;
    battle.selected = -1;
    playCard(battle, idx, enemy);
  }
}
export function battleKey(battle, key) {
  if (!battle || battle.over) return false;
  if (key === 'Escape') { battle.selected = -1; battle.selectedPotion = -1; renderAll(battle); return true; }
  if (battle.busy) return false;
  if (key === ' ' || key.toLowerCase() === 'e') { endTurn(battle); return true; }
  const n = parseInt(key, 10);
  // A selected targeted card confirms on the first living enemy with Enter,
  // or by pressing its number again — keyboard-only play never gets stuck.
  if (battle.selected >= 0 && (key === 'Enter' || n - 1 === battle.selected)) {
    const idx = battle.selected;
    battle.selected = -1;
    playCard(battle, idx, battle.enemies.find(e => !e.dead));
    return true;
  }
  if (n >= 1 && n <= battle.hand.length) { onCardClicked(battle, n - 1); return true; }
  return false;
}
export function cancelSelection(battle) {
  if (battle && (battle.selected >= 0 || battle.selectedPotion >= 0)) {
    battle.selected = -1; battle.selectedPotion = -1; renderAll(battle); return true;
  }
  return false;
}

// ---------- damage & healing ----------
function flash(battle, uid) {
  const node = $(`.combatant[data-uid="${uid}"]`);
  if (node) { node.classList.remove('hitflash'); void node.offsetWidth; node.classList.add('hitflash'); }
}
function lunge(uid) {
  const node = $(`.combatant[data-uid="${uid}"]`);
  if (node) { node.classList.remove('lunge'); void node.offsetWidth; node.classList.add('lunge'); }
}

async function damageEnemy(battle, e, raw, opts = {}) {
  if (e.dead) return 0;
  let dmg = raw;
  if (!opts.ignoreVuln && e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  const dealt = dmg - blocked;
  e.hp -= dealt;
  battle.run.stats.damageDealt += dealt;
  const pos = enemyPos(battle, e);
  slashFx(pos.x, pos.y, opts.slash || '#ffe9bb');
  floatNum(pos.x + (Math.random() * 50 - 25), pos.y - 96, dealt > 0 ? `-${dealt}` : 'Blocked',
    dealt >= 18 ? 'bigdmg' : dealt > 0 ? 'dmg' : 'block');
  if (blocked > 0 && dealt > 0) floatNum(pos.x - 56, pos.y - 60, `⛨${blocked}`, 'block', 19);
  flash(battle, e.uid);
  sfx.hit(dealt >= 18);
  if (dealt >= 20) shakeStage();
  if (e.hp <= 0 && !e.dead) {
    e.dead = true; battle.run.stats.kills++;
    floatNum(pos.x, pos.y - 140, 'SLAIN', 'bigdmg', 26);
    sfx.death();
  }
  renderAll(battle);
  await wait(300);
  return dealt;
}

async function damageHero(battle, raw, attacker = null) {
  const { run, hero } = battle;
  let dmg = raw;
  if (hero.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(hero.block, dmg);
  hero.block -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  floatNum(HERO_POS.x + (Math.random() * 40 - 20), HERO_POS.y - 110,
    dealt > 0 ? `-${dealt}` : 'Blocked', dealt > 0 ? 'hero' : 'block');
  if (blocked > 0 && dealt > 0) floatNum(HERO_POS.x + 62, HERO_POS.y - 74, `⛨${blocked}`, 'block', 19);
  flash(battle, 'hero');
  if (dealt > 0) { sfx.hurt(); if (dealt >= 16) shakeStage(); } else sfx.block();
  renderAll(battle);
  if (attacker && hero.thorns > 0 && !attacker.dead && raw > 0) {
    await wait(160);
    await damageEnemy(battle, attacker, hero.thorns, { ignoreVuln: true, slash: '#3fd0c9' });
  }
  if (run.hp <= 0 && !battle.over) {
    if (run.relics.includes('phoenix_feather') && !run.featherUsed) {
      run.featherUsed = true;
      run.hp = Math.ceil(run.maxHp * 0.3);
      banner('THE PHOENIX STIRS');
      floatNum(HERO_POS.x, HERO_POS.y - 150, `+${run.hp} HP`, 'heal', 30);
      sfx.heal(); renderAll(battle);
      await wait(700);
    } else {
      battle.over = true;
      await wait(650);
      activeBattle = null;
      battle.ctx.onLose();
    }
  }
  await wait(220);
}

function healHero(battle, amount) {
  const { run } = battle;
  const healed = Math.min(amount, run.maxHp - run.hp);
  run.hp += healed;
  if (healed > 0) { floatNum(HERO_POS.x, HERO_POS.y - 120, `+${healed}`, 'heal'); sfx.heal(); }
  renderAll(battle);
  return healed;
}
function gainBlock(battle, amount) {
  battle.hero.block += amount;
  floatNum(HERO_POS.x + 66, HERO_POS.y - 96, `⛨ +${amount}`, 'block', 24);
  sfx.block(); renderAll(battle);
}
function drawCards(battle, count) {
  const rng = battle.run.rng;
  for (let i = 0; i < count; i++) {
    if (battle.hand.length >= 10) break;
    if (!battle.drawPile.length) {
      if (!battle.discard.length) break;
      battle.drawPile = rng.shuffle(battle.discard);
      battle.discard = [];
    }
    battle.hand.push(battle.drawPile.pop());
  }
  sfx.draw();
}

// ---------- playing cards ----------
async function playCard(battle, idx, target) {
  const inst = battle.hand[idx];
  if (!inst || battle.busy || battle.over) return;
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  const cost = effectiveCost(battle, inst);
  if (cost > battle.energy) { toast('Not enough Energy'); return; }
  battle.busy = true;
  battle.selected = -1;
  battle.hand.splice(idx, 1);
  battle.energy -= cost;
  battle.cardsThisTurn++; battle.cardsThisCombat++;
  battle.run.stats.cardsPlayed++;
  if (battle.run.relics.includes('greedy_idol')) { battle.run.gold++; battle.run.stats.goldEarned++; }
  sfx.card();
  renderAll(battle);
  await wait(180);

  const alive = () => battle.enemies.filter(e => !e.dead);
  const targets = fx.aoe ? alive() : (target && !target.dead ? [target] : []);
  const hero = battle.hero;

  if (fx.self) { battle.run.hp -= fx.self; floatNum(HERO_POS.x, HERO_POS.y - 110, `-${fx.self}`, 'hero'); renderAll(battle); }
  if (fx.energy) { battle.energy += fx.energy; floatNum(HERO_POS.x + 120, 640, `+${fx.energy} Energy`, 'gold', 24); }
  if (fx.strength) { hero.strength += fx.strength; floatNum(HERO_POS.x, HERO_POS.y - 130, `+${fx.strength} Strength`, 'buff', 24); sfx.power(); }
  if (fx.thorns) { hero.thorns += fx.thorns; floatNum(HERO_POS.x, HERO_POS.y - 130, `+${fx.thorns} Thorns`, 'buff', 24); }
  if (fx.block) gainBlock(battle, fx.block);
  if (fx.heal) healHero(battle, fx.heal);
  if (fx.gold) { battle.run.gold += fx.gold; battle.run.stats.goldEarned += fx.gold; floatNum(HERO_POS.x, HERO_POS.y - 140, `+${fx.gold} Gold`, 'gold', 26); sfx.coin(); }
  if (fx.power) {
    Object.assign(battle.powers, Object.fromEntries(
      Object.entries(fx.power).map(([k, v]) => [k, (battle.powers[k] || 0) + v])));
    floatNum(HERO_POS.x, HERO_POS.y - 150, def.name + '!', 'buff', 27);
    sfx.power();
    if (battle.run.relics.includes('blood_chalice')) healHero(battle, 2);
  }

  if (fx.doublePoison && targets[0]) {
    const e = targets[0];
    e.poison = e.poison * 2;
    const pos = enemyPos(battle, e);
    floatNum(pos.x, pos.y - 110, `Poison ${e.poison}!`, 'poison', 27);
    sfx.poison(); renderAll(battle); await wait(320);
  }
  for (const e of targets) {
    if (fx.poison) {
      const amt = fx.poison + battle.powers.poisonAmp;
      e.poison += amt;
      const pos = enemyPos(battle, e);
      floatNum(pos.x, pos.y - 104, `+${amt} Poison`, 'poison', 23);
      sfx.poison();
    }
    if (fx.weak) { e.weak += fx.weak; const p = enemyPos(battle, e); floatNum(p.x, p.y - 104, `Weak ${e.weak}`, 'buff', 22); }
    if (fx.vuln) { e.vuln += fx.vuln; const p = enemyPos(battle, e); floatNum(p.x, p.y - 104, `Vulnerable ${e.vuln}`, 'buff', 22); }
  }
  if (targets.length && (fx.poison || fx.weak || fx.vuln)) { renderAll(battle); await wait(300); }

  if (fx.dmg) {
    lunge('hero');
    let perHit = fx.dmg + hero.strength;
    if (fx.dmgFromBlock) perHit = fx.dmg + hero.block;
    if (fx.firstBonus && battle.cardsThisTurn === 1) perHit += fx.firstBonus;
    if (fx.spendAll) {
      const spent = battle.energy;
      battle.energy = 0;
      perHit = fx.dmg * Math.max(1, spent) + hero.strength;
      if (spent === 0) toast('No Energy to spend — minimal whirl!');
    }
    if (hero.weak > 0) perHit = Math.floor(perHit * 0.75);
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const e of targets) {
        if (e.dead) continue;
        let dmg = perHit;
        if (fx.executeBonus && e.hp < e.maxHp / 2) dmg += fx.executeBonus;
        const wasAlive = !e.dead;
        await damageEnemy(battle, e, dmg);
        if (wasAlive && e.dead && (fx.killGold || fx.killHeal)) {
          if (fx.killGold) { battle.run.gold += fx.killGold; battle.run.stats.goldEarned += fx.killGold; floatNum(HERO_POS.x, HERO_POS.y - 140, `+${fx.killGold} Gold`, 'gold', 25); sfx.coin(); }
          if (fx.killHeal) healHero(battle, fx.killHeal);
        }
      }
      if (h < hits - 1) await wait(140);
    }
  }
  if (fx.draw) { drawCards(battle, fx.draw); renderAll(battle); await wait(200); }

  if (def.type === 'power') { /* powers stay in play, card leaves the deck cycle */ }
  else if (fx.exhaust) battle.exhaust.push(inst);
  else battle.discard.push(inst);

  battle.busy = false;
  renderAll(battle);
  await checkWin(battle);
}

async function checkWin(battle) {
  if (battle.over) return;
  if (battle.enemies.every(e => e.dead)) {
    battle.over = true;
    if (battle.run.relics.includes('ember_heart')) healHero(battle, 6);
    banner('VICTORY');
    sfx.victory();
    await wait(950);
    activeBattle = null;
    battle.ctx.onWin(battle.kind);
  }
}

// ---------- potions ----------
export function clickPotion(battle, idx) {
  if (!battle || battle.busy || battle.over) return;
  const id = battle.run.potions[idx];
  if (!id) return;
  const def = POTION_BY_ID[id];
  if (def.fx.target && battle.enemies.filter(e => !e.dead).length > 1) {
    battle.selectedPotion = battle.selectedPotion === idx ? -1 : idx;
    battle.selected = -1;
    renderAll(battle);
  } else {
    usePotion(battle, idx, battle.enemies.find(e => !e.dead));
  }
}
async function usePotion(battle, idx, target) {
  const id = battle.run.potions[idx];
  if (!id || battle.busy) return;
  const def = POTION_BY_ID[id];
  battle.run.potions[idx] = null;
  battle.selectedPotion = -1;
  battle.busy = true;
  toast(def.name);
  const fx = def.fx;
  if (fx.dmg && target) await damageEnemy(battle, target, fx.dmg, { slash: '#ffb37a' });
  if (fx.poison && target) {
    target.poison += fx.poison;
    const p = enemyPos(battle, target);
    floatNum(p.x, p.y - 104, `+${fx.poison} Poison`, 'poison', 24);
    sfx.poison(); renderAll(battle); await wait(300);
  }
  if (fx.block) gainBlock(battle, fx.block);
  if (fx.energy) { battle.energy += fx.energy; floatNum(HERO_POS.x + 120, 640, `+${fx.energy} Energy`, 'gold', 24); renderAll(battle); }
  if (fx.heal) healHero(battle, fx.heal);
  if (fx.strength) { battle.hero.strength += fx.strength; floatNum(HERO_POS.x, HERO_POS.y - 130, `+${fx.strength} Strength`, 'buff', 24); sfx.power(); renderAll(battle); }
  battle.busy = false;
  renderAll(battle);
  await checkWin(battle);
}

// ---------- turn flow ----------
async function startPlayerTurn(battle, first = false) {
  if (battle.over) return;
  battle.turn++;
  battle.cardsThisTurn = 0;
  battle.selected = -1;
  const hero = battle.hero;
  if (!first) hero.block = 0;
  battle.energy = battle.maxEnergy;
  if (battle.powers.strPerTurn) hero.strength += battle.powers.strPerTurn;
  if (battle.powers.blockPerTurn) hero.block += battle.powers.blockPerTurn;
  if (battle.powers.healPerTurn) healHero(battle, battle.powers.healPerTurn);
  if (hero.poison > 0) {
    battle.run.hp -= hero.poison;
    floatNum(HERO_POS.x, HERO_POS.y - 110, `-${hero.poison} Poison`, 'poison', 25);
    hero.poison--;
    sfx.poison(); renderAll(battle);
    await wait(420);
    if (battle.run.hp <= 0) { await damageHero(battle, 0); if (battle.over) return; }
  }
  let draw = 5;
  if (first && battle.run.relics.includes('lantern_dawn')) draw += 1;
  drawCards(battle, draw);
  if (!first) { banner('YOUR TURN'); sfx.turn(); }
  renderAll(battle);
}

async function endTurn(battle) {
  if (battle.busy || battle.over) return;
  battle.busy = true;
  battle.selected = -1; battle.selectedPotion = -1;
  battle.discard.push(...battle.hand);
  battle.hand = [];
  // Hero debuffs tick down at the end of the hero's turn.
  if (battle.hero.weak > 0) battle.hero.weak--;
  if (battle.hero.vuln > 0) battle.hero.vuln--;
  renderAll(battle);
  banner('ENEMY TURN');
  await wait(620);

  for (const e of battle.enemies) {
    if (battle.over) return;
    if (e.dead) continue;
    e.block = 0;
    if (e.poison > 0) {
      const tick = e.poison;
      e.poison--;
      const pos = enemyPos(battle, e);
      floatNum(pos.x, pos.y - 110, `-${tick} Poison`, 'poison', 26);
      sfx.poison();
      e.hp -= tick;
      battle.run.stats.damageDealt += tick;
      if (e.hp <= 0) { e.dead = true; battle.run.stats.kills++; floatNum(pos.x, pos.y - 146, 'SLAIN', 'bigdmg', 26); sfx.death(); }
      flash(battle, e.uid);
      renderAll(battle);
      await wait(480);
      if (e.dead) { await checkWin(battle); if (battle.over) return; continue; }
    }
    await enemyAct(battle, e);
    if (battle.over) return;
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
    e.turnsAlive++;
    e.sameKindStreak = e.intent && e.intent.kind === e.lastKind ? e.sameKindStreak + 1 : 1;
    e.lastKind = e.intent ? e.intent.kind : null;
    if (!e.dead) e.intent = rollIntent(battle.run.rng, e);
    renderAll(battle);
    await wait(260);
  }
  battle.busy = false;
  await startPlayerTurn(battle);
}

async function enemyAct(battle, e) {
  const m = e.intent;
  if (!m || e.dead) return;
  const pos = enemyPos(battle, e);
  const hero = battle.hero;
  if (m.kind === 'attack') {
    let dmg = Math.round(m.dmg * e.dmgScale) + e.strength;
    if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
    dmg = Math.max(0, dmg);
    const hits = m.hits || 1;
    for (let h = 0; h < hits; h++) {
      lunge(e.uid);
      await wait(240);
      await damageHero(battle, dmg, e);
      if (battle.over || e.dead) return;
      await wait(160);
    }
  } else if (m.kind === 'block') {
    e.block += m.block;
    if (m.strength) e.strength += m.strength;
    floatNum(pos.x, pos.y - 110, `⛨ +${m.block}`, 'block', 24);
    sfx.block(); renderAll(battle); await wait(420);
  } else if (m.kind === 'buff') {
    if (m.strength) e.strength += m.strength;
    if (m.thorns) e.thorns += m.thorns;
    if (m.block) e.block += m.block;
    floatNum(pos.x, pos.y - 110, m.label + '!', 'buff', 25);
    sfx.power(); renderAll(battle); await wait(460);
  } else if (m.kind === 'debuff') {
    if (m.weak) hero.weak += m.weak;
    if (m.vuln) hero.vuln += m.vuln;
    floatNum(HERO_POS.x, HERO_POS.y - 120, m.label + '!', 'buff', 25);
    sfx.poison(); renderAll(battle); await wait(460);
  } else if (m.kind === 'poison') {
    hero.poison += m.poison;
    floatNum(HERO_POS.x, HERO_POS.y - 120, `+${m.poison} Poison`, 'poison', 25);
    sfx.poison(); renderAll(battle); await wait(460);
  } else if (m.kind === 'heal') {
    e.hp = Math.min(e.maxHp, e.hp + m.heal);
    floatNum(pos.x, pos.y - 110, `+${m.heal}`, 'heal', 25);
    sfx.heal(); renderAll(battle); await wait(420);
  } else if (m.kind === 'summon') {
    if (battle.enemies.filter(x => !x.dead).length < 3) {
      const imp = spawnEnemy(battle.run.rng, 'imp', battle.run.floor);
      imp.intent = rollIntent(battle.run.rng, imp);
      battle.enemies.push(imp);
      floatNum(pos.x, pos.y - 120, 'RISE, MY COURT!', 'buff', 26);
    } else {
      e.strength += 2;
      floatNum(pos.x, pos.y - 110, '+2 Strength', 'buff', 24);
    }
    sfx.power(); renderAll(battle); await wait(560);
  } else if (m.kind === 'charge') {
    e.charged = true;
    floatNum(pos.x, pos.y - 120, '⚠ ' + m.label, 'bigdmg', 25);
    sfx.power(); shakeStage(); renderAll(battle); await wait(560);
  }
}
