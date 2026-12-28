// ゲーム本体
const $ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a), any = a => a[Math.random() * a.length | 0];
const ATK = {
  dokan: { word: 'ドカン', name: 'ドカン' }, zuba: { word: 'ズバッ', name: 'ズバッ' }, byu: { word: 'ビュー', name: 'ビュー' }, tsun: { word: 'ツン', name: 'ツン' }
};
/* 状態オノマトペ × 攻撃オノマトペ の相性表。
   [2=ぴったり / 1=ふつう / 0=ちぐはぐ, 返ってくる音] 書いていない組み合わせは「ふつう」。 */
const MATCH = {
  'フワフワ': { byu: [2, 'ピュ〜ッ'], tsun: [0, 'ポヨン'] },
  'カチカチ': { dokan: [2, 'バキッ'], zuba: [0, 'カキン'], byu: [0, 'そよそよ'], tsun: [0, 'コツン'] },
  'プクー': { tsun: [2, 'パァン'], dokan: [0, 'ボヨーン'], byu: [0, 'プクーッ'], zuba: [0, 'プニッ'] },
  'ウトウト': { tsun: [2, 'ビクッ'] },
  'ニョキニョキ': { zuba: [2, 'スパッ'], byu: [0, 'ユラユラ'], tsun: [0, 'ツルッ'] },
  'メラメラ': { byu: [2, 'シュン…'], dokan: [0, 'ボワッ'], zuba: [0, 'スカッ'], tsun: [0, 'アチチ'] },
  'グラグラ': { dokan: [2, 'ガラガラ'], byu: [0, 'ミシミシ'], tsun: [0, 'コツン'], zuba: [0, 'カキン'] },
  'ピーン': { zuba: [2, 'プツン'], byu: [0, 'ビヨーン'], tsun: [0, 'ビヨーン'], dokan: [0, 'ビヨーン'] },
  'ベローン': { zuba: [2, 'スパッ'], dokan: [1, 'バシッ'], byu: [0, 'ブルンッ'], tsun: [0, 'ネチョッ'] },
  'クルクル': { byu: [2, 'バサッ'], zuba: [0, 'ガキッ'], tsun: [0, 'ペチッ'] },
  'プルプル': { tsun: [2, 'パチン'], zuba: [0, 'スルッ'], dokan: [0, 'ボヨン'] },
  'ネバネバ': { byu: [2, 'カラカラ'], dokan: [0, 'ベチョッ'], zuba: [0, 'ネチョッ'], tsun: [0, 'ネチョッ'] },
  'ビリビリ': { dokan: [2, 'ガシャーン'], zuba: [0, 'シビビ', 1], tsun: [0, 'シビビ', 1] },
  'ユラユラ': { byu: [2, 'ソヨォッ'], dokan: [0, 'グラッ'], zuba: [0, 'スカッ'], tsun: [0, 'スカッ'] },
  'ビチビチ': { dokan: [2, 'ドスン'], byu: [0, 'ピチッ'], tsun: [0, 'ツルッ'], zuba: [0, 'ツルッ'] },
  'モクモク': { byu: [2, 'ブワッ'], dokan: [0, 'モワッ'], zuba: [0, 'スカッ'], tsun: [0, 'スカッ'] },
  'ヌルヌル': { dokan: [0, 'ツルッ'], zuba: [0, 'ツルッ'], byu: [0, 'ツルッ'], tsun: [0, 'ツルッ'] },
  'ブラブラ': { zuba: [2, 'プツッ'], byu: [0, 'ブラーン'], tsun: [0, 'ブラーン'] },
  'コロコロ': { dokan: [2, 'グシャッ'], byu: [0, 'コロッ'], tsun: [0, 'ツルッ'] },
  'モコモコ': { byu: [2, 'ブワッ'], dokan: [0, 'ボフッ'], zuba: [0, 'フワッ'], tsun: [0, 'フカッ'] },
  'ブルブル': { tsun: [2, 'ビクッ'] },
  'ツルツル': { tsun: [2, 'ピシッ'], dokan: [0, 'ツルーッ'], zuba: [0, 'ツルッ'], byu: [0, 'ツルーッ'] },
  'ピキピキ': { dokan: [2, 'パリーン'], byu: [0, 'ヒュー'] },
  'シンシン': {},
  'シーン': { dokan: [0, '…'], zuba: [0, '…'], byu: [0, '…'], tsun: [0, '…'] },
  'ヘロヘロ': { dokan: [2, 'ドッカーン'], zuba: [0, 'ヨロッ'], byu: [0, 'ヨロッ'], tsun: [0, 'ヨロッ'] }
};
const G = { mode: 'title', t: 0, stop: 0, slow: 1, foes: [], shots: [], items: [], checks: [], props: [], cp: 0, perfect: 0, miss: 0, time: 0, combo: 0, stage: 0, corpses: [], movers: [], hinted: new Set() };

/* ---------- 入力 ---------- */
const KEY = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyJ: 'dokan', KeyK: 'zuba', KeyL: 'byu', Semicolon: 'tsun', KeyZ: 'dokan', KeyX: 'zuba', KeyC: 'byu', KeyV: 'tsun' };
const In = { down: {}, buf: {}, pad: {}, press(k) { this.down[k] = true; this.buf[k] = .14; }, take(k) { if (this.buf[k] > 0) { this.buf[k] = 0; return true; } return false; },
  poll(dt) {
    for (const k in this.buf) this.buf[k] -= dt;
    const p = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!p) return; const b = i => !!p.buttons[i]?.pressed, ax = p.axes[0] || 0;
    const now = { l: ax < -.4 || b(14), r: ax > .4 || b(15), jump: b(0), dokan: b(1), tsun: b(2), zuba: b(3), byu: b(5), dodge: b(4) || b(7), start: b(9) };
    for (const k in now) { if (now[k] && !this.pad[k]) { k === 'start' ? advance() : this.press(k); if (k === 'jump' && G.mode !== 'play') advance(); } else if (!now[k] && this.pad[k]) this.down[k] = false; } this.pad = now;
  } };
addEventListener('keydown', e => {
  if (e.code === 'KeyM' && !e.repeat) { Snd.mute(); toast(Snd.muted ? '音：オフ' : '音：オン'); return; }
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { pause(); return; }
  if (G.mode !== 'play' && (e.code === 'Enter' || e.code === 'Space') && !e.repeat) { e.preventDefault(); advance(); return; }
  const k = KEY[e.code]; if (!k || e.metaKey || e.ctrlKey) return; e.preventDefault(); if (!e.repeat) In.press(k);
});
addEventListener('keyup', e => { const k = KEY[e.code]; if (k) In.down[k] = false; });
addEventListener('blur', () => { In.down = {}; if (G.mode === 'play') pause(); });
document.querySelectorAll('[data-k]').forEach(b => {
  const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); In.press(k); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => In.down[k] = false); b.addEventListener('contextmenu', e => e.preventDefault());
});
$('go').addEventListener('click', () => advance());

/* ---------- 画面表示 ---------- */
let toastT = 0; function toast(s, d = 5) { $('toast').textContent = s; $('toast').classList.add('on'); toastT = d; }
function hud() { $('hp').innerHTML = Array.from({ length: P.max }, (_, i) => `<i class="${i < P.hp ? '' : 'no'}"></i>`).join(''); $('hp').setAttribute('aria-label', `体力 ${P.hp} / ${P.max}`); }
function lit(k, r) { const e = document.querySelector(`.atk[data-k=${k}]`); e.classList.remove('r0', 'r1', 'r2', 'use'); void e.offsetWidth; e.classList.add(r === undefined ? 'use' : 'r' + r); }
function panel(kind, title, body, btn) { document.body.dataset.mode = kind; $('big').textContent = title; $('msg').textContent = body; $('go').textContent = btn; $('panel').hidden = false; }
function start() { if (G.mode === 'over') Snd.tune(Level.tune); G.mode = 'play'; $('panel').hidden = true; document.body.dataset.mode = 'play'; }
function pause() { if (G.mode === 'play') { G.mode = 'pause'; In.down = {}; panel('pause', 'ひとやすみ', 'Esc か ボタンで つづける', 'つづける'); } else if (G.mode === 'pause') resume(); }
function resume() { start(); }

/* ---------- 地形 ---------- */
function floorAt(x, y, py = y) { // yの高さから見て足もとになる床
  let f = -99; const s = segAt(x); if (s) f = s[2];
  for (const m of G.movers) if (Math.abs(x - m.x) < m.hw + .25 && py >= m.y - .2) f = Math.max(f, m.y);
  if (G.bridge?.down && x > Level.bridge.x0 && x < Level.bridge.x1) f = Math.max(f, Level.bridge.y);
  for (const p of Level.plats) if (x > p[0] - .3 && x < p[1] + .3 && py >= p[2] - .05) f = Math.max(f, p[2]);
  const w = G.wordPlat; if (w && !w.dead && x > w.x - w.hw - .3 && x < w.x + w.hw + .3 && py >= w.top - .05) f = Math.max(f, w.top);
  return f;
}
function walk(o, dx, hw = .45) { // 段差と岩で止まる
  let nx = o.x + dx; const e = nx + Math.sign(dx) * hw, s = segAt(e); if (s && s[2] > o.y + .25) nx = dx > 0 ? s[0] - hw - .001 : s[1] + hw + .001;
  for (const r of G.props) if (r.block && !r.dead && Math.abs(nx - r.x) < hw + r.w / 2) nx = r.x + Math.sign(o.x - r.x) * (hw + r.w / 2);
  const hit = nx !== o.x + dx; o.x = nx; return hit;
}

/* ---------- しっぺい太郎 ---------- */
const P = {
  x: -3, y: 0, vx: 0, vy: 0, dir: 1, hp: 6, max: 6, inv: 0, atk: null, at: 0, ground: true, coyote: 0, dodge: 0, hurt: 0, anim: 0, sq: 0, stepT: 0, idleT: 0, safe: -3,
  init() { const s = this.set ??= Art.dogSet(), all = [], ix = this.ix = {}; for (const k in s) { ix[k] = [all.length, s[k].length]; all.push(...s[k]); } this.s = new Spr(all, { px: 1 / 20 }); this.arc = new Spr([0, 1, 2].map(Art.slash), { px: 1 / 20, scene: World.over, over: true }); this.s.mat.color.setScalar(1.18); this.star = new Spr([Art.star()], { px: 1 / 22, scene: World.over, over: true }); this.arc.m.visible = this.star.m.visible = false; },
  say(w, o) { Words.pop(w, this.x - this.dir * .4 + rand(-.2, .2), this.y + 1.7, { size: 23, ...o }); Snd.word(w); },
  begin(k) {
    this.atk = k; this.at = 0; this.hitset = new Set(); this.fired = false; this.idleT = 0; lit(k); this.airSlam = k === 'dokan' && !this.ground;
    if (k === 'dokan') { Snd.play('wind'); this.say('ググッ', { size: 21 }); if (this.airSlam) this.vy = 5; }
    if (k === 'zuba') { Snd.play('zuba'); this.vx = this.dir * 8; } if (k === 'tsun') { Snd.play('tsun'); this.vx = this.dir * 7; }
  },
  word(k, x, y, o) { return Words.pop(ATK[k].word, x, y, { kind: k, size: 30, life: .75, vy: 1.4, ...o }); },
  boom() {
    this.fired = true; Snd.play('dokan'); World.shake = .5; this.sq = -.3; const fx = this.x + this.dir * 1; World.burst(fx, this.y + .1, 26, ['#ffe14a', '#ff9a3c', '#c8b8c0'], { sp: 7, up: 3 });
    // 文字がしばらく残って足場になる
    if (G.wordPlat && !G.wordPlat.dead) G.wordPlat.t = G.wordPlat.life;
    const w = Words.pop('ドカン', this.x + this.dir * 1.6, this.y + .95, { kind: 'dokan', size: 40, life: 4, vy: 0, rot: 0, sway: 0, shake: 1.2, blink: true, keep: true }); w.hw = w.w.w / 2 - .25; w.top = w.y + .85; G.wordPlat = w;
    strike('dokan', fx, this.y + .6, 2.1, 1.5, this.hitset);
  },
  attack(dt) {
    const k = this.atk, a = this.at += dt, D = this.dir;
    if (k === 'tsun') { if (a > .04 && a < .16) strike(k, this.x + D * .8, this.y + .75, 1.1, .8, this.hitset); if (!this.fired && a > .05) { this.fired = true; this.word(k, this.x + D * 1.9, this.y + 1.5, { size: 24, vx: D * 1.5 }); } if (a > .26) this.atk = null; }
    if (k === 'zuba') { if (a > .07 && a < .2) strike(k, this.x + D * 1.1, this.y + 1, 1.45, 1.35, this.hitset); if (!this.fired && a > .07) { this.fired = true; this.word(k, this.x + D * 1.9, this.y + 2, { vx: D * 2 }); } if (a > .36) this.atk = null; }
    if (k === 'byu') { if (!this.fired && a > .1) { this.fired = true; Snd.play('byu'); this.word(k, this.x + D * 1.8, this.y + 1.9, { vx: D * 4, size: 28 }); shoot('byu', this.x + D * 1.1, this.y + .35, D * 12, 0, { life: .75, mine: true, set: this.hitset }); this.vx -= D * 2; } if (a > .4) this.atk = null; }
    if (k === 'dokan') { if (this.airSlam) { if (a > .16 && !this.fired) this.vy = -24; if (!this.fired && this.ground && a > .05) { this.boom(); this.at = .4; } if (this.fired && this.at > .65) this.atk = null; if (a > 2) this.atk = null; } else { if (!this.fired && a > .32) this.boom(); if (a > .62) this.atk = null; } }
  },
  hit(dir, word = 'キャイン') {
    if (this.inv > 0 || G.mode !== 'play' || G.ending) return false; this.hp--; hud(); this.inv = 1.5; this.hurt = .35; this.atk = null; this.vx = dir * 8; this.vy = 6; this.ground = false; G.combo = 0; Snd.play('hurt'); World.shake = .4; if (this.hp <= 0) { Snd.tune('off'); Snd.play('over'); } this.say(word, { kind: 'soft', size: 30 });
    if (this.hp <= 0) { G.mode = 'over'; In.down = {}; setTimeout(() => panel('over', 'ヘトヘト…', 'ことばを読んで、似合う音を返そう', '鈴のところから やりなおす'), 700); } return true;
  },
  update(dt) {
    const mv = this.hurt > 0 || G.ending ? 0 : (In.down.r ? 1 : 0) - (In.down.l ? 1 : 0), busy = this.atk && !(this.atk === 'byu' && this.at > .2); this.inv -= dt; this.hurt -= dt; this.dodge -= dt; this.cool = (this.cool || 0) - dt; this.anim += dt;
    if (mv && !busy && this.dodge <= 0) this.dir = mv;
    const sp = this.dodge > 0 ? 0 : this.atk ? (this.ground ? 1.6 : 5) : 6.6;
    if (this.dodge > 0) this.vx = this.dir * 12; else if (this.hurt <= 0) this.vx += (mv * sp + (G.wind || 0) - this.vx) * Math.min(1, dt * (this.ground ? (G.ice ? 2.2 : 14) : 8));
    if (this.hurt <= 0 && !G.ending && G.mode === 'play') {
      if (this.dodge <= 0 && this.cool <= 0 && In.take('dodge')) { this.dodge = .3; this.cool = .55; this.inv = Math.max(this.inv, .44); this.atk = null; Snd.play('dodge'); this.say('シュッ', { vx: -this.dir * 2 }); }
      if ((this.ground || this.coyote > 0) && !busy && In.take('jump')) { this.vy = 12; this.ground = false; this.coyote = 0; this.sq = .22; Snd.play('jump'); this.say('ピョン', { size: 26 }); World.burst(this.x, this.y, 5, ['#d8c8c8'], { sp: 2, size: .1 }); }
      if (!this.atk || this.at > (this.atk === 'dokan' ? 9 : .22)) for (const k in ATK) if (In.take(k)) { this.dodge = 0; this.begin(k); break; }
    }
    if (!In.down.jump && this.vy > 4 && !this.atk && this.hurt <= 0) this.vy -= 40 * dt;
    if (this.atk) this.attack(dt);
    const py = this.y; walk(this, this.vx * dt); if (this.ride) this.x += this.ride.vx * dt; if (G.room) this.x = clamp(this.x, G.room[0], G.room[1]); this.x = Math.max(-7, this.x);
    this.vy -= (this.dodge > 0 ? 8 : 30) * dt; this.y += this.vy * dt; const f = floorAt(this.x, this.y, py + .02), was = this.ground;
    if (this.vy <= 0 && this.y <= f && py >= f - .3) { if (!was) { if (this.vy < -7) { Snd.play('land'); this.sq = -.22; if (this.atk !== 'dokan') this.say(any(['スタッ', 'トンッ']), { size: 22 }); World.burst(this.x, f, 6, ['#d8c8c8'], { sp: 2.4, size: .1, up: 1 }); } } this.y = f; this.vy = 0; this.ground = true; this.coyote = .1; const s = segAt(this.x); G.ice = s?.[3] === 'ice' && s[2] === f; this.ride = G.movers.find(m => Math.abs(this.x - m.x) < m.hw + .25 && Math.abs(m.y - f) < .01) || null; if (this.ride && !was) this.ride.land?.(); if (s && s[2] === f && segAt(this.x - 1.3)?.[2] === f && segAt(this.x + 1.3)?.[2] === f) this.safe = this.x; }
    else { this.ground = false; this.ride = null; this.coyote -= dt; }
    if (this.y < -3.5 || !segAt(this.x) && this.y < (Level.water ?? -1.5)) { if (Level.water !== null) { World.burst(this.x, Level.water, 24, ['#d4f0ff', '#6fc0f0'], { sp: 6, up: 6 }); Words.pop('ザブン', this.x, Level.water + 1.2, { size: 34, kind: 'zuba', life: 1.2 }); Snd.play('splash'); } else this.say('ヒュ〜', { size: 30 }); this.x = this.safe; this.y = floorAt(this.x, 99); this.vx = this.vy = 0; this.inv = 0; this.hit(0, 'キャイン'); this.vx = 0; World.cam.x = this.x; }
    // 動きに合わせてつぶやく文字
    const run = this.ground && Math.abs(this.vx) > 2 && !this.atk && this.dodge <= 0;
    if (run) { this.idleT = 0; if ((this.stepT += dt) > .3) { this.stepT = 0; Snd.play('step'); this.foot = !this.foot; this.say(G.ice ? 'ツルッ' : G.stage === 1 ? (this.foot ? 'ピチャ' : 'パチャ') : G.stage === 2 ? (this.foot ? 'サクッ' : 'ザクッ') : this.foot ? 'タッ' : 'テッ', { size: 19, life: .75, vy: .9 }); World.burst(this.x - this.dir * .6, this.y, 2, ['#d8c8c8'], { sp: 1.2, size: .08, up: 1 }); } }
    else if (this.ground && !this.atk && G.mode !== 'title') { if ((this.idleT += dt) > 2.2) { this.idleT = 0; this.say(this.hp <= 2 ? 'ハァハァ' : any(['フリフリ', 'クンクン', 'ソワソワ']), { size: 24, life: 1.6 }); } }
    this.draw(dt, run);
  },
  draw(dt, run) {
    const A = this.ix, a = this.atk; let k = 'idle', i = this.anim * 6 | 0;
    if (this.hurt > 0 || G.mode === 'over') k = 'hurt'; else if (this.dodge > 0) k = 'dodge'; else if (a === 'dokan') k = this.fired || this.airSlam && this.vy < -5 ? 'slam' : 'wind'; else if (a) k = a; else if (!this.ground) k = this.vy > 0 ? 'jump' : 'fall'; else if (run) { k = 'run'; i = this.anim * 15 | 0; } else if (this.anim % 3.4 < .14) k = 'blink';
    this.s.frame(A[k][0] + i % A[k][1]); this.sq *= Math.exp(-11 * dt); const s = this.sq, m = this.s.m; m.position.set(this.x, this.y - .08, 0); m.scale.set(this.dir * (1 - s * .7), 1 + s, 1); m.rotation.z = this.airSlam && a && !this.fired ? -this.dir * .6 : 0; m.visible = !(this.inv > 0 && this.hurt <= 0 && this.dodge <= 0 && G.t * 18 % 1 < .35);
    const z = this.arc.m; z.visible = a === 'zuba' && this.at > .06 && this.at < .22; if (z.visible) { this.arc.frame((this.at - .06) / .055 | 0); z.position.set(this.x + this.dir * 1, this.y - .25, .5); z.scale.set(this.dir, 1, 1); }
    const q = this.star.m; q.visible = a === 'tsun' && this.at > .04 && this.at < .15; if (q.visible) { q.position.set(this.x + this.dir * 1.6, this.y + .1, .5); }
  }
};

/* ---------- 飛び道具 ---------- */
let SHOT; function shoot(k, x, y, vx, vy, o = {}) { const s = new Spr(SHOT[k], { px: 1 / 18, over: k === 'byu', scene: k === 'byu' ? World.over : World.root, unlit: { fire: 1.6, wave: 1.1, bolt: 2.6, mizu: 1.1 }[k] || 0 }); G.shots.push({ k, x, y, vx, vy, s, t: 0, life: 3, ...o }); }
function shotsUpdate(dt) {
  for (const b of G.shots) {
    b.t += dt; b.x += b.vx * dt; b.vy -= (b.g || 0) * dt; b.y += b.vy * dt; b.s.frame(b.t * 12 | 0).at(b.x, b.y, b.mine ? .5 : .1); b.s.m.scale.x = Math.sign(b.vx) || 1;
    if (b.mine) { strike('byu', b.x, b.y + .8, .9, 1.1, b.set); for (const f of G.shots) if (f.k === 'fire' && Math.hypot(f.x - b.x, f.y - b.y - .4) < 1.4) { f.t = 99; Words.pop('シュン', f.x, f.y + .6, { size: 16 }); } if (Math.random() < .5) World.burst(b.x, b.y + rand(0, 1.4), 1, ['#d4ffe8', '#ffb04a'], { sp: 2, g: 0, size: .1 }); }
    else if (b.k === 'bolt') { if (Math.abs(P.x - b.x) < .55 && P.y < b.y + 5) P.hit(1, 'シビビ'); }
    else { if (b.k !== 'fire' && b.g) { const f = floorAt(b.x, b.y + .3); if (b.y < f && f > -50) { if (b.k === 'yuki') { b.y = f; b.vy = 7; } else { b.t = 99; World.burst(b.x, f, 8, ['#d4f0ff', '#6fc0f0'], { sp: 4 }); } } } if (b.k === 'fire') { if (Math.random() < .3) World.burst(b.x, b.y + .5, 1, ['#ffb02c'], { sp: 1, g: -4, size: .09, hot: 2 }); const f = floorAt(b.x, b.y); if (b.y < f - .1 && f > -50) b.t = 99; } if (Math.abs(b.x - P.x) < .6 && b.y + .9 > P.y + .15 && b.y < P.y + 1.2) { if (P.hit(Math.sign(b.vx) || 1, b.k === 'fire' ? 'アチチ' : undefined)) b.t = 99; } }
    if (b.t > b.life) b.dead = true; if (b.dead) b.s.kill();
  } G.shots = G.shots.filter(b => !b.dead);
}

/* ---------- 攻撃が当たったとき ---------- */
function strike(k, x, y, hw, hh, set) {
  for (const e of [...G.foes, ...G.props, ...(G.boss ? [G.boss] : [])]) {
    if (e.dead || set.has(e) || !e.state) continue; const boxes = e.boxes ? e.boxes() : [[e.x, e.y + e.h / 2, e.w / 2, e.h / 2]];
    if (!boxes.some(b => Math.abs(b[0] - x) < b[2] + hw && Math.abs(b[1] - y) < b[3] + hh)) continue; set.add(e);
    const [r, w, self] = MATCH[e.state]?.[k] || (e.state === 'シンシン' ? [0, '…'] : [1, any(['ペシッ', 'バシッ'])]), b = boxes[0], tx = e.boss || e.prop ? (x + b[0]) / 2 : e.x, ty = Math.min(e.y + e.h, y + 1.4);
    lit(k, r);
    if (r === 2) { G.perfect++; G.combo++; G.stop = .13; World.impact = 1; World.zoom = 1; World.shake = .45; const v = new THREE.Vector3(tx, ty, 0).project(World.camera); World.post.uniforms.center.value.set(v.x / 2 + .5, v.y / 2 + .5); Snd.play('perfect'); Words.pop(w, tx, ty + (k === 'dokan' ? 1.3 : .6), { kind: 'good', size: 42, life: 1.1, shake: 1, keep: true }); if (G.combo > 1) Words.pop(['ノリノリ', 'キレキレ', 'バリバリ'][Math.min(2, G.combo / 3 | 0)] + '×' + G.combo, P.x, P.y + 2.7, { size: 18, life: 1.2 }); World.burst(tx, ty - .3, 28, ['#fff', '#ffe14a', '#ff8a4a'], { sp: 9, size: .17, hot: 1.6 }); }
    else if (r === 1) { G.stop = .04; Snd.play('hit'); Words.pop(w, tx, ty, { size: 27 }); World.burst(tx, ty - .5, 8, ['#fff', '#ffd8a0'], { sp: 5 }); }
    else { G.miss++; G.combo = 0; Snd.play('bad'); Words.pop(w, tx, ty, { kind: 'bad', size: 30 }); if (k !== 'byu' && e.state !== 'シーン') P.vx = -P.dir * 7; }
    Snd.word(w); e.onHit(k, r); if (self && P.inv <= 0) P.hit(-P.dir, 'シビビ');
  }
}

/* ---------- 敵 ---------- */
class Foe {
  constructor(type, x) {
    Object.assign(this, { type, x, x0: x, y: floorAt(x, 99), vx: 0, vy: 0, dir: -1, hp: 3, t: rand(0, 3), st: 0, w: 1.2, h: 1.5, fl: 0 }); const a = Art, F = {
      chochin: () => [a.chochin(0), a.chochin(1), a.chochin(0, 1), a.chochin(1, 1)], kame: () => [a.kame(0), a.kame(1), a.kame(0, 1)], fugu: () => [a.fugu(0, 9), a.fugu(1, 9), a.fugu(0, 18), a.fugu(1, 18)],
      takenoko: () => [a.takenoko(0, 14), a.takenoko(1, 14), a.takenoko(0, 58), a.takenoko(1, 58)], onibi: () => [a.onibi(0), a.onibi(1), a.onibi(0, 1)]
    }[type], X = this.X = FOES[type]; if (F || X) this.s = new Spr(FRAMES[type] ??= X ? X.art() : F(), { px: 1 / 20 }); X?.init(this);
    if (type === 'chochin') { this.set('フワフワ'); this.y += 1.3; this.h = 1.8; } if (type === 'kame') this.set('テクテク'); if (type === 'fugu') { this.set('スイスイ'); this.y += .8; this.h = 1.5; } if (type === 'takenoko') { this.set('ウトウト'); this.h = .9; } if (type === 'onibi') { this.hp = 6; this.set('メラメラ'); this.y += .4; } this.y0 = this.y; if (this.s) this.s.at(this.x, this.y);
  }
  set(s) { this.state = s; this.st = 0; if (this.b) { Words.scene.remove(this.b); this.b.material.dispose(); } this.b = s ? Words.mesh(Words.make(s, 'enemy', 25, true)) : null; this.bt = 0; }
  bubble(dt, dy = 0) { if (!this.b) return; this.bt += dt; const w = Words.make(this.state, 'enemy', 25, true), e = Math.min(1, this.bt * 6), s = (1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2) * (this.boss ? 1.2 : 1); this.b.scale.set(w.w * s, w.h * s, 1); this.b.position.set(this.x, this.y + this.h + .75 + dy + (this.lift = (this.lift || 0) + ((this.want || 0) - (this.lift || 0)) * Math.min(1, dt * 8)) + Math.sin(this.t * 2.6) * .08, .5); this.b.rotation.z = Math.sin(this.t * 1.9) * .05; this.b.visible = Math.abs(this.x - World.cam.x) < 14; }
  onHit(k, r) {
    this.fl = 1; if (r === 0) { if (this.state === 'プクー' && k === 'byu') this.big = Math.min(1.6, (this.big || 1) + .2); if (this.state === 'メラメラ' && k === 'dokan') for (const v of [-4, 0, 4]) shoot('fire', this.x, this.y + 1, v, 6, { g: 14 }); return; }
    this.hp -= r === 2 ? 3 : 1; this.vx = Math.sign(this.x - P.x) * 3;
    if (this.hp <= 0) return this.die(r);
    if (r === 2 && this.X?.next?.[this.state]) this.set(this.X.next[this.state]);
    if (this.type === 'onibi' && r === 2) this.set('カチカチ'); if (this.type === 'chochin') this.set('メラメラ'); if (this.type === 'takenoko' && this.state === 'ウトウト') this.set('ニョキニョキ');
  }
  die(r) { this.dead = true; this.X?.clean?.(this); this.set(null); this.dvx = Math.sign(this.x - P.x) * (r === 2 ? 11 : 5); this.dvy = 8; this.dt = 0; Snd.play('pop'); World.burst(this.x, this.y + .8, 14, ['#fff', '#d9c6f2', '#ffb04a'], { sp: 6 }); G.corpses.push(this); }
  update(dt) {
    this.t += dt; this.st += dt; this.fl = Math.max(0, this.fl - dt * 6); this.vx *= Math.exp(-4 * dt); const dx = P.x - this.x, near = Math.abs(dx), S = this.state, live = near < 11; let fr = this.t * 5 | 0, harm = true;
    const say = (w, o) => { if (near < 9) { Words.pop(w, this.x, this.y + this.h * .7, { kind: 'enemy', size: 24, ...o }); Snd.word(w); } }, ed = (v) => { const e = this.x + Math.sign(v) * .8, s = segAt(e); return s && Math.abs(s[2] - floorAt(this.x, 99)) < .1 || false; };
    if (S !== 'ピヨピヨ') this.dir = Math.sign(dx) || 1;
    if (this.X) { const q = this.X.update(this, dt, { dx, near, S, live, say, ed }); fr = q[0]; harm = q[1]; }
    else if (this.type === 'chochin') {
      const ang = S === 'メラメラ'; this.x += (live ? clamp(dx, -1, 1) * (ang ? 2.6 : 1.1) : 0) * dt + this.vx * dt; this.y = this.y0 + Math.sin(this.t * 2) * .45 + (near < 3 ? (P.y + .4 - this.y0) * .0 - Math.min(.9, this.st * .3) : 0); fr = fr % 2 + (ang ? 2 : 0); if (this.st > 3 && live) { this.st = 0; say(ang ? 'ボウッ' : 'ケケケ'); if (ang) shoot('fire', this.x, this.y + .6, Math.sign(dx) * 5, 2, { g: 5 }); }
    } else if (this.type === 'kame') {
      this.h = 1.5; if (S === 'テクテク') { const v = (Math.floor(this.t / 3) % 2 ? 1 : -1) * 1; this.dir = v; if (ed(v)) this.x += v * dt; fr %= 2; if (near < 4.2 && this.st > .4) { this.set('カチカチ'); say('ガチッ'); } } else { fr = 2; if (this.st > 1.1 && this.st < 2.1 && ed(dx)) { if (!this.spun) { this.spun = 1; this.sv = Math.sign(dx); say('ゴロゴロ', { size: 20 }); } if (ed(this.sv)) this.x += this.sv * 5.5 * dt; this.s.m.rotation.z -= this.sv * 9 * dt; } else { this.s.m.rotation.z = 0; } if (this.st > 4.4) { this.spun = 0; near > 6 ? this.set('テクテク') : this.st = 0; } }
    } else if (this.type === 'fugu') {
      const g = this.big || 1; if (S === 'スイスイ') { this.x = this.x + Math.sin(this.t * 1.2) * 1.4 * dt + this.vx * dt; this.y = this.y0 + Math.sin(this.t * 2.2) * .3; fr %= 2; if (near < 6 && this.st > .8) { this.set('プクー'); say('スゥー'); this.sv = 0; } }
      else { fr = 2 + fr % 2; this.h = 2.3; if (this.st < .9) this.sv = Math.sign(dx); else if (this.st < 2.3) { this.x += this.sv * 5.2 * dt; this.y += (Math.max(floorAt(this.x, 99), P.y) + .1 - this.y) * dt * 2; } else this.y += (this.y0 - this.y) * dt * 2; if (this.st > 5) { this.h = 1.5; this.big = 1; this.set('スイスイ'); say('プシュ〜'); } } this.s.m.scale.setScalar(S === 'プクー' ? g * (1 + Math.sin(this.t * 9) * .03) : 1); this.w = S === 'プクー' ? 1.7 * g : 1.1;
    } else if (this.type === 'takenoko') {
      const up = S === 'ニョキニョキ'; if (!up) { this.h = .9; harm = false; fr %= 2; if (near < 2.7 && this.st > .5) { this.set('ニョキニョキ'); say('ニョキッ', { size: 22 }); World.burst(this.x, this.y, 12, ['#8c5c44', '#5f7f4c'], { sp: 4, up: 4 }); } } else { this.h = 2.8; fr = 2 + fr % 2; harm = this.st > .22; const k = Math.min(1, this.st / .22); this.s.m.scale.y = k * (1 + Math.sin(this.t * 6) * .04); if (this.st > 5 && near > 4) { this.s.m.scale.y = 1; this.set('ウトウト'); } } this.w = .9;
    } else if (this.type === 'onibi') {
      if (S === 'メラメラ') { this.x += (live ? clamp(dx, -1, 1) * 1.5 : 0) * dt + this.vx * dt; this.y += (this.y0 + Math.abs(Math.sin(this.t * 2.4)) * .6 - this.y) * dt * 6; fr %= 2; if (this.st > 2.4 && near < 9) { this.st = 0; say('ボッ', { size: 20 }); shoot('fire', this.x, this.y + .7, Math.sign(dx) * 4.5, 5, { g: 10 }); } if (Math.random() < .25) World.burst(this.x, this.y + 1.2, 1, ['#ff9a2c'], { g: -5, sp: 1, size: .1, hot: 2 }); }
      else { fr = 2; harm = false; this.y = Math.max(floorAt(this.x, 99) - .3, this.y - 9 * dt); if (this.st > 6) { this.hp = 6; this.set('メラメラ'); say('ボワッ', { size: 24 }); } }
    }
    this.s.frame(fr).at(this.x, this.y - .08, 0); const m = this.s.m; m.scale.x = this.dir * Math.abs(m.scale.y || 1) * (1 + this.fl * .15); this.s.flash(this.fl * .8); this.s.hot(S === 'メラメラ' || S === 'ビリビリ' && this.zap);
    this.bubble(dt); if (harm && near < this.w / 2 + .42 && P.y + .2 < this.y + this.h * .85 && P.y + 1.25 > this.y + .1) P.hit(Math.sign(dx) || 1);
  }
  corpse(dt) { this.dt += dt; this.dvy -= 22 * dt; this.x += this.dvx * dt; this.y += this.dvy * dt; this.s.m.position.set(this.x, this.y, .3); this.s.m.rotation.z += 11 * dt; if (this.dt > 1.4) { this.s.kill(); return true; } }
  remove() { this.set(null); this.X?.clean?.(this); this.s.kill(); }
}

/* ---------- しかけ ---------- */
class Prop extends Foe {
  constructor(kind, x) { super('prop', x); this.kind = kind; this.prop = true; }
}
Prop.prototype.update = function (dt) {
  this.t += dt; this.fl = Math.max(0, this.fl - dt * 6); const near = Math.abs(P.x - this.x) < 7;
  if (this.kind === 'raft') return this.raft(dt);
  if (this.block) { this.s.at(this.x + Math.sin(this.t * 13) * .03 * (near ? 1 : 0), this.y - .1, 0); this.s.m.rotation.z = Math.sin(this.t * 3) * .03; this.s.flash(this.fl * .5); this.bubble(dt, -1.4); }
  else { const B = G.bridge; if (this.dead) return; this.bubble(dt, -.3); this.rope.rotation.z = Math.sin(this.t * 30) * .01 + this.fl * .1; }
};
Prop.prototype.onHit = function (k, r) {
  this.fl = 1; if (this.kind === 'raft') { if (r === 2) this.m.push = 6.4; return; } if (r !== 2) return; if (this.state === 'ツルツル') { this.set('ピキピキ'); this.s.mat.color.set('#ffd8e0'); return; } this.dead = true; this.set(null);
  if (this.block) { this.s.kill(); Snd.play('dokan'); for (let i = 0; i < 5; i++) World.burst(this.x, this.y + 1 + i * .7, 14, ['#7d7a92', '#b0adbc', '#4d4a66'], { sp: 7, up: 3, size: .3, life: 1 }); }
  else { this.rope.visible = false; G.bridge.fall = .001; }
};
function makeProps() {
  G.props = []; G.movers = []; G.bridge = null;
  for (const [k, x] of Level.props) {
    const p = new Prop(k, x); G.props.push(p);
    if (k === 'raft') { p.s = new Spr([Env.sail()], { px: 1 / 23 }); Object.assign(p, { w: 1.4, h: 3 }); const [x0, x1, y] = Level.raft, d = World.box(-2.6, 2.6, -.35, 0, -1.1, 1.1, 'wood', 'wood'); p.m = { x: x0, y, hw: 2.6, vx: 0, push: 0, x0, x1, d }; G.movers.push(p.m); p.set('ユラユラ'); }
    else { p.s = new Spr([k === 'ice' ? Env.icewall() : Env.rock()], { px: 1 / 16 }); Object.assign(p, { w: 2.6, h: k === 'ice' ? 6 : 5, block: true }); p.set(k === 'ice' ? 'ツルツル' : 'グラグラ'); }
  }
  for (const [x, y] of Level.leaves) {
    const l = new Spr([Env.lotus()], { px: 1 / 19 }), m = { x, y, y0: y, hw: 1.25, vx: 0, land() { Words.pop('チャプン', x, y + .8, { size: 24 }); Snd.play('water'); } };
    m.update = dt => { const on = P.ride === m; m.y = on ? m.y - .85 * dt : Math.min(m.y0, m.y + 1.1 * dt); if (on && !m.w && m.y < m.y0 - .45) { m.w = 1; Words.pop('ズブズブ', x, m.y + 1.6, { size: 24 }); } if (!on) m.w = 0; l.at(x, m.y - .55 + Math.sin(G.t * 2 + x) * .03, .2); l.m.scale.y = 1.1; if (on) P.y = m.y; }; G.movers.push(m);
  }
  if (Level.bridge) makeBridge();
}
Prop.prototype.raft = function (dt) { // 帆に「ビュー」で進むいかだ
  const m = this.m, on = P.ride === m; if (on) this.off = 0; else this.off = (this.off || 0) + dt; m.push *= Math.exp(-1.1 * dt); let v = m.push; if (!on && this.off > 1.2) v = P.x < (m.x0 + m.x1) / 2 ? -5 : 5; const nx = clamp(m.x + v * dt, m.x0, m.x1); m.vx = (nx - m.x) / dt; m.x = nx; this.x = m.x + 1.7; this.y = m.y;
  m.d.position.set(m.x, m.y - .02 + Math.sin(this.t * 2) * .02, 0); this.s.at(this.x, m.y - .05, -.35); this.s.m.rotation.z = Math.sin(this.t * 1.8) * .03 + m.vx * .012; this.s.m.scale.x = 1 + this.fl * .15; this.bubble(dt); if (Math.abs(m.vx) > 1 && Math.random() < .4) World.burst(m.x - 2.5, m.y - .5, 1, ['#d4f0ff'], { sp: 2 });
};
function makeBridge() {
  const B = Level.bridge, g = new THREE.Group(), L = B.x1 - B.x0, m = World.box(0, L, -.3, 0, -1.1, 1.1, 'wood', 'wood'); World.root.remove(m); g.add(m); g.position.set(B.x0, B.y - .01, 0); g.rotation.z = 1.35; World.root.add(g); G.bridge = { g, down: false, fall: 0, v: 0 };
  const rope = new Prop('rope', 96); rope.set('ピーン'); Object.assign(rope, { w: 1.6, h: 3 }); const M = new THREE.MeshLambertMaterial({ color: '#e8cf96' }), a = [95.6, 3.1], b = [B.x0 + Math.cos(1.35) * L, B.y + Math.sin(1.35) * L], len = Math.hypot(b[0] - a[0], b[1] - a[1]), rg = new THREE.Group(), c = new THREE.Mesh(new THREE.BoxGeometry(.11, len, .11), M); c.position.y = len / 2; c.rotation.z = 0; const piv = new THREE.Group(); piv.add(c); piv.rotation.z = -Math.atan2(b[0] - a[0], b[1] - a[1]); rg.add(piv); rg.position.set(a[0], a[1], 0); World.root.add(rg); rope.rope = rg; World.box(95.3, 95.9, 2.9, 3.6, -.3, .3, 'wood', 'wood');
  G.props.push(rope);
}
function propsUpdate(dt) {
  for (const p of G.props) if (!p.dead) p.update(dt); for (const m of G.movers) m.update?.(dt); const b = G.bridge;
  if (b && b.fall && !b.down) { b.v += 7 * dt; b.g.rotation.z -= b.v * dt; if (b.g.rotation.z <= 0) { b.g.rotation.z = 0; b.down = true; World.shake = .6; Snd.play('dokan'); Snd.word('バターン'); Words.pop('バターン', 101.5, 4.6, { kind: 'boss', size: 38, life: 1.4, shake: 1 }); World.burst(101.5, 3, 30, ['#d8c8c8', '#b07e54'], { sp: 7 }); } }
  for (const d of G.items) if (!d.dead) { d.s.at(d.x, d.y + .35 + Math.sin(G.t * 3 + d.x) * .12, 0); if (Math.abs(d.x - P.x) < .8 && Math.abs(d.y - P.y) < 1.4 && P.hp < P.max) { d.dead = true; d.s.kill(); P.hp = Math.min(P.max, P.hp + 2); hud(); Snd.play('eat'); P.say('モグモグ', { size: 28, life: 1.3 }); } }
  for (const c of G.checks) if (!c.on && Math.abs(P.x - c.x) < 1) { c.on = true; c.s.frame(1); G.cp = c.x; P.hp = Math.min(P.max, P.hp + 1); hud(); Snd.play('bell'); Words.pop('チリーン', c.x, c.y + 3, { size: 26, life: 1.6 }); }
}

