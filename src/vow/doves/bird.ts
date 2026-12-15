// Bồ câu trắng vẽ bằng canvas, nhìn ngang, đầu quay sang phải. Cánh dựng trong không gian 3 chiều
// (x: hướng bay, y: lên trên, z: về phía người xem) rồi chiếu xuống, nên vỗ lên xuống trông có khối.

type V3 = [number, number, number];
const add = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const unit = (a: V3): V3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Nhìn hơi từ trên xuống: phần gần người xem nằm thấp hơn trên màn hình. */
const proj = (v: V3): [number, number] => [v[0], -v[1] + v[2] * 0.34];

const LINE = 'rgba(104,112,130,.34)';
/** Chân chim (nơi cắp tà voan), tính từ tâm thân. */
export const FEET: [number, number] = [3, 14];

function feather(g: CanvasRenderingContext2D, a: [number, number], b: [number, number], w: number, fill: string) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * w;
  const ny = (dx / l) * w;
  g.beginPath();
  g.moveTo(a[0], a[1]);
  g.bezierCurveTo(a[0] + dx * 0.3 + nx, a[1] + dy * 0.3 + ny, a[0] + dx * 0.88 + nx, a[1] + dy * 0.88 + ny, b[0], b[1]);
  g.bezierCurveTo(a[0] + dx * 0.88 - nx, a[1] + dy * 0.88 - ny, a[0] + dx * 0.3 - nx, a[1] + dy * 0.3 - ny, a[0], a[1]);
  g.fillStyle = fill;
  g.fill();
  g.stroke();
}

function wing(g: CanvasRenderingContext2D, side: 1 | -1, phase: number) {
  const th1 = 0.3 + 0.95 * Math.sin(phase);
  const th2 = th1 + 0.62 * Math.sin(phase - 1.15); // đầu cánh vỗ trễ hơn gốc cánh
  const S: V3 = [8, 5, 3 * side];
  const out1 = unit([0.12, Math.sin(th1), side * Math.cos(th1)]);
  const out2 = unit([-0.34, Math.sin(th2), side * Math.cos(th2)]);
  const E = add(S, out1, 17);
  const T = add(E, out2, 21);
  const bone = (t: number) => (t < 0.45 ? mix(S, E, t / 0.45) : mix(E, T, (t - 0.45) / 0.55));
  const back: V3 = [-1, -0.04, 0];
  const far = side < 0;
  // Mặt dưới cánh tối hơn khi cánh giơ cao, mặt trên sáng khi cánh hạ
  const shade = Math.round((far ? 214 : 240) - 12 * Math.max(0, Math.sin(th1)));
  const tone = (d: number) => `rgb(${shade - d},${shade - d + 2},${shade - d + 7})`;
  g.lineWidth = 0.45;
  g.strokeStyle = LINE;
  const n = 15;
  for (let i = n - 1; i >= 0; i--) {
    const t = i / (n - 1);
    const a = bone(t * 0.93);
    const d = unit(mix(back, out2, t ** 1.7 * 0.94));
    const l = 21 + 15 * Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.62);
    feather(g, proj(a), proj(add(a, d, l)), 3.1, tone(6 + (i % 2) * 5));
  }
  for (let i = 10; i >= 0; i--) {
    const t = i / 10;
    const a = bone(t * 0.86);
    const d = unit(mix(back, out2, t ** 1.6 * 0.8));
    feather(g, proj(a), proj(add(a, d, 12 + 4 * t)), 2.9, tone(-6));
  }
  const [s, e, p] = [proj(S), proj(E), proj(add(E, out2, 18))];
  g.lineCap = g.lineJoin = 'round';
  for (const [lw, c] of [
    [5.4, LINE],
    [4.6, tone(-13)],
  ] as const) {
    g.lineWidth = lw;
    g.strokeStyle = c;
    g.beginPath();
    g.moveTo(...s);
    g.quadraticCurveTo(e[0], e[1], p[0], p[1]);
    g.stroke();
  }
}

/** phase: nhịp vỗ cánh (radian) · tilt: góc ngẩng của thân (radian). */
export function drawBird(g: CanvasRenderingContext2D, x: number, y: number, scale: number, dir: 1 | -1, phase: number, tilt: number) {
  g.save();
  g.translate(x, y);
  g.scale(dir * scale, scale);
  // Chân giữ nguyên chỗ cắp tà, thân xoay quanh đó
  g.strokeStyle = '#d59a8e';
  g.lineWidth = 1.5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-1, 7);
  g.lineTo(FEET[0] - 1, FEET[1]);
  g.moveTo(3, 7);
  g.lineTo(FEET[0] + 1.5, FEET[1]);
  g.stroke();
  g.rotate(tilt);

  wing(g, -1, phase);

  // Đuôi xoè
  g.lineWidth = 0.45;
  g.strokeStyle = LINE;
  for (const k of [3, -3, 2, -2, 1, -1, 0]) {
    const a = Math.PI + k * 0.12;
    feather(g, [-18, 2], [-18 + Math.cos(a) * 25, 2.5 - Math.sin(a) * 25], 2.9, k % 2 ? '#e3e6eb' : '#f1f3f5');
  }

  // Thân và đầu
  const body = g.createLinearGradient(0, -14, 0, 12);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.55, '#f5f6f8');
  body.addColorStop(1, '#bfc5cf');
  g.beginPath();
  g.moveTo(-25, 1);
  g.bezierCurveTo(-14, -8, 2, -10, 11, -11);
  g.bezierCurveTo(14, -17, 20, -20, 26, -17.5);
  g.bezierCurveTo(29.5, -16, 30.5, -13, 30, -10.5);
  g.bezierCurveTo(28, -5, 24, -4, 21.500, 0);
  g.bezierCurveTo(17, 8, 6, 11.5, -4, 9.5);
  g.bezierCurveTo(-14, 8, -20, 5, -25, 1);
  g.closePath();
  g.fillStyle = body;
  g.fill();
  g.lineWidth = 0.6;
  g.stroke();
  // Mỏ, mắt
  g.beginPath();
  g.moveTo(29.8, -14);
  g.quadraticCurveTo(34, -13.4, 36, -10.8);
  g.quadraticCurveTo(32.5, -10.6, 30, -10.8);
  g.closePath();
  g.fillStyle = '#dca79a';
  g.fill();
  g.beginPath();
  g.arc(25.2, -13.4, 1.25, 0, 7);
  g.fillStyle = '#2b2a2c';
  g.fill();

  wing(g, 1, phase);
  g.restore();
}
