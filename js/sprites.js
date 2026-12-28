// キャラクターのドット絵。すべて右向きで描く。
const INK = '#2a2140';
const Art = {
  // しっぺい太郎（伝説の霊犬をもとにしたオリジナルデザイン）
  dog(o = {}) {
    const { by = 0, head = [0, 0], legs = [[0, 0], [0, 0], [0, 0], [0, 0]], tail = 0, mouth = 0, eye = 'o', scarf = 0, rear = 0, ear = 0 } = o;
    const W = ['#aaa3c9', '#ece6f0', '#ffffff'], F = '#9d95bf', p = new Px(52, 42), B = 40;
    const y = 27 + by, leg = (hx, hy, l, c) => { const fx = hx + l[0], fy = B - 2 + l[1]; p.line(hx, hy, (hx + fx) / 2 + 1, (hy + fy) / 2, 2.2, c); p.line((hx + fx) / 2 + 1, (hy + fy) / 2, fx, fy, 1.8, c); p.rect(fx - 1, fy, 4, 2, c); };
    leg(18, y + 3, legs[1], F); leg(31, y + 2 - rear, legs[3], F);
    // くるんと巻いた尻尾
    for (let i = 0; i <= 14; i++) { const t = i / 14, a = 2.7 + t * 4.3 + tail * .35 * t; p.ell(9 + tail * t + Math.cos(a) * (6 - t * 2.6), y - 9 + Math.sin(a) * (6.5 - t * 2.6), 3.1 - t * .6, 3.1 - t * .6, W); }
    p.ell(21, y, 11, 7, W); p.ell(29, y - 2 - rear, 7.5, 7.5, W);
    leg(15, y + 3, legs[0], W[1]); leg(28, y + 3 - rear, legs[2], W[1]);
    const hx = 37 + head[0], hy = 16 + by + head[1] - rear;
    // 藍染の首巻き
    const S = ['#25336e', '#3c55a8', '#5f7fd0'], nx = 31 + head[0] * .4, ny = y - 6 - rear + head[1] * .4;
    for (let i = 0; i < 15; i++) { const wy = ny - 1 + Math.sin(i * .55 + scarf) * i * .16 - i * .1; p.rect(nx - 4 - i, wy, 1, 5 - (i > 11 ? 1 : 0), i % 5 === 3 ? '#e9ecff' : S[1]); p.set(nx - 4 - i, wy + 4, S[0]); }
    p.line(nx - 5, ny - 3, nx + 5, ny + 4, 2.6, S[1]); p.line(nx - 4, ny - 4, nx + 6, ny + 2, .5, S[2]);
    p.ell(nx + 5, ny + 6, 2.2, 2.2, ['#b8771c', '#f3b63a', '#fff0a0']); p.set(nx + 5, ny + 7, INK);
    // 頭
    p.poly([[hx - 7, hy - 3], [hx - 6 - ear, hy - 13 + Math.abs(ear)], [hx - 1, hy - 5]], F);
    p.ell(hx, hy, 8, 7, W); p.ell(hx + 6, hy + 3, 5, 3.4 , W);
    p.poly([[hx - 3, hy - 4], [hx - 1 - ear, hy - 14 + Math.abs(ear)], [hx + 5, hy - 4]], W[1]); p.poly([[hx - 1, hy - 5], [hx - ear, hy - 11 + Math.abs(ear)], [hx + 3, hy - 5]], '#f2a7a0');
    p.rect(hx + 9, hy + 1, 3, 2, INK);
    if (mouth) { p.poly([[hx + 3, hy + 5], [hx + 11, hy + 4], [hx + 9, hy + 10], [hx + 4, hy + 9]], '#7c2036'); p.rect(hx + 5, hy + 7, 4, 2, '#ff8088'); }
    else p.rect(hx + 5, hy + 5, 5, 1, '#8078a4');
    if (eye === 'o') { p.rect(hx + 2, hy - 2, 2, 4, INK); p.set(hx + 2, hy - 2, '#ffffff'); }
    else if (eye === '-') p.rect(hx + 1, hy, 4, 1, INK);
    else if (eye === '>') { p.set(hx + 1, hy - 2, INK).set(hx + 2, hy - 1, INK).set(hx + 3, hy, INK).set(hx + 2, hy + 1, INK).set(hx + 1, hy + 2, INK); }
    else p.line(hx + 1, hy - 3, hx + 5, hy - 1, .5, INK).rect(hx + 2, hy - 1, 2, 3, INK);
    p.rect(hx, hy + 3, 3, 1, '#ffb4b0');
    return p.outline(INK);
  },
  dogSet() {
    const D = Art.dog, run = [], idle = [];
    for (let i = 0; i < 4; i++) idle.push(D({ by: i === 1 || i === 2 ? 1 : 0, tail: [-1, 0, 1, 0][i], scarf: i, eye: 'o' }));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, f = q => [Math.cos(a + q) * 7, Math.min(0, -Math.sin(a + q) * 5)]; run.push(D({ by: Math.round(Math.sin(a * 1) * 1.5) - 1, legs: [f(0), f(.7), f(3.3), f(4)], tail: Math.sin(a), scarf: i * 1.4, ear: 2, head: [1, Math.round(Math.cos(a))] })); }
    const up = [[-5, 0], [-3, 0], [6, -6], [8, -5]];
    return {
      idle, run, blink: [D({ eye: '-' })],
      jump: [D({ legs: up, ear: 1, scarf: 1, head: [0, -2] })], fall: [D({ legs: [[-6, -4], [-4, -5], [5, -4], [7, -5]], ear: -3, scarf: 4, head: [1, 1] })],
      dodge: [D({ by: 4, legs: [[-7, -4], [-5, -4], [7, -3], [9, -3]], ear: 4, head: [2, 5], eye: '-', scarf: 2 })],
      wind: [D({ rear: 5, legs: [[0, 0], [2, 0], [4, -14], [7, -12]], head: [-3, -2], eye: '!', scarf: 3 })],
      slam: [D({ by: 3, legs: [[-4, 0], [-2, 0], [7, 0], [9, 0]], head: [3, 7], eye: '!', mouth: 1, scarf: 1, ear: 3 })],
      zuba: [D({ by: 0, legs: [[-6, 0], [-4, 0], [10, -9], [3, 0]], head: [2, 1], eye: '!', mouth: 1, ear: 3, scarf: 2 })],
      byu: [D({ legs: [[-2, 0], [0, 0], [2, 0], [4, 0]], head: [1, -2], eye: '-', mouth: 1, ear: 3, scarf: 5 })],
      tsun: [D({ by: 2, legs: [[-6, 0], [-4, 0], [4, 0], [6, 0]], head: [3, 6], eye: '!', ear: 3, scarf: 2 })],
      hurt: [D({ by: -1, legs: [[-6, -4], [-3, -6], [5, -6], [8, -3]], head: [-2, -1], eye: '>', mouth: 1, ear: -2 })]
    };
  },
  chochin(f, angry) {
    const p = new Px(36, 44), c = angry ? ['#c22a18', '#ff6a24', '#ffd25a'] : ['#a92a2e', '#e8553a', '#ff9d5c'];
    if (angry) for (let i = 0; i < 5; i++) p.poly([[8 + i * 4, 12], [11 + i * 4 + (f ? 1 : -1), 1 + (i + f) % 2 * 4], [14 + i * 4, 12]], i % 2 ? '#ffd25a' : '#ff7a2a');
    p.ell(18, 22, 12, 13, c); for (let y = 12; y < 34; y += 4) for (let x = 0; x < 36; x++) if (p.get(x, y) >= 0) p.set(x, y, c[0]);
    p.rect(11, 8, 14, 3, '#3a2b3c').rect(12, 34, 12, 3, '#3a2b3c');
    p.ell(20, 18, 5.5, 5.5, '#fff7e6'); p.ell(22, 18 + (angry ? 0 : f), 2.5, 3, INK); p.set(22, 17, '#ffffff');
    if (angry) p.line(13, 11, 25, 15, 1, INK);
    p.poly([[12, 26], [27, 25], [24, 31], [15, 31]], '#5b1430'); p.poly([[17, 28], [22, 28], [23 + f, 39], [18 + f, 40]], '#ff86a0');
    return p.outline(INK);
  },
  kame(f, shell) {
    const p = new Px(44, 34), S = ['#59637a', '#8792a6', '#c3cbd6'], G = ['#4d7a45', '#7fb05c', '#b7dc7c'];
    if (!shell) { p.ell(37, 19, 5.5, 5, G); p.rect(38, 16, 2, 3, INK); p.rect(39, 21, 3, 1, '#416338'); p.rect(9 + (f ? 2 : 0), 26, 6, 6, G[1]).rect(28 - (f ? 2 : 0), 26, 6, 6, G[1]); p.poly([[3, 27], [9, 22], [9, 27]], G[1]); }
    p.ell(21, 20, 16, 13, S); p.rect(4, 27, 34, 6, null);
    if (shell) p.rect(6, 27, 30, 4, S[0]).rect(29, 25, 5, 3, INK).set(31, 26, '#ffe37a').set(33, 26, '#ffe37a'); else p.rect(6, 26, 30, 2, '#d9cfa4'), p.rect(9 + (f ? 2 : 0), 28, 6, 4, G[1]).rect(28 - (f ? 2 : 0), 28, 6, 4, G[1]);
    [[21, 14], [12, 19], [30, 19], [21, 23]].forEach(([x, y]) => { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, b = a + Math.PI / 3; p.line(x + Math.cos(a) * 4.5, y + Math.sin(a) * 3.6, x + Math.cos(b) * 4.5, y + Math.sin(b) * 3.6, .5, S[0]); } });
    p.ell(14, 10, 3, 1.5, '#79a05a');
    return p.outline(INK);
  },
  fugu(f, r) {
    const p = new Px(56, 52), cx = 27, cy = 26, big = r > 12;
    if (big) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; p.poly([[cx + Math.cos(a - .12) * r, cy + Math.sin(a - .12) * r], [cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5)], [cx + Math.cos(a + .12) * r, cy + Math.sin(a + .12) * r]], '#f7e3a4'); }
    p.poly([[cx - r + 2, cy], [cx - r - 6, cy - 5 + f * 2], [cx - r - 5, cy + 5 - f * 2]], '#f2b43c');
    p.ell(cx, cy, r + (big ? 0 : 3), r * (big ? 1 : .85), ['#c9d4e6', '#ffffff', '#4c86c4']);
    for (let y = 0; y < cy - r * .1; y++) for (let x = 0; x < 56; x++) if (p.get(x, y) === hex('#ffffff') && y < cy - r * .1 - Math.sin(x * .4) * 1.5) p.set(x, y, '#356bab');
    p.ell(cx - r * .3, cy - r * .45, 2, 1.5, '#234a80'); p.ell(cx + r * .1, cy - r * .65, 2, 1.2, '#234a80');
    p.ell(cx + r * .5, cy - r * .1, 3.2, 3.2, '#ffffff'); p.ell(cx + r * .6, cy - r * .1, 1.6, 2, INK);
    p.ell(cx + r * .88, cy + r * .28, 2.4, 2, '#ff8a86'); p.rect(cx + r * .3, cy + r * .35, 3, 1, '#ffb0ac');
    p.poly([[cx - 4, cy + 2], [cx - 9, cy + 8 - f * 5], [cx, cy + 7]], '#f2b43c');
    return p.outline(INK);
  },
  takenoko(f, h) {
    const p = new Px(32, 68), b = 66, w = h > 25 ? 10 : 8, C = ['#7a4e2c', '#b98142', '#e3b867'];
    for (let y = 0; y < h; y++) { const t = y / h, ww = Math.max(1, w * Math.pow(t, .55)); for (let x = -ww; x <= ww; x++) { const zig = (y + Math.abs(x) * .8) % 9; p.set(16 + x + (h > 25 ? Math.sin(t * 3 + f * 2) * (1 - t) * 3 : 0), b - h + y, zig < 1.4 ? C[0] : x < -ww * .3 ? C[2] : x > ww * .5 ? C[0] : C[1]); } }
    p.poly([[14, b - h + 4], [10, b - h - 1 + f], [17, b - h + 2]], '#79b04a').poly([[16, b - h + 4], [22, b - h - 1 - f], [19, b - h + 5]], '#9fd05e');
    const fy = b - Math.min(h * .45, 24);
    if (h > 25) { p.ell(13, fy, 2.6, 3, '#ffffff').ell(20, fy, 2.6, 3, '#ffffff').rect(13, fy - 1, 2, 3, INK).rect(20, fy - 1, 2, 3, INK).line(10, fy - 5, 15, fy - 3, .7, INK).line(23, fy - 5, 18, fy - 3, .7, INK); p.poly([[12, fy + 5], [22, fy + 5], [17, fy + 10]], '#6b1a2c'); }
    else p.rect(11, fy, 4, 1, INK).rect(18, fy, 4, 1, INK).rect(16, fy + 3, 2, 2, '#6b1a2c');
    return p.outline(INK);
  },
  onibi(f, coal) {
    const p = new Px(36, 44);
    if (coal) { p.ell(18, 32, 13, 10, ['#1d1a28', '#3a3548', '#6a6478']); p.line(8, 32, 14, 28, .5, '#ff7a3a').line(14, 28, 17, 33, .5, '#ff7a3a').line(24, 26, 28, 33, .5, '#ff7a3a'); p.line(14, 34, 17, 36, .5, '#fff').line(17, 34, 14, 36, .5, '#fff'); p.line(22, 34, 25, 36, .5, '#fff').line(25, 34, 22, 36, .5, '#fff'); return p.outline(INK); }
    const fl = (s, c) => { p.ell(18, 29, 12 * s, 11 * s, c); [[-8, 8], [0, 0], [8, 9]].forEach(([x, y], i) => p.poly([[18 + x * s - 6 * s, 28], [18 + x * s + ((i + f) % 2 ? 3 : -3), 28 - (26 - y) * s], [18 + x * s + 6 * s, 28]], c)); };
    fl(1, '#ff5a1e'); fl(.78, '#ff9a2c'); fl(.52, '#ffe06a');
    p.rect(13, 26, 3, 5, INK).rect(22, 26, 3, 5, INK).line(11, 23, 16, 25, .7, INK).line(26, 23, 21, 25, .7, INK); p.poly([[14, 34], [24, 34], [19, 38]], '#8c1c14');
    return p.outline('#a82a1a');
  },
  // 狒々（ひひ）：音を食べる大猿
  hihi(o = {}) {
    const { by = 0, belly = 0, arms = 'down', eye = 'glare', mouth = 0, fire = 0, f = 0, one = 0 } = o;
    const p = new Px(120, 108), F = ['#3b2c56', '#5c4a7e', '#8b7ab0'], M = ['#b9abc4', '#e6dde6', '#ffffff'], R = ['#a82638', '#dd4a4a', '#ff8a70'], cx = 56, B = 105, y = B - 36 + by;
    if (fire) for (let i = 0; i < 9; i++) p.poly([[14 + i * 9, y], [20 + i * 9 + (f ? 4 : -4), y - 66 + Math.abs(i - 4) * 6 + (i + f) % 2 * 9], [28 + i * 9, y]], i % 2 ? '#ffb02c' : '#ff5a1e');
    const arm = (x, s, c) => { if (arms === 'down') { p.line(x, y - 14, x + s * 15, y + 10, 7, c); p.line(x + s * 15, y + 10, x + s * 13, B - 7, 6, c); p.ell(x + s * 14, B - 5, 8, 5, F[0]); } else if (arms === 'up') { p.line(x, y - 14, x + s * 18, y - 30, 7, c); p.line(x + s * 18, y - 30, x + s * 13, y - 54, 6, c); p.ell(x + s * 13, y - 58, 7, 7, F[0]); } };
    arm(cx - 22, -1, F[0]);
    p.ell(cx - 14, B - 8, 13, 9, F); p.ell(cx + 16, B - 8, 13, 9, F); p.ell(cx - 12, B - 3, 12, 4, F[0]); p.ell(cx + 20, B - 3, 12, 4, F[0]);
    p.ell(cx, y, 28 + belly, 27 + belly * .6, F); p.ell(cx + 5, y + 6, 17 + belly, 17 + belly * .6, belly ? ['#c98a8c', '#f0b9a8', '#ffe4d0'] : ['#8c7196', '#b89ab4', '#d8c0cc']);
    p.ell(cx + 8, y + 12, 1.5, 1.5, F[0]);
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283; p.ell(cx + 10 + Math.cos(a) * 23, y - 32 + Math.sin(a) * 19, 7, 7, M); }
    p.ell(cx + 10, y - 33, 24, 20, M); p.ell(cx + 15, y - 31, 16, 15, R); p.ell(cx + 21, y - 24, 12, 9, ['#c46a6a', '#f0a088', '#ffd0b0']);
    p.line(cx + 17, y - 37, cx + 19, y - 27, 2.5, R[0]); p.rect(cx + 20, y - 27, 2, 2, INK).rect(cx + 24, y - 27, 2, 2, INK);
    const ex = [cx + 10, cx + 24], ey = y - 37;
    if (eye === 'dizzy') ex.forEach(x => { p.ell(x, ey, 4, 4, '#fff'); p.line(x - 2, ey - 2, x + 2, ey + 2, .5, INK).line(x + 2, ey - 2, x - 2, ey + 2, .5, INK); });
    else { ex.forEach(x => { p.ell(x, ey, 4, eye === 'shut' ? 1.2 : 3.4, '#ffe96a'); p.rect(x, ey - 1, 2, 3, INK); }); p.line(cx + 4, ey - 7, cx + 14, ey - 3, 1.4, '#fff').line(cx + 30, ey - 7, cx + 21, ey - 3, 1.4, '#fff'); }
    if (mouth) { p.ell(cx + 22, y - 17, 7 + mouth, 4 + mouth, '#43102a'); p.poly([[cx + 16, y - 21], [cx + 19, y - 21], [cx + 17, y - 15]], '#fff').poly([[cx + 26, y - 21], [cx + 29, y - 21], [cx + 28, y - 15]], '#fff'); }
    else p.rect(cx + 13, y - 18, 17, 2, '#5b1430').poly([[cx + 14, y - 18], [cx + 18, y - 18], [cx + 16, y - 23]], '#fff').poly([[cx + 26, y - 18], [cx + 30, y - 18], [cx + 28, y - 23]], '#fff');
    if (!one) arm(cx + 24, 1, F[1]);
    return p.outline(fire ? '#a82a1a' : INK);
  },
  hihiArm() { const p = new Px(160, 20), F = ['#3b2c56', '#5c4a7e', '#8b7ab0']; for (let x = 0; x < 142; x++) for (let y = 5; y < 15; y++) p.set(x, y, F[y < 7 ? 2 : y < 12 ? 1 : 0]); for (let x = 6; x < 140; x += 9) p.line(x, 6, x + 3, 9, .5, F[0]); p.ell(146, 10, 10, 9, F); p.rect(152, 4, 6, 3, F[0]).rect(153, 9, 6, 3, F[0]).rect(152, 14, 6, 3, F[0]); return p.outline(INK); },
  slash(i) { const p = new Px(56, 52); for (let a = -1.25; a < 1.3; a += .02) { const k = 1 - Math.abs(a) / 1.35; for (let r = 24 - k * (9 - i * 2.5); r < 25; r += .5) p.set(22 + Math.cos(a) * r * 1.2, 26 + Math.sin(a) * r, r > 23.5 ? '#7fe3ff' : '#ffffff'); } return p; },
  wind(f) { const p = new Px(40, 32), c = ['#ffffff', '#bff5dc', '#6fd8b4']; [6, 12, 18, 25].forEach((y, i) => { const o = (f * 4 + i * 5) % 8; for (let x = o; x < 30 + i % 2 * 6; x++) p.rect(x, y + Math.sin((x + f * 5) * .3) * 2, 1, 2, c[i % 3]); p.line(30 + i % 2 * 6, y, 33 + i % 2 * 4, y - 4, .8, c[i % 3]); }); return p; },
  star() { const p = new Px(28, 28), a = []; for (let i = 0; i < 16; i++) { const r = i % 2 ? 6 : 13, t = i * Math.PI / 8; a.push([14 + Math.cos(t) * r, 14 + Math.sin(t) * r]); } return p.poly(a, '#ffe45c').ell(14, 14, 5, 5, '#ffffff'); },
  fire(f) { const p = new Px(18, 20); p.ell(9, 13, 7, 6, '#ff5a1e').poly([[2, 12], [8 + f * 3, 0], [16, 12]], '#ff5a1e').ell(9, 14, 4.5, 4, '#ffb02c').ell(9, 15, 2.5, 2, '#fff2a0'); return p; },
  wave(f) { const p = new Px(26, 24); p.poly([[0, 24], [8, 6 + f * 3], [16, 1], [22, 5], [17, 9], [20, 24]], '#d9c6f2').poly([[6, 24], [11, 11], [16, 6], [14, 14], [16, 24]], '#ffffff'); return p.outline('#5c4a7e'); },
  dango() { const p = new Px(16, 32); p.rect(7, 2, 2, 29, '#c99a5a'); p.ell(8, 6, 5, 4.5, ['#d8768e', '#ffa8b8', '#ffe0e4']).ell(8, 14, 5, 4.5, ['#cfc4b8', '#fff8ec', '#ffffff']).ell(8, 22, 5, 4.5, ['#5c9450', '#94c870', '#ccec9c']); return p.outline(INK); }
};
// 背景の小道具
const Env = {
  cedar(s) { const r = rng(s), p = new Px(72, 190), C = ['#1d3a3c', '#2c5a4a', '#4f8450']; p.rect(33, 60, 7, 130, '#4a3040').rect(33, 60, 2, 130, '#6e4850'); for (let i = 0; i < 46; i++) { const t = i / 46, w = 5 + t * 26; for (let k = 0; k < 3; k++) p.ell(36 + (r() - .5) * w * 1.7, 8 + t * 138 + r() * 5, 5 + r() * (4 + t * 6), 4 + r() * 3, C); } return p; },
  maple(s) { const r = rng(s), p = new Px(130, 130), C = s % 2 ? ['#a5302c', '#e35f32', '#ffb04a'] : ['#b5541e', '#ef962e', '#ffdc68']; p.line(65, 130, 60, 70, 4, '#4a3040').line(61, 85, 30, 55, 2.4, '#4a3040').line(61, 80, 98, 50, 2.4, '#4a3040'); for (let i = 0; i < 60; i++) { const a = r() * 6.283, q = Math.sqrt(r()); p.ell(65 + Math.cos(a) * q * 50, 45 + Math.sin(a) * q * 30, 7 + r() * 7, 5 + r() * 5, C); } for (let i = 0; i < 180; i++) { const x = r() * 130, y = r() * 90; if (p.get(x | 0, y | 0) >= 0) p.rect(x, y, 2, 1, C[2]); } return p; },
  toro() { const p = new Px(30, 52), S = ['#5d5c72', '#8f8ea0', '#c4c2cc']; p.rect(6, 46, 18, 6, S[0]).rect(8, 44, 14, 3, S[1]).rect(12, 28, 6, 17, S[1]).rect(12, 28, 2, 17, S[2]).rect(7, 25, 16, 4, S[1]).rect(9, 14, 12, 11, S[0]).rect(11, 16, 8, 8, '#ffd070').rect(14, 16, 1, 8, S[0]); p.poly([[1, 14], [8, 7], [22, 7], [29, 14]], S[1]).poly([[3, 13], [9, 7], [14, 7], [8, 13]], S[2]).ell(15, 5, 3, 4, S); return p.outline('#35304c'); },
  chochin(c) { const p = new Px(20, 28); p.ell(10, 14, 8, 10, c ? ['#e8553a', '#ff8a4a', '#ffc478'] : ['#f0c070', '#ffe6a8', '#fff6d8']); for (let y = 7; y < 24; y += 4) for (let x = 0; x < 20; x++) if (p.get(x, y) >= 0) p.set(x, y, c ? '#d8442e' : '#e8a850'); p.rect(6, 2, 8, 3, '#3a2b3c').rect(6, 23, 8, 3, '#3a2b3c').rect(9, 0, 1, 2, '#3a2b3c'); return p; },
  shop(s) {
    const r = rng(s), p = new Px(112, 100), wall = ['#6d4a48', '#584a62', '#7c5a44'][s % 3], cl = ['#2f4a86', '#b13a3a', '#3d7058'][s % 3];
    p.rect(6, 34, 100, 66, wall); for (let x = 6; x < 106; x += 7) p.rect(x, 34, 1, 66, '#40303e');
    for (let y = 0; y < 16; y++) p.rect(8 - y * .5, 18 + y, 96 + y, 1, y % 4 < 1 ? '#282a44' : '#4c5272'); for (let x = 2; x < 110; x += 6) p.rect(x, 20, 1, 13, '#363a58'); p.rect(12, 14, 88, 5, '#666d90');
    p.rect(12, 40, 88, 13, '#e0c490').rect(12, 52, 88, 1, '#40303e');
    for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) p.rect(22 + i * 19 + k * 3, 43 + r() * 6, 2 + r() * 8, 1, '#40303e').rect(24 + i * 19 + k * 3, 42, 1, 9, '#40303e');
    p.rect(14, 58, 50, 42, '#ffc868'); for (let x = 14; x < 64; x += 10) p.rect(x, 58, 1, 42, '#5a3c38'); p.rect(14, 76, 50, 1, '#5a3c38'); p.rect(70, 58, 28, 42, '#ff9e4a').rect(70, 58, 1, 42, '#40303e');
    for (let i = 0; i < 5; i++) p.rect(14 + i * 10, 56, 9, 15, cl).ell(18 + i * 10, 63, 2.5, 2.5, '#f4ecdc');
    p.rect(18, 86, 40, 14, '#7a4a34'); for (let i = 0; i < 9; i++) p.ell(21 + i * 4.3, 85, 2.4, 2.4, ['#e8553a', '#f3b63a', '#94c870'][r() * 3 | 0]);
    return p;
  },
  bamboo(s) { const r = rng(s), p = new Px(64, 190); for (let i = 0; i < 6; i++) { const x = 6 + i * 10 + r() * 4, l = (r() - .5) * 10; for (let y = 0; y < 190; y++) { const xx = x + l * (1 - y / 190); p.rect(xx, y, 4, 1, (y + i * 11) % 24 < 1 ? '#c8dc8a' : '#5d8f4e').rect(xx, y, 1, 1, '#9cc468').rect(xx + 3, y, 1, 1, '#35614a'); } for (let k = 0; k < 16; k++) { const y = r() * 100, xx = x + l; p.line(xx, y, xx + (r() - .5) * 22, y + 4 + r() * 7, .8, r() > .5 ? '#79ac50' : '#467a4c'); } } return p; },
  grass(s) { const r = rng(s), p = new Px(48, 26), c = ['#35604a', '#5d8f4e', '#93b858', '#c6a850']; for (let i = 0; i < 34; i++) { const x = 4 + r() * 40, h = 8 + r() * 14; p.line(x, 26, x + (r() - .5) * 12, 26 - h, .5, c[r() * 4 | 0]); } return p; },
  susuki(s) { const r = rng(s), p = new Px(72, 74); for (let i = 0; i < 15; i++) { const x = 14 + r() * 40, tx = x + (r() - .3) * 28, ty = 6 + r() * 26; p.line(x, 74, tx, ty, .7, '#7f8a4c'); for (let k = 0; k < 14; k++) p.line(tx + k * .4, ty + k, tx + 6 + k * .7, ty + k + 3, .5, k % 3 ? '#e8cfa0' : '#fff0cc'); } return p; },
  bell(on) { const p = new Px(30, 56); p.rect(4, 4, 3, 52, '#c03a34').rect(23, 4, 3, 52, '#c03a34').rect(0, 2, 30, 4, '#df5444').rect(3, 11, 24, 3, '#c03a34').rect(0, 0, 30, 2, '#35304c'); p.ell(15, 21, 6, 6.5, on ? ['#d88a1c', '#ffd048', '#fff8b8'] : ['#6d6552', '#9c9278', '#c8bfa0']); p.rect(10, 23, 11, 1, INK).rect(14, 25, 2, 3, INK); for (let y = 28; y < 46; y++) p.rect(14 + Math.sin(y * .5), y, 3, 1, y % 6 < 3 ? '#df5444' : '#fff'); return p.outline('#35304c'); },
  rock() { const p = new Px(56, 84), S = ['#4d4a66', '#7d7a92', '#b0adbc']; p.ell(28, 62, 26, 22, S).ell(25, 38, 21, 18, S).ell(30, 17, 15, 15, S); p.line(18, 34, 26, 42, .5, S[0]).line(26, 42, 22, 50, .5, S[0]).line(36, 60, 30, 70, .5, S[0]); p.ell(17, 30, 6, 2, '#6f9450').ell(40, 50, 7, 2, '#6f9450'); for (let y = 24; y < 29; y++) p.rect(14, y, 32, 1, y % 2 ? '#e8d6a0' : '#c0a468'); [20, 29, 38].forEach(x => p.poly([[x, 29], [x + 4, 29], [x + 2, 34], [x + 5, 34], [x + 1, 40], [x + 2, 35], [x - 1, 35]], '#ffffff')); return p.outline('#35304c'); },
  hills(s, c) { const p = new Px(256, 70); for (let x = 0; x < 256; x++) { const a = x / 256 * 6.283, h = 32 + Math.sin(a * 2 + s) * 12 + Math.sin(a * 5 + s * 2) * 6 + Math.sin(a * 17 + s) * 2 + Math.abs(Math.sin(a * 40)) * 2; p.rect(x, 70 - h, 1, h, c); } return p; },
  sky(o) {
    const p = new Px(320, 180), C = o.cols, r = rng(5);
    for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) { const t = Math.min(.999, Math.max(0, y / 128)) * 8 + BAYER[(y & 3) * 4 + (x & 3)]; p.set(x, y, C[Math.max(0, Math.min(8, Math.round(t)))]); }
    if (o.stars) for (let i = 0; i < 150; i++) { const x = r() * 320, y = r() * 95; p.set(x, y, '#dfe8ff'); if (i % 9 === 0) p.set(x + 1, y, '#fff').set(x - 1, y, '#fff').set(x, y + 1, '#fff').set(x, y - 1, '#fff'); }
    const [dx, dy, dr, dc] = o.disc; if (dr) p.ell(dx, dy, dr, dr, dc);
    for (let i = 0; i < 16; i++) { const x = r() * 320, y = 18 + r() * 85, w = 15 + r() * 40; for (let k = 0; k < 4; k++) p.ell(x + (r() - .5) * w, y + k, w * (.4 + r() * .5), 1.5, o.cloud[y < 55 ? 0 : 1]); }
    return p;
  },
  tile(kind) {
    const r = rng(kind.length * 7 + 3), n = 64, p = new Px(n, n);
    const base = { stone: ['#77708a', '#8d869c', '#a49cac'], grass: ['#4c6a48', '#5f7f4c', '#7d9650'], wall: ['#5a4a60', '#6e5c70', '#8a7684'], wood: ['#6a4238', '#8c5c44', '#b07e54'], mud: ['#4c4a58', '#5e5c68', '#7a7880'], moss: ['#2f5448', '#3e6a50', '#5c8a58'], mudwall: ['#3a3848', '#484658', '#5c5a6c'], snow: ['#c4d4f0', '#e4ecfa', '#ffffff'], snowstone: ['#a8b8d8', '#c4d0e8', '#eaf0fc'], ice: ['#8cc4ec', '#a8daf8', '#d8f4ff'], icewall: ['#4a5888', '#5c6c9c', '#7c8cbc'], water: ['#1e4660', '#265672', '#32688a'] }[kind];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) p.set(x, y, base[r() > .8 ? (r() > .5 ? 2 : 0) : 1]);
    if (kind === 'water') for (let i = 0; i < 40; i++) { const x = r() * n, y = r() * n, l = 3 + r() * 9; p.rect(x, y, l, 1, r() > .82 ? '#ffd890' : '#5c98b4'); }
    if (kind === 'ice') for (let i = 0; i < 12; i++) { const x = r() * n, y = r() * n; p.line(x, y, x + 9, y - 6, .5, '#ffffff'); }
    if (kind === 'moss') for (let i = 0; i < 60; i++) { const x = r() * n, y = r() * n; p.line(x, y, x + 1, y - 3, .5, '#7aa860'); }
    const G = { stone: '#514760', wall: '#514760', mud: '#3c3a48', mudwall: '#2c2a3a', snowstone: '#8898c0', icewall: '#3c4878' }[kind];
    if (G) { const h = 16; for (let y = 0; y < n; y += h) { const o = y / h % 2 * 12; p.rect(0, y, n, 1, G); for (let x = 0; x < n; x += 32) { p.rect((x + o) % n, y, 1, h, G); p.rect((x + o + 1) % n, y + 1, 30, 1, base[2]); } } }
    if (kind === 'grass') for (let i = 0; i < 70; i++) { const x = r() * n, y = r() * n; r() > .75 ? p.rect(x, y, 2, 1, ['#e07a3a', '#f0b048'][r() * 2 | 0]) : p.line(x, y, x + 1, y - 3, .5, '#93a858'); }
    if (kind === 'wood') for (let y = 0; y < n; y += 8) p.rect(0, y, n, 1, '#4c2e30').rect(0, y + 1, n, 1, base[2]);
    return p;
  }
};
