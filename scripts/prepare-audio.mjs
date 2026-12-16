// Chép nhạc từ ../Music sang public/music với tên ngắn gọn, nén về 128 kbps nếu file gốc nặng hơn.
// Cần ffmpeg + ffprobe trong PATH. File gốc chỉ được ĐỌC. Chạy: npm run audio
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(APP, '..', 'Music');
const OUT = path.join(APP, 'public', 'music');
const TRACKS = [
  { match: /thousand years/i, out: 'a-thousand-years.mp3' },
  { match: /beauty and the beast/i, out: 'beauty-and-the-beast.mp3' },
  { match: /so close/i, out: 'so-close.mp3' },
];

await fs.mkdir(OUT, { recursive: true });
const files = await fs.readdir(SRC);

for (const t of TRACKS) {
  const file = files.find((f) => t.match.test(f));
  if (!file) {
    console.warn(`! Không tìm thấy bài khớp ${t.match}`);
    continue;
  }
  const src = path.join(SRC, file);
  const dst = path.join(OUT, t.out);
  const bitrate = Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=bit_rate', '-of', 'default=nw=1:nk=1', src]).toString().trim(),
  );
  if (bitrate <= 140_000) {
    // Đã ở mức ~128 kbps: nén lại chỉ làm giảm chất lượng, nên chỉ bỏ metadata/ảnh bìa.
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-map', '0:a', '-c:a', 'copy', '-map_metadata', '-1', dst]);
  } else {
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-map', '0:a', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', dst]);
  }
  const { size } = await fs.stat(dst);
  console.log(`✓ ${t.out}  ${(size / 1048576).toFixed(1)} MB  ←  ${file}`);
}
