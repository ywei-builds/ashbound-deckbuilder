// ui.js — shared DOM helpers: card elements, tooltips, toasts, floating
// combat numbers and slash effects. Screens and battle both build from these.

import { CARD_BY_ID, cardCost, cardName, cardText } from './cards.js';
import { cardArt, icon } from './art.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function el(tag, cls = '', html = '') {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html) node.innerHTML = html;
  return node;
}
export const wait = (ms) => new Promise(r => setTimeout(r, window.__ashFast ? 0 : ms));

let toastTimer = null;
export function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

// Hover tooltip that follows elements carrying data-tip="Title|Body".
export function bindTips(root = document) {
  root.querySelectorAll('[data-tip]').forEach(node => {
    if (node.__tipBound) return;
    node.__tipBound = true;
    node.addEventListener('mouseenter', () => {
      const [title, body] = node.dataset.tip.split('|');
      const tip = el('div', 'tip', `<b>${title}</b><p>${body || ''}</p>`);
      tip.id = 'livetip';
      $('#stage').appendChild(tip);
      const r = node.getBoundingClientRect(), s = $('#stage').getBoundingClientRect();
      const scale = s.width / 1280;
      let x = (r.left - s.left) / scale + r.width / scale / 2 - 115;
      let y = (r.bottom - s.top) / scale + 10;
      x = Math.max(8, Math.min(1280 - 238, x));
      if (y > 640) y = (r.top - s.top) / scale - tip.offsetHeight - 10;
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    });
    node.addEventListener('mouseleave', () => $('#livetip')?.remove());
  });
}

// One playable card element. opts: {unaffordable, selected, onClick, fan}
export function cardElement(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const card = el('div', `card ${def.type} ${def.rarity}${opts.unaffordable ? ' unaffordable' : ''}${opts.selected ? ' selected' : ''}`);
  card.innerHTML = `
    <div class="cost">${cardCost(inst)}</div>
    <div class="cname">${cardName(inst)}</div>
    <div class="cart">${cardArt(def.icon, def.colors[0], def.colors[1], def.colors[2])}</div>
    <div class="ctype"><span>${def.type}</span></div>
    <div class="ctext">${cardText(inst)}</div>
    <div class="cfoot">${def.rarity}${inst.up ? ' · upgraded' : ''}</div>`;
  if (opts.fan !== undefined) {
    const n = opts.fanCount || 1, mid = (n - 1) / 2, off = opts.fan - mid;
    card.style.transform = `rotate(${off * 4.2}deg) translateY(${Math.abs(off) * Math.abs(off) * 3.4}px)`;
    card.style.zIndex = String(10 + opts.fan);
  }
  if (opts.onClick) card.addEventListener('click', (e) => { e.stopPropagation(); opts.onClick(card); });
  return card;
}

const FLOAT_COLORS = {
  dmg: '#ffd23e', bigdmg: '#ff8a3d', hero: '#ff6b7a', block: '#7ab8ff',
  poison: '#9be15d', heal: '#8ee6a5', gold: '#ffe1a0', buff: '#cdb2ff', miss: '#a8aec6',
};
export function floatNum(x, y, text, kind = 'dmg', size = 30) {
  const node = el('div', 'floatnum', text);
  node.style.left = x + 'px'; node.style.top = y + 'px';
  node.style.color = FLOAT_COLORS[kind] || '#fff';
  node.style.fontSize = (kind === 'bigdmg' ? size + 12 : size) + 'px';
  $('#fx').appendChild(node);
  setTimeout(() => node.remove(), 1150);
}
export function slashFx(x, y, color = '#ffe9bb') {
  const node = el('div', 'slash',
    `<svg width="150" height="150" viewBox="0 0 150 150"><path d="M18 118 Q75 30 134 22 Q88 66 40 128Z" fill="${color}" opacity=".92"/>
     <path d="M34 126 Q84 52 128 40 Q92 78 52 132Z" fill="#fff" opacity=".85"/></svg>`);
  node.style.left = (x - 75) + 'px'; node.style.top = (y - 75) + 'px';
  $('#fx').appendChild(node);
  setTimeout(() => node.remove(), 380);
}
export function shakeStage() {
  const stage = $('#stage');
  stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
}
export function statusChip(kind, value) {
  const meta = {
    poison: ['drop', '#9be15d', 'Poison', 'Takes this much damage at the start of its turn, then Poison decreases by 1.'],
    weak: ['down', '#ff9d9d', 'Weak', 'Deals 25% less attack damage.'],
    vulnerable: ['crack', '#ff9d9d', 'Vulnerable', 'Takes 50% more attack damage.'],
    strength: ['fist', '#ffb37a', 'Strength', 'Attacks deal this much extra damage.'],
    thorns: ['thorn', '#3fd0c9', 'Thorns', 'Attackers take this much damage back.'],
    regen: ['heart', '#3fd0c9', 'Regeneration', 'Heals at the start of the turn.'],
  }[kind];
  if (!meta || !value) return '';
  return `<span class="status ${kind}" data-tip="${meta[2]} ${value}|${meta[3]}">${icon(meta[0], meta[1])}${value}</span>`;
}
export function intentBadge(e) {
  const m = e.intent;
  if (!m) return '';
  const kinds = {
    attack: ['sword', () => `${intentDmg(e)}${m.hits > 1 ? ` ×${m.hits}` : ''}`],
    block: ['shield', () => `${m.block}`],
    buff: ['up', () => m.label],
    debuff: ['down', () => m.label],
    poison: ['drop', () => `${m.poison}`],
    heal: ['heart', () => `${m.heal}`],
    summon: ['summon', () => m.label],
    charge: ['bolt', () => m.label],
  };
  const [ic, text] = kinds[m.kind] || kinds.attack;
  const color = m.kind === 'attack' ? '#ff9d9d' : (m.kind === 'buff' || m.kind === 'block') ? '#8ee6e0' : '#cdb2ff';
  const explain = {
    attack: `Intends to attack for ${intentDmg(e)}${m.hits > 1 ? ` damage ${m.hits} times` : ' damage'}.`,
    block: `Intends to gain ${m.block} Block.`,
    buff: 'Intends to grow stronger.', debuff: 'Intends to weaken you.',
    poison: `Intends to apply ${m.poison} Poison.`, heal: `Intends to heal ${m.heal} HP.`,
    summon: 'Intends to call for aid.', charge: 'Charging a devastating blow next turn!',
  }[m.kind];
  return `<div class="intent ${m.kind}" data-tip="${m.label}|${explain}">${icon(ic, color)}<span>${text()}</span></div>`;
}
function intentDmg(e) {
  let dmg = Math.round(e.intent.dmg * e.dmgScale) + e.strength;
  if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}
