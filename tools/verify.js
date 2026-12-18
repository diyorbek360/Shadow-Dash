/* Level solvability check: best-first search over the REAL physics (core.js). */
'use strict';
const C = require('../web/src/core.js');
const T = C.T;

function clone(P) { const q = Object.assign({}, P); q.ev = []; return q; }

class Heap {
  constructor() { this.a = []; }
  push(n) { const a = this.a; a.push(n); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p].f <= a[i].f) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a; const top = a[0]; const last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { let l = 2 * i + 1, r = l + 1, m = i; if (l < a.length && a[l].f < a[m].f) m = l; if (r < a.length && a[r].f < a[m].f) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; }
  get size() { return this.a.length; }
}

const ACTIONS = [];
for (const dir of [-1, 0, 1]) for (const j of [0, 1]) for (const d of [0, 1]) ACTIONS.push({ dir, j, d });
const FR = 6, DT = 1 / 60;

function key(P) {
  return [Math.floor(P.x / 5), Math.floor(P.y / 5), Math.round(P.vx / 60), Math.round(P.vy / 100),
    P.ground ? 1 : 0, P.jumps, P.airDash ? 1 : 0, P.wall + 1, P.dashT > 0 ? 1 : 0, P.dashCd > 0 ? 1 : 0, P.held ? 1 : 0, P.lock > 0 ? 1 : 0].join(',');
}

function solve(L, maxNodes) {
  const P0 = C.createPlayer(L.spawn.x, L.spawn.y); P0.held = false;
  const goalX = L.exit.x;
  const heap = new Heap(), seen = new Set();
  const h = P => Math.abs(goalX - P.x) + Math.abs((L.exit.y - 20) - P.y) * 0.3;
  heap.push({ P: P0, f: h(P0), g: 0 });
  seen.add(key(P0));
  let nodes = 0, bestX = 0;
  while (heap.size && nodes < maxNodes) {
    const n = heap.pop(); nodes++;
    if (n.P.x > bestX) bestX = n.P.x;
    for (const a of ACTIONS) {
      const P = clone(n.P);
      let dead = false;
      for (let f = 0; f < FR; f++) {
        const inp = { left: a.dir < 0, right: a.dir > 0, jumpHeld: !!a.j, jumpPressed: f === 0 && a.j && !n.P.held, dashPressed: f === 0 && !!a.d };
        C.stepPlayer(L, P, inp, DT);
        P.ev.length = 0;
        if (C.hazardAt(L, P) || P.y > L.h * T + 40) { dead = true; break; }
        if (Math.abs(P.x + C.PW / 2 - goalX) < 22 && Math.abs(P.y + C.PH - L.exit.y) < 40) return { ok: true, nodes };
      }
      if (dead) continue;
      P.held = !!a.j;
      const k = key(P);
      if (seen.has(k)) continue;
      seen.add(k);
      heap.push({ P, f: h(P) + n.g * 0.02, g: n.g + 1 });
    }
  }
  return { ok: false, nodes, bestX, goalX };
}

const args = process.argv.slice(2);
let jobs = [];
if (args[0] === 'e') { for (const sd of args.slice(1)) jobs.push({ name: 'endless seed ' + sd, build: () => C.buildLevel(0, { endless: true, seed: parseInt(sd, 10), world: parseInt(sd, 10) & 3, len: 380 }) }); }
else { const only = args.length ? args.map(a => parseInt(a, 10)) : [...Array(C.LEVELS).keys()]; for (const i of only) jobs.push({ name: 'level ' + (i + 1), build: () => C.buildLevel(i) }); }
let bad = 0;
for (const j of jobs) {
  const L = j.build();
  const t0 = Date.now();
  const r = solve(L, parseInt(process.env.MAXN || "1500000", 10));
  const info = `${j.name}: w=${L.w} coins=${L.coins} ents=${L.ents.length} -> ${r.ok ? 'SOLVABLE' : 'FAIL'} nodes=${r.nodes} ${Date.now() - t0}ms` + (r.ok ? '' : ` bestX=${Math.round(r.bestX / T)}/${Math.round(r.goalX / T)} tiles`);
  console.log(info);
  if (!r.ok) bad++;
}
process.exit(bad ? 1 : 0);
