/* Shadow Dash - main game: state, combat, enemies, boss, UI, input, loop */
(function () {
'use strict';
var Core = window.SDCore, Gfx = window.SDGfx, Au = window.SDAudio;
var T = Core.T, PW = Core.PW, PH = Core.PH, NL = Core.LEVELS;
var $ = function (id) { return document.getElementById(id); };
var cv = $('c'), ctx = cv.getContext('2d');

/* ================= i18n ================= */
var I18N = {
  ru: {
    sub: 'Ниндзя-платформер', play: 'Играть', cont: 'Продолжить', levels: 'Уровни', skins: 'Скины', settings: 'Настройки',
    sound: 'Звуки', music: 'Музыка', vib: 'Вибрация', lang: 'Язык', reset: 'Сбросить прогресс', back: 'Назад',
    resume: 'Продолжить', restart: 'Заново', menu: 'В меню', next: 'Дальше', retry: 'Ещё раз', done: 'Уровень пройден!',
    dead: 'Ты пал в бою', coins: 'Монеты', time: 'Время', paused: 'Пауза', locked: 'Закрыто', unlockAt: 'нужно монет: ',
    reset_q: 'Удалить весь прогресс?', yes: 'Да', no: 'Нет', rotate: 'Поверни телефон горизонтально', on: 'Вкл', off: 'Выкл',
    boss: 'ЖЕЛЕЗНАЯ ГОЛОВА', level: 'Уровень', finished: 'Ты прошёл все уровни! Спасибо за игру!', total: 'Всего монет',
    worlds: ['Лунный бамбук', 'Багровый закат', 'Ледяные пики', 'Огненная крепость'],
    h_move: 'Беги кнопками ◀ ▶', h_jump: 'Держи ПРЫЖОК — прыгнешь выше', h_djump: 'Нажми прыжок ещё раз в воздухе — двойной прыжок!',
    h_slash: 'Удар мечом — победи стражника (или прыгни ему на голову)', h_star: 'Бросай сюрикены, чтобы сбить лучника', h_dash: 'Рывок делает тебя неуязвимым на миг',
    h_wall: 'Скользи по стене и прыгай от неё вверх!', newbest: 'Новый рекорд!',
    ads: 'Реклама',
    adsSub: 'Показывать после каждой N-й игры. Можно отключить бесплатно.',
    adOff: 'Выкл',
    adTag: 'ТЕСТОВАЯ РЕКЛАМА',
    adBody: 'Здесь будет рекламный ролик',
    adHint: 'Отключить: Настройки → Реклама',
    adClose: 'Закрыть',
    adWait: 'Закрыть через {n}',
    endless: 'Бесконечный',
    daily: 'Ежедневный',
    shop: 'Магазин',
    quests: 'Задания',
    missions: 'Задания дня',
    trophies: 'Достижения',
    buy: 'Купить',
    max: 'МАКС',
    bank: 'Кошелёк',
    dist: 'Дистанция',
    score: 'Счёт',
    best: 'Рекорд',
    perfect: 'Без урона!',
    runover: 'Забег окончен',
    runwin: 'Забег пройден!',
    newrun: 'Новый забег',
    streak: 'Серия дней',
    reward: 'бонус',
    revived: 'Второй шанс!',
    h_shield: 'Щит держит удары спереди: бей, когда он замахнулся, или прыгни на голову',
    up_hp: 'Сердце',
    ud_hp: '+1 максимальное здоровье',
    up_dash: 'Быстрый рывок',
    ud_dash: 'Рывок перезаряжается быстрее',
    up_magnet: 'Магнит',
    ud_magnet: 'Монеты летят издалека',
    up_star: 'Сюрикены',
    ud_star: 'Больше сюрикенов и быстрее перезарядка',
    up_blade: 'Длинный клинок',
    ud_blade: 'Удар мечом бьёт дальше',
    up_rev: 'Второй шанс',
    ud_rev: 'Один раз воскреснешь в забеге',
    t_kills: 'Убийца',
    d_kills: 'Победи врагов: {n}',
    t_coins: 'Сборщик',
    d_coins: 'Собери монет: {n}',
    t_stomps: 'Топтун',
    d_stomps: 'Прыгни на голову врагам: {n}',
    t_wall: 'Паук',
    d_wall: 'Прыжки от стен: {n}',
    t_dash: 'Молния',
    d_dash: 'Сделай рывков: {n}',
    t_shurikens: 'Меткий',
    d_shurikens: 'Попади сюрикеном: {n}',
    t_shield: 'Щитолом',
    d_shield: 'Победи стражей со щитом: {n}',
    t_bosses: 'Охотник на боссов',
    d_bosses: 'Победи боссов: {n}',
    t_levels: 'Путник',
    d_levels: 'Пройди уровней: {n}',
    t_perfect: 'Неуязвимый',
    d_perfect: 'Пройди уровней без урона: {n}',
    t_stars: 'Звёздный',
    d_stars: 'Собери звёзд: {n}',
    t_endless: 'Марафонец',
    d_endless: 'Пробеги в забеге метров: {n}',
    t_upgrades: 'Мастер',
    d_upgrades: 'Купи улучшений: {n}'
  },
  en: {
    sub: 'Ninja Platformer', play: 'Play', cont: 'Continue', levels: 'Levels', skins: 'Skins', settings: 'Settings',
    sound: 'Sound', music: 'Music', vib: 'Vibration', lang: 'Language', reset: 'Reset progress', back: 'Back',
    resume: 'Resume', restart: 'Restart', menu: 'Menu', next: 'Next', retry: 'Try again', done: 'Level complete!',
    dead: 'You have fallen', coins: 'Coins', time: 'Time', paused: 'Paused', locked: 'Locked', unlockAt: 'coins needed: ',
    reset_q: 'Delete all progress?', yes: 'Yes', no: 'No', rotate: 'Rotate your phone to landscape', on: 'On', off: 'Off',
    boss: 'IRON HEAD', level: 'Level', finished: 'You beat every level! Thanks for playing!', total: 'Total coins',
    worlds: ['Moonlit Bamboo', 'Crimson Dusk', 'Frozen Peaks', 'Ember Fortress'],
    h_move: 'Run with the ◀ ▶ buttons', h_jump: 'Hold JUMP to jump higher', h_djump: 'Tap jump again in the air for a double jump!',
    h_slash: 'Slash the guard with your sword (or stomp his head)', h_star: 'Throw shurikens to take down the archer', h_dash: 'Dash makes you invulnerable for a moment',
    h_wall: 'Slide down a wall and jump off it to climb!', newbest: 'New best!',
    ads: 'Ads',
    adsSub: 'Show after every Nth game. You can turn them off for free.',
    adOff: 'Off',
    adTag: 'TEST AD',
    adBody: 'An ad would play here',
    adHint: 'Turn off: Settings → Ads',
    adClose: 'Close',
    adWait: 'Close in {n}',
    endless: 'Endless',
    daily: 'Daily',
    shop: 'Shop',
    quests: 'Quests',
    missions: 'Daily missions',
    trophies: 'Trophies',
    buy: 'Buy',
    max: 'MAX',
    bank: 'Wallet',
    dist: 'Distance',
    score: 'Score',
    best: 'Best',
    perfect: 'Flawless!',
    runover: 'Run over',
    runwin: 'Run complete!',
    newrun: 'New run',
    streak: 'Day streak',
    reward: 'bonus',
    revived: 'Second chance!',
    h_shield: 'The shield blocks hits from the front: strike when he winds up, or stomp his head',
    up_hp: 'Heart',
    ud_hp: '+1 max health',
    up_dash: 'Quick dash',
    ud_dash: 'Dash recharges faster',
    up_magnet: 'Magnet',
    ud_magnet: 'Coins fly from afar',
    up_star: 'Shurikens',
    ud_star: 'More shurikens and faster reload',
    up_blade: 'Long blade',
    ud_blade: 'Sword reaches further',
    up_rev: 'Second chance',
    ud_rev: 'Revive once per run',
    t_kills: 'Slayer',
    d_kills: 'Defeat {n} enemies',
    t_coins: 'Collector',
    d_coins: 'Collect {n} coins',
    t_stomps: 'Stomper',
    d_stomps: 'Stomp {n} enemies',
    t_wall: 'Wall climber',
    d_wall: 'Wall-jump {n} times',
    t_dash: 'Lightning',
    d_dash: 'Dash {n} times',
    t_shurikens: 'Marksman',
    d_shurikens: 'Hit enemies with shurikens {n} times',
    t_shield: 'Shieldbreaker',
    d_shield: 'Defeat {n} shield guards',
    t_bosses: 'Boss hunter',
    d_bosses: 'Defeat {n} bosses',
    t_levels: 'Traveler',
    d_levels: 'Finish {n} levels',
    t_perfect: 'Untouchable',
    d_perfect: 'Finish {n} levels without damage',
    t_stars: 'Stargazer',
    d_stars: 'Earn {n} stars',
    t_endless: 'Marathoner',
    d_endless: 'Reach {n} m in a run',
    t_upgrades: 'Upgrader',
    d_upgrades: 'Buy {n} upgrades'
  },
  uz: {
    sub: 'Ninja platformer', play: 'O‘ynash', cont: 'Davom etish', levels: 'Bosqichlar', skins: 'Ko‘rinish', settings: 'Sozlamalar',
    sound: 'Ovoz', music: 'Musiqa', vib: 'Tebranish', lang: 'Til', reset: 'Progressni o‘chirish', back: 'Orqaga',
    resume: 'Davom etish', restart: 'Qaytadan', menu: 'Menyu', next: 'Keyingisi', retry: 'Yana urinish', done: 'Bosqich yakunlandi!',
    dead: 'Sen jangda yiqilding', coins: 'Tangalar', time: 'Vaqt', paused: 'Pauza', locked: 'Yopiq', unlockAt: 'tanga kerak: ',
    reset_q: 'Barcha progress o‘chirilsinmi?', yes: 'Ha', no: 'Yo‘q', rotate: 'Telefonni gorizontal buring', on: 'Yoq', off: 'O‘ch',
    boss: 'TEMIR BOSH', level: 'Bosqich', finished: 'Barcha bosqichlar yakunlandi! O‘ynaganingiz uchun rahmat!', total: 'Jami tanga',
    worlds: ['Oy nurli bambuk', 'Qip-qizil shafaq', 'Muzli cho‘qqilar', 'Olovli qal’a'],
    h_move: '◀ ▶ tugmalari bilan yuguring', h_jump: 'Balandroq sakrash uchun SAKRASHni bosib turing', h_djump: 'Havoda yana bosing — ikki karra sakrash!',
    h_slash: 'Qilich bilan soqchini uring (yoki boshiga sakrang)', h_star: 'Kamonchini yiqitish uchun syurikenni otng', h_dash: 'Zarba sizni bir zumda daxlsiz qiladi',
    h_wall: 'Devor bo‘ylab sirpaning va undan sakrab chiqing!', newbest: 'Yangi rekord!',
    ads: 'Reklama',
    adsSub: 'Har N-o‘yindan keyin ko‘rsatiladi. Bepul o‘chirib qo‘yish mumkin.',
    adOff: 'Yo‘q',
    adTag: 'SINOV REKLAMASI',
    adBody: 'Bu yerda reklama bo‘ladi',
    adHint: 'O‘chirish: Sozlamalar → Reklama',
    adClose: 'Yopish',
    adWait: '{n} soniyadan keyin yopish',
    endless: 'Cheksiz',
    daily: 'Kunlik',
    shop: 'Do‘kon',
    quests: 'Topshiriq',
    missions: 'Kunlik topshiriqlar',
    trophies: 'Yutuqlar',
    buy: 'Olish',
    max: 'MAKS',
    bank: 'Hamyon',
    dist: 'Masofa',
    score: 'Hisob',
    best: 'Rekord',
    perfect: 'Zarbasiz!',
    runover: 'Yugurish tugadi',
    runwin: 'Yugurish yakunlandi!',
    newrun: 'Yangi yugurish',
    streak: 'Kunlar seriyasi',
    reward: 'bonus',
    revived: 'Ikkinchi imkoniyat!',
    h_shield: 'Qalqon old tomondan zarbani to‘sadi: u qilich ko‘targanda uring yoki boshiga sakrang',
    up_hp: 'Yurak',
    ud_hp: '+1 maksimal salomatlik',
    up_dash: 'Tez zarba',
    ud_dash: 'Zarba tezroq tiklanadi',
    up_magnet: 'Magnit',
    ud_magnet: 'Tangalar uzoqdan uchib keladi',
    up_star: 'Syurikenlar',
    ud_star: 'Ko‘proq syuriken va tezroq qayta yuklash',
    up_blade: 'Uzun tig‘',
    ud_blade: 'Qilich uzoqroqqa yetadi',
    up_rev: 'Ikkinchi imkoniyat',
    ud_rev: 'Yugurishda bir marta tirilasiz',
    t_kills: 'Qotil',
    d_kills: '{n} ta dushmanni yeng',
    t_coins: 'Yig‘uvchi',
    d_coins: '{n} ta tanga yig‘ing',
    t_stomps: 'Bosuvchi',
    d_stomps: 'Dushman boshiga {n} marta sakrang',
    t_wall: 'Devorchi',
    d_wall: 'Devordan {n} marta sakrang',
    t_dash: 'Chaqmoq',
    d_dash: '{n} marta zarba bering',
    t_shurikens: 'Mergan',
    d_shurikens: 'Syuriken bilan {n} marta uring',
    t_shield: 'Qalqonsindiruvchi',
    d_shield: '{n} ta qalqonli soqchini yeng',
    t_bosses: 'Boss ovchisi',
    d_bosses: '{n} ta bossni yeng',
    t_levels: 'Sayyoh',
    d_levels: '{n} ta bosqichni yakunlang',
    t_perfect: 'Daxlsiz',
    d_perfect: '{n} ta bosqichni zarbasiz yakunlang',
    t_stars: 'Yulduzchi',
    d_stars: '{n} ta yulduz to‘plang',
    t_endless: 'Marafonchi',
    d_endless: 'Yugurishda {n} m masofaga yeting',
    t_upgrades: 'Usta',
    d_upgrades: '{n} ta yaxshilash oling'
  }
};
var LANGS = ['ru', 'en', 'uz'];
var lang = 'en';
function tr(k) { var d = I18N[lang] || I18N.en; return d[k] !== undefined ? d[k] : (I18N.en[k] !== undefined ? I18N.en[k] : k); }

/* ================= save ================= */
var SKINS = [
  { col: '#4dff8a', f: '', need: 0 }, { col: '#38d9ff', f: 'hue-rotate(60deg)', need: 40 }, { col: '#ffd24a', f: 'hue-rotate(-60deg)', need: 120 }, { col: '#b46bff', f: 'hue-rotate(150deg)', need: 240 }, { col: '#ff3b4e', f: 'hue-rotate(-120deg)', need: 380 },
  { col: '#3a3f55', f: 'grayscale(1) brightness(.6) contrast(1.4)', need: 520 }, { col: '#ffcf3a', f: 'sepia(1) saturate(4) hue-rotate(-12deg) brightness(1.15)', need: 760 }, { col: '#dfe8ff', f: 'grayscale(1) brightness(1.7) opacity(.75)', need: 1000 }
];
function defaults() {
  return { stars: {}, coins: {}, unlocked: 1, skin: 0, bank: 0, life: 0, up: { hp: 0, dash: 0, magnet: 0, star: 0, blade: 0, rev: 0 }, stats: {}, ach: {}, perfect: {}, seen: {},
    endBest: 0, endScore: 0, day: { key: '', best: 0, played: false }, streak: { n: 0, last: '' }, q: { day: '', list: [] } };
}
var save = (function () { var d = defaults(); d.v = 1; d.lang = ''; d.sfx = true; d.music = true; d.vib = true; d.ads = 5; d.adCount = 0; return d; })();
var SKEY = 'shadowdash_save_v1';
function loadSave() {
  try {
    var s = JSON.parse(localStorage.getItem(SKEY) || 'null');
    if (s && s.v === 1) for (var k in s) {
      if (save[k] && typeof save[k] === 'object' && !Array.isArray(save[k]) && s[k] && typeof s[k] === 'object') Object.assign(save[k], s[k]); else save[k] = s[k];
    }
  } catch (e) {}
  if (!(save.skin >= 0 && save.skin < SKINS.length)) save.skin = 0;
}
function writeSave() { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) {} }
function totalCoins() { var n = 0; for (var k in save.coins) n += save.coins[k] || 0; return n; }
function skinCoins() { return Math.max(totalCoins(), save.life || 0); }

/* ================= ads (optional, user controlled) ================= */
var ADS_OPTS = [0, 1, 2, 3, 5, 10], adDue = false, adBusy = false;
function adsAvailable() { return !window.AndroidBridge || typeof window.AndroidBridge.showAd === 'function'; }
function countGame() {
  adDue = false;
  if (!adsAvailable() || !(save.ads > 0)) return;
  save.adCount = (save.adCount | 0) + 1;
  if (save.adCount >= save.ads) { save.adCount = 0; adDue = true; }
  dirty = true;
}
function runAd(done) {
  if (adBusy) return; adBusy = true;
  var fin = function () { if (!adBusy) return; adBusy = false; done(); };
  if (window.AndroidBridge && typeof window.AndroidBridge.showAd === 'function') {
    window.__adDone = fin; setTimeout(fin, 12000);
    try { window.AndroidBridge.showAd(); } catch (e) { fin(); }
    return;
  }
  var prev = G.mode, n = 3, btn = $('adClose'), lab = btn.querySelector('span');
  G.mode = 'ad'; showScreen('adScreen');
  btn.disabled = true; lab.textContent = tr('adWait').replace('{n}', n);
  var iv = setInterval(function () {
    n--; if (n > 0) { lab.textContent = tr('adWait').replace('{n}', n); return; }
    clearInterval(iv); btn.disabled = false; lab.textContent = tr('adClose');
  }, 1000);
  btn.onclick = function () { if (btn.disabled) return; clearInterval(iv); fin(); };
}
function afterGame(fn) { if (adDue) { adDue = false; runAd(fn); } else fn(); }
function buildAdSeg() {
  var seg = $('adSeg'); seg.innerHTML = '';
  ADS_OPTS.forEach(function (v) {
    var b = document.createElement('button'); b.textContent = v ? v : tr('adOff'); if ((save.ads | 0) === v) b.className = 'sel';
    b.addEventListener('click', function () { Au.resume(); sfx('click'); save.ads = v; save.adCount = 0; writeSave(); buildAdSeg(); });
    seg.appendChild(b);
  });
  $('adsBox').style.display = adsAvailable() ? '' : 'none';
}

/* ================= meta: stats, missions, trophies, upgrades ================= */
var TROPHY = [
  { c: 'kills', g: [10, 60, 250], r: [20, 50, 120] }, { c: 'coins', g: [100, 600, 2500], r: [20, 50, 120] },
  { c: 'stomps', g: [5, 25, 100], r: [20, 50, 120] }, { c: 'wall', g: [10, 50, 200], r: [20, 50, 120] },
  { c: 'dash', g: [30, 150, 600], r: [20, 50, 120] }, { c: 'shurikens', g: [10, 60, 250], r: [20, 50, 120] },
  { c: 'shield', g: [3, 15, 60], r: [25, 60, 140] }, { c: 'bosses', g: [1, 4, 12], r: [30, 80, 200] },
  { c: 'levels', g: [1, 12, 40], r: [20, 60, 150] }, { c: 'perfect', g: [1, 4, 12], r: [30, 80, 180] },
  { c: 'stars', g: [12, 24, 36], r: [30, 80, 160] }, { c: 'endless', g: [40, 120, 300], r: [30, 80, 200] },
  { c: 'upgrades', g: [1, 6, 15], r: [20, 60, 150] }
];
var MIS = [
  { c: 'kills', g: [8, 12, 18], r: 25 }, { c: 'coins', g: [40, 70, 100], r: 20 }, { c: 'stomps', g: [3, 5, 8], r: 25 },
  { c: 'wall', g: [6, 10, 16], r: 20 }, { c: 'dash', g: [15, 25, 40], r: 20 }, { c: 'shurikens', g: [6, 10, 16], r: 25 },
  { c: 'levels', g: [1, 2, 3], r: 30 }, { c: 'perfect', g: [1, 1, 1], r: 40 }
];
var UPS = [
  { id: 'hp', max: 2, cost: [80, 200] }, { id: 'dash', max: 3, cost: [60, 140, 260] }, { id: 'magnet', max: 3, cost: [40, 100, 180] },
  { id: 'star', max: 3, cost: [60, 140, 260] }, { id: 'blade', max: 3, cost: [60, 140, 260] }, { id: 'rev', max: 1, cost: [250] }
];
var DASH_CDS = [0.65, 0.5, 0.4, 0.3], STAR_GAP = 0.18, STAR_REGEN = [1.2, 0.95, 0.75, 0.55], STAR_MAX = [3, 4, 5, 6], MAG_R = [70, 105, 140, 175], BLADE_W = [76, 90, 104, 118];
var ROMAN = ['I', 'II', 'III'];
var dirty = false;
function flush() { if (dirty) { dirty = false; writeSave(); } }
function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function hashStr(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function statVal(c) {
  var n = 0, k;
  if (c === 'stars') { for (k in save.stars) n += save.stars[k] || 0; return n; }
  if (c === 'endless') return save.endBest || 0;
  if (c === 'upgrades') { for (k in save.up) n += save.up[k] || 0; return n; }
  return save.stats[c] || 0;
}
function addBank(n) { save.bank += n; dirty = true; }
function stat(c, n) { save.stats[c] = (save.stats[c] || 0) + (n === undefined ? 1 : n); dirty = true; checkMeta(); }
function missionText(m) { return tr('d_' + m.c).replace('{n}', m.g); }
function toast(text, sub) {
  var box = $('toasts'); if (!box) return;
  var d = document.createElement('div'); d.className = 'toast'; d.textContent = text;
  if (sub) { var e = document.createElement('em'); e.textContent = sub; d.appendChild(e); }
  box.appendChild(d); while (box.children.length > 3) box.removeChild(box.firstChild);
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
}
function checkMeta() {
  var i, j, t, v, q = save.q.list, m;
  for (i = 0; i < TROPHY.length; i++) {
    t = TROPHY[i]; v = statVal(t.c);
    for (j = 0; j < 3; j++) if (!save.ach[t.c + j] && v >= t.g[j]) {
      save.ach[t.c + j] = 1; addBank(t.r[j]); toast('★ ' + tr('t_' + t.c) + ' ' + ROMAN[j], '+' + t.r[j]); sfx('cp');
    }
  }
  for (i = 0; i < q.length; i++) {
    m = q[i]; if (m.done) continue;
    if (statVal(m.c) - m.base >= m.g) { m.done = true; addBank(m.r); toast(missionText(m), '+' + m.r); sfx('heart'); }
  }
}
function ensureMissions() {
  var k = dayKey();
  if (save.q.day === k && save.q.list.length === 3) return;
  var r = Core.rng(hashStr('q' + k)), pool = MIS.slice(), list = [];
  while (list.length < 3) {
    var m = pool.splice(Math.floor(r() * pool.length), 1)[0], tier = Math.floor(r() * 3);
    list.push({ c: m.c, g: m.g[tier], r: m.r + tier * 5, base: statVal(m.c), done: false });
  }
  save.q = { day: k, list: list }; dirty = true;
}

/* ================= canvas sizing ================= */
var VH = 312, VW = 640, scale = 2, vig = null;
var safeL = 0, safeR = 0;
var lo = document.createElement('canvas'), lctx = lo.getContext('2d');
var K = 4, W0 = 320, H0 = 156;   // K = device px per art px; one art px = 2 logical units
function resize() {
  var w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 3);
  var dw = w * dpr, dh = h * dpr;
  K = Math.max(2, Math.round(dh / 156));
  H0 = Math.max(100, Math.floor(dh / K)); W0 = Math.max(160, Math.round(dw / K));
  cv.width = W0 * K; cv.height = H0 * K; lo.width = W0; lo.height = H0;
  VH = H0 * 2; VW = W0 * 2; scale = K / 2;
  var probe = $('probe');
  if (probe) { var cs = getComputedStyle(probe); safeL = (parseFloat(cs.paddingLeft) || 0) * (VW / w); safeR = (parseFloat(cs.paddingRight) || 0) * (VW / w); }
  vig = document.createElement('canvas'); vig.width = 256; vig.height = 144;
  var vc = vig.getContext('2d'), g = vc.createRadialGradient(128, 72, 50, 128, 72, 150);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,10,0.42)');
  vc.fillStyle = g; vc.fillRect(0, 0, 256, 144);
}
window.addEventListener('resize', function () { resize(); if (window.innerHeight > window.innerWidth) pauseGame(); });

/* ================= input ================= */
var IN = { left: false, right: false, jump: false, jumpEdge: false, dashEdge: false, atkEdge: false, star: false, starEdge: false };
var keys = {};
function setJump(v) { if (v && !IN.jump) IN.jumpEdge = true; IN.jump = v; }
var KEYMAP = {
  ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j', KeyK: 'j',
  KeyZ: 'a', KeyJ: 'a', KeyX: 's', KeyL: 's', KeyC: 'd', ShiftLeft: 'd', KeyI: 'd', Escape: 'p', KeyP: 'p'
};
function keyAct(a, down) {
  if (a === 'l') IN.left = down; else if (a === 'r') IN.right = down;
  else if (a === 'j') setJump(down);
  else if (a === 'a') { if (down) IN.atkEdge = true; }
  else if (a === 's') { IN.star = down; if (down) IN.starEdge = true; }
  else if (a === 'd') { if (down) IN.dashEdge = true; }
  else if (a === 'p') { if (down) window.__back(); }
}
window.addEventListener('keydown', function (e) { var a = KEYMAP[e.code]; if (!a) return; e.preventDefault(); if (e.repeat) return; Au.resume(); keyAct(a, true); });
window.addEventListener('keyup', function (e) { var a = KEYMAP[e.code]; if (!a) return; e.preventDefault(); keyAct(a, false); });

function bindHold(el, down, up) {
  var active = {};
  el.addEventListener('pointerdown', function (e) {
    e.preventDefault(); Au.resume();
    try { el.setPointerCapture(e.pointerId); } catch (x) {}
    active[e.pointerId] = 1; el.classList.add('on'); down();
  });
  var end = function (e) { if (!active[e.pointerId]) return; delete active[e.pointerId]; if (!Object.keys(active).length) { el.classList.remove('on'); up(); } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
}
function initTouch() {
  var pad = $('pad'), bL = $('bL'), bR = $('bR'), padPtr = null;
  function padSet(e) {
    var r = pad.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    IN.left = x < 0.5; IN.right = x >= 0.5;
    bL.classList.toggle('on', IN.left); bR.classList.toggle('on', IN.right);
  }
  function padClear() { padPtr = null; IN.left = IN.right = false; bL.classList.remove('on'); bR.classList.remove('on'); }
  pad.addEventListener('pointerdown', function (e) { e.preventDefault(); Au.resume(); padPtr = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (x) {} padSet(e); });
  pad.addEventListener('pointermove', function (e) { if (e.pointerId === padPtr) padSet(e); });
  pad.addEventListener('pointerup', function (e) { if (e.pointerId === padPtr) padClear(); });
  pad.addEventListener('pointercancel', function (e) { if (e.pointerId === padPtr) padClear(); });
  pad.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  bindHold($('bJump'), function () { setJump(true); }, function () { setJump(false); });
  bindHold($('bAtk'), function () { IN.atkEdge = true; }, function () {});
  bindHold($('bStar'), function () { IN.star = true; IN.starEdge = true; }, function () { IN.star = false; });
  bindHold($('bDash'), function () { IN.dashEdge = true; }, function () {});
}
function clearInput() { IN.left = IN.right = IN.jump = IN.star = false; IN.jumpEdge = IN.dashEdge = IN.atkEdge = IN.starEdge = false; keys = {}; ['bL', 'bR', 'bJump', 'bAtk', 'bStar', 'bDash'].forEach(function (i) { $(i).classList.remove('on'); }); }

/* ================= state ================= */
var G = {
  mode: 'menu', L: null, idx: 0, theme: 0, t: 0, P: null, hp: 3, maxHp: 3, inv: 0, hurtFlash: 0,
  coins: [], hearts: [], cps: [], enemies: [], saws: [], hints: [], boss: null, bossData: null, bossStarted: false, bossDead: false,
  exit: null, stars: [], arrows: [], orbs: [], parts: [], texts: [], ghosts: [], amb: [],
  ammo: 3, ammoT: 0, atkBuf: 0, starBuf: 0, dashBuf: 0, pv: { x: 0, y: 0, cx: 0, cy: 0 }, run: null, runMax: 0, runKills: 0, runDone: false, runResult: null, revive: 0, hits: 0, cx: 0, cy: 0, look: 0, shake: 0, hitstop: 0, slashT: 0, slashCd: 0, starCd: 0, slashHit: [],
  coinCount: 0, time: 0, deaths: 0, cp: null, safe: null, dead: false, deadT: 0, hintT: 0, hintKey: '', hintDone: {}, banner: 0, bannerText: '', won: false,
  menuT: 0, menuTheme: 0, menuL: null, fx: [], hurtAge: 9, djAge: 9, wonT: 0, rcx: 0, rcy: 0
};
var SLASH_DUR = 0.2;
var rnd = Math.random;
var pb = { x: 0, y: 0, w: 0, h: 0 };
function ov(ax, ay, aw, ah, bx, by, bw, bh) { return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function vibrate(ms) {
  if (!save.vib) return;
  try {
    if (window.AndroidBridge && window.AndroidBridge.vibrate) window.AndroidBridge.vibrate(ms);
    else if (navigator.vibrate) navigator.vibrate(ms);
  } catch (e) {}
}
function sfx(n) { Au.play(n); }

/* ---- particles ---- */
function burst(x, y, n, col, spd, life, size, grav) {
  for (var i = 0; i < n; i++) {
    if (G.parts.length > 420) G.parts.shift();
    var a = rnd() * 6.283, s = spd * (0.3 + rnd() * 0.7);
    G.parts.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * 0.2, life: life * (0.6 + rnd() * 0.6), max: life, size: size * (0.6 + rnd() * 0.8), col: col, g: grav === undefined ? 400 : grav });
  }
}
function dust(x, y, dir, n) {
  for (var i = 0; i < n; i++) {
    if (G.parts.length > 420) G.parts.shift();
    G.parts.push({ x: x + (rnd() - 0.5) * 8, y: y, vx: -dir * (20 + rnd() * 40) + (rnd() - 0.5) * 30, vy: -10 - rnd() * 30, life: 0.35, max: 0.35, size: 2 + rnd() * 3, col: 'rgba(220,220,235,0.6)', g: -20 });
  }
}
function floatText(x, y, text, col) { G.texts.push({ x: x, y: y, text: text, life: 0.9, col: col || '#fff' }); }
function addShake(v) { G.shake = Math.max(G.shake, v); }

/* ================= level setup ================= */
function makeBoss(e) {
  var big = (e.world % 2 === 0);
  return { k: 'boss', x: e.x, y: e.y, w: big ? 80 : 62, h: big ? 84 : 66, hp: e.hp, max: e.hp, world: e.world, dir: -1, vx: 0, state: 'idle', st: 0, seq: 0, flash: 0, shots: 0, cd: 0, dying: 0, hitCd: 0, e0: e };
}
function startRun(kind) {
  var seed, world, key = dayKey();
  if (kind === 'daily') { seed = hashStr('sd' + key); world = (seed >>> 8) & 3; }
  else { seed = (Math.random() * 4294967295) >>> 0; world = Math.floor(Math.random() * 4); }
  startLevel(-1, { kind: kind, seed: seed, world: world, key: key });
}
function startLevel(idx, ro) {
  var L = ro ? Core.buildLevel(0, { endless: true, seed: ro.seed, world: ro.world, len: 380 }) : Core.buildLevel(idx);
  G.L = L; G.idx = ro ? -1 : idx; G.run = ro || null; G.theme = L.world;
  var P = Core.createPlayer(L.spawn.x, L.spawn.y); P.face = 1; P.dcd = DASH_CDS[save.up.dash | 0]; G.P = P;
  G.maxHp = 3 + (save.up.hp | 0); G.hits = 0; G.runMax = 0; G.runKills = 0; G.runDone = false; G.runResult = null; G.revive = ro ? (save.up.rev | 0) : 0;
  G.hp = G.maxHp; G.inv = 0; G.hurtFlash = 0; G.hurtAge = 9; G.djAge = 9; G.wonT = 0; G.fx = []; G.dead = false; G.deadT = 0; G.won = false;
  G.coins = []; G.hearts = []; G.cps = []; G.enemies = []; G.saws = []; G.hints = []; G.boss = null; G.bossData = null; G.exit = null;
  G.bossStarted = false; G.bossDead = false;
  G.stars = []; G.arrows = []; G.orbs = []; G.parts = []; G.texts = []; G.ghosts = [];
  G.coinCount = 0; G.time = 0; G.deaths = 0; G.hintT = 0; G.hintKey = ''; G.hintDone = {};
  G.slashT = 0; G.slashCd = 0; G.starCd = 0; G.ammo = STAR_MAX[save.up.star | 0]; G.ammoT = 0; G.atkBuf = G.starBuf = G.dashBuf = 0;
  G.cp = { x: L.spawn.x, y: L.spawn.y }; G.safe = { x: L.spawn.x, y: L.spawn.y };
  L.ents.forEach(function (e) {
    switch (e.t) {
      case 'coin': G.coins.push({ x: e.x, y: e.y, got: false, type: Math.floor(Gfx.hash(e.x * 0.37 + e.y * 1.3) * 8) % 8 }); break;
      case 'heart': G.hearts.push({ x: e.x, y: e.y, got: false, boss: !!e.boss }); break;
      case 'cp': G.cps.push({ x: e.x, y: e.y, on: false }); break;
      case 'guard': G.enemies.push({ k: 'guard', x: e.x, y: e.y, w: 34, h: 46, vx: 0, dir: -1, hp: 2, min: e.min, max: e.max, state: 'patrol', st: 0, flash: 0, bl: 0, shield: !!e.shield }); break;
      case 'archer': G.enemies.push({ k: 'archer', x: e.x, y: e.y, w: 30, h: 46, vx: 0, dir: e.dir, hp: 1, state: 'idle', aimT: 0, cd: 0.8 + rnd(), flash: 0 }); break;
      case 'bat': G.enemies.push({ k: 'bat', x: e.x, y: e.y, hx: e.x, hy: e.y, w: 28, h: 20, vx: 0, vy: 0, hp: 1, state: 'sleep', ph: rnd() * 6, flash: 0 }); break;
      case 'saw': G.saws.push({ k: 'saw', x: e.x, y: e.y, r: 16, axis: e.axis, a0: e.a0, a1: e.a1, sp: e.sp, d: 1, cx0: e.x, cy0: e.y }); break;
      case 'boss': G.bossData = e; G.boss = makeBoss(e); break;
      case 'hint': G.hints.push({ x: e.x, key: e.key }); break;
      case 'exit': G.exit = { x: e.x, y: e.y, boss: !!e.boss }; break;
    }
  });
  G.hearts = G.hearts.filter(function (h) { return !h.boss || true; });
  G.look = 0;
  G.cx = clamp(P.x - VW / 2, 0, Math.max(0, L.w * T - VW));
  G.cy = clamp(P.y - VH * 0.55, 0, L.h * T - VH);
  lastCamX = G.cx;
  G.mode = 'play';
  G.banner = 3; G.bannerText = L.boss ? '' : '';
  document.body.classList.add('playing');
  hideScreens(); clearInput();
  Au.resume(); Au.startMusic(L.world, false);
  initAmb();
}
function initAmb() {
  G.amb = [];
  for (var i = 0; i < 34; i++) G.amb.push({ x: rnd() * VW, y: rnd() * VH, s: 0.5 + rnd(), ph: rnd() * 6.28 });
}

/* ================= combat helpers ================= */
function playerBox() { pb.x = G.P.x + 2; pb.y = G.P.y + 3; pb.w = PW - 4; pb.h = PH - 3; return pb; }
function ebox(e) {
  if (e.k === 'bat') return { x: e.x - 14, y: e.y - 10, w: 28, h: 20 };
  return { x: e.x - e.w / 2, y: e.y - e.h, w: e.w, h: e.h };
}
function hurt(dmg, srcX) {
  var P = G.P;
  if (G.inv > 0 || P.dashT > 0 || G.dead || G.mode !== 'play' || G.won) return false;
  G.hp -= dmg; G.hits++; G.inv = 1.3; G.hurtFlash = 0.18; G.hurtAge = 0;
  if (srcX !== undefined) { P.vx = (P.x + PW / 2 < srcX ? -1 : 1) * 230; P.vy = -300; P.lock = 0.2; P.dashT = 0; }
  burst(P.x + PW / 2, P.y + PH / 2, 10, '#ff4a6a', 240, 0.5, 3, 500);
  addShake(8); sfx('hurt'); vibrate(45); G.hitstop = 0.05;
  if (G.hp <= 0) die();
  return true;
}
function runStats() {
  var dist = Math.max(0, Math.floor(G.runMax / T) - 2);
  return { dist: dist, score: dist + G.coinCount * 2 + G.runKills * 5 + (G.won ? 300 + Math.max(0, G.hp) * 50 : 0) };
}
function finalizeRun(won) {
  if (G.runDone || !G.run) return G.runResult;
  G.runDone = true;
  var rs = runStats(), r = G.run, newBest = false, bonus = 0, best;
  if (rs.dist > save.endBest) save.endBest = rs.dist;
  if (r.kind === 'endless') { if (rs.score > save.endScore) { save.endScore = rs.score; newBest = rs.score > 0; } best = save.endScore; }
  else {
    if (save.day.key !== r.key) save.day = { key: r.key, best: 0, played: false };
    if (!save.day.played) {
      save.day.played = true; bonus += 40;
      var y = dayKey(new Date(Date.now() - 86400000));
      if (save.streak.last === y) save.streak.n++; else if (save.streak.last !== r.key) save.streak.n = 1;
      save.streak.last = r.key; bonus += 10 * Math.min(save.streak.n, 7);
    }
    if (rs.score > save.day.best) { save.day.best = rs.score; newBest = rs.score > 0; } best = save.day.best;
  }
  if (won) { bonus += 50; stat('levels'); }
  if (bonus) addBank(bonus);
  dirty = true; checkMeta(); flush();
  return { rs: rs, newBest: newBest, bonus: bonus, best: best };
}
function runInfoText(res) {
  if (!res) return '';
  return tr('dist') + ': ' + res.rs.dist + ' m   ·   ' + tr('score') + ': ' + res.rs.score + (res.newBest ? '   ·   ' + tr('newbest') : '') + '\n' +
    tr('coins') + ': ' + G.coinCount + '   ·   ' + tr('best') + ': ' + res.best + (res.bonus ? '   ·   +' + res.bonus + ' ' + tr('reward') : '');
}
function die() {
  var P = G.P;
  if (G.run && G.revive > 0) {
    G.revive--; G.hp = Math.max(1, Math.ceil(G.maxHp / 2)); G.inv = 2.4; G.hurtFlash = 0;
    if (P.y > G.L.h * T - 40) { P.x = G.safe.x; P.y = G.safe.y; P.vx = 0; P.vy = 0; P.dashT = 0; P.lock = 0; G.cx = clamp(P.x - VW / 2, 0, Math.max(0, G.L.w * T - VW)); G.cy = clamp(P.y - VH * 0.55, 0, G.L.h * T - VH); }
    burst(P.x + PW / 2, P.y + PH / 2, 26, '#ffd24a', 300, 0.8, 4, -60); floatText(P.x + PW / 2, P.y - 24, tr('revived'), '#ffd24a'); sfx('heart'); addShake(6);
    return;
  }
  if (G.run) G.runResult = finalizeRun(false);
  flush();
  G.dead = true; G.deadT = 0; G.deaths++; P.vx = 0; P.vy = -260;
  burst(P.x + PW / 2, P.y + PH / 2, 28, '#ff3b4e', 320, 0.9, 4, 600);
  burst(P.x + PW / 2, P.y + PH / 2, 20, '#1b2040', 280, 0.9, 5, 600);
  sfx('die'); vibrate(120); addShake(12);
}
function enemyReward(e) {
  var n = e.shield ? 5 : (e.k === 'bat' ? 2 : 3);
  addBank(n); stat('kills'); if (e.shield) stat('shield'); G.runKills++;
  floatText(e.x, e.y - 52, '+' + n, '#ffd24a');
  if (G.hp < G.maxHp && rnd() < 0.12) G.hearts.push({ x: e.x, y: e.k === 'bat' ? e.y : e.y - 26, got: false, boss: false });
}
function damageEnemy(e, dmg, fromX, kind) {
  if (e.shield && kind !== 'stomp' && (e.state === 'patrol' || e.state === 'chase') && (fromX - e.x) * e.dir > 0) {
    e.bl = 0.18; G.hitstop = 0.03; sfx('hit'); burst(e.x + e.dir * 22, e.y - 28, 7, '#cfe8ff', 190, 0.25, 2.5, 100);
    return false;
  }
  e.hp -= dmg; e.flash = 0.12; G.hitstop = 0.045;
  burst(e.x, e.k === 'bat' ? e.y : e.y - 16, 8, '#ffe9a8', 200, 0.35, 2.5, 300);
  if (e.k === 'guard') { e.x += (e.x < fromX ? -1 : 1) * 6; e.state = 'recover'; e.st = 0.35; e.vx = 0; }
  if (e.hp <= 0) {
    e.dead = true; sfx('kill'); addShake(5);
    burst(e.x, e.k === 'bat' ? e.y : e.y - 18, 22, e.k === 'bat' ? '#7a4aa6' : '#b82a40', 300, 0.7, 4, 500);
    burst(e.x, e.k === 'bat' ? e.y : e.y - 18, 12, '#1a1a26', 220, 0.8, 5, 400);
    enemyReward(e);
  } else sfx('hit');
  return true;
}
function damageBoss(b, dmg) {
  if (b.hitCd > 0 || b.dying || b.state === 'idle' || b.state === 'intro') return false;
  if (b.state === 'charge') { burst(b.x, b.y - 50, 6, '#fff', 200, 0.25, 2, 100); sfx('bossHit'); b.hitCd = 0.12; return false; }
  if (b.state === 'stun') dmg *= 2;
  b.hp -= dmg; b.flash = 0.14; b.hitCd = 0.22; G.hitstop = 0.06; addShake(7);
  burst(b.x, b.y - 50, 14, '#ffe9a8', 280, 0.4, 3, 300);
  sfx('bossHit');
  if (b.hp <= 0) { stat('bosses'); b.dying = 1.8; b.state = 'dying'; b.vx = 0; G.orbs = []; G.arrows = []; sfx('bossRoar'); }
  return true;
}

/* ================= update ================= */
function openGate(open) {
  var L = G.L, a = L.arena; if (!a) return;
  for (var y = a.gate.y0; y <= a.gate.y1; y++) { var i = y * L.w + a.gate.x; if (open) { if (L.g[i] === 1) L.g[i] = 0; } else L.g[i] = 1; }
  L._depth = null;
}
function updateInput(P, dt) {
  if (IN.dashEdge) { G.dashBuf = 0.25; IN.dashEdge = false; }
  var inp = { left: IN.left, right: IN.right, jumpHeld: IN.jump, jumpPressed: IN.jumpEdge, dashPressed: G.dashBuf > 0 };
  IN.jumpEdge = false; G.dashBuf = Math.max(0, G.dashBuf - dt);
  return inp;
}
function startSlash() {
  if (G.slashCd > 0 || G.dead) return;
  G.slashT = SLASH_DUR; G.slashCd = 0.3; G.slashHit = []; sfx('slash');
}
function throwStar() {
  if (G.starCd > 0 || G.dead || G.ammo < 1) return;
  var P = G.P;
  G.stars.push({ x: P.x + PW / 2 + P.face * 14, y: P.y + PH * 0.4, vx: P.face * 560, vy: 0, life: 0.85, rot: rnd() * 6 });
  G.ammo--; G.starCd = STAR_GAP; sfx('star');
}
function solidPt(x, y) { return Core.tileAt(G.L, Math.floor(x / T), Math.floor(y / T)) === 1; }

function update(dt) {
  if (G.hitstop > 0) { G.hitstop -= dt; G.pv.x = G.P.x; G.pv.y = G.P.y; G.pv.cx = G.cx; G.pv.cy = G.cy; return; }
  var L = G.L, P = G.P;
  G.pv.x = P.x; G.pv.y = P.y; G.pv.cx = G.cx; G.pv.cy = G.cy;
  G.t += dt;
  if (G.banner > 0) G.banner -= dt;
  if (G.hintT > 0 && G.banner <= 0) G.hintT -= dt;
  G.shake = Math.max(0, G.shake - dt * 30);
  G.hurtFlash = Math.max(0, G.hurtFlash - dt);
  G.hurtAge += dt; G.djAge += dt;
  for (var fxi = G.fx.length - 1; fxi >= 0; fxi--) { G.fx[fxi].age += dt; if (G.fx[fxi].age > 0.4) G.fx.splice(fxi, 1); }

  if (G.dead) {
    G.deadT += dt;
    P.vy = Math.min(P.vy + 1500 * dt, 600); P.y += P.vy * dt;
    updateParts(dt); updateCam(dt);
    if (G.deadT > 1.0 && G.mode === 'play') {
      G.mode = 'dead'; document.body.classList.remove('playing');
      $('dTitle').textContent = G.run ? tr('runover') : tr('dead'); $('dInfo').textContent = G.run ? runInfoText(G.runResult) : '';
      $('dRetry').querySelector('span').textContent = G.run ? tr('newrun') : tr('retry'); if (G.run) countGame(); else adDue = false; showScreen('dead');
    }
    return;
  }
  if (G.won) { G.wonT += dt; updateParts(dt); return; }

  G.time += dt;
  G.inv = Math.max(0, G.inv - dt);
  G.slashCd = Math.max(0, G.slashCd - dt);
  G.starCd = Math.max(0, G.starCd - dt);
  if (G.slashT > 0) G.slashT -= dt;

  // actions
  if (IN.atkEdge) { IN.atkEdge = false; G.atkBuf = 0.25; }
  G.atkBuf = Math.max(0, G.atkBuf - dt);
  if (G.atkBuf > 0 && G.slashCd <= 0) { G.atkBuf = 0; startSlash(); }
  var smax = STAR_MAX[save.up.star | 0];
  if (G.ammo < smax) { G.ammoT += dt; if (G.ammoT >= STAR_REGEN[save.up.star | 0]) { G.ammo++; G.ammoT = 0; G.rdyFlash = 1; } } else G.ammoT = 0;
  if (IN.starEdge) { IN.starEdge = false; G.starBuf = 0.25; if (G.ammo < 1) G.emptyFlash = 1; }
  G.starBuf = Math.max(0, G.starBuf - dt);
  if ((G.starBuf > 0 || IN.star) && G.starCd <= 0 && G.ammo >= 1) { G.starBuf = 0; throwStar(); }

  var inp = updateInput(P, dt);
  Core.stepPlayer(L, P, inp, dt);
  for (var i = 0; i < P.ev.length; i++) {
    var ev = P.ev[i];
    if (ev === 'jump') { sfx('jump'); dust(P.x + PW / 2, P.y + PH, 0, 4); }
    else if (ev === 'djump') { G.djAge = 0; sfx('djump'); burst(P.x + PW / 2, P.y + PH, 8, 'rgba(200,220,255,0.8)', 120, 0.3, 2.5, 200); }
    else if (ev === 'wjump') { G.djAge = 9; stat('wall'); sfx('wjump'); dust(P.x + (P.wdir > 0 ? PW : 0), P.y + PH / 2, P.wdir, 5); }
    else if (ev === 'dash') { G.dashBuf = 0; sfx('dash'); stat('dash'); }
    else if (ev === 'land') { sfx('land'); dust(P.x + PW / 2, P.y + PH, 0, 5); }
  }
  P.ev.length = 0;
  if (P.dashT > 0 && Math.floor(G.t * 60) % 2 === 0) G.ghosts.push({ x: P.x, y: P.y, face: P.face, life: 0.22, vx: P.vx, vy: 0, ground: false, wall: 0, dashT: 1, t: G.t });
  if (P.ground && Math.abs(P.vx) > 150 && Math.floor(G.t * 60) % 7 === 0) dust(P.x + PW / 2, P.y + PH, Math.sign(P.vx), 1);
  if (!P.ground && P.wall && P.vy > 40 && Math.floor(G.t * 60) % 4 === 0) dust(P.x + (P.wall > 0 ? PW : 0), P.y + 8 + rnd() * 14, 0, 1);

  // safe spot memory
  if (P.ground && P.groundT > 0.35) {
    var row = Math.floor((P.y + PH + 2) / T), l1 = Core.tileAt(L, Math.floor((P.x - 14) / T), row), r1 = Core.tileAt(L, Math.floor((P.x + PW + 14) / T), row);
    var near = false, tx0 = Math.floor(P.x / T);
    for (var q = -2; q <= 2; q++) if (Core.tileAt(L, tx0 + q, row - 1) === 3) near = true;
    if ((l1 === 1 || l1 === 2) && (r1 === 1 || r1 === 2) && !near) { G.safe.x = P.x; G.safe.y = P.y; }
  }

  // hazards / fall
  if (Core.hazardAt(L, P)) { if (hurt(1, P.x + PW / 2 + (P.vx >= 0 ? -1 : 1))) { /* knocked up */ P.vy = -420; } }
  if (P.y > L.h * T + 50) fallDeath();

  // hints
  for (i = 0; i < G.hints.length; i++) {
    var h = G.hints[i];
    if (!G.hintDone[h.key] && P.x > h.x - 6 && P.x < h.x + 200) { G.hintDone[h.key] = 1; G.hintKey = h.key; G.hintT = 5; }
  }

  if (G.run && P.x > G.runMax) G.runMax = P.x;
  if (!save.seen.shield && G.hintT <= 0 && G.banner <= 0) {
    for (i = 0; i < G.enemies.length; i++) if (G.enemies[i].shield && Math.abs(G.enemies[i].x - P.x) < 380) { save.seen.shield = 1; dirty = true; G.hintKey = 'h_shield'; G.hintT = 5; break; }
  }

  // boss trigger
  if (L.boss && !G.bossStarted && P.x > L.arena.trigger && !G.bossDead) {
    G.bossStarted = true; openGate(false); sfx('gate'); addShake(10);
    G.boss.state = 'intro'; G.boss.st = 1.3; sfx('bossRoar'); Au.startMusic(L.world, true);
    G.banner = 2.5; G.bannerText = 'boss';
  }

  updateCollectibles(dt);
  updateEnemies(dt);
  updateProjectiles(dt);
  if (G.boss) updateBoss(G.boss, dt);

  // slash hitboxes
  if (G.slashT > 0) doSlash();

  // exit
  if (G.exit && (!G.exit.boss || G.bossDead)) {
    if (ov(P.x, P.y, PW, PH, G.exit.x - 30, G.exit.y - 96, 60, 96)) completeLevel();
  }

  // ghosts, parts
  for (i = G.ghosts.length - 1; i >= 0; i--) { G.ghosts[i].life -= dt; if (G.ghosts[i].life <= 0) G.ghosts.splice(i, 1); }
  updateParts(dt);
  updateCam(dt);
}

function fallDeath() {
  var P = G.P;
  G.hp -= 1; G.hits++; sfx('hurt'); vibrate(40); addShake(6);
  if (G.hp <= 0) { G.hp = 0; die(); return; }
  P.x = G.safe.x; P.y = G.safe.y; P.vx = 0; P.vy = 0; P.dashT = 0; P.lock = 0; G.inv = 1.8;
  burst(P.x + PW / 2, P.y + PH / 2, 12, '#9fb4ff', 200, 0.5, 3, 100);
  G.cx = clamp(P.x - VW / 2, 0, Math.max(0, G.L.w * T - VW)); G.cy = clamp(P.y - VH * 0.55, 0, G.L.h * T - VH);
}

function updateCollectibles(dt) {
  var P = G.P, i, c, cxp = P.x + PW / 2, cyp = P.y + PH / 2;
  for (i = 0; i < G.coins.length; i++) {
    c = G.coins[i]; if (c.got) continue;
    var dx = cxp - c.x, dy = cyp - c.y, d2 = dx * dx + dy * dy;
    var mr = MAG_R[save.up.magnet | 0];
    if (d2 < mr * mr) { var d = Math.sqrt(d2) || 1; c.x += dx / d * 260 * dt * (1 - d / mr + 0.2); c.y += dy / d * 260 * dt * (1 - d / mr + 0.2); }
    if (d2 < 22 * 22) { c.got = true; G.coinCount++; save.bank++; save.life++; sfx('coin'); G.fx.push({ x: c.x, y: c.y, age: 0 }); stat('coins'); }
  }
  for (i = 0; i < G.hearts.length; i++) {
    c = G.hearts[i]; if (c.got) continue;
    if (Math.abs(cxp - c.x) < 18 && Math.abs(cyp - c.y) < 22) {
      c.got = true; G.hp = Math.min(G.maxHp, G.hp + 1); sfx('heart'); burst(c.x, c.y, 10, '#ff5a7a', 150, 0.5, 3, -50); floatText(c.x, c.y - 12, '+1', '#ff7a95');
    }
  }
  for (i = 0; i < G.cps.length; i++) {
    c = G.cps[i];
    if (!c.on && Math.abs(cxp - c.x) < 24 && P.y + PH > c.y - 60 && P.y < c.y + 10) {
      c.on = true; c.onT = G.t; G.cp = { x: c.x - PW / 2, y: c.y - PH }; sfx('cp'); burst(c.x, c.y - 36, 14, '#ffb23a', 160, 0.6, 3, -40); floatText(c.x, c.y - 60, '✓', '#ffd24a');
    }
  }
}

function updateEnemies(dt) {
  var P = G.P, i, e, px = P.x + PW / 2, pyf = P.y + PH;
  for (i = G.enemies.length - 1; i >= 0; i--) {
    e = G.enemies[i];
    if (e.dead) { G.enemies.splice(i, 1); continue; }
    e.flash = Math.max(0, e.flash - dt); if (e.bl) e.bl = Math.max(0, e.bl - dt);
    var dx = px - e.x, dy = pyf - e.y;
    if (e.k === 'guard') {
      var near = Math.abs(dx) < 200 && Math.abs(dy) < 56;
      switch (e.state) {
        case 'patrol': e.vx = e.dir * 48; if (e.x <= e.min) e.dir = 1; if (e.x >= e.max) e.dir = -1; if (near) e.state = 'chase'; break;
        case 'chase':
          e.dir = dx >= 0 ? 1 : -1; e.vx = e.dir * 105; if (!near) e.state = 'patrol';
          if (Math.abs(dx) < 80 && Math.abs(dy) < 56) { e.state = 'windup'; e.st = 0.38; e.vx = 0; }
          break;
        case 'windup': e.vx = 0; e.st -= dt; if (e.st <= 0) { e.state = 'lunge'; e.st = 0.22; e.vx = e.dir * 310; } break;
        case 'lunge': e.st -= dt; if (e.st <= 0) { e.state = 'recover'; e.st = 0.55; e.vx = 0; } break;
        case 'recover': e.vx = 0; e.st -= dt; if (e.st <= 0) e.state = near ? 'chase' : 'patrol'; break;
      }
      e.x = clamp(e.x + e.vx * dt, e.min, e.max);
    } else if (e.k === 'archer') {
      e.cd -= dt;
      var an = Math.abs(dx) < 440 && Math.abs(dy) < 150;
      if (an && e.state === 'idle') e.dir = dx >= 0 ? 1 : -1;
      if (e.state === 'idle') { if (an && e.cd <= 0) { e.state = 'aim'; e.aimT = 0; } }
      else if (e.state === 'aim') {
        e.aimT += dt;
        if (e.aimT >= 0.45) {
          G.arrows.push({ x: e.x + e.dir * 24, y: e.y - 30, vx: e.dir * 310, vy: 0, life: 2.5 });
          sfx('arrow'); e.state = 'idle'; e.cd = 2.0 + rnd() * 0.6;
        }
      }
    } else if (e.k === 'bat') {
      var dist = Math.sqrt(dx * dx + (pyf - 14 - e.y) * (pyf - 14 - e.y));
      if (e.state === 'sleep') { if (dist < 210) { e.state = 'chase'; sfx('arrow'); } }
      else {
        var tx = px, ty = pyf - 22 + Math.sin(G.t * 4 + e.ph) * 24;
        if (dist > 520) { tx = e.hx; ty = e.hy; if (Math.abs(e.x - e.hx) < 12 && Math.abs(e.y - e.hy) < 12) { e.state = 'sleep'; e.vx = e.vy = 0; } }
        var ddx = tx - e.x, ddy = ty - e.y, dd = Math.sqrt(ddx * ddx + ddy * ddy) || 1;
        e.vx += (ddx / dd * 105 - e.vx) * Math.min(1, dt * 3); e.vy += (ddy / dd * 105 - e.vy) * Math.min(1, dt * 3);
        e.x += e.vx * dt; e.y += e.vy * dt;
      }
    }
    // contact
    if (e.dead) continue;
    var b = ebox(e);
    if (e.k === 'guard' && e.state === 'lunge') { b.w += 34; if (e.dir < 0) b.x -= 34; }
    var pbx = playerBox();
    if (ov(pbx.x, pbx.y, pbx.w, pbx.h, b.x, b.y, b.w, b.h)) {
      if (P.vy > 140 && !P.ground && P.y + PH < b.y + 18 && P.dashT <= 0) {
        P.vy = -430; P.jumps = 0; P.airDash = false; if (damageEnemy(e, 2, px, 'stomp')) stat('stomps'); sfx('jump');
      } else if (P.dashT <= 0) hurt(1, e.x);
    }
  }
  for (i = 0; i < G.saws.length; i++) {
    e = G.saws[i];
    if (e.axis === 'h') { e.x += e.sp * e.d * dt; if (e.x > e.a1) { e.x = e.a1; e.d = -1; } if (e.x < e.a0) { e.x = e.a0; e.d = 1; } }
    else { e.y += e.sp * e.d * dt; if (e.y > e.a1) { e.y = e.a1; e.d = -1; } if (e.y < e.a0) { e.y = e.a0; e.d = 1; } }
    var qx = clamp(e.x, P.x + 2, P.x + PW - 2), qy = clamp(e.y, P.y + 3, P.y + PH), ddx2 = e.x - qx, ddy2 = e.y - qy;
    if (ddx2 * ddx2 + ddy2 * ddy2 < (e.r + 2) * (e.r + 2)) hurt(1, e.x);
    if (Math.floor(G.t * 60) % 9 === 0 && Math.abs(e.x - px) < 260 && Math.abs(e.y - P.y) < 200) burst(e.x, e.y + 10, 1, '#ffd9a0', 90, 0.25, 1.5, 200);
  }
}

function updateProjectiles(dt) {
  var i, s, P = G.P, j;
  for (i = G.stars.length - 1; i >= 0; i--) {
    s = G.stars[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    var dead = s.life <= 0;
    if (solidPt(s.x, s.y)) { dead = true; burst(s.x, s.y, 5, '#cfe', 120, 0.2, 2, 100); }
    if (!dead) {
      for (j = 0; j < G.enemies.length; j++) {
        var e = G.enemies[j]; if (e.dead) continue; var b = ebox(e);
        if (ov(s.x - 7, s.y - 7, 14, 14, b.x, b.y, b.w, b.h)) { if (damageEnemy(e, 1, s.x - s.vx, 'star')) stat('shurikens'); dead = true; break; }
      }
      if (!dead && G.boss && !G.boss.dying && G.bossStarted) {
        var bb = ebox(G.boss);
        if (ov(s.x - 7, s.y - 7, 14, 14, bb.x, bb.y, bb.w, bb.h)) { damageBoss(G.boss, 1); dead = true; }
      }
    }
    if (dead) G.stars.splice(i, 1);
  }
  var pbx;
  for (i = G.arrows.length - 1; i >= 0; i--) {
    s = G.arrows[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    pbx = playerBox();
    var d2 = s.life <= 0 || solidPt(s.x + Math.sign(s.vx) * 10, s.y);
    if (!d2 && ov(pbx.x, pbx.y, pbx.w, pbx.h, s.x - 8, s.y - 2, 16, 4)) { if (G.P.dashT > 0) { /* pass through */ } else { hurt(1, s.x - s.vx); d2 = true; } }
    if (d2) { burst(s.x, s.y, 3, '#d9c9a0', 80, 0.2, 2, 100); G.arrows.splice(i, 1); }
  }
  for (i = G.orbs.length - 1; i >= 0; i--) {
    s = G.orbs[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    pbx = playerBox();
    var d3 = s.life <= 0 || solidPt(s.x, s.y);
    if (!d3 && ov(pbx.x, pbx.y, pbx.w, pbx.h, s.x - 8, s.y - 8, 16, 16)) { if (G.P.dashT <= 0) { hurt(1, s.x - s.vx); d3 = true; } }
    if (d3) { burst(s.x, s.y, 6, '#ff7ad9', 120, 0.3, 2.5, 100); G.orbs.splice(i, 1); }
  }
}

function doSlash() {
  var P = G.P, f = P.face, bw = BLADE_W[save.up.blade | 0], bx = f > 0 ? P.x + 4 : P.x + PW - 4 - bw, by = P.y - 8, bh = PH + 14, i, e;
  for (i = 0; i < G.enemies.length; i++) {
    e = G.enemies[i]; if (e.dead || G.slashHit.indexOf(e) >= 0) continue;
    var b = ebox(e);
    if (ov(bx, by, bw, bh, b.x, b.y, b.w, b.h)) { G.slashHit.push(e); damageEnemy(e, 1, P.x + PW / 2, 'slash'); }
  }
  for (i = G.arrows.length - 1; i >= 0; i--) {
    var a = G.arrows[i];
    if (ov(bx, by, bw, bh, a.x - 8, a.y - 4, 16, 8)) { burst(a.x, a.y, 6, '#fff', 160, 0.25, 2, 100); G.arrows.splice(i, 1); sfx('hit'); }
  }
  for (i = G.orbs.length - 1; i >= 0; i--) {
    var o = G.orbs[i];
    if (ov(bx, by, bw, bh, o.x - 10, o.y - 10, 20, 20)) { burst(o.x, o.y, 8, '#ff7ad9', 160, 0.3, 3, 100); G.orbs.splice(i, 1); sfx('hit'); }
  }
  if (G.boss && G.bossStarted && !G.boss.dying) {
    var bb = ebox(G.boss);
    if (G.slashHit.indexOf(G.boss) < 0 && ov(bx, by, bw, bh, bb.x, bb.y, bb.w, bb.h)) { G.slashHit.push(G.boss); damageBoss(G.boss, 1); }
  }
}

/* ---- boss ---- */
var BOSS_SEQ = ['walk', 'shoot', 'walk', 'tele', 'charge', 'stun'];
function bossNext(b) {
  b.seq = (b.seq + 1) % BOSS_SEQ.length;
  var s = BOSS_SEQ[b.seq], rage = b.hp < b.max * 0.5;
  b.state = s;
  var P = G.P;
  if (s === 'walk') b.st = rage ? 1.0 : 1.7;
  else if (s === 'shoot') { b.st = 0.55; b.shots = rage ? 3 : 2; b.vx = 0; }
  else if (s === 'tele') { b.st = 0.7; b.vx = 0; b.dir = (P.x + PW / 2 > b.x) ? 1 : -1; sfx('bossRoar'); }
  else if (s === 'charge') { b.st = 1.5; b.vx = b.dir * (rage ? 430 : 370); }
  else if (s === 'stun') { b.st = rage ? 1.0 : 1.4; b.vx = 0; }
}
function updateBoss(b, dt) {
  var P = G.P, L = G.L, a = L.arena;
  b.flash = Math.max(0, b.flash - dt); b.hitCd = Math.max(0, b.hitCd - dt);
  if (b.state === 'idle') return;
  if (b.state === 'intro') { b.st -= dt; b.dir = (P.x + PW / 2 > b.x) ? 1 : -1; if (b.st <= 0) { b.seq = -1; bossNext(b); } return; }
  if (b.state === 'dying') {
    b.dying -= dt;
    if (Math.floor(G.t * 60) % 4 === 0) burst(b.x + (rnd() - 0.5) * 40, b.y - 20 - rnd() * 60, 6, rnd() < 0.5 ? '#ffb347' : '#ff4a4a', 260, 0.6, 4, 100);
    addShake(3);
    if (b.dying <= 0) {
      G.bossDead = true; G.boss = null; openGate(true); sfx('win'); addShake(14);
      burst(b.x, b.y - 40, 60, '#ffe9a8', 420, 1.0, 5, 200); G.banner = 2.5; G.bannerText = 'defeated'; vibrate(150);
      Au.startMusic(G.L.world, false);
    }
    return;
  }
  var dx = P.x + PW / 2 - b.x;
  b.st -= dt;
  switch (b.state) {
    case 'walk': b.dir = dx >= 0 ? 1 : -1; b.vx = b.dir * 75; if (b.st <= 0) bossNext(b); break;
    case 'shoot':
      b.dir = dx >= 0 ? 1 : -1; b.vx = 0;
      if (b.st <= 0) {
        var rage = b.hp < b.max * 0.5, n = rage ? 5 : 3, base = Math.atan2((P.y + PH / 2) - (b.y - b.h * 0.6), P.x + PW / 2 - b.x);
        for (var i = 0; i < n; i++) { var an = base + (i - (n - 1) / 2) * 0.28; G.orbs.push({ x: b.x + b.dir * (b.w / 2), y: b.y - b.h * 0.6, vx: Math.cos(an) * 250, vy: Math.sin(an) * 250, life: 3 }); }
        sfx('arrow'); b.shots--; b.st = 0.55;
        if (b.shots <= 0) bossNext(b);
      }
      break;
    case 'tele': b.vx = 0; if (b.st <= 0) bossNext(b); break;
    case 'charge':
      if (b.st <= 0) { bossNext(b); break; }
      if (Math.floor(G.t * 60) % 3 === 0) dust(b.x, b.y, b.dir, 2);
      break;
    case 'stun': b.vx = 0; if (b.st <= 0) bossNext(b); break;
  }
  var nx = b.x + b.vx * dt, minX = a.x0 + 2 * T + b.w / 2, maxX = a.x1 - b.w / 2;
  if (nx < minX) { nx = minX; if (b.state === 'charge') { b.state = 'stun'; b.st = 1.4; b.vx = 0; addShake(10); sfx('bossHit'); G.hitstop = 0.05; burst(nx, b.y - 40, 14, '#d8d0c0', 260, 0.5, 4, 400); b.seq = BOSS_SEQ.indexOf('stun'); } }
  if (nx > maxX) { nx = maxX; if (b.state === 'charge') { b.state = 'stun'; b.st = 1.4; b.vx = 0; addShake(10); sfx('bossHit'); G.hitstop = 0.05; burst(nx, b.y - 40, 14, '#d8d0c0', 260, 0.5, 4, 400); b.seq = BOSS_SEQ.indexOf('stun'); } }
  b.x = nx;
  // contact
  var bb = ebox(b), pbx = playerBox();
  if (b.state !== 'stun' && P.dashT <= 0 && ov(pbx.x, pbx.y, pbx.w, pbx.h, bb.x, bb.y, bb.w, bb.h)) hurt(1, b.x);
}

function updateParts(dt) {
  var i, p;
  for (i = G.parts.length - 1; i >= 0; i--) {
    p = G.parts[i]; p.life -= dt; if (p.life <= 0) { G.parts.splice(i, 1); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= (1 - Math.min(1, dt * 1.5));
  }
  for (i = G.texts.length - 1; i >= 0; i--) { p = G.texts[i]; p.life -= dt; p.y -= 30 * dt; if (p.life <= 0) G.texts.splice(i, 1); }
}
function updateCam(dt) {
  var L = G.L, P = G.P;
  G.look += ((P.face * 70) - G.look) * Math.min(1, dt * 2.5);
  var tx = P.x + PW / 2 + G.look - VW / 2, ty = P.y + PH / 2 - VH * 0.56;
  var kx = Math.min(1, dt * 7), ky = Math.min(1, dt * (P.ground ? 4 : 7));
  G.cx += (tx - G.cx) * kx; G.cy += (ty - G.cy) * ky;
  var minX = 0, maxX = Math.max(0, L.w * T - VW);
  if (G.bossStarted && L.arena && !G.bossDead) { minX = L.arena.x0 - 8; maxX = Math.max(minX, L.arena.x1 + 96 - VW); if (VW > L.arena.x1 + 96 - minX) { G.cx = (L.arena.x0 + L.arena.x1) / 2 - VW / 2; minX = maxX = G.cx; } }
  G.cx = clamp(G.cx, minX, maxX); G.cy = clamp(G.cy, 0, L.h * T - VH);
}

/* ================= level flow ================= */
function completeLevel() {
  if (G.won) return;
  G.won = true; G.wonT = 0; G.banner = 0; G.hintT = 0; sfx('win'); vibrate(80); Au.stopMusic();
  var L = G.L;
  burst(G.P.x + PW / 2, G.P.y, 40, '#ffe9a8', 300, 1, 4, 100);
  if (G.run) {
    G.runResult = finalizeRun(true);
    setTimeout(function () {
      if (G.mode !== 'play') return;
      G.mode = 'complete'; document.body.classList.remove('playing');
      $('cTitle').textContent = tr('runwin'); $('cStars').innerHTML = ''; $('cPerfect').textContent = '';
      $('cInfo').textContent = runInfoText(G.runResult); $('cMsg').textContent = '';
      $('cNext').style.display = 'none'; $('cRetry').querySelector('span').textContent = tr('newrun');
      countGame(); showScreen('complete');
    }, 1100);
    return;
  }
  var ratio = L.coins ? G.coinCount / L.coins : 1, st = 1;
  if (ratio >= 0.5) st = 2; if (ratio >= 0.85) st = 3;
  var idx = G.idx, prevCoins = save.coins[idx] || 0, prevSt = save.stars[idx] || 0, newBest = G.coinCount > prevCoins;
  var perfect = G.hits === 0;
  save.stars[idx] = Math.max(prevSt, st);
  save.coins[idx] = Math.max(prevCoins, G.coinCount);
  save.unlocked = Math.max(save.unlocked, Math.min(NL, idx + 2));
  var bonus = 15 * Math.max(0, st - prevSt);
  if (perfect) { bonus += save.perfect[idx] ? 10 : 30; save.perfect[idx] = 1; stat('perfect'); }
  if (bonus) addBank(bonus);
  stat('levels'); checkMeta(); dirty = false; writeSave();
  setTimeout(function () {
    if (G.mode !== 'play') return;
    G.mode = 'complete'; document.body.classList.remove('playing');
    $('cTitle').textContent = tr('done'); $('cRetry').querySelector('span').textContent = tr('restart');
    $('cPerfect').textContent = perfect ? tr('perfect') : '';
    var ss = '';
    for (var i = 0; i < 3; i++) ss += '<span class="star' + (i < st ? ' on' : '') + '" style="animation-delay:' + (0.25 + i * 0.25) + 's">★</span>';
    $('cStars').innerHTML = ss;
    var secs = Math.floor(G.time), mm = Math.floor(secs / 60), s2 = secs % 60;
    $('cInfo').textContent = tr('coins') + ': ' + G.coinCount + ' / ' + L.coins + '   ·   ' + tr('time') + ': ' + mm + ':' + (s2 < 10 ? '0' : '') + s2 + (newBest && prevCoins > 0 ? '   ·   ' + tr('newbest') : '') + (bonus ? '   ·   +' + bonus + ' ' + tr('reward') : '');
    var last = idx >= NL - 1;
    $('cNext').style.display = last ? 'none' : '';
    $('cMsg').textContent = last ? tr('finished') : '';
    countGame(); showScreen('complete');
  }, 1100);
}
function respawnAfterDeath() {
  var L = G.L, P = G.P;
  G.dead = false; G.deadT = 0; G.hp = G.maxHp; G.inv = 2;
  P.x = G.cp.x; P.y = G.cp.y; P.vx = P.vy = 0; P.dashT = 0; P.lock = 0; P.ground = false; P.wall = 0;
  G.arrows = []; G.orbs = []; G.stars = [];
  if (L.boss && G.bossStarted && !G.bossDead) {
    G.bossStarted = false; openGate(true); G.boss = makeBoss(G.bossData); Au.startMusic(L.world, false);
  }
  G.cx = clamp(P.x - VW / 2, 0, Math.max(0, L.w * T - VW)); G.cy = clamp(P.y - VH * 0.55, 0, L.h * T - VH);
  G.mode = 'play'; document.body.classList.add('playing'); hideScreens(); clearInput();
}

/* ================= rendering ================= */
var MENU_MODES = { menu: 1, levels: 1, skins: 1, settings: 1, shop: 1, quests: 1, ad: 1 };
function snap2(v) { return Math.round(v / 2) * 2; }
function drawHeroSkin(c, P, S, ga) {
  var f = SKINS[save.skin].f;
  if (f) c.filter = f;
  Gfx.drawHero(c, P, S, ga);
  if (f) c.filter = 'none';
}
function render() {
  var l = lctx, c = ctx, menu = !!MENU_MODES[G.mode];
  l.setTransform(0.5, 0, 0, 0.5, 0, 0); l.imageSmoothingEnabled = false;
  if (menu) renderMenu(l); else renderWorld(l);
  c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingEnabled = false;
  c.drawImage(lo, 0, 0, W0 * K, H0 * K);
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.imageSmoothingEnabled = true;
  c.drawImage(vig, 0, 0, VW, VH);
  if (menu) return;
  if (G.hurtFlash > 0) { c.fillStyle = 'rgba(255,40,70,' + (G.hurtFlash * 1.4).toFixed(2) + ')'; c.fillRect(0, 0, VW, VH); }
  var i;
  c.font = 'bold 16px "Trebuchet MS", sans-serif'; c.textAlign = 'center';
  for (i = 0; i < G.texts.length; i++) {
    var tx = G.texts[i]; c.globalAlpha = clamp(tx.life / 0.5, 0, 1);
    c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillText(tx.text, tx.x - G.rcx + 1, tx.y - G.rcy + 1);
    c.fillStyle = tx.col; c.fillText(tx.text, tx.x - G.rcx, tx.y - G.rcy);
  }
  c.globalAlpha = 1;
  renderHUD(c);
}
function renderWorld(c) {
  var th = Gfx.THEMES[G.theme], L = G.L, P = G.P, t = G.t;
  var shx = G.shake > 0 ? (rnd() - 0.5) * G.shake : 0, shy = G.shake > 0 ? (rnd() - 0.5) * G.shake : 0;
  var cx = snap2(G.cx + shx), cy = snap2(G.cy + shy);
  G.rcx = cx; G.rcy = cy;
  Gfx.drawBackground(c, VW, VH, cx, cy, th, t);
  c.save(); c.translate(-cx, -cy);
  Gfx.drawTiles(c, L, cx, cy, VW, VH, G.theme, t);
  var i, e;
  if (L.spawn) Gfx.drawStart(c, L.spawn.x + PW / 2, L.spawn.y + PH);
  for (i = 0; i < G.cps.length; i++) { e = G.cps[i]; if (e.x > cx - 100 && e.x < cx + VW + 100) Gfx.drawCheckpoint(c, e, t); }
  if (G.exit && G.exit.x > cx - 140 && G.exit.x < cx + VW + 140) Gfx.drawExit(c, G.exit, t, !G.exit.boss || G.bossDead, G.won ? G.wonT : -1);
  for (i = 0; i < G.saws.length; i++) { e = G.saws[i]; if (e.x > cx - 300 && e.x < cx + VW + 300) Gfx.drawSaw(c, { x: e.x, y: e.y, r: e.r, axis: e.axis, a0: e.a0, a1: e.a1, cx0: e.cx0, cy0: e.cy0 }, t); }
  for (i = 0; i < G.coins.length; i++) { e = G.coins[i]; if (!e.got && e.x > cx - 40 && e.x < cx + VW + 40 && e.y > cy - 40 && e.y < cy + VH + 40) Gfx.drawFruit(c, e, t); }
  for (i = 0; i < G.fx.length; i++) Gfx.drawCollectFx(c, G.fx[i]);
  for (i = 0; i < G.hearts.length; i++) { e = G.hearts[i]; if (!e.got && e.x > cx - 40 && e.x < cx + VW + 40) Gfx.drawHeartItem(c, e, t); }
  for (i = 0; i < G.enemies.length; i++) {
    e = G.enemies[i]; if (e.dead || e.x < cx - 100 || e.x > cx + VW + 100) continue;
    if (e.k === 'guard') Gfx.drawGuard(c, e, t); else if (e.k === 'archer') Gfx.drawArcher(c, e, t); else Gfx.drawBat(c, e, t);
  }
  if (G.boss) Gfx.drawBoss(c, G.boss, t, G.L.world);
  var S = { slashK: BLADE_W[save.up.blade | 0] / 76, t: t, slashT: G.slashT, slashDur: SLASH_DUR, inv: G.inv, hurtAge: G.hurtAge, djAge: G.djAge, pressing: IN.left || IN.right, dead: G.dead, deadT: G.deadT };
  var S0 = { t: t, slashT: 0, slashDur: 1, inv: 0, hurtAge: 9, djAge: 9, pressing: false, dead: false };
  for (i = 0; i < G.ghosts.length; i++) { var g = G.ghosts[i]; drawHeroSkin(c, g, S0, Math.max(0, g.life / 0.22) * 0.4); }
  if (!G.dead || G.deadT < 0.6) drawHeroSkin(c, P, S);
  Gfx.drawSlashFx(c, P, S);
  for (i = 0; i < G.stars.length; i++) Gfx.drawShuriken(c, G.stars[i], t);
  for (i = 0; i < G.arrows.length; i++) Gfx.drawArrow(c, G.arrows[i]);
  for (i = 0; i < G.orbs.length; i++) Gfx.drawOrb(c, G.orbs[i], t);
  for (i = 0; i < G.parts.length; i++) {
    var p = G.parts[i], sz = Math.max(2, snap2(p.size));
    c.globalAlpha = clamp(p.life / p.max, 0, 1); c.fillStyle = p.col; c.fillRect(snap2(p.x - sz / 2), snap2(p.y - sz / 2), sz, sz);
  }
  c.globalAlpha = 1;
  c.restore();
  renderAmb(c, th, G.cx);
}

var lastCamX = 0;
function renderAmb(c, th, camX) {
  var dcx = camX - lastCamX; lastCamX = camX;
  var kind = th.amb, i, a, dt = 1 / 60, sz;
  c.fillStyle = th.ambCol;
  for (i = 0; i < G.amb.length; i++) {
    a = G.amb[i]; a.x -= dcx * 0.6 * a.s;
    sz = a.s > 1 ? 4 : 2;
    if (kind === 'firefly') { a.x += Math.sin(G.t * 0.8 + a.ph) * 8 * dt; a.y += Math.cos(G.t * 0.6 + a.ph) * 8 * dt; c.globalAlpha = 0.25 + 0.7 * Math.max(0, Math.sin(G.t * 2.4 + a.ph)); }
    else if (kind === 'petal') { a.x += (22 + Math.sin(G.t + a.ph) * 14) * dt * a.s; a.y += 26 * dt * a.s; c.globalAlpha = 0.85; sz = 2; }
    else if (kind === 'snow') { a.x += Math.sin(G.t * 0.9 + a.ph) * 12 * dt - 10 * dt; a.y += 38 * dt * a.s; c.globalAlpha = 0.9; }
    else { a.y -= 30 * dt * a.s; a.x += Math.sin(G.t * 1.5 + a.ph) * 12 * dt; c.globalAlpha = 0.4 + 0.5 * Math.max(0, Math.sin(G.t * 3 + a.ph)); sz = 2; }
    c.fillRect(snap2(a.x), snap2(a.y), sz, sz);
    if (a.x < -10) a.x += VW + 20; if (a.x > VW + 10) a.x -= VW + 20;
    if (a.y > VH + 10) a.y = -10; if (a.y < -10) a.y = VH + 10;
  }
  c.globalAlpha = 1;
}

function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function renderHUD(c) {
  var L = G.L, x0 = 14 + safeL, i;
  var nh = Math.max(3, G.maxHp);
  for (i = 0; i < nh; i++) Gfx.drawHeartIcon(c, x0 + 14 + i * 32, 26, 2, i < G.hp);
  Gfx.drawFruitIcon(c, x0 + 14, 62, 2);
  c.font = 'bold 18px "Trebuchet MS", sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillText(G.coinCount + ' / ' + L.coins, x0 + 32, 64);
  c.fillStyle = '#fff'; c.fillText(G.coinCount + ' / ' + L.coins, x0 + 31, 63);
  if (G.run) { var rs = runStats(); c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillText('▸ ' + rs.dist + ' m', x0 + 32, 90); c.fillStyle = '#9fe8ff'; c.fillText('▸ ' + rs.dist + ' m', x0 + 31, 89); }
  c.textBaseline = 'alphabetic';
  // progress
  var pw = 160, px = VW / 2 - pw / 2, prog = clamp((G.P.x) / (L.len * T), 0, 1);
  c.fillStyle = 'rgba(0,0,0,0.35)'; rrect(c, px, 12, pw, 6, 3); c.fill();
  c.fillStyle = '#ffd24a'; rrect(c, px, 12, Math.max(6, pw * prog), 6, 3); c.fill();
  // boss bar
  if (G.boss && G.bossStarted) {
    var b = G.boss, bw = 300, bx = VW / 2 - bw / 2, by = 30;
    c.fillStyle = 'rgba(0,0,0,0.55)'; rrect(c, bx - 3, by - 3, bw + 6, 16, 8); c.fill();
    c.fillStyle = '#c3202f'; rrect(c, bx, by, Math.max(0, bw * clamp(b.hp / b.max, 0, 1)), 10, 5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(bx + 4, by + 2, Math.max(0, bw * clamp(b.hp / b.max, 0, 1) - 8), 2);
    c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText(tr('boss'), VW / 2, by + 28);
  }
  // hint
  if (G.hintT > 0 && G.hintKey) {
    var txt = tr(G.hintKey), a = clamp(Math.min(G.hintT, 5 - G.hintT) * 3, 0, 1);
    c.font = 'bold 15px sans-serif'; c.textAlign = 'center';
    var tw = Math.min(VW - 60, c.measureText(txt).width + 36);
    c.globalAlpha = a; c.fillStyle = 'rgba(8,10,30,0.72)'; rrect(c, VW / 2 - tw / 2, 78, tw, 34, 12); c.fill();
    c.strokeStyle = 'rgba(255,211,107,0.7)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#fff'; c.fillText(txt, VW / 2, 100, tw - 20); c.globalAlpha = 1;
  }
  // banner
  if (G.banner > 0) {
    var ba = clamp(Math.min(G.banner, 3 - G.banner > 0 ? 3 : 3) , 0, 1), fade = clamp(G.banner * 1.2, 0, 1) * clamp((3 - G.banner) * 3, 0, 1);
    var title = '', sub = '';
    if (G.bannerText === 'boss') { title = tr('boss'); sub = ''; }
    else if (G.bannerText === 'defeated') { title = '★'; sub = ''; }
    else if (G.run) { title = tr(G.run.kind) + '  ·  ' + tr('worlds')[G.L.world]; }
    else { title = (G.L.world + 1) + '-' + ((G.idx % 3) + 1) + '  ' + tr('worlds')[G.L.world]; sub = ''; }
    c.globalAlpha = fade; c.textAlign = 'center';
    c.font = 'italic 900 30px "Trebuchet MS", sans-serif';
    c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillText(title, VW / 2 + 2, VH * 0.34 + 2);
    c.fillStyle = G.bannerText === 'boss' ? '#ff4a5a' : '#fff'; c.fillText(title, VW / 2, VH * 0.34);
    c.globalAlpha = 1;
  }
}

/* menu backdrop */
function renderMenu(c) {
  var th = Gfx.THEMES[G.menuTheme];
  G.menuT += 1 / 60; G.t = G.menuT;
  var camX = G.menuT * 90;
  if (!G.menuL) { var w = 64, h = 18, g = new Uint8Array(w * h); for (var x = 0; x < w; x++) for (var y = 12; y < h; y++) g[y * w + x] = 1; G.menuL = { w: w, h: h, g: g }; }
  var tileCam = snap2(camX % (32 * T));
  Gfx.drawBackground(c, VW, VH, camX, 150, th, G.menuT);
  var cy = snap2(12 * T - VH * 0.7);
  c.save(); c.translate(-tileCam, -cy);
  Gfx.drawTiles(c, G.menuL, tileCam, cy, VW, VH, G.menuTheme, G.menuT);
  var P = { x: tileCam + VW * 0.74, y: 12 * T - PH, face: 1, vx: 230, vy: 0, ground: true, wall: 0, dashT: 0 };
  drawHeroSkin(c, P, { t: G.menuT, slashT: 0, slashDur: 1, inv: 0, hurtAge: 9, djAge: 9, pressing: false, dead: false });
  c.restore();
  renderAmb(c, th, camX);
  if (!G.amb.length) initAmb();
}

/* ================= UI ================= */
var screens = ['menu', 'levels', 'skins', 'settings', 'shop', 'quests', 'adScreen', 'pause', 'dead', 'complete', 'confirm'];
function hideScreens() { screens.forEach(function (s) { $(s).classList.remove('show'); }); }
function showScreen(id) { hideScreens(); $(id).classList.add('show'); }
function applyLang() {
  document.documentElement.lang = lang;
  var els = document.querySelectorAll('[data-i]');
  for (var i = 0; i < els.length; i++) els[i].textContent = tr(els[i].getAttribute('data-i'));
  $('rotateMsg').textContent = tr('rotate');
  $('btnLang').textContent = { ru: 'Русский', en: 'English', uz: 'O‘zbekcha' }[lang];
  refreshToggles(); buildLevels(); buildSkins(); buildAdSeg(); updateMenuButtons();
}
function refreshToggles() {
  $('tSfx').textContent = save.sfx ? tr('on') : tr('off'); $('tSfx').classList.toggle('off', !save.sfx);
  $('tMus').textContent = save.music ? tr('on') : tr('off'); $('tMus').classList.toggle('off', !save.music);
  $('tVib').textContent = save.vib ? tr('on') : tr('off'); $('tVib').classList.toggle('off', !save.vib);
  $('pSfx').classList.toggle('off', !save.sfx); $('pMus').classList.toggle('off', !save.music);
}
function updateMenuButtons() {
  var started = save.unlocked > 1 || Object.keys(save.stars).length > 0;
  $('btnPlay').querySelector('span').textContent = started ? tr('cont') : tr('play');
  $('totalCoins').innerHTML = '<i class="coinic"></i>' + save.bank;
  $('dailyDot').style.display = (save.day.key === dayKey() && save.day.played) ? 'none' : '';
}
function buildShop() {
  var box = $('shopGrid'); box.innerHTML = ''; $('shopBank').textContent = save.bank;
  UPS.forEach(function (u) {
    var lvl = save.up[u.id] | 0, card = document.createElement('div'), pips = '', i;
    card.className = 'up';
    for (i = 0; i < u.max; i++) pips += '<i class="' + (i < lvl ? 'on' : '') + '"></i>';
    card.innerHTML = '<b>' + tr('up_' + u.id) + '</b><p>' + tr('ud_' + u.id) + '</p><div class="pips">' + pips + '</div>';
    var btn = document.createElement('button'), maxed = lvl >= u.max, cost = u.cost[lvl];
    btn.className = 'buy' + (maxed ? ' max' : (save.bank < cost ? ' no' : ''));
    btn.textContent = maxed ? tr('max') : tr('buy') + ' · ' + cost;
    btn.addEventListener('click', function () {
      Au.resume();
      if (maxed) { sfx('hit'); return; }
      if (save.bank < cost) { sfx('hit'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); return; }
      save.bank -= cost; save.up[u.id] = lvl + 1; sfx('heart'); checkMeta(); dirty = false; writeSave(); buildShop();
    });
    card.appendChild(btn); box.appendChild(card);
  });
}
function buildQuests() {
  ensureMissions(); $('questBank').textContent = save.bank;
  var ml = $('missionList'); ml.innerHTML = '';
  save.q.list.forEach(function (m) {
    var v = Math.min(m.g, statVal(m.c) - m.base), d = document.createElement('div');
    d.className = 'mis' + (m.done ? ' done' : '');
    d.innerHTML = '<span class="rw">' + (m.done ? '✓' : '+' + m.r) + '</span>' + missionText(m) + '<div class="bar"><i style="width:' + Math.round(m.done ? 100 : v / m.g * 100) + '%"></i></div><span class="pr">' + (m.done ? m.g : v) + ' / ' + m.g + '</span><div style="clear:both"></div>';
    ml.appendChild(d);
  });
  $('streakInfo').textContent = tr('streak') + ': ' + (save.streak.n || 0);
  var tl = $('trophyList'); tl.innerHTML = '';
  TROPHY.forEach(function (t) {
    var v = statVal(t.c), tier = 0, j, pips = '';
    while (tier < 3 && save.ach[t.c + tier]) tier++;
    var nx = t.g[Math.min(tier, 2)], row = document.createElement('div');
    row.className = 'tr' + (tier === 3 ? ' full' : '');
    for (j = 0; j < 3; j++) pips += '<i class="' + (j < tier ? 'on' : '') + '">★</i>';
    row.innerHTML = '<div class="tn"><b>' + tr('t_' + t.c) + '</b><span>' + tr('d_' + t.c).replace('{n}', nx) + (tier < 3 ? '  (' + Math.min(v, nx) + '/' + nx + ')' : '') + '</span></div><div class="tp">' + pips + '</div>';
    tl.appendChild(row);
  });
}
function buildLevels() {
  var box = $('levelGrid'); box.innerHTML = '';
  for (var w = 0; w < 4; w++) {
    var card = document.createElement('div'); card.className = 'world w' + w;
    var h = document.createElement('div'); h.className = 'wname'; h.textContent = tr('worlds')[w]; card.appendChild(h);
    var row = document.createElement('div'); row.className = 'wrow';
    for (var l = 0; l < 3; l++) {
      var idx = w * 3 + l, b = document.createElement('button');
      b.className = 'lv' + (idx >= save.unlocked ? ' lock' : '') + (l === 2 ? ' boss' : '');
      var st = save.stars[idx] || 0, s = '';
      for (var k = 0; k < 3; k++) s += '<i class="' + (k < st ? 'on' : '') + '">★</i>';
      b.innerHTML = '<b>' + (w + 1) + '-' + (l + 1) + '</b><em>' + (idx >= save.unlocked ? '🔒' : s) + '</em>';
      (function (i) { b.addEventListener('click', function () { if (i >= save.unlocked) { sfx('hit'); return; } Au.resume(); sfx('click'); startLevel(i); }); })(idx);
      row.appendChild(b);
    }
    card.appendChild(row); box.appendChild(card);
  }
}
function buildSkins() {
  var box = $('skinRow'); box.innerHTML = ''; var tot = skinCoins();
  SKINS.forEach(function (s, i) {
    var b = document.createElement('button'), ok = tot >= s.need;
    b.className = 'skin' + (save.skin === i ? ' sel' : '') + (ok ? '' : ' lock');
    b.innerHTML = '<i style="background:' + s.col + '"></i><span>' + (ok ? '' : '🔒 ' + s.need) + '</span>';
    b.addEventListener('click', function () { if (!ok) { sfx('hit'); return; } save.skin = i; writeSave(); sfx('click'); buildSkins(); });
    box.appendChild(b);
  });
  $('skinInfo').textContent = tr('total') + ': ' + tot;
}
function goMenu() {
  G.mode = 'menu'; document.body.classList.remove('playing'); clearInput();
  G.menuTheme = (G.menuTheme + 1) % 4; initAmb(); flush(); ensureMissions();
  Au.stopMusic(); updateMenuButtons(); buildLevels(); buildSkins(); showScreen('menu');
}
function pauseGame() {
  if (G.mode !== 'play' || G.dead || G.won) return;
  flush(); G.mode = 'pause'; document.body.classList.remove('playing'); clearInput(); showScreen('pause'); refreshToggles();
}
function resumeGame() { if (G.mode !== 'pause') return; G.mode = 'play'; document.body.classList.add('playing'); hideScreens(); clearInput(); }

window.__back = function () {
  if (G.mode === 'play') { pauseGame(); return true; }
  if (G.mode === 'pause') { resumeGame(); return true; }
  if (G.mode === 'levels' || G.mode === 'skins' || G.mode === 'settings' || G.mode === 'shop' || G.mode === 'quests') { updateMenuButtons(); G.mode = 'menu'; showScreen('menu'); return true; }
  if (G.mode === 'ad') return true;
  if (G.mode === 'complete' || G.mode === 'dead') { afterGame(goMenu); return true; }
  return false;
};

function on(id, fn) { $(id).addEventListener('click', function (e) { e.preventDefault(); Au.resume(); sfx('click'); fn(); }); }
function initUI() {
  on('btnPlay', function () {
    var idx = 0; for (var i = 0; i < NL; i++) { if (i < save.unlocked) idx = i; }
    if ((save.stars[idx] || 0) > 0 && idx < NL - 1 && idx + 1 < save.unlocked) idx++;
    startLevel(Math.min(idx, save.unlocked - 1));
  });
  on('btnLevels', function () { G.mode = 'levels'; buildLevels(); showScreen('levels'); });
  on('btnSkins', function () { G.mode = 'skins'; buildSkins(); showScreen('skins'); });
  on('btnEndless', function () { startRun('endless'); });
  on('btnDaily', function () { startRun('daily'); });
  on('btnShop', function () { G.mode = 'shop'; buildShop(); showScreen('shop'); });
  on('btnQuests', function () { G.mode = 'quests'; buildQuests(); showScreen('quests'); $('trophyList').scrollTop = 0; });
  on('btnSettings', function () { G.mode = 'settings'; refreshToggles(); showScreen('settings'); });
  ['bkLevels', 'bkSkins', 'bkSettings', 'bkShop', 'bkQuests'].forEach(function (id) { on(id, function () { G.mode = 'menu'; updateMenuButtons(); showScreen('menu'); }); });
  on('btnPause', pauseGame);
  on('pResume', resumeGame);
  on('pRestart', function () { if (G.run) startRun(G.run.kind); else startLevel(G.idx); });
  on('pMenu', goMenu);
  on('pSfx', function () { save.sfx = !save.sfx; Au.setOn('sfx', save.sfx); writeSave(); refreshToggles(); });
  on('pMus', function () { save.music = !save.music; Au.setOn('music', save.music); writeSave(); refreshToggles(); });
  on('dRetry', function () { if (G.run) afterGame(function () { startRun(G.run.kind); }); else respawnAfterDeath(); });
  on('dMenu', function () { afterGame(goMenu); });
  on('cNext', function () { afterGame(function () { startLevel(Math.min(NL - 1, G.idx + 1)); }); });
  on('cRetry', function () { afterGame(function () { if (G.run) startRun(G.run.kind); else startLevel(G.idx); }); });
  on('cMenu', function () { afterGame(goMenu); });
  on('tSfx', function () { save.sfx = !save.sfx; Au.setOn('sfx', save.sfx); writeSave(); refreshToggles(); if (save.sfx) sfx('coin'); });
  on('tMus', function () { save.music = !save.music; Au.setOn('music', save.music); writeSave(); refreshToggles(); });
  on('tVib', function () { save.vib = !save.vib; writeSave(); refreshToggles(); vibrate(30); });
  on('btnLang', function () { lang = LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length]; save.lang = lang; writeSave(); applyLang(); });
  on('btnReset', function () { showScreen('confirm'); });
  on('cfYes', function () { var d0 = defaults(); for (var k in d0) save[k] = d0[k]; ensureMissions(); writeSave(); applyLang(); G.mode = 'settings'; showScreen('settings'); });
  on('cfNo', function () { showScreen('settings'); });
}

/* ================= loop ================= */
var last = 0, acc = 0, STEP = 1 / 60, flushT = 0;
var bUi = { s: -1, d: -1, a: -1, dry: null };
function setRing(el, key, v) { v = Math.max(0, Math.min(100, Math.round(v))); if (bUi[key] !== v) { bUi[key] = v; el.style.setProperty('--r', v); } }
function flashCls(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
function updateBtnUI() {
  var lvl = save.up.star | 0, max = STAR_MAX[lvl], bs = $('bStar'), bd = $('bDash'), P = G.P;
  setRing(bs, 's', G.ammo < max ? (1 - G.ammoT / STAR_REGEN[lvl]) * 100 : 0);
  var dry = G.ammo < 1; if (bUi.dry !== dry) { bUi.dry = dry; bs.classList.toggle('dry', dry); }
  if (bUi.a !== G.ammo) { bUi.a = G.ammo; $('starAmmo').textContent = G.ammo; }
  setRing(bd, 'd', P.dashCd > 0 ? P.dashCd / (P.dcd || 0.65) * 100 : 0);
  if (G.rdyFlash) { G.rdyFlash = 0; flashCls(bs, 'rdy'); }
  if (G.emptyFlash) { G.emptyFlash = 0; flashCls(bs, 'empty'); }
}

function frame(ts) {
  requestAnimationFrame(frame);
  var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  flushT += dt; if (flushT > 3) { flushT = 0; flush(); }
  if (G.mode === 'play') {
    acc += dt;
    var n = 0;
    while (acc >= STEP && n < 5) { update(STEP); acc -= STEP; n++; }
    if (n === 5) acc = 0;
  } else acc = 0;
  var ip = G.mode === 'play' && !G.dead && !G.won && G.P, P0 = G.P, sx, sy, scx, scy;
  if (ip) {
    var al = Math.max(0, Math.min(1, acc / STEP)), pv = G.pv;
    if (Math.abs(P0.x - pv.x) < 80 && Math.abs(P0.y - pv.y) < 80 && Math.abs(G.cx - pv.cx) < 80 && Math.abs(G.cy - pv.cy) < 80) {
      sx = P0.x; sy = P0.y; scx = G.cx; scy = G.cy;
      P0.x = pv.x + (sx - pv.x) * al; P0.y = pv.y + (sy - pv.y) * al; G.cx = pv.cx + (scx - pv.cx) * al; G.cy = pv.cy + (scy - pv.cy) * al;
    } else ip = false;
    updateBtnUI();
  }
  render();
  if (ip) { P0.x = sx; P0.y = sy; G.cx = scx; G.cy = scy; }
}

window.__pause = function () { pauseGame(); Au.suspend(); };
window.__resume = function () { if (save.sfx || save.music) Au.resume(); };
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { pauseGame(); flush(); Au.suspend(); } else if (save.sfx || save.music) Au.resume();
});

function boot() {
  loadSave();
  var nav = (navigator.language || 'en').toLowerCase();
  lang = save.lang || (nav.indexOf('ru') === 0 ? 'ru' : (nav.indexOf('uz') === 0 ? 'uz' : 'en'));
  Au.setOn('sfx', save.sfx); Au.setOn('music', save.music);
  ensureMissions();
  resize(); initTouch(); initUI(); initAmb(); applyLang();
  showScreen('menu');
  Gfx.load(function () {
    var ld = $('loading'); if (ld) { ld.classList.add('hide'); setTimeout(function () { ld.style.display = 'none'; }, 400); }
    requestAnimationFrame(function (ts) { last = ts; frame(ts); });
    setTimeout(function () { checkMeta(); flush(); }, 600);
  });
  // block context menu / zoom gestures
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { if (!(e.target.closest && e.target.closest('.scroll'))) e.preventDefault(); }, { passive: false });
}
window.__sd = { G: G, IN: IN, start: startLevel, startRun: startRun, save: save, Core: Core, update: update, render: render, hurt: hurt, stat: stat, checkMeta: checkMeta, toast: toast };
boot();
})();
