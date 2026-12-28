// ステージ構成と描画（被写界深度つき）
const segAt = x => Level.segs.find(s => x >= s[0] && x < s[1]);

class Spr {
  constructor(frames, o = {}) {
    const { px = 1 / 16, glow, bright = 1.5, scene = World.root, shadow = true, unlit, over } = o;
    this.f = frames.map(p => ({ t: p._t ??= toTex(p.canvas()), e: glow ? p._e ??= toTex(p.canvas(glow)) : null }));
    const [w, h] = [frames[0].w * px, frames[0].h * px]; this.w = w; this.h = h;
    const M = unlit || over ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
    this.mat = new M({ map: this.f[0].t, alphaTest: .5, side: THREE.DoubleSide, ...(over ? { transparent: true, depthTest: false, depthWrite: false } : {}) });
    if (unlit && !over) this.mat.color.setScalar(unlit); if (glow) { this.mat.emissive.set('#fff'); this.mat.emissiveMap = this.f[0].e; this.mat.emissiveIntensity = bright; }
    const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); this.m = new THREE.Mesh(g, this.mat); this.m.castShadow = shadow && !unlit && !over; scene.add(this.m); this.scene = scene;
  }
  at(x, y, z = 0) { this.m.position.set(x, y, z); return this; }
  frame(i) { const f = this.f[i % this.f.length]; if (this.mat.map !== f.t) { this.mat.map = f.t; if (f.e) this.mat.emissiveMap = f.e; } return this; }
  // 燃えている間は明るくする（無音の世界でも炎の色だけは残る）
  hot(on) { this.mat.color.setScalar(on ? 1.9 : 1); }
  flash(v) { if (this.mat.emissive && !this.mat.emissiveMap) this.mat.emissive.setScalar(v); }
  // 同じ絵を使い回して並べる
  copy(x, y, z, s = 1, flip) { const m = new THREE.Mesh(this.m.geometry, this.mat); m.position.set(x, y, z); m.scale.set(flip ? -s : s, s, 1); m.castShadow = this.m.castShadow; this.scene.add(m); return m; }
  kill() { this.scene.remove(this.m); this.mat.dispose(); }
}

const World = {
  lamps: [], sway: [], impact: 0, silence: 0, shake: 0, zoom: 0, white: 0, cam: { x: 0, y: 3 }, quality: 1,
  init(canvas) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = false;
    const s = this.scene = new THREE.Scene(); s.fog = new THREE.Fog('#a8607c', 26, 95); s.background = new THREE.Color();
    this.over = new THREE.Scene(); Words.scene = this.over;
    this.camera = new THREE.PerspectiveCamera(28, 16 / 9, 1, 160);
    this.hemi = new THREE.HemisphereLight(); s.add(this.hemi);
    const d = this.sun = new THREE.DirectionalLight('#ffd9a8', 2.6); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); Object.assign(d.shadow.camera, { left: -15, right: 15, top: 13, bottom: -11, near: 1, far: 60 }); d.shadow.bias = -.002; d.shadow.normalBias = .03; s.add(d, d.target);
    this.pl = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ffa850', 16, 9, 1.8); s.add(l); return l; });
    const mk = () => { const t = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); return t; }; this.rt = mk();
    this.post = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { tC: { value: this.rt.texture }, tD: { value: this.rt.depthTexture }, res: { value: new THREE.Vector2() }, focus: { value: 17 }, maxR: { value: 14 }, stepR: { value: 1.1 }, impact: { value: 0 }, silence: { value: 0 }, white: { value: 0 }, time: { value: 0 }, center: { value: new THREE.Vector2(.5, .5) } },
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `
        varying vec2 v; uniform sampler2D tC,tD; uniform vec2 res,center; uniform float focus,maxR,stepR,impact,silence,white,time;
        float dep(vec2 p){ float d=texture2D(tD,p).x; return 160./(160.-159.*d); }
        // 錯乱円。主役のいる面の前後だけ、くっきり残す
        float coc(float d){ return clamp((abs(d-focus)-1.5)/d*4.,0.,1.)*maxR; }
        float h1(float n){ return fract(sin(n*127.1)*43758.5); }
        void main(){
          vec3 col=texture2D(tC,v).rgb; float cd=dep(v), cs=coc(cd), tot=1., r=stepR, a=0.;
          for(int i=0;i<190;i++){ if(r>maxR) break; a+=2.39996323; vec2 q=v+vec2(cos(a),sin(a))*r/res;
            vec3 sc=min(texture2D(tC,q).rgb,vec3(5.)); float sd=dep(q), ss=coc(sd); if(sd>cd) ss=min(ss,cs*2.);
            float m=smoothstep(r-.5,r+.5,ss); col+=mix(col/tot,sc,m); tot+=1.; r+=stepR*stepR*.9/r; }
          col/=tot; float hot=smoothstep(1.15,1.9,max(col.r,max(col.g,col.b)))*step(col.b*1.7,col.r);
          vec3 x=max(col-.75,0.); col=min(col,.75)+x/(1.+x*2.2);
          float g=dot(col,vec3(.3,.59,.11)); col=mix(col,vec3(g*.62,g*.62,g*.78),silence*(1.-hot*.9));
          vec2 c=v-.5; col*=1.-dot(c,c)*.75;
          vec2 k=(v-center)*vec2(res.x/res.y,1.); float an=floor((atan(k.y,k.x)+3.1416)*22.), n=h1(an+floor(time*18.)*7.);
          float ln=step(.52,n)*smoothstep(.28+n*.2,.3+n*.2+.25,length(k)); col=mix(col,vec3(1.),ln*impact*.85);
          col=mix(col,vec3(1.),white);
          gl_FragColor=vec4(mix(col*12.92,1.055*pow(max(col,0.),vec3(1./2.4))-.055,step(.0031308,col)),1.);
        }`
    });
    this.ps = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); q.frustumCulled = false; this.ps.add(q); this.pc = new THREE.Camera();
    this.parts(); this.resize(); addEventListener('resize', () => this.resize());
  },
  resize() {
    const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, 1080 / Math.min(w, h), 2) * this.quality; this.R.setPixelRatio(pr); this.R.setSize(w, h);
    const W = Math.floor(w * pr), H = Math.floor(h * pr); this.rt.setSize(W, H); const u = this.post.uniforms; u.res.value.set(W, H); u.maxR.value = Math.min(W, H) / 720 * 14; u.stepR.value = u.maxR.value / 11;
    this.camera.aspect = w / h; this.dist = Math.max(17, 17 * 1.3 / (w / h)); this.camera.updateProjectionMatrix();
  },
  box(x0, x1, y0, y1, z0, z1, top, side) {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    for (let i = 0; i < P.count; i++) { const a = Math.abs(N.getX(i)) > .5 ? P.getZ(i) : P.getX(i), b = Math.abs(N.getY(i)) > .5 ? -P.getZ(i) : P.getY(i); U.setXY(i, a / 4, b / 4); }
    const T = this.tiles ??= {}, mt = k => T[k] ??= new THREE.MeshLambertMaterial({ map: toTex(Env.tile(k).canvas(), true) });
    const m = new THREE.Mesh(g, [mt(side), mt(side), mt(top), mt(side), mt(side), mt(side)]); m.receiveShadow = true; m.castShadow = y1 - y0 < 1; this.root.add(m); return m;
  },
  // 前の巻を片づけて、新しい巻を組み立てる
  load(n) {
    if (this.root) { this.scene.remove(this.root); this.root.traverse(m => { m.geometry?.dispose(); const t = m.material; if (t && !Array.isArray(t)) { t.map?.dispose(); t.emissiveMap?.dispose(); t.dispose(); } }); }
    const L = Level = STAGES[n], V = this; this.root = new THREE.Group(); this.scene.add(this.root); this.lamps = []; this.sway = []; this.water = null; this.tk = L.tiles; this.silence = 0;
    const f = this.scene.fog; f.color.set(L.fog[0]); f.near = L.fog[1]; f.far = L.fog[2]; this.scene.background.set(L.bg); this.hemi.color.set(L.hemi[0]); this.hemi.groundColor.set(L.hemi[1]); this.hemi.intensity = L.hemi[2]; this.sun.color.set(L.sun[0]); this.sun.intensity = L.sun[1];
    const r = rng(77 + n), [T, G, W] = L.tiles, R = L.water !== null;
    for (const [a, b, y, k] of L.segs) { this.box(a, b, y - 16, y, -2, 1.7, k === 'ice' ? 'ice' : T, W); this.box(a, b, y - 16, y - .08, R ? -7.6 : -17, -2, G, W); this.box(a, b, y - 16, y - .1, 1.7, 5, G, W); }
    for (const [a, b, y] of L.plats) { this.box(a, b, y - .3, y, -1, 1, n === 2 ? 'snow' : 'wood', 'wood'); for (const x of [a + .15, b - .4]) this.box(x, x + .25, segAt(x)[2], y - .3, -.9, -.65, 'wood', 'wood'); }
    this.sky = new THREE.Mesh(new THREE.PlaneGeometry(130, 73), new THREE.MeshBasicMaterial({ map: toTex(Env.sky(L.sky).canvas()), fog: false })); this.root.add(this.sky);
    this.hills = [[-78, 2, 1.2], [-62, 5, .95], [-48, 9, .7]].map(([z, s, k], i) => { const t = toTex(Env.hills(s, L.hills[i]).canvas()); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(210, 19 * k), new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, fog: false })); m.position.z = z; m.userData.k = k; this.root.add(m); return m; });
    this.deep = new THREE.Mesh(new THREE.PlaneGeometry(240, 40), new THREE.MeshBasicMaterial({ color: L.deep, fog: false })); this.root.add(this.deep);
    const D = {
      r, pick: a => a[r() * a.length | 0], S: (p, o) => { const s = new Spr([p], o); s.m.visible = false; return s; }, sway: m => V.sway.push(m),
      row: (a, b, gap, j, f) => { for (let x = a; x < b; x += gap + r() * j) f(x); },
      lampRow: (t, a, b, y) => D.row(a + 2, b - 1, 5.4, 0, x => { if (r() < .8) { t.copy(x, y, -2.5, .85); V.lamps.push([x, y + 1.7, -1.7]); } }),
      grassRow: (g, a, b, y, k = .42) => D.row(a + .8, b - .6, 1.1, 1, x => D.sway(D.pick(g).copy(x, y - .1, r() > .5 ? 2 + r() * .8 : -2.2, k + r() * .3, r() > .5))),
      front: (g, a, b, y) => D.row(a + 2, b - 1.5, 7, 7, x => D.sway(D.pick(g).copy(x, y - 1.75, 4.6 + r() * 1.2, .62, r() > .5))),
      water: y => { const m = V.water = new THREE.Mesh(new THREE.PlaneGeometry(260, 46), new THREE.MeshBasicMaterial({ map: toTex(Env.tile('water').canvas(), true) })); m.material.map.repeat.set(65, 11.5); m.rotation.x = -Math.PI / 2; m.position.set(90, y, -17); V.root.add(m); },
      torii: (x, z, k) => { const g = new THREE.Group(), red = new THREE.MeshLambertMaterial({ color: '#d8432f' }), dk = new THREE.MeshLambertMaterial({ color: '#3a2f4c' }), sn = new THREE.MeshLambertMaterial({ color: '#eef4ff' }), bx = (w, h, d, X, Y, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(X, Y, 0); b.castShadow = true; g.add(b); }; bx(.4, 5, .4, -2, 2.5, red); bx(.4, 5, .4, 2, 2.5, red); bx(.55, .5, .55, -2, .25, dk); bx(.55, .5, .55, 2, .25, dk); bx(5, .32, .35, 0, 3.9, red); bx(6, .38, .5, 0, 4.95, red); bx(6.4, .22, .7, 0, 5.25, dk); if (n === 2) bx(6.5, .25, .8, 0, 5.46, sn); bx(.6, .8, .2, 0, 4.4, dk); g.position.set(x, segAt(x)[2], z); g.scale.setScalar(k); V.root.add(g); }
    };
    DECOR[n](D); this.weather(L.weather);
  },
  weather(k) {
    const N = { leaf: 70, rain: 330, snow: 260 }[k]; this.wk = k; this.leaf = Array.from({ length: N }, () => ({ x: Math.random() * 40, y: Math.random() * 14, z: -11 + Math.random() * 17, p: Math.random() * 6, s: .06 + Math.random() * .1 }));
    this.lm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false }), N); this.lm.frustumCulled = false; const C = { leaf: ['#ff8a3c', '#e0482c', '#ffc44a'], rain: ['#7fa8c8', '#a4c8e0', '#5c88b0'], snow: ['#ffffff', '#e0ecff', '#c4d8ff'] }[k]; this.leaf.forEach((l, i) => this.lm.setColorAt(i, this.c.set(C[i % 3]))); this.root.add(this.lm);
    // 蛍：強い光は、ぼけて 丸い玉になる
    this.fly = k === 'rain' ? Array.from({ length: 34 }, () => ({ x: Math.random() * 44, y: .6 + Math.random() * 5, z: -14 + Math.random() * 12, p: Math.random() * 6 })) : []; this.fm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 4.6, 1.1), fog: false }), Math.max(1, this.fly.length)); this.fm.frustumCulled = false; this.fm.visible = k === 'rain'; this.root.add(this.fm);
  },
  parts() {
    const N = 420; this.pn = N; this.pi = 0; this.pd = Array.from({ length: N }, () => ({ l: 0 }));
    this.pm = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), N); this.pm.frustumCulled = false; this.pm.setColorAt(0, new THREE.Color()); this.scene.add(this.pm);
    this.o = new THREE.Object3D(); this.c = new THREE.Color();
  },
  burst(x, y, n, cols, o = {}) {
    const { sp = 5, up = 2, g = 12, size = .14, life = .6, z = 0 } = o;
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (.3 + Math.random() * .7), k = this.pi = (this.pi + 1) % this.pn; Object.assign(this.pd[k], { x, y, z: z + (Math.random() - .5) * .8, vx: Math.cos(a) * v, vy: Math.sin(a) * v + up, l: life * (.5 + Math.random() * .5), L: life, g, s: size * (.6 + Math.random() * .8) }); this.pm.setColorAt(k, this.c.set(cols[Math.random() * cols.length | 0]).multiplyScalar(o.hot || 1)); }
    this.pm.instanceColor.needsUpdate = true;
  },
  update(dt, t, tx, ty, room) {
    const c = this.cam, half = this.dist * Math.tan(14 * Math.PI / 180) * this.camera.aspect; let gx = tx; if (room) gx = half * 2 > room[1] - room[0] + 2 ? (room[0] + room[1]) / 2 : Math.min(room[1] + 1 - half, Math.max(room[0] - 1 + half, tx));
    c.x += (gx - c.x) * Math.min(1, dt * 4.5); c.y += (ty - c.y) * Math.min(1, dt * 3.5);
    this.shake *= Math.exp(-7 * dt); this.zoom *= Math.exp(-6 * dt); this.impact *= Math.exp(-5 * dt); this.white *= Math.exp(-2.2 * dt);
    const sx = (Math.random() - .5) * this.shake, sy = (Math.random() - .5) * this.shake, D = this.dist - this.zoom * 3 + (room ? 3.5 : 0), P = this.camera;
    P.position.set(c.x + sx, c.y + 3.1 + sy, D); P.lookAt(c.x + sx * .6, c.y + 2.25 + sy * .6, 0);
    this.sky.position.set(c.x * .985, c.y + 7, -95); this.hills.forEach(h => { h.position.x = c.x * (1 - h.userData.k * .16); h.position.y = 3.5 * h.userData.k + c.y * .75; });
    this.deep.position.set(c.x, c.y * .75 - 18.5, -46);
    this.sun.position.set(c.x - 7, c.y + 15, 12); this.sun.target.position.set(c.x, c.y, 0);
    const near = this.lamps.slice().sort((a, b) => Math.abs(a[0] - c.x) - Math.abs(b[0] - c.x)); this.pl.forEach((l, i) => { l.position.set(...near[i]); l.intensity = (13 + Math.sin(t * 9 + near[i][0]) * 1.5) * (1 - this.silence * .7); });
    for (const m of this.sway) if (Math.abs(m.position.x - c.x) < 18) m.rotation.z = Math.sin(t * 1.5 + m.position.x) * .05;
    const o = this.o; this.pd.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; o.position.set(p.x, p.y, p.z); o.scale.setScalar(p.s * Math.min(1, p.l / p.L * 2.5)); } else o.scale.setScalar(0); o.rotation.set(0, 0, 0); o.updateMatrix(); this.pm.setMatrixAt(i, o.matrix); }); this.pm.instanceMatrix.needsUpdate = true;
    const wk = this.wk, wrap = (x, w) => ((x - c.x) % w + w * 1.5) % w - w / 2 + c.x; this.leaf.forEach((l, i) => {
      if (wk === 'rain') { l.y -= dt * 17; l.x -= dt * 2.4; } else if (wk === 'snow') { l.y -= dt * (.7 + l.s * 6); l.x -= dt * (.8 + Math.sin(t + l.p) * .7 - (this.gust || 0) * 3); } else { l.y -= dt * (.6 + l.s * 3); l.x -= dt * (.7 + Math.sin(t + l.p) * .8); }
      if (l.y < -2) l.y += 15; o.position.set(wrap(l.x, 40), l.y + c.y - 1, l.z);
      if (wk === 'rain') { o.rotation.set(0, 0, -.14); o.scale.set(.022, .5 + l.s * 3, 1); } else if (wk === 'snow') { o.rotation.set(0, 0, 0); o.scale.setScalar(l.s * .8); } else { o.rotation.set(t * 2 + l.p, 0, t + l.p); o.scale.set(l.s * 1.6, l.s, 1); }
      o.updateMatrix(); this.lm.setMatrixAt(i, o.matrix);
    }); this.lm.instanceMatrix.needsUpdate = true;
    if (this.fly.length) { o.rotation.set(0, 0, 0); this.fly.forEach((l, i) => { o.position.set(wrap(l.x + Math.sin(t * .4 + l.p) * 2, 44), c.y + l.y + Math.sin(t * .7 + l.p * 2) * .7, l.z); o.scale.setScalar(.13 * Math.max(0, Math.sin(t * 1.3 + l.p) * .8 + .35)); o.updateMatrix(); this.fm.setMatrixAt(i, o.matrix); }); this.fm.instanceMatrix.needsUpdate = true; }
    if (this.water) { const m = this.water.material.map; m.offset.x = Math.floor(t * 6) / 64 * .5; m.offset.y = Math.floor(Math.sin(t * .8) * 3) / 64; }
    const u = this.post.uniforms; u.focus.value = P.position.z; u.impact.value = this.impact; u.silence.value = this.silence; u.white.value = this.white; u.time.value = t;
  },
  render() { const R = this.R; R.setRenderTarget(this.rt); R.clear(); R.render(this.scene, this.camera); R.setRenderTarget(null); R.clear(); R.render(this.ps, this.pc); R.render(this.over, this.camera); }
};
