/* ---------- ボス共通 ---------- */
class Boss extends Foe {
  constructor(type, x, g) { super(type, x); Object.assign(this, { boss: true, hp: 24, mhp: 24, y: g, g, w: 3.2, h: 4.6, ph: 'intro', pt: 0, once: {}, q: [], fr: 0, reach: 0, calm: 'シーン' }); Snd.tune('off'); }
  sing() { Snd.tune(Level.bossTune); }
  go(ph) { this.ph = ph; this.pt = 0; this.once = {}; }
  one(k) { return this.once[k] ? false : this.once[k] = true; }
  say(w, o) { Snd.word(w); return Words.pop(w, this.x + this.dir * .8, this.y + 3.8, { kind: 'boss', size: 38, life: 1.2, shake: .8, ...o }); }
  boxes() { const b = [[this.x, this.y + 2.2, 1.6, 2.2]]; if (this.reach > 1) b.push([this.x + this.dir * this.reach / 2, this.y + 1, this.reach / 2, .5]); return b; }
  open(s) { this.set(s); this.go('open'); }
  next(list) { if (!this.q.length) this.q = this.first ? list.sort(() => Math.random() - .5) : list; this.first = 1; this.go(this.q.shift()); }
  onHit(k, r) {
    this.fl = r ? 1 : .2; if (this.ph === 'down') { if (r === 2) this.last(); return; } if (r === 0 || this.ph !== 'open') return;
    this.hp -= r === 2 ? 3 : 1; bossBar(); if (this.hp <= 0) { this.hp = 0; this.reach = 0; this.go('down'); G.shots.forEach(b => b.mine || (b.t = 99)); this.beg(); return; }
    if (r === 2) { this.set(this.calm); this.go('stun'); }
  }
  beg() { this.set('ヘロヘロ'); toast('とどめだ！ 特大の「ドカン」！', 9); }
  last() { finale(this); }
  hush() { const H = Level.hush; if (!G.ending && this.ph !== 'intro') World.silence += ((this.ph === 'down' ? H * .3 : H * (.25 + .75 * this.hp / this.mhp)) - World.silence) * .016; Snd.loud(1 - World.silence); Words.dim = 1 - World.silence * .35; Words.pull = this.state === 'シーン' && !G.ending ? { x: this.x + this.dir, y: this.y + 3.4 } : null; }
  remove() { super.remove(); this.arm?.kill(); }
}

/* ---------- 壱の巻：狒々 ---------- */
class Hihi extends Boss {
  constructor() {
    super('hihi', 158, 4.2); const a = Art.hihi, L = [a(), a({ by: 1 }), a({ belly: 5, mouth: 4, arms: 'up', eye: 'shut' }), a({ belly: 13, by: -2 }), a({ arms: 'up', mouth: 3, by: -3 }), a({ eye: 'dizzy', by: 4, mouth: 1 }), a({ fire: 1, mouth: 3, arms: 'up' }), a({ fire: 1, mouth: 3, arms: 'up', f: 1 }), a({ one: 1, mouth: 1 }), a({ by: 5 })];
    this.s = new Spr(L, { px: 1 / 20 }); this.arm = new Spr([Art.hihiArm()], { px: 1 / 20 }); this.arm.m.visible = false; this.y += 9;
  }
  update(dt) {
    this.t += dt; const p = this.pt += dt, dx = P.x - this.x, mad = this.hp < this.mhp / 2, k = mad ? 1.3 : 1, D = this.dir, A = Level.arena; this.fl = Math.max(0, this.fl - dt * 5); G.wind = 0; let harm = 0, fr = (this.t * 2 | 0) % 2;
    if (['idle', 'intro'].includes(this.ph)) this.dir = Math.sign(dx) || 1;
    switch (this.ph) {
      case 'intro':
        this.y = Math.max(this.g, this.y - 26 * dt); if (this.y === this.g && this.one('land')) { World.shake = 1; Snd.play('dokan'); this.say('ドシーン', { size: 46 }); World.burst(this.x, this.g, 40, ['#d8c8c8', '#ff8a4a'], { sp: 9 }); }
        if (p > 1.4 && this.one('a')) { toast('狒々「しっぺい太郎に 知らせるな……」', 3); Snd.play('roar'); } if (p > 2.6 && this.one('b')) { this.say('スゥゥゥ…', { size: 40, life: 1.6 }); Snd.play('suck'); } if (p > 2.6) { fr = 2; World.silence = Math.min(.85, World.silence + dt * .7); }
        if (p > 4.2) { this.set('シーン'); toast('音を食べられた！ ことばが もれる瞬間を 待て', 6); this.sing(); this.go('idle'); } break;
      case 'idle': harm = 1; if (p > (this.first ? 1 : 1.6) / k) { if (!this.q.length) this.q = this.first ? ['slam', 'inhale', 'arm', 'fire'].sort(() => Math.random() - .5) : ['slam', 'inhale', 'arm', 'fire']; this.first = 1; this.go(this.q.shift()); } break;
      case 'slam': harm = 1;
        if (p < .8 / k) { fr = 9; if (this.one('t')) this.say('グググ…'); this.tx = clamp(P.x, A[0] + 2, A[1] - 2); this.sx = this.x; }
        else { if (this.one('j')) { this.say('ピョーン'); Snd.play('jump'); this.p0 = p; } const u = Math.min(1, (p - this.p0) / .85); fr = 4; this.x = this.sx + (this.tx - this.sx) * u; this.y = this.g + Math.sin(u * Math.PI) * 5; if (u >= 1) { this.y = this.g; World.shake = 1; Snd.play('dokan'); this.say('ドシーン', { size: 46 }); for (const d of [-1, 1]) shoot('wave', this.x + d * 1.6, this.g - .05, d * 8, 0, { life: 1.5 }); World.burst(this.x, this.g, 30, ['#d8c8c8'], { sp: 8 }); this.open('グラグラ'); } } break;
      case 'inhale': fr = 2; harm = 1; if (this.one('t')) { this.say('スゥゥ…'); Snd.play('suck'); } if (p > .6) { G.wind = -Math.sign(dx) * 4.3; if (Math.random() < .6) { const q = this.x + Math.sign(dx) * rand(2, 8); World.burst(q, this.y + rand(1, 4), 1, ['#e6dde6'], { sp: 1, g: 0, up: 0 }); } } if (p > 2.3) this.open('プクー'); break;
      case 'arm': harm = 1; fr = 8; if (this.one('t')) { this.dir = Math.sign(dx) || 1; this.say('ニョキ…'); } if (p > .85 / k) { if (this.one('g')) { this.say('ニョキーン'); Snd.play('byu'); } this.reach = Math.min(7.4, (p - .85 / k) * 24); if (Math.abs(dx) < this.reach + .3 && dx * D > 0 && P.y < this.y + 1.35) P.hit(D); if (p > .85 / k + .5) this.open('ピーン'); } break;
      case 'fire': harm = 1; if (p < .9 / k) { fr = 9; if (this.one('t')) { this.say('チリ…チリ…'); this.dir = Math.sign(dx) || 1; } } else { fr = 6 + (this.t * 9 | 0) % 2; if (this.one('g')) { this.say('ボワァッ'); Snd.play('roar'); } if (p < 1.9) { this.x = clamp(this.x + this.dir * 7.5 * k * dt, A[0] + 2, A[1] - 2); } else if (this.one('s')) { this.dir = Math.sign(dx) || 1; for (const v of mad ? [2, 4.5, 7, 9] : [3, 6, 9]) shoot('fire', this.x + this.dir, this.y + 3, this.dir * v, 5, { g: 11 }); this.open('メラメラ'); } } break;
      case 'open': { const S = this.state; fr = S === 'グラグラ' ? 5 : S === 'プクー' ? 3 : S === 'ピーン' ? 8 : 6 + (this.t * 9 | 0) % 2; if (S === 'メラメラ') { harm = p > .6 && p % 1.2 < .1 ? 0 : 0; if (Math.random() < .5) World.burst(this.x + rand(-1.5, 1.5), this.y + 3, 1, ['#ff9a2c'], { g: -6, sp: 1, hot: 2 }); } if (p > (mad ? 2.9 : 3.6)) { this.reach = 0; this.say('フンッ', { size: 26 }); this.set('シーン'); this.go('idle'); } break; }
      case 'stun': fr = 5; this.reach = 0; if (p > .9) this.go('idle'); break;
      case 'down': fr = 5; break;
      case 'gone': fr = 5; this.y += dt * 13; this.x += dt * 9; this.s.m.rotation.z -= dt * 8; break;
    }
    this.hush();
    const wob = this.state === 'グラグラ' || this.ph === 'down' ? Math.sin(this.t * 7) * .09 : 0, m = this.s.m; this.s.frame(fr).at(this.x, this.y - .1, -.3); if (this.ph !== 'gone') { m.rotation.z = wob; const br = this.state === 'プクー' ? 1 + Math.sin(this.t * 10) * .03 : 1; m.scale.set(D * br * (1 + this.fl * .06), br, 1); } this.s.flash(this.fl * .7); this.s.hot(fr === 6 || fr === 7);
    const am = this.arm.m; am.visible = this.reach > 0; if (am.visible) { const s = this.reach / 8; am.scale.set(D * s, 1, 1); am.position.set(this.x + D * this.reach / 2, this.y + .55, .05); this.arm.flash(this.fl * .7); }
    this.bubble(dt, -.1); if (harm && Math.abs(dx) < 1.3 && P.y < this.y + 3.6 && P.y + 1.1 > this.y) P.hit(Math.sign(dx) || 1);
  }
}
/* ---------- 弐の巻：地鳴り鯰 ---------- */
class Namazu extends Boss {
  constructor() {
    super('namazu', 170, 3); const a = Art.namazu; this.s = new Spr([a(), a({ f: 1 }), a({ mouth: 7, eye: 'o' }), a({ belly: 11 }), a({ eye: 'x', mouth: 3, f: 1 }), a({ eye: 'x', mouth: 3 }), a({ fog: 1 }), a({ fog: 1, f: 1 })], { px: 1 / 22 }); this.arm = new Spr([Art.hige()], { px: 1 / 20 }); this.arm.m.visible = false; Object.assign(this, { w: 5, h: 3.6, calm: 'ヌルヌル', y: -3 });
  }
  boxes() { const b = [[this.x, this.y + 1.5, 2.3, 1.6]]; if (this.reach > 1) b.push([this.x + this.dir * (1.5 + this.reach / 2), this.y + 1, this.reach / 2, .5]); return b; }
  update(dt) {
    this.t += dt; const p = this.pt += dt, dx = P.x - this.x, mad = this.hp < this.mhp / 2, k = mad ? 1.3 : 1, A = Level.arena; this.fl = Math.max(0, this.fl - dt * 5); G.wind = 0; let harm = 0, fr = (this.t * 3 | 0) % 2, rot = 0;
    const mound = () => { if (Math.random() < .7) World.burst(this.x + rand(-1, 1), this.g + .1, 2, ['#7a7880', '#5c8a58', '#4c6684'], { sp: 4, up: 4, size: .2 }); World.shake = Math.max(World.shake, .09); };
    if (this.ph === 'idle') this.dir = Math.sign(dx) || 1;
    switch (this.ph) {
      case 'intro': if (this.one('a')) toast('……地面の下で、なにかが うごいている', 3); if (p < 2) { this.dir = -1; mound(); if (this.one('b')) this.say('ゴゴゴ', { size: 50, life: 1.8 }); } else if (p < 2.9) { if (this.one('c')) { this.say('ザッパーン', { size: 44 }); Snd.play('splash'); Snd.play('quake'); World.shake = 1; World.burst(this.x, this.g, 50, ['#6fc0f0', '#d4f0ff', '#7a7880'], { sp: 10, up: 7 }); } this.y = this.g + Math.sin((p - 2) / .9 * Math.PI) * 4; fr = 2; } else { this.y = this.g; if (this.one('d')) { World.shake = 1.1; this.say('ビターン', { size: 50 }); this.set('ヌルヌル'); toast('「ヌルヌル」には なにも きかない。ことばが 変わるのを 待て！', 6); this.sing(); } if (p > 4) this.go('idle'); } break;
      case 'idle': harm = 1; if (p > 1.5 / k) this.next(['leap', 'whip', 'gulp', 'fog']); break;
      case 'leap': // もぐって真下から
        if (p < .7) { fr = 2; if (this.one('t')) this.say('ドプン'); this.y = this.g - p / .7 * 5; harm = p < .3; } else if (p < 2) { this.y = this.g - 5; this.x += clamp(dx, -1, 1) * 7 * dt; this.x = clamp(this.x, A[0] + 2.5, A[1] - 2.5); mound(); }
        else if (p < 2.6 / 1) { mound(); if (this.one('g')) { Snd.word('ゴゴゴ'); Words.pop('ゴゴゴ', this.x, this.g + 1.6, { kind: 'boss', size: 42, shake: 2 }); } } else { fr = 2; harm = 1; if (this.one('j')) { this.p0 = p; this.dir = Math.sign(dx) || 1; Snd.play('splash'); World.burst(this.x, this.g, 34, ['#6fc0f0', '#7a7880'], { sp: 9, up: 6 }); } const u = Math.min(1, (p - this.p0) / 1); this.y = this.g + (u < .12 ? -5 + u / .12 * 5 : Math.sin((u - .12) / .88 * Math.PI) * 5); rot = (1 - u) * .8; if (u >= 1) { this.y = this.g; World.shake = 1; this.say('ビターン', { size: 50 }); for (const d of [-1, 1]) shoot('wave', this.x + d * 2.4, this.g - .05, d * 7.5, 0, { life: 1.5 }); this.open('ビチビチ'); } } break;
      case 'whip': harm = 1; if (this.one('t')) { this.dir = Math.sign(dx) || 1; this.say('ピリ…'); } if (p > .85 / k) { if (this.one('g')) { this.say('ビヨーン'); } this.reach = Math.min(7.6, (p - .85 / k) * 24); if (dx * this.dir > 0 && Math.abs(dx) < this.reach + 1.7 && P.y < this.y + 1.35) P.hit(this.dir, 'シビビ'); if (p > .85 / k + .5) this.open('ピーン'); } break;
      case 'gulp': harm = 1; fr = 3; if (this.one('t')) this.say('ゴクゴク'); if (p > .9 && this.one('s')) { fr = 2; this.say('ブシャー'); Snd.play('splash'); for (let i = 0; i < (mad ? 7 : 5); i++) shoot('mizu', this.x, this.y + 3, (i - (mad ? 3 : 2)) * 3 + clamp(dx, -3, 3), 11 + i % 2 * 2, { g: 15, life: 3 }); } if (p > 2.4) this.open('プクー'); break;
      case 'fog': harm = 1; if (this.one('t')) { this.say('モワァ', { size: 44 }); this.dir = Math.sign(dx) || 1; } fr = 6 + this.t * 8 % 2 | 0; if (p > .9 && p < 2.1) { this.x = clamp(this.x + this.dir * 7.5 * k * dt, A[0] + 2.5, A[1] - 2.5); if (Math.random() < .7) World.burst(this.x - this.dir * 2, this.y + rand(0, 3), 1, ['#c0c8dc', '#eef2fa'], { sp: 1, g: -1, size: .5, life: 1.2 }); } if (p > 2.1) this.open('モクモク'); break;
      case 'open': { const S = this.state; fr = S === 'ビチビチ' ? 4 + this.t * 9 % 2 | 0 : S === 'プクー' ? 3 : S === 'ピーン' ? 0 : 6 + this.t * 6 % 2 | 0; if (S === 'ビチビチ') rot = Math.sin(this.t * 18) * .1; if (p > (mad ? 2.9 : 3.6)) { this.reach = 0; this.say('フンッ', { size: 32 }); this.set(this.calm); this.go('idle'); } break; }
      case 'stun': fr = 4; this.reach = 0; if (p > .9) this.go('idle'); break;
      case 'down': fr = 4; rot = Math.sin(this.t * 5) * .06; break;
      case 'gone': fr = 5; this.y += dt * 13; this.x += dt * 9; this.spin = (this.spin || 0) - dt * 8; rot = this.spin; break;
    }
    this.hush(); const D = this.dir, m = this.s.m, br = this.state === 'プクー' ? 1 + Math.sin(this.t * 10) * .03 : 1; this.s.frame(fr).at(this.x, this.y - .1, -.3); m.rotation.z = rot * (this.ph === 'gone' ? 1 : D); m.scale.set(D * br * (1 + this.fl * .06), br, 1); this.s.flash(this.fl * .7);
    const am = this.arm.m; am.visible = this.reach > 0; if (am.visible) { am.scale.set(D * this.reach / 8.5, 1, 1); am.position.set(this.x + D * (1.6 + this.reach / 2), this.y + .75, .05); }
    this.bubble(dt); if (this.b) this.b.visible = this.y > this.g - 1; if (harm && Math.abs(dx) < 2 && P.y < this.y + 2.7 && P.y + 1.1 > this.y) P.hit(Math.sign(dx) || 1);
  }
}

/* ---------- 参の巻：だいだらぼっち。奥の巨体はぼけて、手や顔だけが手前でくっきりする ---------- */
class Daidara extends Boss {
  constructor() {
    super('daidara', 167, 6.4); const a = Art.kao; this.body = new Spr([Art.daidara(0), Art.daidara(1)], { px: 1 / 9, shadow: false }); this.by = -16; this.s = new Spr([a(), a({ puff: 7, mouth: 0 }), a({ mouth: 7 }), a({ fluff: 1 }), a({ fluff: 1, f: 1 }), a({ eye: 'x' }), a({ eye: '-' })], { px: 1 / 20 }); this.te = new Spr([Art.te(0), Art.te(1)], { px: 1 / 18 }); this.arm = new Spr([Art.ude()], { px: 1 / 20 }); this.arm.m.visible = this.te.m.visible = this.s.m.visible = false; Object.assign(this, { calm: 'シンシン', part: '', h: 4.4, w: 4 });
  }
  boxes() { return this.part === 'te' ? [[this.x, this.y + 1.5, 1.6, 1.6]] : this.part === 'kao' ? [[this.x, this.y + 2, 2.2, 2]] : this.part === 'ude' ? [[this.x + this.dir * this.reach / 2, this.y + .8, this.reach / 2, .7]] : [[-999, 0, 0, 0]]; }
  open(s) { G.shots.forEach(b => { if (['yuki', 'tsurara'].includes(b.k)) { b.t = 99; World.burst(b.x, b.y + .4, 6, ['#fff', '#c4d8ff'], { sp: 3 }); } }); super.open(s); } // 反撃の好機には 飛び道具を消す
  face(side) { this.part = 'kao'; this.x = side; this.dir = -1; }
  beg() { this.seq = ['ピキピキ', 'モコモコ', 'ピーン', 'プクー']; this.part = 'kao'; this.x = clamp(P.x + (P.x > 167 ? -5 : 5), 159.5, 174.5); this.set(this.seq.shift()); toast('最後の ことばラッシュ！ 四つの音を つづけて 返そう！', 9); }
  last() { if (this.seq.length) { this.set(this.seq.shift()); Snd.play('bell'); } else finale(this); }
  update(dt) {
    this.t += dt; const p = this.pt += dt, dx = P.x - this.x, mad = this.hp < this.mhp / 2, k = mad ? 1.25 : 1, A = Level.arena, mid = (A[0] + A[1]) / 2; this.fl = Math.max(0, this.fl - dt * 5); G.wind = 0; let fr = 0, harm = 0, back = this.part === 'kao' ? -13 : this.part ? -5 : 0;
    switch (this.ph) {
      case 'intro': back = p < 1 ? -16 : 0; if (p > 1 && this.one('a')) { this.say('ズズズズ', { size: 50, life: 2 }); Snd.play('rumble'); World.shake = 1; } if (p > 1 && p < 3) World.shake = Math.max(World.shake, .16); if (p > 3 && this.one('b')) { toast('だいだらぼっち「……うるさい。もう ねむらせてくれ」', 4); Snd.play('roar'); } if (p > 3.4) World.silence = Math.min(Level.hush, World.silence + dt * .6); if (p > 5) { this.set(this.calm); this.sing(); toast('大きすぎて 届かない。手や顔が おりてきたら 返そう！', 6); this.go('idle'); } break;
      case 'idle': this.part = ''; this.reach = 0; if (p > 1.4 / k) this.next(['palm', 'sweep', 'breath', 'snow']); break;
      case 'palm': this.part = 'te'; if (p < 1.5 / k) { if (this.one('t')) { this.x = P.x; this.say('グググ…', { size: 42 }); } if (p < 1.15 / k) this.x += clamp(dx * 3, -5.5, 5.5) * dt; this.x = clamp(this.x, A[0] + 1.5, A[1] - 1.5); this.y = this.g + 4.6 + Math.sin(this.t * 20) * .06; } else { harm = 1; this.y -= 34 * dt; if (this.y <= this.g) { this.y = this.g; World.shake = 1.2; this.say('ドシーン', { size: 52 }); World.burst(this.x, this.g, 36, ['#fff', '#c4d8ff'], { sp: 9, up: 4 }); if (mad) for (const d of [-1, 1]) shoot('wave', this.x + d * 1.8, this.g - .05, d * 7, 0, { life: 1.4 }); this.open('ピキピキ'); } } break;
      case 'sweep': this.part = 'ude'; if (this.one('t')) { this.dir = P.x > mid ? -1 : 1; this.x = this.dir > 0 ? A[0] - 2 : A[1] + 2; this.y = this.g; this.reach = 2.6; this.edge = 1; this.say('スゥ…', { size: 40 }); Words.list.at(-1).x = this.x + this.dir * 3; } if (p > 1.1 / k) { if (this.one('g')) { Snd.word('ビヨーン'); Words.pop('ドゴォッ', P.x, this.g + 4, { kind: 'boss', size: 42 }); } this.reach = Math.min(14.5, 2.6 + (p - 1.1 / k) * 25); if (dx * this.dir < this.reach && P.y < this.g + 1.3) P.hit(this.dir); if (p > 1.1 / k + .62) this.open('ピーン'); } break;
      case 'breath': if (this.one('t')) { this.face(P.x > mid ? A[0] + 3 : A[1] - 3); this.y = this.g; this.say('スゥゥ…', { size: 42 }); Snd.play('suck'); World.burst(this.x, this.g, 30, ['#fff'], { sp: 8 }); } fr = p < 1.1 ? 1 : 2; harm = p > .5; if (p > 1.1) { G.wind = Math.sign(dx) * 2.6; World.gust = Math.sign(dx) * 3; if (this.one('g')) this.say('ビュオォォ', { size: 46 }); this.sh = (this.sh || 0) - dt; if (this.sh <= 0) { this.sh = .75 / k; shoot('tsurara', this.x + Math.sign(dx) * 2, this.g + .25, Math.sign(dx) * 8.5, 0, { life: 2.6 }); } } if (p > 3.5) { World.gust = 0; this.open('プクー'); } break;
      case 'snow': if (this.one('t')) { this.face(P.x > mid ? A[0] + 3 : A[1] - 3); this.y = this.g; this.say('モコォ…', { size: 42 }); World.burst(this.x, this.g + 2, 40, ['#fff', '#e0ecff'], { sp: 8 }); } fr = 3 + this.t * 5 % 2 | 0; harm = p > .5; if (p > .9 && this.one('s')) { Snd.word('ゴロゴロ'); for (let i = 0; i < (mad ? 4 : 3); i++) shoot('yuki', this.x + Math.sign(dx), this.g + 3, Math.sign(dx) * (3 + i * 2.3), 5, { g: 18, life: 3.4 }); } if (p > 2.3) this.open('モコモコ'); break;
      case 'open': case 'down': { const S = this.state; fr = this.ph === 'down' ? { 'プクー': 1, 'モコモコ': 3 }[S] ?? 5 : S === 'プクー' ? 1 : S === 'モコモコ' ? 3 + this.t * 5 % 2 | 0 : 0; if (this.ph === 'open' && p > (mad ? 3.1 : 3.9)) { this.set(this.calm); this.go('idle'); } break; }
      case 'stun': fr = 5; if (p > .7) this.go('idle'); break;
      case 'gone': this.part = 'kao'; fr = 6; back = -13; break;
    }
    if (this.ph !== 'breath') World.gust = 0; this.hush(); this.by += (back - this.by) * Math.min(1, dt * 2.2); this.body.frame(this.t % 4 < .15 ? 1 : 0).at(mid, this.g - 7 + this.by + Math.sin(this.t) * .15, -12.5);
    const f = this.s.m, t = this.te.m, u = this.arm.m, on = this.part, j = 1 + this.fl * .06; f.visible = on === 'kao'; t.visible = on === 'te'; u.visible = on === 'ude';
    if (f.visible) { const g = this.pt < .35 && ['breath', 'snow'].includes(this.ph) ? this.pt / .35 : 1; this.s.frame(fr).at(this.x, this.y - .2 - (1 - g) * 4, -.4); f.scale.set(j, j * (1 + Math.sin(this.t * 3) * .012), 1); this.s.flash(this.fl * .6); } if (t.visible) { this.te.frame(this.state === 'ピキピキ' ? 1 : 0).at(this.x, this.y - .1, 0); t.scale.setScalar(j); this.te.flash(this.fl * .6); } if (u.visible) { this.arm.at(this.x + this.dir * (this.reach - 6.5), this.y - .05, .05); u.scale.x = this.dir; this.arm.flash(this.fl * .6); }
    if (this.b) { const X = this.x, Y = this.y, H = this.h; if (!on) { this.x = clamp(World.cam.x - 5, A[0], A[1]); this.y = this.g + 3.2; this.h = 1.5; } else if (on === 'ude') { this.x = X + this.dir * Math.min(this.reach, 9) * .75; this.h = 1.6; } else if (on === 'te') this.h = 3.2; this.bubble(dt); Object.assign(this, { x: X, y: Y, h: H }); this.b.visible = true; }
    if (harm && Math.abs(dx) < (on === 'kao' ? 1.7 : 1.45) && P.y < this.y + 3 && P.y + 1.1 > this.y) P.hit(Math.sign(dx) || 1);
  }
  remove() { super.remove(); this.body.kill(); this.te.kill(); World.gust = 0; }
}
const BOSSES = { hihi: Hihi, namazu: Namazu, daidara: Daidara };

function bossBar() { $('bar').style.width = G.boss.hp / G.boss.mhp * 100 + '%'; }
function bossGone() { if (G.boss) G.boss.remove(); G.boss = null; G.room = null; G.wind = 0; Words.pull = null; Words.dim = 1; World.silence = 0; Snd.tune(Level.tune); Snd.loud(1); $('boss').hidden = true; }
function finale(b) {
  G.ending = true; G.end = 0; b.set(null); b.go('gone'); G.slow = .3; World.white = 1; World.shake = 2.2; Words.pull = null; Snd.play('final'); Snd.tune('off'); if (G.wordPlat) G.wordPlat.t = 99; $('boss').hidden = true; toastT = 0; $('toast').classList.remove('on');
  Words.pop('ドッカーン!!', World.cam.x, P.y + 3.4, { kind: 'dokan', size: 70, life: 3.4, vy: .25, shake: 4, rot: .06, sway: .05, keep: true }); for (let i = 0; i < 6; i++) World.burst(b.x, b.y + 2, 40, ['#fff', '#ffe14a', '#ff8a4a', '#ff86a0', '#7fe3ff'], { sp: 16, up: 5, size: .24, life: 2, hot: 1.6 });
}

