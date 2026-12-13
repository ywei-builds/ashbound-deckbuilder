// main.js — ASHBOUND run flow: title and deck choice, the branching map,
// rewards, shop, rest sites, events, treasure, victory/defeat, overlays
// (deck viewer, card picker, help), the top bar and screenshot setups.

import { makeRng, seedFromUrl } from './rng.js';
import { ARCHETYPES, CARD_BY_ID, rollRewardCards } from './cards.js';
import { RELIC_BY_ID, POTION_BY_ID, POTIONS, rollRelic, potionSvg } from './relics.js';
import { generateMap, availableNodes, nodeById, nodePos, FLOORS } from './map.js';
import { backdrop, deckSigil, icon } from './art.js';
import { sfx, startAmbience, setMuted, isMuted } from './audio.js';
import { $, el, cardElement, toast, bindTips, wait } from './ui.js';
import { startBattle, activeBattle, battleKey, clickPotion, cancelSelection } from './battle.js';
import { spawnEnemy } from './enemies.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
if (SHOT) window.__ashFast = true;

let run = null;
let screenName = 'title';

// ---------- stage fitting & ember particles ----------
function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  $('#stage').style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);

function startEmbers() {
  const canvas = $('#embers'), ctx = canvas.getContext('2d');
  const motes = Array.from({ length: 70 }, () => ({
    x: Math.random() * 1280, y: Math.random() * 800,
    r: Math.random() * 2.2 + 0.6, vy: -(Math.random() * 0.55 + 0.18),
    vx: Math.random() * 0.3 - 0.05, a: Math.random() * 0.55 + 0.15, ph: Math.random() * 6.28,
  }));
  let t = 0;
  const frame = () => {
    t += 0.016;
    ctx.clearRect(0, 0, 1280, 800);
    for (const m of motes) {
      m.y += m.vy; m.x += m.vx + Math.sin(t * 1.4 + m.ph) * 0.22;
      if (m.y < -6) { m.y = 806; m.x = Math.random() * 1280; }
      if (m.x > 1286) m.x = -6;
      const tw = 0.65 + 0.35 * Math.sin(t * 3 + m.ph);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, 6.29);
      ctx.fillStyle = `rgba(255,${150 + Math.floor(60 * tw)},80,${(m.a * tw).toFixed(3)})`;
      ctx.shadowColor = 'rgba(255,140,60,.9)'; ctx.shadowBlur = 7;
      ctx.fill(); ctx.shadowBlur = 0;
    }
    if (!SHOT) requestAnimationFrame(frame);
  };
  frame();
}

// ---------- run state ----------
function newRun(archetypeId, seed) {
  const rng = makeRng(seed);
  const arch = ARCHETYPES.find(a => a.id === archetypeId);
  return {
    seed, rng, archetype: arch, hp: 75, maxHp: 75, gold: 99,
    deck: arch.deck.map(id => ({ id, up: false })),
    relics: [arch.relic], potions: [null, null, null],
    map: generateMap(rng), currentNodeId: null, floor: 0,
    removeCost: 75, featherUsed: false,
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0, rooms: 0 },
  };
}
function score() {
  return run.floor * 100 + run.stats.kills * 15 + run.gold + Math.max(0, run.hp) * 2 +
    run.deck.length * 5 + run.relics.length * 40;
}
function setBackdrop(mood) { $('#backdrop').innerHTML = backdrop(mood); }

// ---------- top bar ----------
function renderTopbar() {
  const bar = $('#topbar');
  if (!run) { bar.innerHTML = ''; return; }
  const hpPct = Math.max(0, (run.hp / run.maxHp) * 100);
  bar.innerHTML = `
    <span class="brand">ASHBOUND</span>
    <span class="stat"><span class="ic">${icon('heart', '#ff6b7a')}</span>
      <span class="hpbar"><i style="width:${hpPct}%"></i></span>${Math.max(0, run.hp)}/${run.maxHp}</span>
    <span class="stat"><span class="ic">${icon('coin', '#e8b34b')}</span>${run.gold}</span>
    <span class="stat"><small>FLOOR</small>${Math.max(1, run.floor)}/${FLOORS}</span>
    <span class="relicrow">${run.relics.map(id => {
      const r = RELIC_BY_ID[id];
      return `<span class="relic" data-tip="${r.name}|${r.text}">${icon(r.icon, '#ffe1a0')}</span>`;
    }).join('')}</span>
    <span class="relicrow">${run.potions.map((id, i) => id
      ? `<span class="potion" data-potion="${i}" data-tip="${POTION_BY_ID[id].name}|${POTION_BY_ID[id].text} Click to use in combat.">${potionSvg(POTION_BY_ID[id].color)}</span>`
      : '<span class="potion empty">' + potionSvg('#565e85') + '</span>').join('')}</span>
    <span class="topbtn">
      <button class="chipbtn" id="deckbtn">${icon('cards', '#ffe1a0')} Deck ${run.deck.length}</button>
      <button class="chipbtn" id="helpbtn">? Help</button>
      <button class="chipbtn" id="mutebtn">${isMuted() ? '♪ Off' : '♪ On'}</button>
    </span>`;
  bar.querySelectorAll('[data-potion]').forEach(node => {
    node.addEventListener('click', () => {
      if (activeBattle) clickPotion(activeBattle, Number(node.dataset.potion));
      else toast('Potions are for combat');
    });
  });
  $('#deckbtn').addEventListener('click', () => viewCards('Your Deck', `${run.deck.length} cards · ${run.archetype.name}`, sortedDeck(run.deck)));
  $('#helpbtn').addEventListener('click', showHelp);
  $('#mutebtn').addEventListener('click', () => { setMuted(!isMuted()); renderTopbar(); });
  bindTips(bar);
}
function sortedDeck(deck) {
  const order = { attack: 0, skill: 1, power: 2 };
  return [...deck].sort((a, b) =>
    order[CARD_BY_ID[a.id].type] - order[CARD_BY_ID[b.id].type] ||
    CARD_BY_ID[a.id].name.localeCompare(CARD_BY_ID[b.id].name));
}

// ---------- overlays ----------
function openSheet(html) {
  const overlay = $('#overlay');
  overlay.innerHTML = `<div class="sheet panel">${html}</div>`;
  overlay.classList.add('open');
  overlay.onclick = (e) => { if (e.target === overlay) closeSheet(); };
  bindTips(overlay);
  return overlay;
}
function closeSheet() { $('#overlay').classList.remove('open'); $('#overlay').innerHTML = ''; }

function viewCards(title, sub, cards) {
  const overlay = openSheet(`<h3>${title}</h3><div class="sub">${sub}</div>
    <div class="grid"></div><div class="foot"><button class="ghostbtn" id="closebtn">Close</button></div>`);
  const grid = overlay.querySelector('.grid');
  cards.forEach(inst => grid.appendChild(cardElement(inst)));
  overlay.querySelector('#closebtn').addEventListener('click', closeSheet);
}

// Pick one card from a list (upgrade / remove). onPick(index into originals).
function pickCard(title, sub, entries, onPick) {
  const overlay = openSheet(`<h3>${title}</h3><div class="sub">${sub}</div>
    <div class="grid"></div><div class="foot"><button class="ghostbtn" id="cancelbtn">Cancel</button></div>`);
  const grid = overlay.querySelector('.grid');
  entries.forEach(({ inst, index }) => {
    grid.appendChild(cardElement(inst, { onClick: () => { closeSheet(); onPick(index); } }));
  });
  overlay.querySelector('#cancelbtn').addEventListener('click', closeSheet);
}

function showHelp() {
  const overlay = openSheet(`<h3>How to Play</h3><div class="sub">Climb 12 floors. Kill the Ashen King. Keep the lantern lit.</div>
  <div class="helpcols">
    <div><h4>Combat</h4><ul>
      <li>Each turn: <b>3 Energy</b>, draw <b>5 cards</b>. Block vanishes at the start of your turn.</li>
      <li>Click a card to play it. Targeted cards then ask for an enemy — or press <kbd>1</kbd>–<kbd>9</kbd>.</li>
      <li><kbd>Space</kbd> ends your turn. The badge over each enemy is its <b>intent</b> — plan around it.</li>
      <li><b>Poison</b> ticks every turn, <b>Weak</b> cuts attack damage, <b>Vulnerable</b> amplifies it, <b>Thorns</b> bites attackers.</li>
    </ul></div>
    <div><h4>The Road</h4><ul>
      <li>Pick a glowing room on the map. Swords fight, horns are <b>elites</b> (better loot, worse manners).</li>
      <li>After combat, draft <b>1 of 3 cards</b> — or skip and keep your deck lean.</li>
      <li>Campfires heal or <b>upgrade</b> a card. Shops sell cards, relics, potions and card removal.</li>
      <li>Relics bend the rules. Potions are one-shot saves — click them in combat.</li>
    </ul></div>
  </div>
  <div class="foot"><button class="bigbtn" id="closebtn">To the Road</button></div>`);
  overlay.querySelector('#closebtn').addEventListener('click', closeSheet);
}

// ---------- title ----------
function showTitle() {
  screenName = 'title';
  run = null;
  setBackdrop('dusk');
  renderTopbar();
  $('#handzone').innerHTML = '';
  const seed = seedFromUrl();
  $('#screen').innerHTML = `<div class="titlewrap">
    <h1 class="title">ASHBOUND</h1>
    <div class="subtitle">A roguelike deckbuilder · 12 floors · one lantern</div>
    <div class="rule"></div>
    <div class="deckchoices">${ARCHETYPES.map(a => `
      <div class="deckchoice panel" data-arch="${a.id}">
        <div class="sigil">${deckSigil(a.id)}</div>
        <h3>${a.name}</h3><div class="arche">${a.arche}</div>
        <p>${a.blurb}</p>
        <div class="mini">${[...new Set(a.deck)].map(id => `<span>${CARD_BY_ID[id].name} ×${a.deck.filter(x => x === id).length}</span>`).join('')}</div>
        <div class="mini"><span>Relic: ${RELIC_BY_ID[a.relic].name}</span></div>
      </div>`).join('')}
    </div>
    <div class="titlefoot">
      <span class="seedline">Choose a deck to begin · seed ${seed}</span>
      <button class="ghostbtn" id="titlehelp">How to Play</button>
    </div>
  </div>`;
  document.querySelectorAll('[data-arch]').forEach(node => {
    node.addEventListener('click', () => {
      sfx.click(); startAmbience();
      run = newRun(node.dataset.arch, seed);
      showMap();
    });
  });
  $('#titlehelp').addEventListener('click', showHelp);
}

// ---------- map ----------
const NODE_META = {
  battle: ['sword', '#ff9d9d', 'Battle', 'A fight for gold and a card draft.'],
  elite: ['horns', '#ff6b7a', 'Elite', 'A deadly foe guarding a relic.'],
  event: ['question', '#cdb2ff', 'Mystery', 'Something strange on the road.'],
  shop: ['bag', '#ffe1a0', 'Merchant', 'Cards, relics, potions, removal.'],
  rest: ['campfire', '#3fd0c9', 'Campfire', 'Heal, or upgrade a card.'],
  treasure: ['chest', '#ffd23e', 'Treasure', 'Untold riches, probably unguarded.'],
  boss: ['crown', '#ffe1a0', 'The Ashen King', 'End the run, one way or another.'],
};
function showMap() {
  screenName = 'map';
  setBackdrop('map');
  renderTopbar();
  $('#handzone').innerHTML = '';
  const available = new Set(availableNodes(run.map, run.currentNodeId).map(n => n.id));
  let edges = '';
  for (const row of run.map) for (const node of row) {
    const a = nodePos(node);
    for (const childId of node.children) {
      const b = nodePos(nodeById(run.map, childId));
      const lit = node.id === run.currentNodeId;
      edges += `<path d="M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - 14} ${b.x} ${b.y}"
        fill="none" stroke="${lit ? '#ffb37a' : 'rgba(200,190,230,.34)'}" stroke-width="${lit ? 3.4 : 2.2}"
        stroke-dasharray="${lit ? '0' : '5 6'}" stroke-linecap="round"/>`;
    }
  }
  const nodes = run.map.flat().map(node => {
    const pos = nodePos(node);
    const [ic, color, label, desc] = NODE_META[node.type];
    const cls = ['mapnode', node.type, node.done ? 'done' : '',
      node.id === run.currentNodeId ? 'current' : '',
      available.has(node.id) ? 'available' : ''].join(' ');
    return `<div class="${cls}" data-node="${node.id}" style="left:${pos.x}px; top:${pos.y}px"
      data-tip="${label} · Floor ${node.floor}|${desc}">${icon(ic, node.done ? '#8a90ad' : color)}</div>`;
  }).join('');
  $('#screen').innerHTML = `<div class="mapwrap">
    <div class="maphead"><h2>THE ASH ROAD</h2>
      <p>${run.currentNodeId ? 'Choose your next room — the King waits at the summit.' : 'Choose your first room. Every road ends at the Ashen King.'}</p></div>
    <div class="mapboard"><svg class="edges" viewBox="0 0 820 604">${edges}</svg>${nodes}</div>
    <div class="maplegend panel"><h4>LEGEND</h4>
      ${Object.entries(NODE_META).map(([k, [ic, color, label]]) =>
        `<div>${icon(ic, color)} ${label}</div>`).join('')}
    </div>
    <div class="floorlabel panel"><small>Floor</small><div class="big">${Math.max(1, run.floor)}</div><small>of ${FLOORS}</small></div>
  </div>`;
  bindTips($('#screen'));
  document.querySelectorAll('.mapnode.available').forEach(node => {
    node.addEventListener('click', () => enterNode(nodeById(run.map, node.dataset.node)));
  });
}

function enterNode(node) {
  sfx.click(); startAmbience();
  run.currentNodeId = node.id;
  run.floor = node.floor;
  node.done = true;
  run.stats.rooms++;
  renderTopbar();
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    setBackdrop(node.type === 'boss' ? 'boss' : 'dusk');
    screenName = 'battle';
    startBattle({
      run, kind: node.type, renderTopbar,
      viewPile: (cls, cards) => viewCards(
        cls === 'draw' ? 'Draw Pile' : cls === 'discard' ? 'Discard Pile' : 'Exhaust Pile',
        `${cards.length} cards${cls === 'draw' ? ' · order hidden' : ''}`,
        cls === 'draw' ? sortedDeck(cards) : cards),
      onWin: (kind) => kind === 'boss' ? showEnd(true) : showReward(kind),
      onLose: () => showEnd(false),
    });
  } else if (node.type === 'shop') showShop();
  else if (node.type === 'rest') showRest();
  else if (node.type === 'treasure') showTreasure();
  else showEvent();
}
function continueRoad() { showMap(); }

// ---------- reward ----------
function grantPotion() {
  const slot = run.potions.indexOf(null);
  if (slot < 0) return null;
  const id = run.rng.pick(POTIONS).id;
  run.potions[slot] = id;
  return id;
}
function showReward(kind) {
  screenName = 'reward';
  setBackdrop('dusk');
  $('#handzone').innerHTML = '';
  const elite = kind === 'elite';
  let gold = elite ? run.rng.int(30, 48) : run.rng.int(14, 27);
  if (run.relics.includes('coin_purse')) gold = Math.round(gold * 1.3);
  run.gold += gold; run.stats.goldEarned += gold;
  const relicId = elite ? rollRelic(run.rng, run.relics, 'elite') : null;
  if (relicId) run.relics.push(relicId);
  const potionId = run.rng.next() < 0.42 ? grantPotion() : null;
  const choices = rollRewardCards(run.rng, run.relics.includes('star_chart') ? 4 : 3, elite)
    .map(id => ({ id, up: elite && run.rng.next() < 0.3 }));
  renderTopbar();
  sfx.coin();
  $('#screen').innerHTML = `<div class="centerwrap">
    <div class="screenhead"><h2>${elite ? 'ELITE SLAIN' : 'VICTORY'}</h2>
      <p>The road provides. Draft a card for your deck — or keep it lean.</p></div>
    <div class="rewardloot">
      <span class="lootchip">${icon('coin', '#e8b34b')} +${gold} Gold</span>
      ${relicId ? `<span class="lootchip" data-tip="${RELIC_BY_ID[relicId].name}|${RELIC_BY_ID[relicId].text}">${icon(RELIC_BY_ID[relicId].icon, '#ffe1a0')} ${RELIC_BY_ID[relicId].name}</span>` : ''}
      ${potionId ? `<span class="lootchip">${potionSvg(POTION_BY_ID[potionId].color)} ${POTION_BY_ID[potionId].name}</span>` : ''}
    </div>
    <div class="cardrow pickrow" id="pickrow"></div>
    <div class="skiprow"><button class="ghostbtn" id="skipbtn">Skip — keep the deck lean</button></div>
  </div>`;
  const row = $('#pickrow');
  choices.forEach(inst => row.appendChild(cardElement(inst, {
    onClick: () => {
      run.deck.push(inst);
      toast(`${CARD_BY_ID[inst.id].name} added to your deck`);
      sfx.card();
      continueRoad();
    },
  })));
  $('#skipbtn').addEventListener('click', () => { sfx.click(); continueRoad(); });
  bindTips($('#screen'));
}

// ---------- treasure ----------
function showTreasure() {
  screenName = 'treasure';
  setBackdrop('dusk');
  $('#handzone').innerHTML = '';
  const gold = run.rng.int(55, 95);
  const relicId = rollRelic(run.rng, run.relics);
  run.gold += gold; run.stats.goldEarned += gold;
  if (relicId) run.relics.push(relicId);
  renderTopbar(); sfx.coin();
  $('#screen').innerHTML = `<div class="centerwrap">
    <div class="screenhead"><h2>TREASURE</h2><p>An old strongbox, pried open with the lantern's edge.</p></div>
    <div class="rewardloot" style="margin-top:44px">
      <span class="lootchip">${icon('coin', '#e8b34b')} +${gold} Gold</span>
      ${relicId ? `<span class="lootchip" data-tip="${RELIC_BY_ID[relicId].name}|${RELIC_BY_ID[relicId].text}">${icon(RELIC_BY_ID[relicId].icon, '#ffe1a0')} ${RELIC_BY_ID[relicId].name}</span>` : ''}
    </div>
    ${relicId ? `<p class="eventtext">${RELIC_BY_ID[relicId].text}</p>` : ''}
    <div class="skiprow"><button class="bigbtn" id="go">Back to the Road</button></div>
  </div>`;
  $('#go').addEventListener('click', continueRoad);
  bindTips($('#screen'));
}

// ---------- rest ----------
function showRest() {
  screenName = 'rest';
  setBackdrop('dusk');
  $('#handzone').innerHTML = '';
  renderTopbar();
  const healAmt = Math.floor(run.maxHp * 0.3);
  $('#screen').innerHTML = `<div class="centerwrap">
    <div class="screenhead"><h2>CAMPFIRE</h2><p>The lantern dims. Somewhere above, the King is waiting.</p></div>
    <div class="restchoices">
      <div class="choicecard panel" id="healchoice">
        <div class="cic">${icon('campfire', '#ffb37a')}</div>
        <h3>Rest</h3><p>Heal ${healAmt} HP (${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)}).<br>Sleep while the embers hold.</p>
      </div>
      <div class="choicecard panel" id="upgradechoice">
        <div class="cic">${icon('sword', '#ffe1a0')}</div>
        <h3>Smith</h3><p>Upgrade a card in your deck.<br>Sharper steel, hotter fire, deeper venom.</p>
      </div>
    </div>
  </div>`;
  $('#healchoice').addEventListener('click', () => {
    run.hp = Math.min(run.maxHp, run.hp + healAmt);
    sfx.heal(); toast(`Healed ${healAmt} HP`);
    continueRoad();
  });
  $('#upgradechoice').addEventListener('click', () => {
    const entries = run.deck.map((inst, index) => ({ inst, index })).filter(e => !e.inst.up);
    if (!entries.length) { toast('Every card is already upgraded'); return; }
    pickCard('Upgrade a Card', 'The upgraded version replaces the original.', entries, (index) => {
      run.deck[index] = { ...run.deck[index], up: true };
      sfx.power(); toast(`${CARD_BY_ID[run.deck[index].id].name}+ forged`);
      continueRoad();
    });
  });
}

// ---------- shop ----------
function showShop() {
  screenName = 'shop';
  setBackdrop('dusk');
  $('#handzone').innerHTML = '';
  const rng = run.rng;
  const priceFor = (rarity) => rarity === 'rare' ? rng.int(130, 165) : rarity === 'uncommon' ? rng.int(68, 88) : rng.int(42, 60);
  const cards = rollRewardCards(rng, 5).map(id => ({ inst: { id, up: rng.next() < 0.2 }, price: priceFor(CARD_BY_ID[id].rarity), sold: false }));
  const relics = [rollRelic(rng, run.relics), rollRelic(rng, [...run.relics])].filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .map(id => ({ id, price: rng.int(135, 185), sold: false }));
  const potions = [rng.pick(POTIONS).id, rng.pick(POTIONS).id].map(id => ({ id, price: rng.int(42, 60), sold: false }));
  let removalUsed = false;

  const render = () => {
    renderTopbar();
    $('#screen').innerHTML = `<div class="centerwrap">
      <div class="screenhead" style="padding-top:60px"><h2>THE MERCHANT</h2>
        <p>“Fine wares for a doomed road, lantern-bearer.” &nbsp;·&nbsp; You carry ${run.gold} gold.</p></div>
      <div class="shopgrid">
        <div class="shopcol"><h4>CARDS</h4><div class="shopcards" id="shopcards"></div></div>
        <div class="shopcol"><h4>RELICS &amp; POTIONS</h4><div id="shopitems"></div></div>
      </div>
      <div class="skiprow" style="margin-top:20px">
        <button class="ghostbtn" id="removebtn" ${removalUsed || run.gold < run.removeCost ? 'disabled style="opacity:.45"' : ''}>
          Remove a card from your deck — ${run.removeCost} gold</button>
        <button class="bigbtn" id="leavebtn">Leave</button>
      </div>
    </div>`;
    const cardRow = $('#shopcards');
    cards.forEach(item => {
      const wrap = el('div');
      const card = cardElement(item.inst, { unaffordable: run.gold < item.price || item.sold });
      if (item.sold) card.style.opacity = '.32';
      wrap.appendChild(card);
      wrap.appendChild(el('div', `price ${run.gold < item.price ? 'cant' : ''}`,
        item.sold ? 'SOLD' : `${icon('coin', '#e8b34b')} ${item.price}`));
      card.addEventListener('click', () => {
        if (item.sold) return;
        if (run.gold < item.price) { toast('Not enough gold'); return; }
        run.gold -= item.price; item.sold = true;
        run.deck.push(item.inst); sfx.coin();
        toast(`${CARD_BY_ID[item.inst.id].name} added to your deck`);
        render();
      });
      cardRow.appendChild(wrap);
    });
    const items = $('#shopitems');
    relics.forEach(item => {
      const r = RELIC_BY_ID[item.id];
      const node = el('div', `shopitem panel ${item.sold ? 'sold' : ''}`,
        `<span class="relic">${icon(r.icon, '#ffe1a0')}</span>
         <span><b>${r.name}</b><p>${r.text}</p></span>
         <span class="price ${run.gold < item.price ? 'cant' : ''}">${item.sold ? 'SOLD' : `${icon('coin', '#e8b34b')} ${item.price}`}</span>`);
      node.addEventListener('click', () => {
        if (item.sold || run.gold < item.price) { if (!item.sold) toast('Not enough gold'); return; }
        run.gold -= item.price; item.sold = true;
        run.relics.push(item.id);
        if (item.id === 'crown_ash') { run.maxHp += 10; run.hp += 10; }
        sfx.coin(); toast(`${r.name} acquired`); render();
      });
      items.appendChild(node);
    });
    potions.forEach(item => {
      const p = POTION_BY_ID[item.id];
      const node = el('div', `shopitem panel ${item.sold ? 'sold' : ''}`,
        `<span class="potion" style="width:46px">${potionSvg(p.color)}</span>
         <span><b>${p.name}</b><p>${p.text}</p></span>
         <span class="price ${run.gold < item.price ? 'cant' : ''}">${item.sold ? 'SOLD' : `${icon('coin', '#e8b34b')} ${item.price}`}</span>`);
      node.addEventListener('click', () => {
        if (item.sold || run.gold < item.price) { if (!item.sold) toast('Not enough gold'); return; }
        const slot = run.potions.indexOf(null);
        if (slot < 0) { toast('Potion belt is full'); return; }
        run.gold -= item.price; item.sold = true;
        run.potions[slot] = item.id; sfx.coin(); render();
      });
      items.appendChild(node);
    });
    $('#leavebtn').addEventListener('click', continueRoad);
    const removeBtn = $('#removebtn');
    if (removeBtn && !removalUsed) removeBtn.addEventListener('click', () => {
      if (run.gold < run.removeCost) { toast('Not enough gold'); return; }
      pickCard('Remove a Card', 'A leaner deck draws its best cards more often.',
        run.deck.map((inst, index) => ({ inst, index })), (index) => {
          const [gone] = run.deck.splice(index, 1);
          run.gold -= run.removeCost;
          run.removeCost += 25;
          removalUsed = true;
          sfx.card(); toast(`${CARD_BY_ID[gone.id].name} removed`);
          render();
        });
    });
    bindTips($('#screen'));
  };
  render();
}

// ---------- events ----------
const EVENTS = [
  {
    title: 'THE WEEPING SHRINE',
    text: 'A roadside shrine to a forgotten saint. Someone has left coins in the ash — and a prayer, still warm.',
    choices: [
      { label: 'Take the coins', desc: 'Gain 65 gold. The saint says nothing.', apply: () => { run.gold += 65; run.stats.goldEarned += 65; return 'The coins are heavier than they should be. You walk faster.'; } },
      { label: 'Leave an offering', desc: 'Pay 30 gold. Heal 18 HP.', can: () => run.gold >= 30, apply: () => { run.gold -= 30; run.hp = Math.min(run.maxHp, run.hp + 18); return 'Warmth spreads from the lantern to your ribs. The road feels shorter.'; } },
      { label: 'Pray for strength', desc: 'Upgrade a random card.', apply: () => {
        const plain = run.deck.filter(c => !c.up);
        if (plain.length) { const c = run.rng.pick(plain); c.up = true; return `The prayer settles into your deck. ${CARD_BY_ID[c.id].name} burns brighter now.`; }
        return 'The saint approves of your already-perfect deck.';
      } },
    ],
  },
  {
    title: 'THE GAMBLER\'S GHOST',
    text: 'A translucent figure shuffles cards that burn without consuming. “One hand, lantern-bearer. Double or nothing.”',
    choices: [
      { label: 'Bet 50 gold', desc: '50% chance to win 110 gold.', can: () => run.gold >= 50, apply: () => {
        run.gold -= 50;
        if (run.rng.next() < 0.5) { run.gold += 110; run.stats.goldEarned += 110; return 'A royal flush of embers. The ghost applauds and pays.'; }
        return 'The ghost lays down five aces and shrugs. “House rules.”';
      } },
      { label: 'Ask about the King', desc: 'Gain a random potion.', apply: () => {
        const id = grantPotion();
        return id ? `“He fears a well-timed drink.” The ghost presses a ${POTION_BY_ID[id].name} into your hand.` : '“He fears you, apparently.” Your belt is already full.';
      } },
      { label: 'Walk away', desc: 'Nothing happens. Probably.', apply: () => 'The ghost shuffles on, humming a funeral march in a major key.' },
    ],
  },
  {
    title: 'THE FORGE OF TEETH',
    text: 'A forge built into a ribcage. The smith has too many arms and excellent prices.',
    choices: [
      { label: 'Reforge a card', desc: 'Upgrade a card of your choice.', pickUpgrade: true },
      { label: 'Melt a card down', desc: 'Remove a card, gain 40 gold.', pickRemove: true },
      { label: 'Buy a relic', desc: 'Pay 120 gold for a random relic.', can: () => run.gold >= 120, apply: () => {
        const id = rollRelic(run.rng, run.relics);
        if (!id) return 'The smith has nothing left you do not already own.';
        run.gold -= 120; run.relics.push(id);
        return `The smith hammers out a ${RELIC_BY_ID[id].name}. It fits like it was always yours.`;
      } },
    ],
  },
  {
    title: 'THE DROWNED LIBRARY',
    text: 'Shelves rise from black water. One book floats, open, its pages turning on their own.',
    choices: [
      { label: 'Read the floating book', desc: 'Add a random rare card to your deck.', apply: () => {
        const id = run.rng.pick(rollRewardCards(run.rng, 6, true).filter(c => CARD_BY_ID[c].rarity === 'rare')) || 'meteor';
        run.deck.push({ id, up: false });
        return `The words rearrange themselves into a technique: ${CARD_BY_ID[id].name}.`;
      } },
      { label: 'Drink the black water', desc: 'Lose 8 HP. Max HP +6.', apply: () => {
        run.hp = Math.max(1, run.hp - 8); run.maxHp += 6;
        return 'It tastes of ink and iron. Something in you grows harder to kill.';
      } },
      { label: 'Leave it drowned', desc: 'Heal 10 HP resting on the steps.', apply: () => {
        run.hp = Math.min(run.maxHp, run.hp + 10);
        return 'The pages keep turning. You do not need to know.';
      } },
    ],
  },
  {
    title: 'THE LANTERN FESTIVAL',
    text: 'Villagers release paper lanterns into the ash-fall. For one night, the road is almost kind.',
    choices: [
      { label: 'Join the feast', desc: 'Heal 22 HP.', apply: () => { run.hp = Math.min(run.maxHp, run.hp + 22); return 'Hot soup, warm bread, and nobody asks about the sword.'; } },
      { label: 'Perform card tricks', desc: 'Gain 55 gold in tips.', apply: () => { run.gold += 55; run.stats.goldEarned += 55; return 'Your sleight of hand is flawless. The deck, less so.'; } },
      { label: 'Trade stories', desc: 'Gain a random potion and 20 gold.', apply: () => {
        const id = grantPotion(); run.gold += 20; run.stats.goldEarned += 20;
        return id ? `An old soldier trades you a ${POTION_BY_ID[id].name} for the tale of the road.` : 'The tale earns you coin and a round of applause.';
      } },
    ],
  },
];

function showEvent() {
  screenName = 'event';
  setBackdrop('dusk');
  $('#handzone').innerHTML = '';
  renderTopbar();
  const ev = run.rng.pick(EVENTS);
  const renderChoices = () => {
    $('#screen').innerHTML = `<div class="centerwrap">
      <div class="screenhead"><h2>${ev.title}</h2></div>
      <p class="eventtext">${ev.text}</p>
      <div class="eventchoices">${ev.choices.map((c, i) => `
        <div class="choicecard panel" data-choice="${i}" ${c.can && !c.can() ? 'style="opacity:.42;pointer-events:none"' : ''}>
          <h3>${c.label}</h3><p>${c.desc}</p>
        </div>`).join('')}
      </div>
    </div>`;
    document.querySelectorAll('[data-choice]').forEach(node => {
      node.addEventListener('click', () => {
        const choice = ev.choices[Number(node.dataset.choice)];
        sfx.click();
        if (choice.pickUpgrade) {
          const entries = run.deck.map((inst, index) => ({ inst, index })).filter(e => !e.inst.up);
          if (!entries.length) { toast('Nothing left to upgrade'); return; }
          pickCard('Reforge a Card', 'The smith\'s many arms get to work.', entries, (index) => {
            run.deck[index] = { ...run.deck[index], up: true };
            showEventOutcome(ev, `${CARD_BY_ID[run.deck[index].id].name}+, still warm from the forge.`);
          });
          return;
        }
        if (choice.pickRemove) {
          pickCard('Melt a Card Down', 'The smith pays 40 gold for the scrap.',
            run.deck.map((inst, index) => ({ inst, index })), (index) => {
              const [gone] = run.deck.splice(index, 1);
              run.gold += 40; run.stats.goldEarned += 40;
              showEventOutcome(ev, `${CARD_BY_ID[gone.id].name} melts into bright slag and 40 gold.`);
            });
          return;
        }
        showEventOutcome(ev, choice.apply());
      });
    });
  };
  renderChoices();
}
function showEventOutcome(ev, outcome) {
  renderTopbar();
  $('#screen').innerHTML = `<div class="centerwrap">
    <div class="screenhead"><h2>${ev.title}</h2></div>
    <p class="eventtext">${outcome}</p>
    <div class="skiprow"><button class="bigbtn" id="go">Back to the Road</button></div>
  </div>`;
  $('#go').addEventListener('click', continueRoad);
}

// ---------- end screens ----------
function showEnd(won) {
  screenName = 'end';
  setBackdrop(won ? 'dusk' : 'boss');
  $('#handzone').innerHTML = '';
  if (won && !run.relics.includes('crown_ash')) run.relics.push('crown_ash');
  renderTopbar();
  if (won) sfx.victory(); else sfx.defeat();
  const finalScore = score() + (won ? 1000 : 0);
  $('#screen').innerHTML = `<div class="centerwrap">
    <div class="screenhead" style="padding-top:96px">
      <h2 style="font-size:54px">${won ? 'THE LANTERN PREVAILS' : 'THE LANTERN GUTTERS'}</h2>
      <p>${won
        ? 'The Ashen King crumbles to cinders. Dawn, for the first time in a hundred years, is just dawn.'
        : `You fell on floor ${run.floor} of ${FLOORS}. The road keeps your deck — and your story.`}</p>
    </div>
    <div class="endstats">
      <div class="endstat panel"><div class="v">${finalScore}</div><small>Score</small></div>
      <div class="endstat panel"><div class="v">${run.floor}/${FLOORS}</div><small>Floors</small></div>
      <div class="endstat panel"><div class="v">${run.stats.kills}</div><small>Slain</small></div>
      <div class="endstat panel"><div class="v">${run.deck.length}</div><small>Deck</small></div>
      <div class="endstat panel"><div class="v">${run.relics.length}</div><small>Relics</small></div>
      <div class="endstat panel"><div class="v">${run.stats.cardsPlayed}</div><small>Cards Played</small></div>
    </div>
    <div class="skiprow">
      <button class="bigbtn" id="again">New Run</button>
      <button class="ghostbtn" id="viewdeck">View Final Deck</button>
    </div>
    <p class="seedline" style="margin-top:18px">${run.archetype.name} · seed ${run.seed}</p>
  </div>`;
  $('#again').addEventListener('click', showTitle);
  $('#viewdeck').addEventListener('click', () =>
    viewCards('Final Deck', `${run.deck.length} cards · ${run.archetype.name}`, sortedDeck(run.deck)));
}

// ---------- screenshot setups (?shot=...) ----------
function shotRun() {
  run = newRun('ember', seedFromUrl());
  run.hp = 58; run.gold = 187;
  run.relics = ['ember_heart', 'lantern_dawn', 'war_drum', 'thorn_crown', 'star_chart'];
  run.potions = ['fire', 'energy', 'heal'];
  run.deck.push(
    { id: 'meteor', up: true }, { id: 'execute', up: false }, { id: 'ember_arc', up: true },
    { id: 'second_wind', up: false }, { id: 'iron_wall', up: false }, { id: 'venom_strike', up: true },
    { id: 'ember_aura', up: false }, { id: 'flurry', up: false });
  return run;
}
function setupShot(kind) {
  if (kind === 'title') { showTitle(); return; }
  shotRun();
  if (kind === 'map') {
    // Walk a plausible path to floor 6 so the map shows progress.
    let node = run.map[0][1];
    for (let f = 0; f < 5; f++) {
      node.done = true;
      run.currentNodeId = node.id;
      run.floor = node.floor;
      node = nodeById(run.map, node.children[Math.min(1, node.children.length - 1)]);
    }
    showMap();
    return;
  }
  if (kind === 'reward') {
    run.floor = 7;
    showReward('elite');
    return;
  }
  if (kind === 'battle') {
    run.floor = 12;
    run.relics.push('crown_ash');
    setBackdrop('boss');
    screenName = 'battle';
    startBattle({
      run, kind: 'boss', renderTopbar,
      viewPile: () => {},
      onWin: () => showEnd(true), onLose: () => showEnd(false),
      preset: (battle) => {
        // Mid-fight against the King and his summoned imp.
        const king = battle.enemies[0];
        king.hp = 124; king.maxHp = 178;
        king.poison = 6; king.vuln = 2; king.strength = 3;
        king.intent = { kind: 'attack', dmg: 14, label: 'Royal Cleave' };
        king.dmgScale = 1;
        const imp = spawnEnemy(run.rng, 'imp', 12);
        imp.hp = 19; imp.dmgScale = 1; imp.intent = { kind: 'attack', dmg: 4, hits: 2, label: 'Flurry' };
        battle.enemies = [king, imp];
        battle.hero.block = 14; battle.hero.strength = 2; battle.hero.thorns = 3;
        battle.energy = 4; battle.maxEnergy = 4; battle.turn = 6;
        battle.hand = [
          { id: 'ember_arc', up: true }, { id: 'execute', up: false }, { id: 'meteor', up: true },
          { id: 'second_wind', up: false }, { id: 'iron_wall', up: false }, { id: 'venom_strike', up: true },
        ];
        battle.drawPile = run.deck.slice(0, 9);
        battle.discard = run.deck.slice(9, 15);
      },
    });
    return;
  }
  showTitle();
}

// ---------- boot & global input ----------
fitStage();
startEmbers();
if (SHOT) setupShot(SHOT);
else showTitle();

document.addEventListener('pointerdown', () => startAmbience(), { once: true });
document.addEventListener('contextmenu', (e) => {
  if (activeBattle && cancelSelection(activeBattle)) e.preventDefault();
});
document.addEventListener('keydown', (e) => {
  if ($('#overlay').classList.contains('open')) {
    if (e.key === 'Escape') closeSheet();
    return;
  }
  if (activeBattle && battleKey(activeBattle, e.key)) { e.preventDefault(); return; }
  if (run && (e.key === 'd' || e.key === 'D')) {
    viewCards('Your Deck', `${run.deck.length} cards · ${run.archetype.name}`, sortedDeck(run.deck));
  }
  if (e.key === 'h' || e.key === 'H') showHelp();
});
