/* Shadow Dash - core: physics + level generator (no DOM, testable in node) */
(function (root) {
'use strict';

var T = 32, PW = 30, PH = 44;
var C = {
  RUN: 230, ACC_G: 2800, ACC_A: 1800, FRIC_G: 3200, FRIC_A: 420,
  GRAV: 1900, MAXFALL: 720, JUMP: 650, JUMP2: 575,
  WJX: 255, WJY: 610, WSLIDE: 100,
  DASH_V: 580, DASH_T: 0.17, DASH_CD: 0.65,
  COY: 0.1, WCOY: 0.1, BUF: 0.13
};
var LEVELS = 12;

function tileAt(L, tx, ty) {
  if (tx < 0 || tx >= L.w) return 1;
  if (ty < 0 || ty >= L.h) return 0;
  return L.g[ty * L.w + tx];
}

function createPlayer(x, y) {
  return {
    x: x, y: y, vx: 0, vy: 0, face: 1, ground: false, wall: 0, wdir: 0,
    coy: 0, wcoy: 0, buf: 0, jumps: 0, dashT: 0, dashCd: 0, airDash: false,
    lock: 0, groundT: 0, t: 0, ev: []
  };
}

function moveX(L, P, dx) {
  if (!dx) return false;
  P.x += dx;
  var y0 = Math.floor(P.y / T), y1 = Math.floor((P.y + PH - 0.01) / T), hit = false, ty, tx;
  if (dx > 0) {
    tx = Math.floor((P.x + PW - 0.01) / T);
    for (ty = y0; ty <= y1; ty++) if (tileAt(L, tx, ty) === 1) { P.x = tx * T - PW; hit = true; break; }
  } else {
    tx = Math.floor(P.x / T);
    for (ty = y0; ty <= y1; ty++) if (tileAt(L, tx, ty) === 1) { P.x = (tx + 1) * T; hit = true; break; }
  }
  if (hit) P.vx = 0;
  return hit;
}

function moveY(L, P, dy) {
  var prevBottom = P.y + PH, landed = false, tx;
  P.y += dy;
  var x0 = Math.floor(P.x / T), x1 = Math.floor((P.x + PW - 0.01) / T);
  if (dy > 0) {
    var nb = P.y + PH, r = Math.floor(nb / T);
    if (nb > r * T) {
      for (tx = x0; tx <= x1; tx++) {
        var t = tileAt(L, tx, r);
        if (t === 1 || (t === 2 && prevBottom <= r * T + 0.01)) { P.y = r * T - PH; P.vy = 0; landed = true; break; }
      }
    }
  } else if (dy < 0) {
    var rt = Math.floor(P.y / T);
    for (tx = x0; tx <= x1; tx++) {
      if (tileAt(L, tx, rt) === 1) { P.y = (rt + 1) * T; P.vy = 0; break; }
    }
  }
  return landed;
}

function wallProbe(L, P) {
  var ys = [P.y + 5, P.y + PH / 2, P.y + PH - 5], i;
  var lx = Math.floor((P.x - 1) / T), rx = Math.floor((P.x + PW + 0.5) / T);
  for (i = 0; i < 3; i++) {
    var ty = Math.floor(ys[i] / T);
    if (tileAt(L, lx, ty) === 1) return -1;
    if (tileAt(L, rx, ty) === 1) return 1;
  }
  return 0;
}

/* inp: left,right,jumpHeld,jumpPressed,dashPressed */
function stepPlayer(L, P, inp, dt) {
  P.t += dt;
  var dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
  P.coy = P.ground ? C.COY : Math.max(0, P.coy - dt);
  P.wcoy = (P.wall && !P.ground) ? C.WCOY : Math.max(0, P.wcoy - dt);
  if (P.wall && !P.ground) P.wdir = P.wall;
  P.buf = inp.jumpPressed ? C.BUF : Math.max(0, P.buf - dt);
  P.dashCd = Math.max(0, P.dashCd - dt);
  P.lock = Math.max(0, P.lock - dt);

  if (P.dashT <= 0 && inp.dashPressed && P.dashCd <= 0 && !P.airDash) {
    P.dashT = C.DASH_T; P.dashCd = P.dcd || C.DASH_CD;
    if (!P.ground) P.airDash = true;
    if (dir) P.face = dir;
    P.vx = P.face * C.DASH_V; P.vy = 0;
    P.ev.push('dash');
  }

  if (P.buf > 0 && P.dashT <= 0) {
    if (P.coy > 0) {
      P.vy = -C.JUMP; P.ground = false; P.coy = 0; P.buf = 0; P.jumps = 0; P.ev.push('jump');
    } else if (P.wcoy > 0) {
      P.vy = -C.WJY; P.vx = -P.wdir * C.WJX; P.face = -P.wdir; P.lock = 0.14;
      P.wcoy = 0; P.buf = 0; P.jumps = 0; P.ev.push('wjump');
    } else if (P.jumps < 1) {
      P.vy = -C.JUMP2; P.jumps++; P.buf = 0; P.ev.push('djump');
    }
  }

  if (P.dashT > 0) {
    P.dashT -= dt;
    P.vx = P.face * C.DASH_V; P.vy = 0;
    if (P.dashT <= 0) { P.vx = P.face * C.RUN; P.dashT = 0; }
  } else {
    if (dir && P.lock <= 0) P.face = dir;
    if (P.lock <= 0) {
      var target = dir * C.RUN, a;
      if (dir) a = P.ground ? C.ACC_G : C.ACC_A; else a = P.ground ? C.FRIC_G : C.FRIC_A;
      if (P.vx < target) P.vx = Math.min(target, P.vx + a * dt);
      else if (P.vx > target) P.vx = Math.max(target, P.vx - a * dt);
    }
    var g = C.GRAV;
    if (P.vy < 0 && !inp.jumpHeld) g *= 2.3;
    P.vy = Math.min(P.vy + g * dt, C.MAXFALL);
    if (!P.ground && P.wall && dir === P.wall && P.vy > C.WSLIDE) P.vy = C.WSLIDE;
  }

  var wasGround = P.ground;
  moveX(L, P, P.vx * dt);
  var landed = moveY(L, P, P.vy * dt);
  P.ground = landed;
  if (landed) {
    P.jumps = 0; P.airDash = false;
    if (!wasGround) P.ev.push('land');
    P.groundT += dt;
  } else P.groundT = 0;
  P.wall = landed ? 0 : wallProbe(L, P);
  if (P.wall && !landed) { P.airDash = false; }
}

function hazardAt(L, P) {
  var x0 = Math.floor((P.x + 2) / T), x1 = Math.floor((P.x + PW - 2) / T);
  var y0 = Math.floor((P.y + 4) / T), y1 = Math.floor((P.y + PH - 1) / T);
  for (var ty = y0; ty <= y1; ty++) for (var tx = x0; tx <= x1; tx++) {
    if (tileAt(L, tx, ty) === 3) {
      var sx0 = tx * T + 5, sx1 = tx * T + T - 5, sy0 = ty * T + 14;
      if (P.x + PW - 2 > sx0 && P.x + 2 < sx1 && P.y + PH > sy0) return true;
    }
  }
  return false;
}

/* ---------- RNG ---------- */
function rng(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ---------- Level generator ---------- */
function buildLevel(idx, opts) {
  opts = opts || {};
  var endless = !!opts.endless;
  if (endless) idx = 99;
  var R = rng(endless ? (opts.seed >>> 0) : 90210 + idx * 7919);
  var d = endless ? 0.12 : idx / (LEVELS - 1);
  var world = endless ? ((opts.world | 0) & 3) : Math.floor(idx / 3), boss = endless ? false : (idx % 3 === 2);
  var H = 18, len = endless ? (opts.len || 380) : 112 + idx * 9;
  var ARENA = 28;
  var W = len + 14 + (boss ? ARENA + 12 : 12) + (endless ? 48 : 0);
  var g = new Uint8Array(W * H);
  var ents = [];
  var L = { w: W, h: H, g: g, ents: ents, idx: idx, world: world, boss: boss, coins: 0, gates: [], arena: null, exit: null, spawn: null, endless: endless };

  function ri(n) { return Math.floor(R() * n); }
  function set(x, y, v) { if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = v; }
  function fill(x0, x1, top) { for (var x = x0; x < x1; x++) for (var y = top; y < H; y++) set(x, y, 1); }
  function coin(tx, ty) { ents.push({ t: 'coin', x: tx * T + 16, y: ty * T + 16 }); L.coins++; }
  function cl(v, a, b) { return Math.max(a, Math.min(b, v)); }

  var cx = 0, gy = 12, lastCp = 0, lastType = '', hintQ = [], forced = [];
  var GMIN = 6, GMAX = 14;

  function hint(key, tx, ty) { ents.push({ t: 'hint', x: tx * T, y: ty * T, key: key }); }

  function flat(n, kind) {
    var x0 = cx;
    fill(cx, cx + n, gy);
    var mid = cx + Math.floor(n / 2);
    if (kind === 'guard' && n >= 7) {
      ents.push({ t: 'guard', x: mid * T + 16, y: gy * T, min: (cx + 1) * T, max: (cx + n - 1) * T,
        shield: world >= 2 && (((mid * 31 + idx * 17 + (opts.seed | 0)) % 100 + 100) % 100) < (endless ? 40 : 55) });
      if (n >= 8) for (var i = 2; i < n - 2; i += 2) if (R() < 0.6) coin(cx + i, gy - 1);
    } else if (kind === 'archer' && n >= 6) {
      ents.push({ t: 'archer', x: (cx + n - 2) * T + 16, y: gy * T, dir: -1 });
      for (var i2 = 1; i2 < n - 3; i2 += 2) if (R() < 0.5) coin(cx + i2, gy - 1);
    } else if (kind === 'spikes' && n >= 10) {
      var sw = 2 + (R() < 0.4 + d * 0.3 ? 1 : 0);
      var sx = mid - 1;
      for (var s = 0; s < sw; s++) set(sx + s, gy - 1, 3);
      var ax;
      for (ax = 0; ax < sw + 2; ax++) {
        var arcT = ax / (sw + 1);
        coin(sx - 1 + ax, gy - 3 - Math.round(Math.sin(arcT * Math.PI) * 1.4));
      }
    } else if (kind === 'saw' && n >= 10) {
      ents.push({ t: 'saw', x: mid * T, y: gy * T - 13, axis: 'h', a0: (cx + 2) * T, a1: (cx + n - 2) * T, sp: 70 + d * 40 + R() * 20, r: 14 });
      for (var i3 = 1; i3 < n - 1; i3 += 3) coin(cx + i3, gy - 4);
    } else if (kind === 'bat' && n >= 6) {
      ents.push({ t: 'bat', x: mid * T, y: (gy - 5) * T });
      for (var i4 = 1; i4 < n - 1; i4 += 2) if (R() < 0.6) coin(cx + i4, gy - 1);
    } else {
      for (var i5 = 1; i5 < n - 1; i5++) if (R() < 0.55) coin(cx + i5, gy - 1);
      if (n >= 5 && R() < (endless ? 0.2 : 0.1)) ents.push({ t: 'heart', x: mid * T + 16, y: (gy - 2) * T + 16 });
    }
    if (kind === 'plain' && n >= 5 && cx - lastCp >= 34) {
      ents.push({ t: 'cp', x: (cx + 2) * T + 16, y: gy * T });
      lastCp = cx;
      if (R() < 0.5) ents.push({ t: 'heart', x: (cx + 3) * T + 16, y: (gy - 2) * T + 16 });
    }
    cx += n;
    return x0;
  }

  function gap(w, dy) {
    dy = cl(dy, GMIN - gy, GMAX - gy);
    if (dy < 0) w = Math.min(w, 3);
    var ngy = gy + dy;
    for (var i = 0; i <= w; i++) {
      var t = i / w;
      coin(cx - 1 + i + 0, Math.round(gy - 2 - Math.sin(t * Math.PI) * 2.2 + (ngy - gy) * t));
    }
    cx += w; gy = ngy;
    flat(3 + ri(3), 'plain');
  }

  function cliff(h) {
    h = Math.min(h, gy - GMIN);
    if (h < 2) { flat(4, 'plain'); return; }
    gy -= h;
    for (var i = 0; i < h; i++) coin(cx - 2 + (i % 2), gy + h - 1 - i);
    flat(4 + ri(3), 'plain');
  }

  function drop(h) {
    h = Math.min(h, GMAX - gy);
    if (h < 1) { flat(4, 'plain'); return; }
    gy += h;
    flat(4 + ri(3), 'plain');
  }

  function stairs(k, dir) {
    for (var i = 0; i < k; i++) {
      var ng = gy + dir;
      if (ng < GMIN || ng > GMAX) break;
      gy = ng;
      fill(cx, cx + 2, gy);
      coin(cx, gy - 1);
      cx += 2;
    }
    flat(3, 'plain');
  }

  function floaters() {
    var k = 2 + ri(2 + Math.round(d * 2));
    var prev = gy, x = cx + 2 + ri(2);
    var bat = d > 0.3 && R() < 0.5;
    for (var i = 0; i < k; i++) {
      var pr = cl(prev + ri(5) - 2, Math.max(GMIN + 1, gy - 3), Math.min(GMAX, gy + 2));
      var pw = 2 + ri(2);
      for (var j = 0; j < pw; j++) set(x + j, pr, 2);
      coin(x + 1, pr - 2); if (pw > 2) coin(x + 2, pr - 2);
      if (bat && i === 1) ents.push({ t: 'bat', x: (x + 1) * T, y: (pr - 4) * T });
      prev = pr;
      x += pw + 2 + ri(2);
    }
    var ngy = cl(gy + ri(3) - 1, GMIN, GMAX);
    // last platform to landing must be climbable (<=3)
    if (prev - ngy > 3) ngy = prev - 3;
    ngy = cl(ngy, GMIN, GMAX);
    cx = x; gy = ngy;
    flat(4 + ri(3), 'plain');
  }

  function climb() {
    var k = Math.min(1 + ri(2) + (d > 0.4 ? 1 : 0), Math.floor((gy - 6) / 2));
    if (k < 1) { flat(4, 'plain'); return; }
    var x = cx + 2;
    for (var i = 0; i < k; i++) {
      var r = gy - 2 * (i + 1);
      for (var j = 0; j < 3; j++) set(x + j, r, 2);
      coin(x + 1, r - 2);
      if (i === 1 && d > 0.35 && R() < 0.6) ents.push({ t: 'bat', x: (x + 1) * T, y: (r - 3) * T });
      x += 4;
    }
    gy -= 2 * k;
    cx = x;
    flat(5, 'plain');
  }

  function weights() {
    var o = [];
    function add(n, w) { o.push([n, w]); }
    add('flat', 2); add('gap', 3.2); add('floaters', 1 + d * 1.2); add('stairs', 1.4);
    if (gy > GMIN + 2) add('cliff', 1.4);
    if (gy < GMAX - 1) add('drop', 1.6 + (gy > 10 ? 1.4 : 0));
    if (gy > 8) add('climb', 1);
    add('guard', 1.6 + d * 1.6); add('archer', 1 + d * 1.8);
    if (d > 0.05) { add('spikes', 1.6 + d * 1.6); add('saw', 0.8 + d * 2); }
    if (d > 0.2) add('bat', 1 + d * 1.5);
    return o;
  }
  function choose() {
    var o = weights(), tot = 0, i;
    for (i = 0; i < o.length; i++) tot += o[i][1];
    var r = R() * tot;
    for (i = 0; i < o.length; i++) { r -= o[i][1]; if (r <= 0) return o[i][0]; }
    return 'flat';
  }

  // spawn area
  L.spawn = { x: 2 * T + 5, y: gy * T - PH };
  flat(10, 'plain');
  if (idx === 0) hint('h_move', 2, gy - 4);

  // tutorials
  var tut = {
    0: ['gap2:h_jump', 'flat5', 'cliff4:h_djump', 'guard8:h_slash', 'archer8:h_star', 'spikes10:h_dash', 'gap4', 'drop2'],
    1: ['gap3', 'cliff5:h_wall', 'guard8', 'floaters', 'drop3']
  };
  var seq = tut[idx] || [];
  for (var q = 0; q < seq.length; q++) {
    var parts = seq[q].split(':'), nm = parts[0], hk = parts[1];
    var num = parseInt(nm.replace(/\D/g, ''), 10) || 0;
    var typ = nm.replace(/\d/g, '');
    if (hk) hint(hk, cx + (typ === 'cliff' ? 0 : 1), gy - 4);
    if (typ === 'gap') gap(num, 0);
    else if (typ === 'flat') flat(num, 'plain');
    else if (typ === 'cliff') cliff(num);
    else if (typ === 'drop') drop(num);
    else if (typ === 'guard') flat(num, 'guard');
    else if (typ === 'archer') flat(num, 'archer');
    else if (typ === 'spikes') flat(num, 'spikes');
    else if (typ === 'floaters') floaters();
    if (cx < len) flat(4, 'plain');
  }

  var guard = 0;
  while (cx < len && guard++ < 400) {
    if (endless) d = 0.12 + 0.88 * Math.min(1, cx / (len * 0.75));
    var ty = choose();
    if (ty === lastType && (ty === 'cliff' || ty === 'drop' || ty === 'climb' || ty === 'floaters')) ty = 'flat';
    lastType = ty;
    switch (ty) {
      case 'flat': flat(4 + ri(5), 'plain'); break;
      case 'gap': gap(2 + ri(3), ri(5) - 2 + (gy > 11 ? -1 : 0)); break;
      case 'floaters': floaters(); break;
      case 'stairs': stairs(2 + ri(3), (gy > 10 && R() < 0.65) ? -1 : 1); break;
      case 'cliff': cliff(2 + ri(d > 0.45 ? 3 : 2)); break;
      case 'drop': drop(1 + ri(3)); break;
      case 'climb': climb(); break;
      case 'guard': flat(7 + ri(4), 'guard'); break;
      case 'archer': flat(6 + ri(4), 'archer'); break;
      case 'spikes': flat(10 + ri(3), 'spikes'); break;
      case 'saw': flat(10 + ri(4), 'saw'); break;
      case 'bat': flat(6 + ri(3), 'bat'); break;
    }
    // breathing room before hazards
    if (ty === 'guard' || ty === 'archer' || ty === 'spikes' || ty === 'saw' || ty === 'bat') flat(3, 'plain');
  }

  if (!boss) {
    flat(5, 'plain');
    var exitX = cx;
    flat(8, 'plain');
    L.exit = { x: (exitX + 4) * T, y: gy * T };
    ents.push({ t: 'exit', x: L.exit.x, y: L.exit.y });
    ents.push({ t: 'cp', x: (exitX - 2) * T, y: gy * T });
  } else {
    flat(5, 'plain');
    ents.push({ t: 'cp', x: (cx - 3) * T, y: gy * T });
    var ax = cx;
    fill(ax, ax + ARENA, gy);
    // walls around arena (right side + ceiling-ish pillar)
    for (var yy = 0; yy < H; yy++) { set(ax + ARENA, yy, 1); set(ax + ARENA + 1, yy, 1); set(ax + ARENA + 2, yy, 1); }
    L.arena = { x0: ax * T, x1: (ax + ARENA) * T, trigger: (ax + 4) * T, gate: { x: ax, y0: gy - 9, y1: gy - 1 } };
    var hp = [8, 11, 14, 18][world];
    ents.push({ t: 'boss', x: (ax + 22) * T, y: gy * T, hp: hp, world: world });
    L.exit = { x: (ax + ARENA - 3) * T, y: gy * T };
    ents.push({ t: 'exit', x: L.exit.x, y: L.exit.y, boss: true });
    for (var h2 = 0; h2 < 3; h2++) ents.push({ t: 'heart', x: (ax + 9 + h2 * 5) * T + 16, y: (gy - 2) * T + 16, boss: true });
    cx = ax + ARENA;
  }
  L.len = cx;
  // drop any coin that ended up inside solid terrain
  L.ents = ents.filter(function (e) {
    if (e.t !== 'coin') return true;
    var tx = Math.floor(e.x / T), ty = Math.floor(e.y / T);
    return tileAt(L, tx, ty) === 0;
  });
  L.coins = 0;
  for (var ci = 0; ci < L.ents.length; ci++) if (L.ents[ci].t === 'coin') L.coins++;
  return L;
}

var API = {
  T: T, PW: PW, PH: PH, C: C, LEVELS: LEVELS,
  tileAt: tileAt, createPlayer: createPlayer, stepPlayer: stepPlayer, hazardAt: hazardAt,
  buildLevel: buildLevel, rng: rng
};
if (typeof module !== 'undefined' && module.exports) module.exports = API;
else root.SDCore = API;
})(typeof window !== 'undefined' ? window : this);
