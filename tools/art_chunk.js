/* ---------------- SPRITE ART (Pixel Adventure, CC0, by Pixel Frog) ----------------
   The world is drawn into a low-res canvas where 1 art pixel = 2 logical units,
   so every sprite is drawn at exactly 2x its native size and positions snap to even units. */
var PW = root.SDCore ? root.SDCore.PW : 30, PH = root.SDCore ? root.SDCore.PH : 44;
var BASE = 'assets/';
var IMG = {};
var ASSETS = ['hero_idle', 'hero_run', 'hero_jump', 'hero_fall', 'hero_djump', 'hero_wall', 'hero_hit',
  'guard_idle', 'guard_run', 'guard_hit', 'archer_idle', 'archer_run', 'archer_hit',
  'bossA_idle', 'bossA_blink', 'bossA_hitL', 'bossA_hitR', 'bossB_idle', 'bossB_blink', 'bossB_hitL', 'bossB_hitR',
  'bossC_idle', 'bossC_blink', 'bossC_hitL', 'bossC_hitR', 'bossD_idle', 'bossD_blink', 'bossD_hitL', 'bossD_hitR',
  'tiles_w1', 'tiles_w2', 'tiles_w3', 'tiles_w4', 'spikes', 'saw', 'fruits', 'collected',
  'cp_off', 'cp_out', 'cp_idle', 'end_idle', 'end_pressed', 'start_idle'];

function loadArt(done) {
  var n = 0, total = ASSETS.length;
  ASSETS.forEach(function (name) {
    var im = new Image();
    im.onload = im.onerror = function () { n++; if (n === total) { buildHearts(); done(); } };
    im.src = BASE + name + '.png';
    IMG[name] = im;
  });
}

function spr(c, name, fi, fw, fh, dx, dy, flip, sy) {
  var im = IMG[name];
  if (!im || !im.naturalWidth) return;
  var dw = fw * 2, dh = fh * 2;
  dx = Math.round(dx / 2) * 2; dy = Math.round(dy / 2) * 2;
  sy = sy || 0;
  if (flip) {
    c.save(); c.translate(dx + dw, dy); c.scale(-1, 1);
    c.drawImage(im, fi * fw, sy, fw, fh, 0, 0, dw, dh); c.restore();
  } else c.drawImage(im, fi * fw, sy, fw, fh, dx, dy, dw, dh);
}
function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, w, h); }

/* ---- pixel bitmaps (hearts) ---- */
var HEART = [
  '..KKK...KKK..', '.KRRRK.KRRRK.', 'KRWWRRKRRRRRK', 'KRWRRRRRRRRRK', 'KRRRRRRRRRRRK', 'KRRRRRRRRRRRK',
  '.KRRRRRRRRRK.', '..KRRRRRRRK..', '...KRRRRRK...', '....KRRRK....', '.....KRK.....', '......K......'];
var heartFull = null, heartEmpty = null;
function bitmapCanvas(rows, pal) {
  var cv = document.createElement('canvas'); cv.width = rows[0].length; cv.height = rows.length;
  var c = cv.getContext('2d');
  for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) {
    var ch = rows[y][x]; if (ch === '.' || !pal[ch]) continue;
    c.fillStyle = pal[ch]; c.fillRect(x, y, 1, 1);
  }
  return cv;
}
function buildHearts() {
  heartFull = bitmapCanvas(HEART, { K: '#2a0f1c', R: '#ff3b61', W: '#ffc2cf' });
  heartEmpty = bitmapCanvas(HEART, { K: '#14162c', R: '#2a2d4a', W: '#3a3e62' });
}
function drawHeartIcon(c, x, y, s, full) {
  var cv = full ? heartFull : heartEmpty; if (!cv) return;
  c.imageSmoothingEnabled = false;
  c.drawImage(cv, x - cv.width * s / 2, y - cv.height * s / 2, cv.width * s, cv.height * s);
}
function drawFruitIcon(c, x, y, s) {
  var im = IMG.fruits; if (!im || !im.naturalWidth) return;
  c.imageSmoothingEnabled = false;
  c.drawImage(im, 10, 7, 12, 14, x - 6 * s, y - 7 * s, 12 * s, 14 * s);
}

/* ---- tiles ---- */
var SHADE = [];
for (var si = 0; si < 6; si++) SHADE.push('rgba(0,0,14,' + (si * 0.085).toFixed(3) + ')');

function ensureDepth(L) {
  if (L._depth) return;
  var d = new Uint8Array(L.w * L.h);
  for (var x = 0; x < L.w; x++) {
    var run = 0;
    for (var y = 0; y < L.h; y++) {
      if (L.g[y * L.w + x] === 1) { d[y * L.w + x] = Math.min(5, run); run++; } else run = 0;
    }
  }
  L._depth = d;
}
function solid(L, x, y) { return x >= 0 && x < L.w && y >= 0 && y < L.h && L.g[y * L.w + x] === 1; }

function drawTiles(c, L, camX, camY, vw, vh, world, t) {
  ensureDepth(L);
  var img = IMG['tiles_w' + (world + 1)];
  if (!img || !img.naturalWidth) return;
  var x0 = Math.max(0, Math.floor(camX / T) - 1), x1 = Math.min(L.w - 1, Math.ceil((camX + vw) / T) + 1);
  var y0 = Math.max(0, Math.floor(camY / T) - 1), y1 = Math.min(L.h - 1, Math.ceil((camY + vh) / T) + 1);
  var x, y, tt, tx, ty;
  c.imageSmoothingEnabled = false;
  for (y = y0; y <= y1; y++) {
    for (x = x0; x <= x1; x++) {
      tt = L.g[y * L.w + x];
      if (!tt) continue;
      tx = x * T; ty = y * T;
      if (tt === 1) {
        var up = !solid(L, x, y - 1), dn = !solid(L, x, y + 1), lf = !solid(L, x - 1, y), rt = !solid(L, x + 1, y);
        var col = (lf && rt) ? 1 : (lf ? 0 : (rt ? 2 : 1));
        var row = up ? 0 : (dn ? 2 : 1);
        c.drawImage(img, col * 16, row * 16, 16, 16, tx, ty, T, T);
        var dp = L._depth[y * L.w + x];
        if (dp > 0) { c.fillStyle = SHADE[dp]; c.fillRect(tx, ty, T, T); }
      } else if (tt === 2) {
        var pl = x > 0 && L.g[y * L.w + x - 1] === 2, pr = x < L.w - 1 && L.g[y * L.w + x + 1] === 2;
        c.drawImage(img, (!pl && pr) ? 0 : ((pl && !pr) ? 32 : 16), 48, 16, 16, tx, ty, T, T);
      } else if (tt === 3) {
        c.drawImage(IMG.spikes, 0, 0, 16, 16, tx, ty, T, T);
      }
    }
  }
}

/* ---- sword (pixel line) ---- */
function blade(c, ox, oy, ang, len) {
  var n = Math.floor(len / 2), i, x, y;
  for (i = 0; i < n; i++) {
    x = Math.round((ox + Math.cos(ang) * i * 2) / 2) * 2; y = Math.round((oy + Math.sin(ang) * i * 2) / 2) * 2;
    c.fillStyle = '#1a2036'; c.fillRect(x - 2, y - 2, 6, 6);
  }
  for (i = 0; i < n; i++) {
    x = Math.round((ox + Math.cos(ang) * i * 2) / 2) * 2; y = Math.round((oy + Math.sin(ang) * i * 2) / 2) * 2;
    c.fillStyle = i < 2 ? '#8a5a32' : (i === n - 1 ? '#ffffff' : '#dce8ff');
    c.fillRect(x, y, 2, 2);
  }
}
function exclaim(c, x, y) { px(c, x - 2, y, 4, 12, '#ff3b3b'); px(c, x - 2, y + 16, 4, 4, '#ff3b3b'); }

/* ---- hero: S = {t, inv, hurtAge, djAge, pressing, dead, deadT, slashT, slashDur} ---- */
function drawHero(c, P, S, ghostAlpha) {
  var f = P.face || 1, name, fi, t = S.t, air = !P.ground;
  if (!ghostAlpha && S.inv > 0 && !S.dead && Math.floor(t * 22) % 2 === 0) return;
  if (S.dead) { name = 'hero_hit'; fi = 3; }
  else if (S.hurtAge >= 0 && S.hurtAge < 0.35) { name = 'hero_hit'; fi = Math.min(6, Math.floor(S.hurtAge * 20)); }
  else if (P.dashT > 0) { name = 'hero_djump'; fi = Math.floor(t * 45) % 6; }
  else if (air && S.djAge >= 0 && S.djAge < 0.42) { name = 'hero_djump'; fi = Math.min(5, Math.floor(S.djAge * 14)); }
  else if (air && P.wall && P.vy > 0 && S.pressing) { name = 'hero_wall'; fi = Math.floor(t * 14) % 5; }
  else if (air) { name = P.vy < 0 ? 'hero_jump' : 'hero_fall'; fi = 0; }
  else if (Math.abs(P.vx) > 30) { name = 'hero_run'; fi = Math.floor(t * (14 + Math.abs(P.vx) / 230 * 10)) % 12; }
  else { name = 'hero_idle'; fi = Math.floor(t * 16) % 11; }
  var dx = P.x + PW / 2 - 32, dy = P.y + PH - 64;
  var flip = f < 0;
  if (name === 'hero_wall') flip = P.wall > 0 ? false : true;
  if (ghostAlpha) c.globalAlpha = ghostAlpha;
  if (S.dead) {
    c.save(); c.translate(P.x + PW / 2, P.y + PH / 2); c.rotate((S.deadT || 0) * 9 * f);
    spr(c, name, fi, 32, 32, -32, -40, flip); c.restore();
  } else spr(c, name, fi, 32, 32, dx, dy, flip);
  if (ghostAlpha) c.globalAlpha = 1;
  // katana while slashing
  if (!ghostAlpha && S.slashT > 0 && !S.dead) {
    var pr = 1 - S.slashT / S.slashDur, a = -1.7 + pr * 2.7;
    var ang = f > 0 ? a : Math.PI - a;
    blade(c, P.x + PW / 2 + f * 12, P.y + PH * 0.5, ang, 40);
  }
}

function drawSlashFx(c, P, S) {
  if (!(S.slashT > 0)) return;
  var pr = 1 - S.slashT / S.slashDur, f = P.face || 1;
  var cx = P.x + PW / 2 + f * 10, cy = P.y + PH * 0.5;
  c.save(); c.translate(cx, cy); c.scale(f, 1);
  var a0 = -1.5 + pr * 0.5, a1 = -1.5 + pr * 2.8 + 0.15, al = 1 - pr * 0.75;
  c.lineCap = 'butt';
  c.strokeStyle = 'rgba(190,225,255,' + (0.4 * al).toFixed(2) + ')'; c.lineWidth = 14;
  c.beginPath(); c.arc(-4, 0, 44, a0, a1); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,' + (0.95 * al).toFixed(2) + ')'; c.lineWidth = 6;
  c.beginPath(); c.arc(-4, 0, 44, a0 + 0.1, a1); c.stroke();
  c.restore();
}

/* ---- enemies ---- */
function drawGuard(c, e, t) {
  var f = e.dir, name, fi;
  if (e.flash > 0) { name = 'guard_hit'; fi = 0; }
  else if (e.state === 'lunge') { name = 'guard_run'; fi = Math.floor(t * 30) % 12; }
  else if (e.state === 'chase' || e.state === 'patrol') { name = 'guard_run'; fi = Math.floor(t * (e.state === 'chase' ? 22 : 12)) % 12; }
  else { name = 'guard_idle'; fi = Math.floor(t * 14) % 11; }
  var sh = e.state === 'windup' ? Math.round(Math.sin(t * 70) * 2) : 0;
  spr(c, name, fi, 32, 32, e.x - 36 + sh, e.y - 64, f < 0);
  var raise = e.state === 'windup', lunge = e.state === 'lunge';
  var ang = raise ? -1.25 : (lunge ? 0.05 : 0.65);
  blade(c, e.x + f * 16 + sh, e.y - 26, f > 0 ? ang : Math.PI - ang, lunge ? 44 : 32);
  if (raise) exclaim(c, e.x, e.y - 96);
}

function drawArcher(c, e, t) {
  var f = e.dir, flash = e.flash > 0;
  spr(c, flash ? 'archer_hit' : 'archer_idle', flash ? 0 : Math.floor(t * 14) % 11, 32, 32, e.x - 32, e.y - 64, f < 0);
  var draw = e.state === 'aim' ? Math.min(1, e.aimT / 0.45) : 0;
  var bx = e.x + f * 20, by = e.y - 30, i, offs = [0, 2, 4, 4, 4, 2, 0];
  for (i = 0; i < 7; i++) px(c, bx + f * offs[i] - (f < 0 ? 2 : 0), by - 14 + i * 4, 2, 4, '#7a4a2a');
  var nx = bx - f * (4 + draw * 12);
  px(c, bx - (f < 0 ? 2 : 0), by - 14, 2, 2, '#e8e8f0');
  px(c, nx - (f < 0 ? 2 : 0), by - 2, 2, 2, '#e8e8f0');
  px(c, bx - (f < 0 ? 2 : 0), by + 12, 2, 2, '#e8e8f0');
  if (e.state === 'aim') {
    for (i = 0; i < 9; i++) px(c, nx + f * i * 4 - (f < 0 ? 2 : 0), by - 2, 2, 2, i === 8 ? '#ffffff' : '#d9c9a0');
    c.fillStyle = 'rgba(255,90,60,' + (0.25 + 0.5 * draw).toFixed(2) + ')';
    c.fillRect(Math.round((e.x + f * 52) / 2) * 2 - 4, by - 6, 8, 8);
  }
}

function drawBat(c, e, t) {
  var asleep = e.state === 'sleep';
  var flap = asleep ? 0.2 : Math.sin(t * 22 + e.ph);
  var cx = Math.round(e.x / 2) * 2, cy = Math.round(e.y / 2) * 2, K = '#1c1230', Pu = '#6b3fa0', Lt = '#9a63d6';
  if (e.flash > 0) { K = '#ffffff'; Pu = '#ffffff'; Lt = '#ffffff'; }
  var dir, i;
  for (dir = -1; dir <= 1; dir += 2) {
    for (i = 0; i < 6; i++) {
      var wx = dir > 0 ? cx + 8 + i * 4 : cx - 8 - i * 4 - 4;
      var h = 20 - i * 3, top = cy - 4 - Math.round((flap * (i * 3 + 3)) / 2) * 2 + i * 2;
      px(c, wx, top - 2, 4, h + 4, K);
      px(c, wx, top, 4, h, i % 2 ? Pu : Lt);
    }
  }
  px(c, cx - 8, cy - 10, 16, 22, K); px(c, cx - 6, cy - 8, 12, 18, Pu); px(c, cx - 4, cy - 6, 8, 6, Lt);
  px(c, cx - 8, cy - 16, 6, 8, K); px(c, cx + 2, cy - 16, 6, 8, K); px(c, cx - 6, cy - 14, 2, 4, Pu); px(c, cx + 4, cy - 14, 2, 4, Pu);
  px(c, cx - 4, cy - 4, 2, 2, asleep ? '#222' : '#ff4a6a'); px(c, cx + 2, cy - 4, 2, 2, asleep ? '#222' : '#ff4a6a');
  if (!asleep) { px(c, cx - 4, cy + 4, 2, 4, '#fff'); px(c, cx + 2, cy + 4, 2, 4, '#fff'); }
}

function drawSaw(c, e, t) {
  var i, n;
  c.fillStyle = 'rgba(0,0,0,0.4)';
  if (e.axis === 'h') {
    var ry = Math.round(e.cy0 / 2) * 2 - 2;
    c.fillRect(Math.round(e.a0 / 2) * 2, ry, Math.round((e.a1 - e.a0) / 2) * 2, 4);
    c.fillStyle = '#5a5f78'; n = Math.floor((e.a1 - e.a0) / 24);
    for (i = 0; i <= n; i++) c.fillRect(Math.round((e.a0 + i * 24) / 2) * 2, ry, 4, 4);
  } else {
    var rx = Math.round(e.cx0 / 2) * 2 - 2;
    c.fillRect(rx, Math.round(e.a0 / 2) * 2, 4, Math.round((e.a1 - e.a0) / 2) * 2);
  }
  spr(c, 'saw', Math.floor(t * 30) % 8, 19, 19, e.x - 19, e.y - 19, false);
}

var BOSS = [
  { p: 'bossA', fw: 54, fh: 52, ox: 27, bot: 48 }, { p: 'bossB', fw: 42, fh: 42, ox: 21, bot: 37 },
  { p: 'bossC', fw: 54, fh: 52, ox: 27, bot: 48 }, { p: 'bossD', fw: 42, fh: 42, ox: 21, bot: 37 }];
function drawBoss(c, e, t, world) {
  var B = BOSS[world] || BOSS[0], name = B.p + '_idle', fi = 0, shake = 0, hop = 0;
  if (e.flash > 0) { name = B.p + '_hitL'; fi = 0; }
  else if (e.state === 'tele') { name = B.p + '_blink'; fi = Math.floor(t * 14) % 4; shake = Math.round(Math.sin(t * 80) * 2); }
  else if (e.state === 'stun') { name = B.p + (e.dir < 0 ? '_hitL' : '_hitR'); fi = 2 + (Math.floor(t * 5) % 2); }
  else if (e.state === 'dying') { if (Math.floor(t * 20) % 2) { name = B.p + '_hitL'; } }
  if (Math.abs(e.vx) > 5 && e.state !== 'charge') hop = -Math.abs(Math.sin(t * 7)) * 8;
  spr(c, name, fi, B.fw, B.fh, e.x - B.ox * 2 + shake, e.y - B.bot * 2 + hop, false);
  if (e.state === 'tele') exclaim(c, e.x, e.y - B.bot * 2 - 28);
  if (e.state === 'stun') {
    for (var q = 0; q < 3; q++) {
      var a = t * 4 + q * 2.1;
      px(c, e.x + Math.cos(a) * 36, e.y - B.bot * 2 - 12 + Math.sin(a) * 8, 4, 4, '#ffe14a');
    }
  }
}

/* ---- items ---- */
function drawFruit(c, e, t) {
  var fi = Math.floor(t * 20 + e.x * 0.03) % 17, bob = Math.round(Math.sin(t * 3 + e.x * 0.1) * 2) * 2 / 2;
  spr(c, 'fruits', fi, 32, 32, e.x - 32, e.y - 28 + bob, false, (e.type || 0) * 32);
}
function drawCollectFx(c, fx) {
  var fi = Math.floor(fx.age * 22);
  if (fi < 6) spr(c, 'collected', fi, 32, 32, fx.x - 32, fx.y - 32, false);
}
function drawHeartItem(c, e, t) {
  if (!heartFull) return;
  var y = e.y + Math.round(Math.sin(t * 3 + e.x) * 2) * 2 / 2;
  c.fillStyle = 'rgba(255,80,110,0.22)'; c.beginPath(); c.arc(e.x, y, 20, 0, PI * 2); c.fill();
  c.imageSmoothingEnabled = false;
  c.drawImage(heartFull, Math.round((e.x - 13) / 2) * 2, Math.round((y - 12) / 2) * 2, 26, 24);
}
function drawCheckpoint(c, e, t) {
  var dx = e.x - 46, dy = e.y - 128;
  if (!e.on) spr(c, 'cp_off', 0, 64, 64, dx, dy, false);
  else {
    var age = t - e.onT;
    if (age < 1.3) spr(c, 'cp_out', Math.min(25, Math.floor(age * 20)), 64, 64, dx, dy, false);
    else spr(c, 'cp_idle', Math.floor(t * 10) % 10, 64, 64, dx, dy, false);
  }
}
function drawStart(c, x, y) { spr(c, 'start_idle', 0, 64, 64, x - 66, y - 128, false); }
function drawExit(c, e, t, active, pressedAge) {
  var dx = e.x - 64, dy = e.y - 128;
  if (active) {
    var g = c.createRadialGradient(e.x, e.y - 50, 4, e.x, e.y - 50, 90);
    g.addColorStop(0, 'rgba(255,230,140,0.55)'); g.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = g; c.fillRect(e.x - 100, e.y - 150, 200, 170);
    if (pressedAge >= 0) spr(c, 'end_pressed', Math.min(7, Math.floor(pressedAge * 14)), 64, 64, dx, dy, false);
    else spr(c, 'end_idle', 0, 64, 64, dx, dy + Math.round(Math.sin(t * 3)) * 2, false);
  } else {
    c.globalAlpha = 0.4; spr(c, 'end_idle', 0, 64, 64, dx, dy, false); c.globalAlpha = 1;
  }
}

