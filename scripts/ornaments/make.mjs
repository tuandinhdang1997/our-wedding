// Tạo toàn bộ hoa văn của trang /vow: node scripts/ornaments/make.mjs [tên...]
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { acanthus, blur, ellipse, mirrorX, petal, rad, relief, ribbon, spline, withCurl } from './relief.mjs';

const OUT = 'public/vow-art';
mkdirSync(OUT, { recursive: true });
const PLASTER = { lo: 138, mid: 214, hi: 255, shadow: 0.3, shBlur: 3, shOff: 1.3, grain: 0.3 };
const EMBOSS = { lo: 196, mid: 246, hi: 255, shadow: 0.13, shBlur: 2.4, shOff: 1, ao: 0.4, spec: 8, grain: 0 };
const PAPER = { tint: [1, 1, 1.002], lo: 172, mid: 247, hi: 255, shadow: 0.28, shBlur: 4, shOff: 1.8, ao: 0.8, spec: 8, grain: 0.2 };

const stem = (line, w0, w1, o = {}) => ({ poly: ribbon(line, (t) => w0 + (w1 - w0) * t), bevel: w0 * 0.55, amp: w0 * 0.5, base: 1, over: true, ...o });
const leaf = (pts, w, n, o = {}) => { const { poly, grooves } = acanthus(pts, w, n, o); return { poly, grooves, bevel: w * 0.24, amp: w * 0.2, base: 1.2, gw: Math.max(0.5, w * 0.06), gd: w * 0.075, ...o.layer }; };
const bead = (x, y, r, o = {}) => ({ poly: ellipse(x, y, r), bevel: r, amp: r * 0.85, base: 1.2, ...o });
const curlEnd = (line, r) => { const p = line.at(-1); return bead(p[0], p[1], r); };
const mirror = (L, cx) => ({ ...L, poly: mirrorX(L.poly, cx), grooves: L.grooves?.map((g) => mirrorX(g, cx)) });
const both = (layers, cx) => layers.flatMap((l) => [l, mirror(l, cx)]);
const flipY = (L, H) => ({ ...L, poly: L.poly.map(([x, y]) => [x, H - y]), grooves: L.grooves?.map((g) => g.map(([x, y]) => [x, H - y])) });

// ---------- Vòm hoa văn (trên / dưới thẻ mời) ----------
function crown() {
  const cx = 195, R = (a) => a.map(([x, y]) => [cx + x, y]);
  const half = [];
  const scroll = (pts, r, dir, w0, w1, turns = 1.3) => { const l = withCurl(spline(R(pts)), r, dir, turns); half.push(stem(l, w0, w1), curlEnd(l, w1 * 1.15)); };
  const lf = (pts, w, n, o) => half.push(leaf(R(pts), w, n, o));
  // lá nền
  lf([[122, 94], [148, 88], [172, 102], [183, 127]], 23, 5);
  lf([[148, 126], [171, 133], [184, 154], [181, 180]], 20, 5);
  lf([[92, 76], [114, 55], [140, 54], [159, 70]], 22, 5);
  lf([[46, 78], [58, 50], [78, 35], [99, 37]], 21, 5);
  lf([[70, 70], [80, 88], [98, 98], [118, 99]], 15, 4);
  lf([[136, 102], [138, 122], [132, 140], [119, 152]], 15, 4);
  lf([[14, 80], [26, 96], [44, 104], [64, 100]], 15, 4);
  lf([[12, 66], [27, 44], [27, 24], [14, 7]], 19, 5);
  // thân cuộn
  scroll([[0, 78], [16, 82], [40, 79], [72, 72], [106, 80], [136, 104], [154, 136], [162, 164]], 11, 1, 9.5, 3.6, 1.4);
  scroll([[52, 78], [62, 60], [78, 52], [92, 54]], 8.5, 1, 5.2, 2.4);
  scroll([[110, 82], [124, 70], [140, 72]], 7.5, 1, 4.8, 2.2);
  scroll([[2, 80], [16, 68], [24, 50], [36, 41], [47, 42]], 9.5, 1, 6.6, 2.9, 1.4);
  scroll([[140, 110], [146, 124], [140, 136]], 6, 1, 4.2, 2);
  scroll([[78, 76], [88, 88], [84, 98]], 5.2, 1, 3.8, 1.8);
  // chồi nhỏ phủ lên thân
  lf([[70, 73], [84, 70], [98, 74], [108, 84]], 8, 3);
  lf([[130, 98], [142, 108], [150, 122], [152, 136]], 8, 3);
  lf([[20, 82], [34, 76], [46, 76], [58, 80]], 8, 3);
  const L = both(half, cx);
  // hoa cọ ở giữa
  for (const a of [78, 60, 41, 21]) for (const s of [1, -1]) L.push({ poly: petal([cx + s * 2, 58], -90 + s * a, 40 - a * 0.16, 12, 0.2), bevel: 4, amp: 3.4, base: 1.6, grooves: [[[cx + s * 4, 56], [cx + Math.cos(rad(-90 + s * a)) * 26, 58 + Math.sin(rad(-90 + s * a)) * 26]]], gw: 1, gd: 1 });
  L.push({ poly: petal([cx, 60], -90, 50, 15, 0.3), bevel: 5, amp: 4.4, base: 2, grooves: [[[cx, 56], [cx, 24]]], gw: 1.1, gd: 1.1 });
  L.push({ poly: petal([cx, 64], 90, 34, 14, 0.5), bevel: 5, amp: 4, base: 1.6, grooves: [[[cx, 68], [cx, 90]]], gw: 1, gd: 1 });
  L.push(bead(cx, 63, 8.5), bead(cx, 63, 5, { base: 5 }));
  return L;
}

// ---------- Khung oval ----------
function ovalFrame() {
  const W = 238, H = 310, cx = 119, cy = 156, rx = 76, ry = 95;
  const L = [], half = [];
  const R = (a) => a.map(([x, y]) => [cx + x, cy + y]);
  const scroll = (pts, r, dir, w0, w1, turns = 1.3) => { const l = withCurl(spline(R(pts)), r, dir, turns); half.push(stem(l, w0, w1), curlEnd(l, w1 * 1.1)); };
  const lf = (pts, w, n, o) => half.push(leaf(R(pts), w, n, o));
  // nửa phải, đi từ đỉnh xuống đáy; gốc các nhánh nằm khuất dưới gờ khung
  lf([[4, -108], [12, -126], [12, -138], [4, -148]], 14, 4);
  lf([[14, -98], [28, -118], [46, -122], [60, -114]], 17, 5);
  lf([[42, -88], [60, -106], [80, -100], [91, -84]], 18, 5);
  lf([[64, -72], [86, -84], [102, -72], [106, -52]], 18, 5);
  lf([[76, -44], [98, -48], [109, -32], [106, -12]], 16, 5);
  lf([[80, -8], [100, -6], [110, 12], [106, 32]], 16, 5);
  lf([[78, 28], [100, 34], [107, 54], [99, 74]], 17, 5);
  lf([[68, 62], [90, 72], [92, 94], [80, 110]], 17, 5);
  lf([[46, 84], [66, 100], [63, 121], [47, 131]], 17, 5);
  lf([[18, 98], [36, 114], [32, 133], [17, 142]], 15, 4);
  scroll([[4, -94], [18, -110], [36, -113]], 7.5, 1, 6, 2.6, 1.4);
  scroll([[30, -88], [50, -101], [68, -94]], 7.5, 1, 6, 2.6, 1.4);
  scroll([[58, -70], [78, -76], [91, -62]], 7, 1, 5.8, 2.5, 1.35);
  scroll([[72, -44], [91, -40], [99, -22]], 6.5, 1, 5.6, 2.4, 1.35);
  scroll([[78, -10], [94, -2], [98, 14]], 6.5, 1, 5.6, 2.4, 1.35);
  scroll([[76, 24], [93, 34], [94, 52]], 7, 1, 5.8, 2.5, 1.35);
  scroll([[66, 58], [83, 70], [79, 89]], 7, 1, 5.8, 2.5, 1.35);
  scroll([[48, 78], [62, 95], [53, 111]], 7, 1, 5.8, 2.5, 1.35);
  scroll([[22, 90], [34, 109], [24, 122]], 6.5, 1, 5.6, 2.4, 1.35);
  L.push(...both(half, cx));
  // đỉnh và đáy
  for (const [dir, y, big] of [[-90, -106, 34], [90, 108, 30]]) {
    for (const a of [66, 44, 22]) for (const s of [1, -1]) { const d = dir + s * a; L.push({ poly: petal([cx, cy + y], d, big - a * 0.14, 9.5, 0.25), bevel: 3.2, amp: 2.8, base: 1.6, grooves: [[[cx + Math.cos(rad(d)) * 6, cy + y + Math.sin(rad(d)) * 6], [cx + Math.cos(rad(d)) * 20, cy + y + Math.sin(rad(d)) * 20]]], gw: 0.8, gd: 0.8 }); }
    L.push({ poly: petal([cx, cy + y], dir, big + 5, 11, 0.3), bevel: 3.8, amp: 3.4, base: 2, grooves: [[[cx, cy + y + Math.sign(dir) * 6], [cx, cy + y + Math.sign(dir) * 26]]], gw: 0.9, gd: 0.9 }, bead(cx, cy + y, 5.5, { base: 3.4 }));
  }
  // gờ khung: ba nấc, khoét rỗng ở giữa
  const ring = (a, b, o) => ({ polys: [ellipse(cx, cy, rx + b, ry + b, 220), ellipse(cx, cy, rx + a, ry + a, 220).reverse()], rule: 'evenodd', ...o });
  L.push(ring(-1, 13, { bevel: 4.5, amp: 4.2, base: 2 }), ring(1.5, 5, { bevel: 1.7, amp: 2.2, base: 3 }), ring(6.6, 11, { bevel: 2.2, amp: 2.4, base: 5 }));
  return { W, H, L, hole: ellipse(cx, cy, rx - 1, ry - 1, 220) };
}

// ---------- Con dấu sáp ----------
const T = 'M39-37.8Q35.3-37.8 33.2-39.9Q31.1-42 31.1-45.4Q31.1-48.7 33.8-52.5Q36.6-56.3 41.4-59.8Q46.2-63.2 52.4-65.3Q54.8-66.1 57.9-66.6Q61-67.1 64.3-67.3Q67.6-67.6 70.3-67.6Q74-67.6 77.8-67.1Q81.5-66.7 83.8-66.2Q86.5-65.7 89.6-65.4Q92.7-65.2 94.1-65.2Q97.7-65.2 101.2-66.4Q104.7-67.6 107.5-69.6Q110.3-71.5 111.7-73.7Q112-74.3 112.2-74.4Q112.5-74.5 112.6-74.5Q113.1-74.5 113.1-74Q113.1-73.3 111.5-71.3Q109.1-68.4 104.9-66.1Q100.7-63.9 95.6-62.5Q90.4-61.2 84.9-61.2Q82.5-61.2 79.5-61.6Q76.5-62 71.8-62.9Q67.8-63.7 64.5-64.1Q61.1-64.4 58.8-64.4Q54.4-64.4 49.8-62.6Q45.2-60.8 41.2-57.9Q37.3-55 34.9-51.6Q32.4-48.2 32.4-45.1Q32.4-42.8 33.9-41.1Q35.4-39.4 38.5-39.4Q41.3-39.4 44.7-41.6Q48-43.8 51.2-47.1Q54.4-50.4 56.6-53.8Q58.9-57.2 59.5-59.6Q59.7-60.5 59.8-60.7Q59.9-60.8 60.1-60.8Q60.6-60.8 60.6-59.6Q60.6-55.6 58.6-51.7Q56.5-47.8 53.3-44.7Q50-41.6 46.3-39.7Q42.5-37.8 39-37.8M12.6 0.1Q9.3 0.1 6.4-0.9Q3.6-1.9 1.8-3.7Q0-5.5 0-8.1Q0-10.3 1.5-11.2Q3.1-12.2 4.6-12.2Q5.4-12.2 6.2-11.6Q7-11.1 7-9.9Q7-9 6.2-8.2Q5.4-7.5 4.3-7.5Q3.7-7.5 3.1-7.6Q2.4-7.7 2-8L2-7.7Q2-4.4 5.2-2.8Q8.3-1.3 13-1.3Q20.4-1.3 28.4-6.7Q36.4-12.1 43.4-23Q45.5-26.4 48.2-29.9Q51-33.4 54.2-37.3Q59.9-43.7 64.9-48.3Q69.9-53 73.4-55.5Q76.9-58 77.9-58Q78.6-58 78.6-57.5Q78.6-57 77.6-56.4Q75-54.7 73.2-53.2Q71.3-51.8 69.6-49.7Q67.8-47.6 65.5-44.3Q63.2-40.9 59.7-35.4Q51.2-22.3 43.1-14.5Q35-6.7 27.4-3.3Q19.7 0.1 12.6 0.1';
const Lt = 'M50.8 1.2Q47.5 1.2 43.3 0.5Q39.2-0.2 35-1.3Q30.9-2.3 27.6-3.3Q20 0.1 10.7 0.1Q5.2 0.1 2.6-1.2Q0-2.4 0-3.9Q0-6.2 3-7.5Q6.1-8.9 10.9-8.9Q14.6-8.9 18.4-8Q22.3-7.1 26.9-5.5Q30.7-7.9 34.7-12.3Q38.8-16.7 43.9-23.7Q33.8-24.1 27.6-28.1Q21.5-32.2 21.5-38.6Q21.5-42.8 24.2-46.8Q26.9-50.7 31.3-53.3Q35.6-55.9 40.7-55.9Q41.5-55.9 41.6-55.7Q41.7-55.5 41.7-55.3Q41.7-55.1 41.6-55Q41.4-54.8 40.2-54.7Q35.2-54.2 31.8-51.9Q28.5-49.5 26.8-46.2Q25.1-43 25.1-39.7Q25.1-32.2 30.5-28.7Q35.9-25.2 44.9-25.1Q46.5-27.3 48.1-29.7Q49.8-32.1 51.6-34.8Q59.7-46.9 66.8-54.3Q73.9-61.7 80.7-65.1Q87.4-68.4 94.4-68.4Q98-68.4 100.2-66.8Q102.5-65.2 102.5-62.5Q102.5-58.4 99.3-53.6Q96.2-48.8 90.8-44.1Q85.5-39.4 78.8-35.2Q72.1-31.1 65-28.1Q57.9-25.2 51.2-24.2Q45.9-17.1 40.7-12.2Q35.4-7.3 29.9-4.3Q34.1-2.8 39.3-2Q44.5-1.2 51.1-1.2Q56.6-1.2 59.9-2.2Q63.2-3.3 64.9-4.5Q66.6-5.7 67.1-6.2Q67.8-6.9 68.1-6.4Q68.2-6.1 67.9-5.5Q67.7-5 67.3-4.6Q63.3-1.1 59.2 0.1Q55 1.2 50.8 1.2M52.4-25.8Q58.8-26.9 65.5-29.8Q72.1-32.7 78.1-36.7Q84.2-40.7 88.9-45.2Q93.7-49.8 96.5-54.3Q99.2-58.8 99.2-62.8Q99.2-64.5 97.8-65.9Q96.3-67.3 94.1-67.3Q86.2-67.3 78.6-61Q70.9-54.6 63.8-43Q60.8-38.1 58-33.8Q55.1-29.5 52.4-25.8M10.1-1.1Q14.3-1.1 17.8-1.7Q21.3-2.3 24.7-4.2Q21.4-5.1 17.8-5.7Q14.3-6.4 11.3-6.4Q1.4-6.4 1.4-4Q1.4-3.2 3.7-2.1Q6-1.1 10.1-1.1';
const monogram = (cx, cy, s) => [
  { d: T, tf: `translate(${cx - 66 * s} ${cy + 24 * s}) scale(${s})`, rule: 'evenodd', bevel: 1, amp: 1.6, base: 3.4 },
  { d: Lt, tf: `translate(${cx - 30 * s} ${cy + 52 * s}) scale(${s})`, rule: 'evenodd', bevel: 1, amp: 1.6, base: 3.4 },
];
function seal() {
  const W = 60, H = 68, cx = 29, cy = 33;
  const edge = Array.from({ length: 160 }, (_, i) => { const a = (i / 160) * 2 * Math.PI, r = 1 + 0.022 * Math.sin(3 * a + 1) + 0.016 * Math.sin(5 * a + 2.2) + 0.01 * Math.sin(9 * a); return [cx + Math.cos(a) * 26 * r, cy + Math.sin(a) * 30 * r]; });
  return { W, H, L: [{ poly: edge, bevel: 5.5, amp: 4.6, base: 1 }, { poly: ellipse(cx, cy, 19.5, 23), bevel: 1.6, amp: -0.6, base: 3.6 }, { polys: [ellipse(cx, cy, 18.2, 21.6), ellipse(cx, cy, 17.2, 20.6).reverse()], rule: 'evenodd', bevel: 0.6, amp: 0.7, base: 3.1 }, ...monogram(cx, cy, 0.235)] };
}

// ---------- Hoa thược dược giấy ----------
function dahlia() {
  const W = 170, H = 186, cx = 92, cy = 66, L = [];
  const rib = (a, b) => [spline([a, [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2], b], 20)];
  L.push(stem(spline([[90, 92], [80, 128], [58, 158], [26, 180]]), 4.2, 3.2, { base: 1 }));
  const bigLeaf = (pts, w) => {
    const line = spline(pts, 80), W2 = (t) => w * Math.sin(Math.PI * t ** 0.8) ** 0.8 * (1 + 0.05 * Math.sin(t * 60));
    const g = [line]; for (let i = 14; i < 70; i += 9) for (const s of [1, -1]) { const p = line[i], q = line[Math.min(79, i + 14)], t = [q[0] - p[0], q[1] - p[1]], l = Math.hypot(...t), k = W2(i / 80) * 0.42; g.push([p, [q[0] - (t[1] / l) * k * s, q[1] + (t[0] / l) * k * s]]); }
    return { poly: ribbon(line, W2), grooves: g, gw: 0.8, gd: 1.1, bevel: 9, amp: 4, base: 1.4 };
  };
  L.push(bigLeaf([[76, 134], [60, 116], [48, 98], [44, 74]], 25), bigLeaf([[70, 144], [98, 136], [126, 140], [152, 160]], 27), bigLeaf([[56, 160], [36, 152], [20, 138], [8, 116]], 20));
  let z = 1; let j = 0;
  for (const [r, n, l, w] of [[36, 19, 27, 17], [31, 18, 26, 16], [26, 17, 24, 15], [21, 15, 22, 14], [16, 13, 19.5, 12.5], [11.5, 11, 17, 11], [7, 9, 13.5, 9], [3, 7, 10, 7], [0.5, 5, 6.5, 5]]) {
    const ph = (j++ * 360) / n / 2 + j * 7;
    for (let i = 0; i < n; i++) {
      const a = ph + (i * 360) / n, c = [cx + Math.cos(rad(a)) * r * 0.9, cy + Math.sin(rad(a)) * r * 0.9];
      const tip = [c[0] + Math.cos(rad(a)) * l * 0.82, c[1] + Math.sin(rad(a)) * l * 0.82];
      const ca = Math.cos(rad(a)), sa = Math.sin(rad(a));
      L.push({ poly: petal(c, a, l, w, 0.12), bevel: w * 0.26, amp: 1.7, base: z, grooves: [[[c[0] + ca * l * 0.3, c[1] + sa * l * 0.3], tip]], gw: 0.7, gd: 0.45, cup: (x, y) => ((x - c[0]) * ca + (y - c[1]) * sa) * 0.16 });
    }
    z += 1.5;
  }
  return { W, H, L };
}

// ---------- Khung viền ren ----------
function lace(W, H) {
  const m = 11, r = 7.6, L = [], hole = 1.25;
  const nx = Math.round((W - 2 * m) / (r * 1.75)), ny = Math.round((H - 2 * m) / (r * 1.75));
  const sx = (W - 2 * m) / nx, sy = (H - 2 * m) / ny, P = [];
  for (let i = 0; i <= nx; i++) { P.push([m + i * sx, m, -90], [m + i * sx, H - m, 90]); }
  for (let i = 1; i < ny; i++) { P.push([m, m + i * sy, 180], [W - m, m + i * sy, 0]); }
  const inv = [];
  for (const [x, y, a] of P) {
    inv.push(ellipse(x, y, r, r, 40));
    L.push({ polys: [ellipse(x, y, r, r, 40)], bevel: 1.2, amp: 1, base: 0.8 });
  }
  for (const [x, y, a] of P) for (const d of [-62, -31, 0, 31, 62]) { const q = [x + Math.cos(rad(a + d)) * r * 0.7, y + Math.sin(rad(a + d)) * r * 0.7]; L.push({ poly: ellipse(q[0], q[1], hole, hole, 16), bevel: 0.6, amp: -0.9, base: 1 }); }
  const rect = (i) => [[i, i], [W - i, i], [W - i, H - i], [i, H - i]];
  L.push({ poly: rect(m - 0.5), bevel: 2.4, amp: 2, base: 1.6, flat: true });
  const beads = []; const bn = (n, f) => { for (let i = 0; i <= n; i++) beads.push(f(i / n)); };
  const b = m + 3.6; bn(Math.round((W - 2 * b) / 3), (t) => [b + t * (W - 2 * b), b]); bn(Math.round((W - 2 * b) / 3), (t) => [b + t * (W - 2 * b), H - b]); bn(Math.round((H - 2 * b) / 3), (t) => [b, b + t * (H - 2 * b)]); bn(Math.round((H - 2 * b) / 3), (t) => [W - b, b + t * (H - 2 * b)]);
  L.push({ polys: beads.map(([x, y]) => ellipse(x, y, 1.1, 1.1, 14)), bevel: 1.1, amp: 1.1, base: 3.4 });
  L.push({ poly: rect(m + 7), bevel: 1.2, amp: -1.3, base: 3.6, flat: true });
  for (const i of [m + 13, m + 15.5]) L.push({ polys: [rect(i), rect(i + 0.6).reverse()], rule: 'evenodd', bevel: 0.4, amp: -0.5, base: 2.3 });
  return { W, H, L };
}

// ---------- Nền giấy và rèm vải ----------
function noise(w, h, cells, seed) {
  let s = seed; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const g = Float32Array.from({ length: cells * cells }, R), o = new Float32Array(w * h), f = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x / w) * cells, v = (y / h) * cells, i = Math.floor(u), j = Math.floor(v), a = f(u - i), b = f(v - j), q = (m, n) => g[(n % cells) * cells + (m % cells)];
    o[y * w + x] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  }
  return o;
}
async function paper() {
  const n = 640, px = Buffer.alloc(n * n * 3), L = [[3, 0.5], [7, 0.3], [17, 0.16], [60, 0.1], [160, 0.1]].map(([c, a], i) => [noise(n, n, c, 11 + i * 37), a]);
  for (let i = 0; i < n * n; i++) { let v = 0; for (const [f, a] of L) v += (f[i] - 0.5) * a; const g = 246.5 + v * 15; px[i * 3] = g; px[i * 3 + 1] = g; px[i * 3 + 2] = g + 0.6; }
  await sharp(px, { raw: { width: n, height: n, channels: 3 } }).webp({ quality: 93, smartSubsample: true }).toFile(`${OUT}/paper.webp`);
}
async function curtain(name = 'curtain', w = 780, h = 1168, k1 = 1) {
  const px = Buffer.alloc(w * h * 3), z = new Float32Array(w * h);
  const N = noise(w, h, 5, 91), M = noise(w, h, 3, 17);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, u = x / w + (M[i] - 0.5) * 0.055 * (0.35 + y / h) + 0.012 * Math.sin(y / 260);
    const f = (k, p) => Math.abs(Math.sin(Math.PI * (u * k * k1 + p))) ** 0.8;
    z[i] = f(5.2, 0.1) * 30 + f(8.6, 0.43) * 14 + f(14.1, 0.2) * 3 + N[i] * 14;
  }
  const b = blur(z, w, h, 9, 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, gx = (b[y * w + Math.min(w - 1, x + 2)] - b[y * w + Math.max(0, x - 2)]) / 4;
    const v = Math.max(200, Math.min(254, 240 - gx * 26 + (b[i] - 36) * 0.4));
    px[i * 3] = v; px[i * 3 + 1] = v; px[i * 3 + 2] = v + 1;
  }
  await sharp(px, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: 78 }).toFile(`${OUT}/${name}.webp`);
}

const jobs = {
  'crown-top': () => relief({ W: 390, H: 198, layers: crown(), look: PLASTER, quality: 76, out: `${OUT}/crown-top.webp` }),
  'crown-bottom': () => relief({ W: 390, H: 198, layers: crown().map((l) => flipY(l, 198)), look: PLASTER, quality: 76, out: `${OUT}/crown-bottom.webp` }),
  'crown-faint': () => relief({ W: 390, H: 198, layers: crown(), look: EMBOSS, out: `${OUT}/crown-faint.webp`, quality: 74 }),
  oval: () => { const { W, H, L, hole } = ovalFrame(); return relief({ W, H, hole, layers: L, quality: 76, look: PLASTER, out: `${OUT}/oval.webp` }); },
  seal: () => { const { W, H, L } = seal(); return relief({ W, H, layers: L, S: 4, SS: 3, look: { ...PLASTER, lo: 108, mid: 196, hi: 250, shadow: 0.4, shBlur: 2, shOff: 1, spec: 34 }, out: `${OUT}/seal.webp` }); },
  dahlia: () => { const { W, H, L } = dahlia(); return relief({ W, H, layers: L, S: 4, look: PAPER, out: `${OUT}/dahlia.webp` }); },
  'lace-tall': () => { const { W, H, L } = lace(386, 316); return relief({ W, H, layers: L, look: PAPER, out: `${OUT}/lace-tall.webp` }); },
  'lace-wide': () => { const { W, H, L } = lace(386, 150); return relief({ W, H, layers: L, look: PAPER, out: `${OUT}/lace-wide.webp` }); },
  'lace-long': () => { const { W, H, L } = lace(740, 236); return relief({ W, H, S: 2.6, layers: L, look: PAPER, quality: 78, out: `${OUT}/lace-long.webp` }); },
  paper: () => paper(),
  curtain: () => curtain(),
  'curtain-wide': () => curtain('curtain-wide', 1800, 1125, 2.1),
};
const want = process.argv.slice(2);
for (const [name, fn] of Object.entries(jobs)) { if (want.length && !want.includes(name)) continue; const t = Date.now(); await fn(); console.log(name, `${((Date.now() - t) / 1000).toFixed(1)}s`); }
