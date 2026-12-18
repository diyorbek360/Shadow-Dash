/* Shadow Dash - procedural audio (WebAudio): SFX + generative music. No asset files. */
(function (root) {
'use strict';
var ctx = null, master, sfxG, musG, noiseBuf = null;
var on = { sfx: true, music: true };
var musicOn = false, timer = null, nextT = 0, step = 0, theme = 0, boss = false, rnd = 1;
var IN = [0, 1, 5, 7, 8]; // "In" scale (japanese feel)
var ROOTS = [110, 98, 123.47, 87.31];

function init() {
  if (ctx) return true;
  var AC = root.AudioContext || root.webkitAudioContext;
  if (!AC) return false;
  try {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);
    sfxG = ctx.createGain(); sfxG.gain.value = 0.55; sfxG.connect(master);
    musG = ctx.createGain(); musG.gain.value = 0.2; musG.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; return false; }
  return true;
}
function resume() {
  if (!init()) return;
  if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
}
function suspend() { if (ctx && ctx.state === 'running') { try { ctx.suspend(); } catch (e) {} } }

function tone(f, dur, type, vol, slideTo, delay, dest) {
  if (!ctx) return;
  var t = ctx.currentTime + (delay || 0);
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(f, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || sfxG);
  o.start(t); o.stop(t + dur + 0.03);
}
function noise(dur, vol, freq, q, sweepTo, delay, dest, type) {
  if (!ctx) return;
  var t = ctx.currentTime + (delay || 0);
  var s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  var f = ctx.createBiquadFilter(); f.type = type || 'bandpass';
  f.frequency.setValueAtTime(freq, t); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  f.Q.value = q || 1;
  var g = ctx.createGain();
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || sfxG);
  s.start(t); s.stop(t + dur + 0.03);
}

var SFX = {
  jump: function () { tone(330, 0.16, 'square', 0.12, 700); },
  djump: function () { tone(520, 0.16, 'square', 0.12, 1000); noise(0.12, 0.12, 3000, 1, 6000); },
  wjump: function () { tone(280, 0.14, 'square', 0.12, 640); noise(0.08, 0.1, 2000, 2); },
  land: function () { noise(0.07, 0.12, 380, 1, 150, 0, null, 'lowpass'); },
  dash: function () { noise(0.2, 0.28, 900, 0.8, 3600); tone(220, 0.18, 'sawtooth', 0.05, 90); },
  slash: function () { noise(0.14, 0.32, 2200, 1.2, 5200); tone(900, 0.1, 'triangle', 0.05, 300); },
  star: function () { tone(1500, 0.07, 'triangle', 0.09, 2400); noise(0.08, 0.1, 5000, 3); },
  hit: function () { noise(0.12, 0.32, 700, 1, 200); tone(180, 0.12, 'square', 0.14, 60); },
  kill: function () { noise(0.22, 0.34, 600, 0.8, 120); tone(320, 0.2, 'square', 0.12, 70); },
  coin: function () { tone(988, 0.07, 'square', 0.09); tone(1319, 0.16, 'square', 0.09, null, 0.06); },
  heart: function () { tone(523, 0.1, 'triangle', 0.16); tone(659, 0.1, 'triangle', 0.16, null, 0.09); tone(784, 0.22, 'triangle', 0.16, null, 0.18); },
  hurt: function () { tone(260, 0.3, 'sawtooth', 0.18, 70); noise(0.2, 0.25, 500, 1, 150); },
  die: function () { tone(400, 0.7, 'sawtooth', 0.16, 50); noise(0.5, 0.25, 800, 0.7, 90); },
  cp: function () { tone(660, 0.12, 'triangle', 0.15); tone(990, 0.3, 'triangle', 0.15, null, 0.1); },
  win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.28, 'square', 0.1, null, i * 0.11); tone(f / 2, 0.3, 'triangle', 0.12, null, i * 0.11); }); },
  click: function () { tone(700, 0.05, 'square', 0.07, 900); },
  bossHit: function () { noise(0.2, 0.4, 400, 0.8, 100); tone(110, 0.25, 'square', 0.18, 50); },
  bossRoar: function () { tone(90, 0.7, 'sawtooth', 0.2, 50); noise(0.6, 0.25, 300, 0.6, 90); },
  arrow: function () { noise(0.12, 0.16, 2600, 2, 1200); },
  gate: function () { noise(0.4, 0.3, 200, 0.7, 80, 0, null, 'lowpass'); tone(70, 0.4, 'square', 0.15, 40); }
};
function play(n) {
  if (!on.sfx) return;
  if (!ctx || ctx.state !== 'running') return;
  if (SFX[n]) SFX[n]();
}

/* ---- music ---- */
function r() { rnd = (rnd * 16807) % 2147483647; return rnd / 2147483647; }
function pluck(f, t, dur, vol) {
  var o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  o.type = 'triangle'; o.frequency.value = f;
  fl.type = 'lowpass'; fl.frequency.setValueAtTime(2600, t); fl.frequency.exponentialRampToValueAtTime(500, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(fl); fl.connect(g); g.connect(musG); o.start(t); o.stop(t + dur + 0.05);
}
function bass(f, t, dur) {
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(musG); o.start(t); o.stop(t + dur + 0.05);
}
function drum(t, big) {
  var o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(big ? 120 : 160, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.22);
  g.gain.setValueAtTime(big ? 1.3 : 0.8, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
  o.connect(g); g.connect(musG); o.start(t); o.stop(t + 0.32);
}
function hat(t, v) {
  var s = ctx.createBufferSource(); s.buffer = noiseBuf;
  var f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
  var g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
  s.connect(f); f.connect(g); g.connect(musG); s.start(t); s.stop(t + 0.06);
}
var bar = 0, melody = [];
function genMelody() {
  melody = [];
  for (var i = 0; i < 16; i++) melody.push(r() < (boss ? 0.62 : 0.42) ? IN[Math.floor(r() * 5)] + (r() < 0.3 ? 12 : 0) : -1);
}
function schedule() {
  if (!ctx || !musicOn) return;
  var spb = boss ? 0.2 : 0.27; // seconds per 8th
  var root = ROOTS[theme % 4];
  while (nextT < ctx.currentTime + 0.35) {
    var s = step % 16;
    if (s === 0) { genMelody(); bar++; }
    var chordOff = [0, 0, 5, 7][Math.floor(step / 16) % 4] * 0 + [0, 0, 5, 3][Math.floor(step / 16) % 4];
    if (s % 4 === 0) bass(root * Math.pow(2, chordOff / 12), nextT, spb * 3.5);
    if (s === 0 || s === 8) drum(nextT, true);
    else if (boss && (s === 4 || s === 12 || s === 14)) drum(nextT, false);
    else if (!boss && s === 12) drum(nextT, false);
    if (s % 2 === 1 || boss) hat(nextT, boss ? 0.12 : 0.07);
    var m = melody[s];
    if (m >= 0) pluck(root * 4 * Math.pow(2, (m + chordOff) / 12), nextT, spb * 2.2, 0.32);
    nextT += spb; step++;
  }
}
function startMusic(th, isBoss) {
  theme = th || 0; boss = !!isBoss; rnd = 7919 + theme * 131 + (boss ? 17 : 0);
  if (!on.music) { musicOn = false; stopMusic(); return; }
  if (!init()) return;
  stopMusic();
  musicOn = true; step = 0; nextT = ctx.currentTime + 0.1;
  timer = setInterval(schedule, 100);
}
function stopMusic() { musicOn = false; if (timer) { clearInterval(timer); timer = null; } }
function setOn(k, v) { on[k] = v; if (k === 'music' && !v) stopMusic(); }

root.SDAudio = { init: init, resume: resume, suspend: suspend, play: play, startMusic: startMusic, stopMusic: stopMusic, setOn: setOn, isOn: function (k) { return on[k]; } };
})(window);
