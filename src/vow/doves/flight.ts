import { FEET, drawBird } from './bird';
import { Cloth, ClothView, NX } from './cloth';

const DT = 1 / 60;

/**
 * Cứ `every` giây lại có một đàn bồ câu cắp tà voan bay ngang màn hình, lượt sau ngược chiều lượt trước.
 * Giữa hai lượt không vẽ gì nên không tốn pin. Trả về hàm dừng.
 */
export function startDoves(root: HTMLElement, every: number, blocked: () => boolean) {
  const make = () => {
    const c = document.createElement('canvas');
    root.appendChild(c);
    return c;
  };
  const veil = make();
  const birds = make();
  let view: ClothView;
  try {
    view = new ClothView(veil);
  } catch {
    root.replaceChildren(); // máy không có WebGL: bỏ qua hiệu ứng
    return () => {};
  }
  const g = birds.getContext('2d')!;
  const cloth = new Cloth();

  let dir: 1 | -1 = 1;
  let raf = 0;
  let timer = 0;

  const fly = () => {
    const d = dir; // giữ chiều của lượt này, vì `dir` đổi ngay cho lượt sau
    const w = innerWidth;
    const h = innerHeight;
    const mobile = w < 900;
    const scale = mobile ? Math.max(0.62, w / 620) : Math.max(0.95, w / 1280);
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 2 : 1.5);
    for (const c of [veil, birds]) {
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
    }
    root.style.visibility = 'visible';

    // Mô phỏng ở tỉ lệ 1, luôn bay sang phải; khi vẽ mới phóng to và lật chiều
    const W = w / scale;
    const H = h / scale;
    const cols = [1, 9, 17, 25];
    const gap = (640 / (NX - 1)) * 8 * 0.93;
    const size = 1.12;
    const speed = (W + 1050) / (mobile ? 8 : 9.5);
    const y0 = H * (0.15 + Math.random() * 0.13);
    const seed = Math.random() * 10;
    const flock = cols.map((col, i) => ({ col, i, f: 12.4 + ((i * 7) % 5) * 0.5, ph: i * 1.9 + seed }));
    const pose = (b: (typeof flock)[number], t: number) => {
      const ph = b.ph + t * b.f;
      const x = -60 + speed * t - b.i * gap + 7 * Math.sin(t * 1.3 + b.i * 2);
      // Cả đàn lượn một đường cong nhẹ; mỗi con nhấp nhô theo nhịp cánh của nó
      const arc = (q: number) => 34 * Math.sin((q / W) * 4.2 + seed) + 10 * Math.sin(t * 1.9 + b.i * 1.7);
      const y = y0 + arc(x) + b.i * 7 - 3.2 * Math.sin(ph - 0.6);
      return { ph, x, y, tilt: -0.1 + (arc(x + 20) - arc(x - 20)) / 40 };
    };
    const pins = (t: number) =>
      flock.map((b): [number, number, number] => {
        const p = pose(b, t);
        return [b.col, p.x + FEET[0] * size, p.y + FEET[1] * size];
      });

    let t = -1.2; // chạy trước hơn 1 giây ngoài màn hình cho tà bung ra tự nhiên
    const first = pins(t)[0];
    cloth.reset(first[1], first[2], speed, DT);
    for (; t < 0; t += DT) cloth.step(DT, t + seed, pins(t));

    const end = (W + 60 + 640 + 120) / speed;
    let prev = performance.now();
    let acc = 0;
    const frame = (now: number) => {
      acc += Math.min(0.05, (now - prev) / 1000);
      prev = now;
      for (; acc >= DT; acc -= DT) {
        t += DT;
        cloth.step(DT, t + seed, pins(t));
      }
      if (t > end || blocked()) {
        view.clear();
        g.clearRect(0, 0, birds.width, birds.height);
        root.style.visibility = 'hidden';
        raf = 0;
        return;
      }
      view.draw(cloth, scale, d < 0 ? w : 0, w, h);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, birds.width, birds.height);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = flock.length - 1; i >= 0; i--) {
        const p = pose(flock[i], t);
        drawBird(g, d < 0 ? w - p.x * scale : p.x * scale, p.y * scale, size * scale, d, p.ph, p.tilt);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
  };

  const tick = () => {
    timer = window.setTimeout(tick, every * 1000);
    if (raf || document.hidden || blocked()) return;
    fly();
    dir = dir > 0 ? -1 : 1;
  };
  timer = window.setTimeout(tick, 2500);

  return () => {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    view.dispose();
    root.replaceChildren();
  };
}
