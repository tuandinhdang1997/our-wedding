// Cắt bản NGANG nét cao từ ảnh gốc (ảnh gốc đều là ảnh dọc) cho các khung rộng trên máy tính.
// Danh sách và vị trí cắt (% tính từ mép trên ảnh) nằm ở src/data/wide.json.
// Ảnh gốc chỉ được ĐỌC. Chạy: npm run images:wide
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(APP, '..');
const OUT = path.join(APP, 'public', 'images', 'wide');
const RATIO = 1.5;
const WIDTHS = [1440, 2400];

await fs.mkdir(OUT, { recursive: true });
const crops = JSON.parse(await fs.readFile(path.join(APP, 'src', 'data', 'wide.json'), 'utf8'));
const files = [];
for (const d of await fs.readdir(ROOT, { withFileTypes: true })) {
  if (!d.isDirectory() || !/amory|rose/i.test(d.name)) continue;
  for (const f of await fs.readdir(path.join(ROOT, d.name))) files.push(path.join(ROOT, d.name, f));
}

for (const [key, top] of Object.entries(crops)) {
  const src = files.find((f) => path.basename(f).toUpperCase().includes(key) && /\.jpe?g$/i.test(f));
  if (!src) throw new Error(`Không tìm thấy ảnh gốc ${key}`);
  const { data, info } = await sharp(src, { limitInputPixels: false }).rotate().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  const height = Math.round(info.width / RATIO);
  const y = Math.min(info.height - height, Math.round((info.height * top) / 100));
  const crop = await sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } })
    .extract({ left: 0, top: y, width: info.width, height })
    .raw()
    .toBuffer();
  for (const w of WIDTHS) {
    const im = sharp(crop, { raw: { width: info.width, height, channels: info.channels } }).resize({ width: w, withoutEnlargement: true });
    await im.clone().avif({ quality: 52, effort: 4 }).toFile(path.join(OUT, `${key}-${w}.avif`));
    await im.clone().webp({ quality: 76 }).toFile(path.join(OUT, `${key}-${w}.webp`));
  }
  console.log(key, `${info.width}×${height}`);
}
