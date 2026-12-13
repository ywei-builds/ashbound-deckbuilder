// map.js — the branching road: 11 floors of rooms ending at the Ashen King.
// Each node knows its children; the player picks one reachable room at a time.

export const FLOORS = 12; // 11 room floors + boss

export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor < FLOORS; floor++) {
    const count = floor === 1 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({ id: `f${floor}-${i}`, floor, col: i, cols: count, type: 'battle', children: [], done: false });
    }
    rows.push(row);
  }
  const boss = { id: 'boss', floor: FLOORS, col: 0, cols: 1, type: 'boss', children: [], done: false };
  rows.push([boss]);

  // Link each node to 1-2 nodes on the next floor, then repair orphans so
  // every room is reachable and every path can reach the boss.
  for (let f = 0; f < rows.length - 1; f++) {
    const cur = rows[f], next = rows[f + 1];
    for (const node of cur) {
      const center = next.length === 1 ? 0 : Math.round((node.col / Math.max(1, cur.length - 1)) * (next.length - 1));
      const targets = new Set([center]);
      if (next.length > 1 && rng.next() < 0.55) {
        const alt = center + (rng.next() < 0.5 ? -1 : 1);
        if (alt >= 0 && alt < next.length) targets.add(alt);
      }
      node.children = [...targets].map(i => next[i].id);
    }
    for (const target of next) {
      if (!cur.some(n => n.children.includes(target.id))) {
        const nearest = cur.reduce((a, b) =>
          Math.abs(b.col / Math.max(1, cur.length - 1) - target.col / Math.max(1, next.length - 1)) <
          Math.abs(a.col / Math.max(1, cur.length - 1) - target.col / Math.max(1, next.length - 1)) ? b : a);
        nearest.children.push(target.id);
      }
    }
  }

  // Room types: gentle first floor, elites from floor 4, a treasure vault
  // mid-road, guaranteed rest before the boss.
  for (const row of rows) {
    for (const node of row) {
      if (node.type === 'boss') continue;
      const f = node.floor;
      if (f === 1) node.type = 'battle';
      else if (f === FLOORS - 1) node.type = 'rest';
      else if (f === 6 && node.col === Math.floor(row.length / 2)) node.type = 'treasure';
      else {
        node.type = rng.weighted([
          ['battle', 46], ['event', 16], ['elite', f >= 4 ? 13 : 0],
          ['shop', f >= 3 ? 10 : 0], ['rest', f >= 5 ? 9 : 4], ['treasure', 3],
        ]);
      }
    }
  }
  // Never strand the player: at least one plain battle per early row.
  for (const row of rows.slice(0, 5)) {
    if (!row.some(n => n.type === 'battle')) row[0].type = 'battle';
  }
  return rows;
}

export function nodeById(rows, id) {
  for (const row of rows) for (const n of row) if (n.id === id) return n;
  return null;
}

// Rooms the player may enter next: floor 1 at the start, else children of here.
export function availableNodes(rows, currentId) {
  if (!currentId) return rows[0];
  const cur = nodeById(rows, currentId);
  return cur ? cur.children.map(id => nodeById(rows, id)).filter(Boolean) : [];
}

// Pixel position inside the 880x648 map board (boss at top, start at bottom).
export function nodePos(node) {
  const x = node.cols === 1 ? 410 : 120 + (node.col / (node.cols - 1)) * 580;
  const y = 556 - (node.floor - 1) * (512 / (FLOORS - 1));
  const jitter = ((node.floor * 73 + node.col * 149) % 69) - 34;
  return { x: x + (node.type === 'boss' ? 0 : jitter), y };
}
