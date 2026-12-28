/* ---------- 進行 ---------- */
const Save = { open: 1, load() { try { this.open = clamp(+localStorage.getItem('shippei.open') || 1, 1, STAGES.length); } catch { } }, put(n) { if (n > this.open) { this.open = n; try { localStorage.setItem('shippei.open', n); } catch { } } } };
function spawnFoes() { G.foes.forEach(f => f.remove()); G.foes = Level.foes.filter(f => f[1] > G.cp - 2 || G.cp === 0).map(([t, x]) => new Foe(t, x)); }
function clearShots() { G.shots.forEach(s => s.s.kill()); G.shots = []; }
function loadStage(n) {
  if (G.boss) G.boss.remove(); G.boss = null; clearShots(); G.foes.forEach(f => f.remove()); G.props.forEach(p => p.set(null)); G.corpses = []; Words.list.forEach(k => Words.kill(k)); Words.list = []; if (P.arc) { P.arc.kill(); P.star.kill(); }
  World.load(n); World.tint = 0; Object.assign(G, { stage: n, foes: [], items: [], checks: [], cp: 0, perfect: 0, miss: 0, time: 0, combo: 0, hinted: new Set(), ending: false, slow: 1, stop: 0, room: null, wind: 0, wordPlat: null, ice: false });
  P.init(); Object.assign(P, { x: -3, y: floorAt(-3, 99), vx: 0, vy: 0, dir: 1, hp: P.max, inv: 0, hurt: 0, atk: null, ride: null, safe: -3 }); makeProps(); spawnFoes();
  G.items = Level.dango.map(([x, y]) => ({ x, y, s: new Spr([ART.dango], { px: 1 / 24 }) })); G.checks = Level.checks.map(x => { const y = segAt(x)[2], s = new Spr(ART.bell, { px: 1 / 20 }); s.at(x, y, -.8); return { x, y, s, on: false }; });
  Words.pull = null; Words.dim = 1; World.cam.x = P.x; World.cam.y = P.y; World.white = 0; $('boss').hidden = true; $('bossname').textContent = Level.bossName; $('toast').classList.remove('on'); toastT = 0; hud(); Snd.loud(1); Snd.ambience(Level.amb);
}
function openStage(n) { $('load').hidden = false; $('panel').hidden = true; setTimeout(() => { loadStage(n); $('load').hidden = true; $('cardno').textContent = Level.no; $('cardname').textContent = Level.name; $('cardlead').textContent = Level.lead; const c = $('card'); c.hidden = false; c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); clearTimeout(G.ct); G.ct = setTimeout(() => c.hidden = true, 3300); start(); Snd.tune(Level.tune); Snd.play('bell'); }, 30); }
function titleScreen() { loadStage(0); G.mode = 'title'; panel('title', 'わおん！しっぺい太郎', '音を食べる怪物から、ことばを取りもどせ', 'はじめる'); $('big').innerHTML = '<span>わおん！</span><wbr><span>しっぺい太郎</span>'; Snd.tune('title'); stagesUI(); }
function stagesUI() { $('stages').replaceChildren(...STAGES.slice(0, Save.open).map((s, i) => { const b = document.createElement('button'); b.textContent = `${s.no} ${s.name}`; b.addEventListener('click', () => { Snd.init(); openStage(i); }); return b; })); $('stages').hidden = Save.open < 2; }
function respawn() { bossGone(); clearShots(); spawnFoes(); G.movers.forEach(m => { if (m.x0 !== undefined) { m.x = m.x0; m.push = 0; } }); G.combo = 0; Object.assign(P, { x: G.cp || -3, vx: 0, vy: 0, hp: P.max, inv: 1, hurt: 0, atk: null, ride: null }); P.y = floorAt(P.x, 99); P.safe = P.x; World.cam.x = P.x; World.cam.y = P.y; hud(); start(); }
function advance() {
  Snd.init(); if (!$('load').hidden) return;
  if (G.mode === 'title') openStage(0); else if (G.mode === 'pause') resume(); else if (G.mode === 'over') { if (!$('panel').hidden) respawn(); }
  else if (G.mode === 'clear' && G.t - G.clearT > 1) G.stage + 1 < STAGES.length ? openStage(G.stage + 1) : titleScreen();
}
function clearGame() {
  G.mode = 'clear'; G.clearT = G.t; In.down = {}; const m = Math.floor(G.time / 60), s = Math.floor(G.time % 60), q = G.perfect / Math.max(1, G.perfect + G.miss), last = G.stage === STAGES.length - 1; Save.put(Math.min(STAGES.length, G.stage + 2));
  panel('clear', last ? 'めでたし めでたし' : q > .8 ? 'バッチリ！' : q > .55 ? 'イイカンジ！' : 'ヨロヨロ…', `${Level.end}\nぴったり ${G.perfect}回　ちぐはぐ ${G.miss}回　時間 ${m}分${String(s).padStart(2, '0')}秒`, last ? 'タイトルへ' : 'つぎの巻へ');
}
function step(dt) {
  G.t += dt; if (G.mode === 'play') G.time += dt;
  if (!G.boss) { const g = Level.gusts.find(g => P.x > g[0] && P.x < g[1]); const on = g && G.t % 5 < 2.6; if (on && !G.gustOn) { Words.pop('ビュオォ', P.x + 4, P.y + 3, { size: 36, vx: -5, life: 1.6 }); Snd.word('ビュオォ'); } G.gustOn = on; G.wind = on ? g[2] : 0; World.gust = on ? -2.5 : 0; }
  P.update(dt);
  for (const f of G.foes) if (!f.dead && Math.abs(f.x - P.x) < 24) f.update(dt); else if (!f.dead) f.b.visible = false; G.foes = G.foes.filter(f => !f.dead); G.corpses = G.corpses.filter(c => !c.corpse(dt));
  // となり合う吹き出しは 段をずらして重ならないようにする
  let prev = null; for (const f of [...G.foes, ...G.props.filter(p => !p.dead && p.b)].filter(f => Math.abs(f.x - World.cam.x) < 13).sort((a, b) => a.x - b.x)) { const top = f.y + f.h; f.want = prev && f.x - prev.x < 4.2 && Math.abs(top - prev.top) < 1.5 ? Math.max(0, prev.top + 1.55 - top) : 0; prev = { x: f.x, top: top + f.want }; }
  propsUpdate(dt); shotsUpdate(dt); if (G.boss) G.boss.update(dt);
  if (!G.boss && P.x > Level.arena[0] + 3 && G.mode === 'play' && !G.ending) { G.room = Level.arena; G.boss = new BOSSES[Level.boss](); $('boss').hidden = false; bossBar(); }
  for (const h of Level.hints) if (P.x > h[0] - 1 && P.x < h[0] + 8 && !G.hinted.has(h) && G.mode === 'play') { G.hinted.add(h); toast(h[1], 7); }
  if (G.ending) { G.end += dt; World.silence *= Math.exp(-3 * dt); G.slow = Math.min(1, G.slow + dt * .5); Snd.loud(1); if (G.end > 2.6 && G.mode === 'play') { Snd.ambience(''); Snd.play('clear'); P.say('ワォーン！', { size: 40, life: 2, keep: true }); clearGame(); setTimeout(() => G.mode === 'clear' && Snd.tune(G.stage === STAGES.length - 1 ? 'end' : 'title'), 2400); } }
}
let last = 0, acc = 0, slowF = 0, frames = 0;
function loop(now) {
  requestAnimationFrame(loop); const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; tickFrame(dt); World.render();
  if (++frames > 90 && raw < .3) { slowF = slowF * .97 + raw * .03; if (slowF > .027 && World.quality > .5) { World.quality -= .17; World.resize(); slowF = .016; frames = 0; } } // 重い端末では解像度を落とす
}
function tickFrame(dt) {
  In.poll(dt); const paused = G.mode === 'pause'; if (toastT > 0 && !paused && (toastT -= dt) <= 0) $('toast').classList.remove('on');
  if (!paused) { G.stop -= dt; if (G.stop <= 0) { acc += dt * G.slow; while (acc > 1 / 120) { const h = Math.min(acc, 1 / 60); step(h); acc -= h; } } Words.update(dt * G.slow); }
  World.update(dt, G.t, G.boss && !G.ending ? G.boss.type === 'daidara' ? (P.x + (Level.arena[0] + Level.arena[1]) / 2) / 2 : (P.x + G.boss.x) / 2 : P.x + (G.mode === 'title' ? 0 : P.dir * 1.3), G.boss ? G.boss.g : Math.max(P.ground || P.y < World.cam.y ? P.y : World.cam.y, P.y - 2), G.room);
}
let ART;
async function boot() {
  const txt = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワンガギグゲゴザジズゼゾダデドバビブベボパピプペポァィゥェォッャュョー〜…！!×0123456789そよ';
  try { await Promise.race([Promise.all(['RocknRoll One', 'Dela Gothic One', 'Reggae One'].map(f => document.fonts.load(`24px "${f}"`, txt))), new Promise(r => setTimeout(r, 5000))]); } catch { }
  SHOT = { byu: [0, 1, 2, 3].map(Art.wind), fire: [0, 1].map(Art.fire), wave: [0, 1].map(Art.wave), mizu: [0, 1].map(Art.mizu), yuki: [0, 1].map(Art.yuki), tsurara: [Art.tsurara(0)], bolt: [Art.bolt()] }; ART = { dango: Art.dango(), bell: [Env.bell(0), Env.bell(1)] };
  Save.load(); World.init($('view')); for (const k of ['bgm', 'se']) { const e = $('v' + k); e.value = Snd.vol[k] * 100; e.addEventListener('input', () => { Snd.init(); Snd.setVol(k, e.value / 100); }); e.addEventListener('change', () => { if (k === 'se') Snd.play('perfect'); e.blur(); }); }
  titleScreen(); $('load').hidden = true; requestAnimationFrame(t => { last = t; loop(t); });
}
// 最初にさわった瞬間から タイトル曲を鳴らす
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => Snd.init(), { once: true, capture: true });
boot();
