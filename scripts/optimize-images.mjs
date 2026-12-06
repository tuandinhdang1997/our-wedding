// Nén ảnh cưới gốc thành ảnh web (AVIF + WebP, 3 kích thước) và sinh src/data/photos.json.
// Ảnh gốc chỉ được ĐỌC, không bao giờ bị sửa. Chạy: npm run images
import sharp from 'sharp';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(APP, '..');
const OUT = path.join(APP, 'public', 'images');
const WIDTHS = [480, 960, 1600];
const SETS = [
  { chapter: 'rose', dir: 'Rose KLinh', label: 'Chương I' },
  { chapter: 'amory', dir: 'ĐĂNG TUẤN KHÁNH LINH 36 ẢNH AMORY', label: 'Chương II' },
];
const FORCE = process.argv.includes('--force');

const altText = JSON.parse(await fs.readFile(path.join(APP, 'scripts', 'alt-text.json'), 'utf8'));

// Tên thư mục có dấu tiếng Việt: so khớp theo dạng chuẩn hoá NFC để không lệch NFC/NFD.
async function resolveDir(name) {
  const entries = await fs.readdir(ROOT);
  const hit = entries.find((e) => e.normalize('NFC') === name.normalize('NFC'));
  if (!hit) throw new Error(`Không tìm thấy thư mục ảnh gốc: ${name}`);
  return path.join(ROOT, hit);
}

async function processOne(src, chapter, id) {
  const dir = path.join(OUT, chapter);
  const targets = WIDTHS.flatMap((w) => ['avif', 'webp'].map((f) => path.join(dir, `${id}-${w}.${f}`)));
  const done = !FORCE && targets.every((t) => existsSync(t));

  let raw;
  let info;
  if (done) {
    // Đã có ảnh web: lấy kích thước và LQIP từ bản 480 cho nhanh.
    const small = path.join(dir, `${id}-480.webp`);
    const meta = await sharp(path.join(dir, `${id}-1600.webp`)).metadata();
    info = { width: meta.width, height: meta.height };
    raw = await sharp(small).resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
    return { width: info.width, height: info.height, lqip: raw };
  }

  // Giải mã ảnh gốc một lần, xoay theo EXIF, thu về 1600px (raw, không nén lại) rồi tạo các bản nhỏ hơn.
  const master = await sharp(src, { limitInputPixels: false })
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  raw = master.data;
  info = master.info;
  const input = () => sharp(raw, { raw: { width: info.width, height: info.height, channels: info.channels } });

  for (const w of WIDTHS) {
    const resized = w >= info.width ? input() : input().resize({ width: w });
    // sharp không ghi metadata (EXIF, GPS) nếu không gọi withMetadata().
    await resized.clone().avif({ quality: 50, effort: 4 }).toFile(path.join(dir, `${id}-${w}.avif`));
    await resized.clone().webp({ quality: 75 }).toFile(path.join(dir, `${id}-${w}.webp`));
  }
  const lqip = await input().resize({ width: 16 }).webp({ quality: 40 }).toBuffer();
  return { width: info.width, height: info.height, lqip };
}

async function pool(items, size, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await fn(items[i], i);
      }
    }),
  );
  return results;
}

const jobs = [];
for (const set of SETS) {
  const dir = await resolveDir(set.dir);
  const files = (await fs.readdir(dir)).filter((f) => /\.(jpe?g)$/i.test(f)).sort();
  await fs.mkdir(path.join(OUT, set.chapter), { recursive: true });
  files.forEach((file, i) => {
    const n = String(i + 1).padStart(2, '0');
    jobs.push({ src: path.join(dir, file), file, chapter: set.chapter, label: set.label, index: i + 1, id: `${set.chapter}-${n}` });
  });
}

console.log(`Xử lý ${jobs.length} ảnh…`);
const t0 = Date.now();
const photos = await pool(jobs, 3, async (job) => {
  const r = await processOne(job.src, job.chapter, job.id);
  const key = job.file.replace(/\.[^.]+$/, '').toUpperCase();
  console.log(`  ✓ ${job.id}  ←  ${job.file}`);
  return {
    id: job.id,
    original: key,
    chapter: job.chapter,
    index: job.index,
    width: r.width,
    height: r.height,
    lqip: `data:image/webp;base64,${r.lqip.toString('base64')}`,
    alt: altText[key] ?? `Ảnh cưới Tuấn & Linh — ${job.label}, ảnh ${job.index}`,
  };
});

await fs.writeFile(path.join(APP, 'src', 'data', 'photos.json'), JSON.stringify(photos, null, 1));

// Ảnh xem trước khi chia sẻ link (Zalo, Messenger, Facebook): 3 ảnh dọc ghép ngang, 1200×630.
const byKey = Object.fromEntries(photos.map((p) => [p.original, p]));
const OG = ['HAN00422', 'HIE02424', 'HAN09669'];
const gutter = 6;
const panelW = (1200 - gutter * 4) / 3;
const panelH = 630 - gutter * 2;
const panels = await Promise.all(
  OG.map((k) => {
    const p = byKey[k];
    return sharp(path.join(OUT, p.chapter, `${p.id}-960.webp`)).resize(panelW, panelH, { fit: 'cover', position: 'attention' }).toBuffer();
  }),
);
await sharp({ create: { width: 1200, height: 630, channels: 3, background: '#FAF6F0' } })
  .composite(panels.map((buf, i) => ({ input: buf, left: gutter + i * (panelW + gutter), top: gutter })))
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile(path.join(APP, 'public', 'og-image.jpg'));

console.log(`Xong ${photos.length} ảnh trong ${((Date.now() - t0) / 1000).toFixed(0)} giây.`);
