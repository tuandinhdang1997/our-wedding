// Bộ dựng phù điêu: nhận các hình phẳng (đa giác), dựng thành bản đồ độ cao rồi chiếu sáng
// từ góc trên bên trái để ra hoa văn thạch cao / giấy dập nổi, nền trong suốt.
import sharp from 'sharp';

// ---------- Hình học ----------
export const rad = (d) => (d * Math.PI) / 180;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (a) => Math.hypot(a[0], a[1]);

/** Đường cong trơn đi qua các điểm (Catmull-Rom), lấy mẫu lại cách đều. */
export function spline(pts, n = 90) {
  const P = [add(pts[0], sub(pts[1], pts[0]), -1), ...pts, add(pts.at(-1), sub(pts.at(-1), pts.at(-2)))];
  const raw = [];
  for (let i = 1; i < P.length - 2; i++) {
    for (let j = 0; j < 40; j++) {
      const t = j / 40, t2 = t * t, t3 = t2 * t;
      raw.push([0, 1].map((k) => 0.5 * (2 * P[i][k] + (P[i + 1][k] - P[i - 1][k]) * t + (2 * P[i - 1][k] - 5 * P[i][k] + 4 * P[i + 1][k] - P[i + 2][k]) * t2 + (3 * P[i][k] - P[i - 1][k] - 3 * P[i + 1][k] + P[i + 2][k]) * t3)));
    }
  }
  raw.push(pts.at(-1));
  return resample(raw, n);
}
export function resample(raw, n) {
  const L = [0];
  for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + len(sub(raw[i], raw[i - 1])));
  const out = [];
  for (let i = 0, j = 0; i <= n; i++) {
    const s = (L.at(-1) * i) / n;
    while (j < L.length - 2 && L[j + 1] < s) j++;
    const t = (s - L[j]) / (L[j + 1] - L[j] || 1);
    out.push(add(raw[j], sub(raw[j + 1], raw[j]), t));
  }
  return out;
}
const tangent = (p, i) => {
  const d = sub(p[Math.min(i + 1, p.length - 1)], p[Math.max(i - 1, 0)]);
  const l = len(d) || 1;
  return [d[0] / l, d[1] / l];
};

/** Nối thêm một vòng xoáy ở cuối đường cong. dir: 1 = xoay theo chiều kim đồng hồ. */
export function withCurl(line, R, dir, turns = 1.35, shrink = 0.2) {
  const p = line.at(-1), t = tangent(line, line.length - 1);
  const n = [-t[1] * dir, t[0] * dir];
  const c = add(p, n, R);
  const a0 = Math.atan2(p[1] - c[1], p[0] - c[0]);
  const out = [...line];
  const N = Math.round(50 * turns);
  for (let i = 1; i <= N; i++) {
    const u = i / N, r = R * (1 - (1 - shrink) * u ** 0.85), a = a0 + dir * u * turns * 2 * Math.PI;
    out.push([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]);
  }
  return out;
}

/** Dải có bề rộng thay đổi dọc theo đường cong. */
export function ribbon(line, w) {
  const L = [], R = [];
  line.forEach((p, i) => {
    const t = tangent(line, i), k = w(i / (line.length - 1)) / 2;
    L.push([p[0] - t[1] * k, p[1] + t[0] * k]);
    R.push([p[0] + t[1] * k, p[1] - t[0] * k]);
  });
  return [...L, ...R.reverse()];
}

/** Lá ô rô: viền có nhiều thuỳ, gân giữa và các rãnh chạy ra từng thuỳ. */
export function acanthus(pts, width, lobes = 4, { sharp: sh = 0.5, base = 0.35 } = {}) {
  const line = spline(pts, 120), sides = [[], []], grooves = [];
  const env = (t) => Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.14)) ** 0.75 * (t < 0.12 ? base + (1 - base) * (t / 0.12) : 1);
  for (const s of [0, 1]) {
    const sg = s ? -1 : 1;
    line.forEach((p, i) => {
      const t = i / 120, f = (t * lobes) % 1, tn = tangent(line, i);
      const lob = t >= 1 ? 0 : 1 - sh + sh * Math.sin(Math.PI * f ** 0.75) ** 0.7;
      const k = (width / 2) * env(t) * lob, fwd = k * 0.55 * Math.sin(Math.PI * f);
      sides[s].push([p[0] - tn[1] * k * sg + tn[0] * fwd, p[1] + tn[0] * k * sg + tn[1] * fwd]);
    });
    for (let l = 0; l < lobes; l++) {
      const a = Math.round((l / lobes) * 120), b = Math.min(120, Math.round(((l + 0.55) / lobes) * 120));
      const q = sides[s][b], m = add(line[b], sub(q, line[b]), 0.72);
      grooves.push(spline([line[a], add(line[Math.round((a + b) / 2)], sub(m, line[Math.round((a + b) / 2)]), 0.35), m], 14));
    }
  }
  grooves.push(line.slice(4, 112));
  return { poly: [...sides[0], ...sides[1].reverse()], grooves };
}

/** Cánh/giọt: đầu tròn hoặc nhọn. */
export function petal(p, ang, L, W, point = 0.35, n = 40) {
  const a = rad(ang), d = [Math.cos(a), Math.sin(a)], m = [-d[1], d[0]], A = [], B = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, w = (W / 2) * Math.sin(Math.PI * t ** (0.62 + point * 0.15)) ** (0.62 + point * 0.5);
    const c = add(p, d, t * L);
    A.push(add(c, m, w)); B.push(add(c, m, -w));
  }
  return [...A, ...B.reverse()];
}
export const ellipse = (cx, cy, rx, ry = rx, n = 120) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 2 * Math.PI) * rx, cy + Math.sin((i / n) * 2 * Math.PI) * ry]);
export const mirrorX = (pts, cx) => pts.map(([x, y]) => [2 * cx - x, y]);

// ---------- Dựng độ cao ----------
/** Khoảng cách Euclid bình phương tới điểm ngoài hình gần nhất (Felzenszwalb & Huttenlocher). */
function edt(mask, w, h) {
  const INF = 1e12, f = new Float64Array(w * h), m = Math.max(w, h);
  for (let i = 0; i < f.length; i++) f[i] = mask[i] > 127 ? INF : 0;
  const v = new Int32Array(m), z = new Float64Array(m + 1), g = new Float64Array(m), d = new Float64Array(m);
  const pass = (n) => {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      do { const r = v[k]; s = (g[q] + q * q - g[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + g[v[k]]; }
  };
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) g[y] = f[y * w + x]; pass(h); for (let y = 0; y < h; y++) f[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) g[x] = f[y * w + x]; pass(w); for (let x = 0; x < w; x++) f[y * w + x] = d[x]; }
  return f;
}
export function blur(src, w, h, r, times = 2) {
  if (r < 1) return src;
  r = Math.round(r);
  let a = src, b = new Float32Array(w * h);
  for (let k = 0; k < times; k++) {
    for (const horiz of [true, false]) {
      const [N, M, st, ln] = horiz ? [h, w, 1, w] : [w, h, w, 1];
      for (let i = 0; i < N; i++) {
        let sum = 0; const o = i * ln, at = (j) => a[o + Math.min(M - 1, Math.max(0, j)) * st];
        for (let j = -r; j <= r; j++) sum += at(j);
        for (let j = 0; j < M; j++) { b[o + j * st] = sum / (2 * r + 1); sum += at(j + r + 1) - at(j - r); }
      }
      [a, b] = [b, a === src ? new Float32Array(w * h) : a];
    }
  }
  return a;
}
const dOf = (p) => 'M' + p.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L');

/**
 * layers: [{ poly | polys | d, bevel, amp, base, grooves, gw, gd, flat, rule }] — vẽ từ dưới lên.
 * look: { lo, hi, tint, shadow, ao, depth } — tông màu.
 */
export async function relief({ W, H, S = 3, SS = 2, layers, look = {}, hole, pad = 0, out, quality = 82 }) {
  const { lo = 120, hi = 255, mid = 218, shadow = 0.34, shBlur = 3, shOff = 1.6, ao = 0.9, depth = 1, tint = [1, 1, 1.012], grain = 1.2, spec = 26 } = look;
  const k = S * SS, w = Math.round(W * k), h = Math.round(H * k);
  const Z = new Float32Array(w * h), A = new Float32Array(w * h);
  for (const L of layers) {
    const polys = L.polys ?? (L.poly ? [L.poly] : null), pts = polys?.flat();
    let x0 = 0, y0 = 0, x1 = w, y1 = h;
    if (pts) {
      x0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[0])) * k) - 3); x1 = Math.min(w, Math.ceil(Math.max(...pts.map((p) => p[0])) * k) + 3);
      y0 = Math.max(0, Math.floor(Math.min(...pts.map((p) => p[1])) * k) - 3); y1 = Math.min(h, Math.ceil(Math.max(...pts.map((p) => p[1])) * k) + 3);
    }
    const bw = x1 - x0, bh = y1 - y0;
    if (bw < 3 || bh < 3) continue;
    const d = L.d ?? polys.map((p) => dOf(p) + 'Z').join('');
    const svg = (inner) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${bw}" height="${bh}"><rect width="100%" height="100%" fill="#000"/><g transform="translate(${-x0} ${-y0}) scale(${k})">${inner}</g></svg>`);
    const ras = async (inner) => (await sharp(svg(inner)).extractChannel(0).raw().toBuffer());
    const m = await ras(`<path d="${d}" fill="#fff" fill-rule="${L.rule ?? 'nonzero'}" ${L.tf ? `transform="${L.tf}"` : ''}/>`);
    const D = edt(m, bw, bh), bev = (L.bevel ?? 3) * k, amp = (L.amp ?? 3) * k, base = (L.base ?? 1) * k;
    let G = null;
    if (L.grooves?.length) {
      const g = await ras(`<path d="${L.grooves.map(dOf).join('')}" fill="none" stroke="#fff" stroke-width="${L.gw ?? 0.7}" stroke-linecap="round" stroke-linejoin="round"/>`);
      G = blur(Float32Array.from(g, (v) => v / 255), bw, bh, 0.3 * k, 2);
    }
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
      const i = y * bw + x, a = m[i] / 255;
      if (!a) continue;
      const t = Math.min(1, Math.sqrt(D[i]) / bev), prof = L.flat ? Math.min(1, t * 1.15) ** 0.8 : Math.sqrt(1 - (1 - t) ** 2);
      let z = base + amp * prof;
      if (L.cup) z += L.cup(((x + x0) / k), ((y + y0) / k)) * k;
      if (G) z -= G[i] * (L.gd ?? 1) * k;
      const o = (y + y0) * w + x + x0;
      Z[o] = Z[o] * (1 - a) + (L.over ? Math.max(z, Z[o] * 0.25 + z) : z) * a;
      A[o] = Math.max(A[o], a);
    }
  }
  if (hole) { // khoét rỗng hoàn toàn (lòng khung ảnh)
    const m = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="#000"/><path transform="scale(${k})" d="${dOf(hole)}Z" fill="#fff"/></svg>`)).extractChannel(0).raw().toBuffer();
    for (let i = 0; i < A.length; i++) { const q = 1 - m[i] / 255; A[i] *= q; Z[i] *= q; }
  }
  const zs = blur(Z.slice(), w, h, 0.22 * k, 2), zb = blur(Z.slice(), w, h, 2.2 * k, 2);
  let sh = new Float32Array(w * h); const off = Math.round(shOff * k);
  for (let y = off; y < h; y++) for (let x = off; x < w; x++) sh[y * w + x] = A[(y - off) * w + x - off];
  sh = blur(sh, w, h, shBlur * k * 0.6, 2);
  const px = Buffer.alloc(w * h * 4), Lx = -0.48, Ly = -0.62, Lz = 0.62, flatL = Lz;
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, a = A[i], xl = Math.max(0, x - 1), xr = Math.min(w - 1, x + 1), yu = Math.max(0, y - 1) * w, yd = Math.min(h - 1, y + 1) * w;
    const gx = ((zs[y * w + xr] - zs[y * w + xl]) / 2) * depth, gy = ((zs[yd + x] - zs[yu + x]) / 2) * depth;
    const n = Math.hypot(gx, gy, 1), lam = (-gx * Lx - gy * Ly + Lz) / n;
    let v = lam > flatL ? mid + (hi - mid) * ((lam - flatL) / (1 - flatL)) : mid - (mid - lo) * ((flatL - lam) / (flatL + 0.35)) ** 0.9;
    v += spec * Math.max(0, lam) ** 14;
    v += Math.max(-1, Math.min(0.35, (zs[i] - zb[i]) / (2.4 * k))) * 34 * ao;
    v += rnd() * grain * 2;
    const s = shadow * sh[i] * (1 - a), al = a + s; // bóng đổ nằm dưới hoa văn
    const o = i * 4;
    for (let c = 0; c < 3; c++) px[o + c] = al ? Math.max(0, Math.min(255, (v * tint[c] * a + 62 * s) / al)) : 0;
    px[o + 3] = Math.round(Math.min(1, al) * 255);
  }
  await sharp(px, { raw: { width: w, height: h, channels: 4 } }).resize(Math.round(W * S), Math.round(H * S), { kernel: 'lanczos3' }).webp({ quality, alphaQuality: 88, effort: 6 }).toFile(out);
  return out;
}
