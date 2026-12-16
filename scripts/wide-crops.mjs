// Cắt bản NGANG nét cao từ ảnh gốc (ảnh gốc đều là ảnh dọc) cho các khung nằm ngang.
// Danh sách và vị trí cắt (% tính từ mép trên ảnh) nằm ở src/data/wide.json. Chạy: npm run images:wide
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { APP, open, photoSources } from './photo-sources.mjs';

const OUT = path.join(APP, 'public', 'images', 'ngang');
const RATIO = 1.5;
const WIDTHS = [1440, 2400];

await fs.mkdir(OUT, { recursive: true });
const crops = JSON.parse(await fs.readFile(path.join(APP, 'src', 'data', 'wide.json'), 'utf8'));
const all = await photoSources();

for (const [key, top] of Object.entries(crops)) {
  const p = all.find((x) => x.key === key);
  if (!p) throw new Error(`Không tìm thấy ảnh gốc ${key}`);
  const { data, info } = await (await open(sharp, p)).raw().toBuffer({ resolveWithObject: true });
  const raw = { width: info.width, height: info.height, channels: info.channels };
  const height = Math.round(info.width / RATIO);
  const y = Math.min(info.height - height, Math.round((info.height * top) / 100));
  for (const w of WIDTHS) {
    const im = sharp(data, { raw }).extract({ left: 0, top: y, width: info.width, height }).resize({ width: w, withoutEnlargement: true });
    await im.clone().avif({ quality: 52, effort: 4 }).toFile(path.join(OUT, `${key}-${w}.avif`));
    await im.clone().webp({ quality: 76 }).toFile(path.join(OUT, `${key}-${w}.webp`));
  }
  console.log(key, `${info.width}×${height}`);
}
