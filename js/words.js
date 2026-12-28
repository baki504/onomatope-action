// オノマトペの文字をドット絵化し、ふわっと浮かせる。
const WORD_STYLE = {
  soft: { fill: '#ffffff', stroke: '#3a3468', font: 'RocknRoll One' }, enemy: { fill: '#f0dcff', stroke: '#5b2f78', font: 'RocknRoll One' },
  dokan: { fill: '#ffe14a', stroke: '#c2241c', outer: '#ffffff', font: 'Dela Gothic One' }, zuba: { fill: '#ffffff', stroke: '#1667b8', outer: '#bdf2ff', font: 'Reggae One' },
  byu: { fill: '#eafff2', stroke: '#14806a', outer: '#ffffff', font: 'RocknRoll One' }, tsun: { fill: '#ffffff', stroke: '#d63a78', outer: '#ffd8e6', font: 'RocknRoll One' },
  bad: { fill: '#c9c6d6', stroke: '#4c4860', font: 'RocknRoll One' }, good: { fill: '#ffffff', stroke: '#e0561c', outer: '#ffe14a', font: 'Reggae One' }, boss: { fill: '#ff6a6a', stroke: '#2a1030', outer: '#d9c6f2', font: 'Dela Gothic One' }
};
const WORD_PX = 1 / 30;
const Words = {
  cache: new Map(), list: [], scene: null, pull: null, dim: 1, order: 0, geo: null,
  make(text, kind = 'soft', size = 22, bubble = false) {
    const key = text + kind + size + bubble; if (this.cache.has(key)) return this.cache.get(key);
    const st = WORD_STYLE[kind], cs = [...text], r = rng(text.length * 97 + text.charCodeAt(0)), sw = Math.max(3, size * .17), pad = Math.ceil(bubble ? size * .42 : sw * 2.4 + size * .25);
    const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), adv = bubble ? size * .95 : size * .9;
    cv.width = Math.ceil(adv * cs.length + pad * 2); cv.height = Math.ceil(size * (bubble ? 1.25 : 1.5) + pad * 2);
    const W = cv.width, H = cv.height, pal = [];
    const each = f => cs.forEach((c, i) => { g.save(); const k = bubble ? 1 : .88 + i / Math.max(1, cs.length - 1) * .22; g.translate(pad + adv * (i + .5), H / 2 - (bubble ? 3 : (i % 2 ? -1 : 1) * size * .05 + (i / cs.length - .5) * size * .22)); if (!bubble) g.rotate((r() - .5) * .26 * 0 + ((i * 7 + cs.length) % 5 - 2) * .06); g.scale(k, k); f(c); g.restore(); });
    g.font = `${size}px "${st.font}","Hiragino Kaku Gothic StdN","Hiragino Sans",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (bubble) {
      const a = 3, b = H - 9; g.fillStyle = st.stroke; g.beginPath(); g.roundRect(a, a, W - 6, b - a, 9); g.fill(); g.beginPath(); g.moveTo(W / 2 - 7, b - 2); g.lineTo(W / 2 + 7, b - 2); g.lineTo(W / 2 - 1, H); g.fill();
      g.fillStyle = '#fffdf4'; g.beginPath(); g.roundRect(a + 2, a + 2, W - 10, b - a - 4, 7); g.fill(); g.beginPath(); g.moveTo(W / 2 - 4, b - 3); g.lineTo(W / 2 + 4, b - 3); g.lineTo(W / 2 - 1, H - 4); g.fill();
      each(c => { g.fillStyle = st.stroke; g.fillText(c, 0, 0); }); pal.push('#fffdf4', st.stroke);
    } else {
      if (st.outer) each(c => { g.strokeStyle = st.outer; g.lineWidth = sw * 3.4; g.strokeText(c, 0, 0); }), pal.push(st.outer);
      each(c => { g.strokeStyle = st.stroke; g.lineWidth = sw * 1.9; g.strokeText(c, 0, 0); }); each(c => { g.fillStyle = st.fill; g.fillText(c, 0, 0); }); pal.push(st.stroke, st.fill);
    }
    const im = g.getImageData(0, 0, W, H), d = im.data, P = pal.map(h => { const v = hex(h); return [v >> 16, v >> 8 & 255, v & 255]; });
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 120) { d[i + 3] = 0; continue; } let b = P[0], bd = 1e9; for (const q of P) { const e = (q[0] - d[i]) ** 2 + (q[1] - d[i + 1]) ** 2 + (q[2] - d[i + 2]) ** 2; if (e < bd) bd = e, b = q; } d.set([...b, 255], i); }
    g.putImageData(im, 0, 0);
    const o = { tex: toTex(cv), w: W * WORD_PX, h: H * WORD_PX }; this.cache.set(key, o); return o;
  },
  mesh(w) { this.geo ??= new THREE.PlaneGeometry(1, 1); const m = new THREE.Mesh(this.geo, new THREE.MeshBasicMaterial({ map: w.tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.scale.set(w.w, w.h, 1); m.renderOrder = 10 + (this.order++ % 9000); m.frustumCulled = false; this.scene.add(m); return m; },
  // life中: ぽんっと膨らむ → 漂って上がる → 薄れる
  pop(text, x, y, o = {}) {
    const k = { kind: 'soft', size: 20, life: .9, vx: 0, vy: 1.1, rot: (Math.random() - .5) * .3, scale: 1, sway: .15, ...o };
    if (this.list.length > 60) this.kill(this.list.shift());
    const w = this.make(text, k.kind, k.size), m = this.mesh(w); this.list.push(Object.assign(k, { text, x, y, w, m, t: 0, ph: Math.random() * 6 })); return k;
  },
  kill(k) { k.dead = true; this.scene.remove(k.m); k.m.material.dispose(); },
  update(dt) {
    for (const k of this.list) {
      k.t += dt; const p = k.t / k.life; if (p >= 1) { this.kill(k); continue; }
      const e = Math.min(1, k.t / .16), pop = 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2;
      k.x += k.vx * dt; k.y += k.vy * dt; k.vy *= Math.exp(-1.6 * dt); k.vx *= Math.exp(-2 * dt);
      let s = k.scale * pop;
      if (this.pull && k.kind !== 'boss' && !k.keep) { const f = p * p * 9 * dt; k.x += (this.pull.x - k.x) * f; k.y += (this.pull.y - k.y) * f; s *= 1 - p * .7; }
      const sh = k.shake ? Math.max(0, .3 - k.t) * k.shake : 0;
      k.m.position.set(k.x + Math.sin(k.t * 3 + k.ph) * k.sway + (Math.random() - .5) * sh, k.y + (Math.random() - .5) * sh, .6);
      k.m.rotation.z = k.rot + Math.sin(k.t * 2.4 + k.ph) * .05; k.m.scale.set(k.w.w * s, k.w.h * s, 1);
      k.m.material.opacity = Math.min(1, (1 - p) * 2.2) * (k.kind === 'soft' ? this.dim : 1);
      if (k.blink && p > .7) k.m.material.opacity = k.t * 12 % 1 > .45 ? 1 : .35;
    }
    this.list = this.list.filter(k => !k.dead);
  }
};
