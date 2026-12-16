// Nén ảnh gốc thành ảnh web (AVIF + WebP, 3 kích thước), sinh src/data/photos.json và ảnh xem trước.
// Chạy: npm run images   (thêm -- --force để làm lại tất cả)
import sharp from 'sharp';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { APP, open, photoSources } from './photo-sources.mjs';

const OUT = path.join(APP, 'public', 'images');
// Trang album in có thêm bản 2400 để phóng to vẫn đọc được chữ nhỏ.
const sizes = (p) => (p.chapter.startsWith('trang') ? [480, 960, 1600, 2400] : [480, 960, 1600]);
const FORCE = process.argv.includes('--force');
const alt = JSON.parse(await fs.readFile(path.join(APP, 'scripts', 'alt-text.json'), 'utf8'));

async function processOne(p, id) {
  const dir = path.join(OUT, p.chapter);
  const file = (w, f) => path.join(dir, `${id}-${w}.${f}`);
  const WIDTHS = sizes(p);
  const max = WIDTHS.at(-1);
  let im;
  if (!FORCE && WIDTHS.every((w) => ['avif', 'webp'].every((f) => existsSync(file(w, f))))) {
    const { width, height } = await sharp(file(max, 'webp')).metadata();
    const lqip = await sharp(file(480, 'webp')).resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
    return { width, height, lqip };
  }
  await fs.mkdir(dir, { recursive: true });
  // Giải mã ảnh gốc một lần, thu về cỡ lớn nhất (raw, không nén lại) rồi tạo các bản nhỏ hơn.
  const { data, info } = await (await open(sharp, p)).resize({ width: max, withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true });
  const input = () => sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } });
  for (const w of WIDTHS) {
    im = w >= info.width ? input() : input().resize({ width: w });
    // sharp không ghi metadata (EXIF, GPS) nếu không gọi withMetadata().
    await im.clone().avif({ quality: 50, effort: 4 }).toFile(file(w, 'avif'));
    await im.clone().webp({ quality: 75 }).toFile(file(w, 'webp'));
  }
  return { width: info.width, height: info.height, lqip: await input().resize({ width: 16 }).webp({ quality: 40 }).toBuffer() };
}

const jobs = await photoSources();
const photos = new Array(jobs.length);
const t0 = Date.now();
let next = 0;
console.log(`Xử lý ${jobs.length} ảnh…`);
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (next < jobs.length) {
      const i = next++;
      const p = jobs[i];
      const id = p.key.toLowerCase();
      const r = await processOne(p, id);
      photos[i] = { id, original: p.key, chapter: p.chapter, width: r.width, height: r.height, lqip: `data:image/webp;base64,${r.lqip.toString('base64')}`, alt: alt[p.key] ?? 'Ảnh cưới Khánh Linh & Đăng Tuấn' };
    }
  }),
);
await fs.writeFile(path.join(APP, 'src', 'data', 'photos.json'), JSON.stringify(photos, null, 1));

// Ảnh xem trước khi chia sẻ link (Zalo, Messenger, Facebook): 3 ảnh dọc ghép ngang, 1200×630.
const OG = ['HAN00422', 'HIE02424', 'HAN00871'];
const gutter = 6;
const panelW = (1200 - gutter * 4) / 3;
const panels = await Promise.all(
  OG.map((k) => {
    const p = photos.find((x) => x.original === k);
    return sharp(path.join(OUT, p.chapter, `${p.id}-960.webp`)).resize(panelW, 630 - gutter * 2, { fit: 'cover', position: 'attention' }).toBuffer();
  }),
);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#FAF6F0' } })
  .composite(panels.map((buf, i) => ({ input: buf, left: gutter + i * (panelW + gutter), top: gutter })))
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile(path.join(APP, 'public', 'og-image.jpg'));
console.log(`Xong ${photos.length} ảnh trong ${((Date.now() - t0) / 1000).toFixed(0)} giây.`);
