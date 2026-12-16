// Chuyển bộ hình trong ../tai-nguyen/anh thành ảnh web cho thiệp. File gốc chỉ được ĐỌC.
// Chạy: npm run do:assets
import sharp from 'sharp';
import fs from 'node:fs/promises';
const SRC = new URL('../../tai-nguyen/anh/', import.meta.url);
const OUT = new URL('../public/do/', import.meta.url);
// tên mới: [đoạn đầu tên file gốc, bề rộng tối đa]
const MAP = {
  paper: ['thiep-thanh-dat-element_0033_1-', 900],
  'frame-top': ['vector-smart-object-20260823154006', 1000],
  'pearl-a': ['1-20260824185731', 900],
  'pearl-b': ['2-20260824185731', 600],
  'pearl-c': ['chatgpt-image-aug-25-2026-01_38_30', 620],
  pearl: ['w-20260824190930', 48],
  'env-back': ['elm_0001s_0006_pbi-', 1000],
  'env-front': ['elm_0001s_0003_pbi-tren', 1000],
  'env2-back': ['elm_0003_pbi-', 1100],
  'env2-front': ['elm_0000_pbi-tren', 1100],
  'env-closed': ['elm_0000s_0003_chatgpt', 900],
  oval: ['chatgpt-image-aug-23-2026-12_53_23', 1000],
  'lace-lily': ['elm_0001s_0004_chatgpt', 460],
  'flower-left': ['group-2-copy', 320],
  'flower-right': ['group-1-copy', 420],
  lily: ['fff-20260824182259', 700],
  seal: ['elm_0001s_0001_chatgpt', 220],
  'our-story': ['thiep-thanh-dat-element_0010_24', 760],
  stamp: ['elm_0000s_0002_', 950],
  'card-photo': ['elm_0002_92f911', 1000],
  'heart-pin': ['elm_0014_vector', 120],
  pin: ['untitled-dfww', 80],
  'pola-l': ['thiep-phuong-anh-element_0014', 620],
  'pola-r': ['thiep-phuong-anh-element_0015', 620],
  'ic-camera': ['element_0013_15', 260],
  'ic-rings': ['element_0012_16', 260],
  'ic-plate': ['element_0011_17', 260],
  'ic-music': ['element_0010_18', 260],
};
// Hình của phong bì đóng mở đầu: ../Tài Nguyên/da-tach/anh (các hình khác của phần này đã có ở trên)
const root = new URL('../../', import.meta.url);
const extra = (await fs.readdir(root)).find((f) => f.normalize('NFC') === 'Tài Nguyên');
const SRC2 = new URL(`${encodeURIComponent(extra)}/da-tach/anh/`, root);
const MAP2 = { 'cover-frame': ['elm_0016_vector', 1000], hand: ['fff-20250420034256', 183] };
let sum = 0;
for (const [dir, map] of [[SRC, MAP], [SRC2, MAP2]]) {
  const files = await fs.readdir(dir);
  for (const [name, [head, w]] of Object.entries(map)) {
    const f = files.filter((x) => x.startsWith(head));
    if (f.length !== 1) throw new Error(`${name}: tìm thấy ${f.length} file bắt đầu bằng "${head}"`);
    const input = await fs.readFile(new URL(encodeURIComponent(f[0]), dir));
    const r = await sharp(input).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82, alphaQuality: 88, effort: 6 }).toBuffer({ resolveWithObject: true });
    await fs.writeFile(new URL(`${name}.webp`, OUT), r.data);
    sum += r.data.length;
    console.log(name.padEnd(13), `${r.info.width}x${r.info.height}`, `${Math.round(r.data.length / 1024)} KB`);
  }
}
console.log('Tổng', Math.round(sum / 1024), 'KB');
