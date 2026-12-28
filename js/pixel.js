// ドット絵を描くための小さな道具箱。色は [暗, 中, 明] の3階調か単色で渡す。
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - .5);
const hex = c => parseInt(c.length === 4 ? c[1] + c[1] + c[2] + c[2] + c[3] + c[3] : c.slice(1), 16);
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 >>> 0) / 4294967296); }

class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Int32Array(w * h).fill(-1); }
  set(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c === null ? -1 : hex(c); return this; }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? -1 : this.d[y * this.w + x]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(Math.floor(x) + i, Math.floor(y) + j, c); return this; }
  ell(cx, cy, rx, ry, p) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry;
      if (x < 0 || y < 0 || nx * nx + ny * ny > 1) continue;
      let c = p;
      if (Array.isArray(p)) { const l = -nx * .45 - ny * .85 + BAYER[(y & 3) * 4 + (x & 3)] * .22; c = p[l > .38 ? 2 : l > -.38 ? 1 : 0]; }
      this.set(x, y, c);
    }
    return this;
  }
  line(x0, y0, x1, y1, r, c) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
    for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; r <= .6 ? this.set(x, y, c) : this.ell(x, y, r, r, c); }
    return this;
  }
  poly(pts, c) {
    const ys = pts.map(p => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      const xs = [];
      pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], yy = y + .5; if ((a[1] <= yy) !== (b[1] <= yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) this.set(x, y, c);
    }
    return this;
  }
  outline(c) {
    const s = this.d.slice(), f = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && s[y * this.w + x] >= 0;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!f(x, y) && (f(x - 1, y) || f(x + 1, y) || f(x, y - 1) || f(x, y + 1))) this.set(x, y, c);
    return this;
  }
  canvas(only) {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const g = cv.getContext('2d'), im = g.createImageData(this.w, this.h), keep = only && new Set(only.map(hex));
    this.d.forEach((c, i) => { if (c < 0) return; const on = !keep || keep.has(c); im.data.set(on ? [c >> 16, c >> 8 & 255, c & 255, 255] : [0, 0, 0, 255], i * 4); });
    g.putImageData(im, 0, 0); return cv;
  }
}
function toTex(cv, repeat) {
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = repeat ? THREE.NearestMipmapLinearFilter : THREE.NearestFilter;
  t.generateMipmaps = !!repeat; t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
