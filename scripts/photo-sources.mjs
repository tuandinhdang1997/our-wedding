// Danh sách ảnh gốc của thiệp nhà trai. File gốc chỉ được ĐỌC, không bao giờ bị sửa.
//  • rose:  ../Rose KLinh, trừ các ảnh trong HIDDEN
//  • cung-dien: ../tai-nguyen/Ảnh Chính thức/SỬA CHI TIẾT, toàn bộ (ảnh HIE…, chụp ở cung điện)
//  • trang-1:   ../tai-nguyen/Ảnh Chính thức/album 20x30 (bìa + 10 trang album in, ảnh cung điện)
//  • trang-2:   ../tai-nguyen/Ảnh Chính thức/IN CD KHANH LINH (bìa + 12 trang album in, ảnh vườn hoa và studio)
//  • anh-phong: ../tai-nguyen/Ảnh Chính thức/IN CD KHANH LINH, hai ảnh để bàn và hai ảnh phóng
//  • khung: ảnh cho các khung riêng trên trang, không hiện trong album. box = [trái, trên, rộng, cao]
//           tính bằng % ảnh gốc, dùng để cắt gần lại cho rõ mặt trong khung nhỏ.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = path.resolve(APP, '..');

// Tên thư mục có dấu tiếng Việt: so khớp theo dạng chuẩn hoá NFC để không lệch NFC/NFD.
async function dir(...names) {
  let at = ROOT;
  for (const name of names) {
    const hit = (await fs.readdir(at)).find((e) => e.normalize('NFC') === name.normalize('NFC'));
    if (!hit) throw new Error(`Không tìm thấy thư mục ảnh gốc: ${path.join(at, name)}`);
    at = path.join(at, hit);
  }
  return at;
}

/** Ảnh cô dâu chú rể không muốn đưa lên thiệp. */
const HIDDEN = ['HAN09669'];

export async function photoSources() {
  const rose = await dir('Rose KLinh');
  const drive = await dir('tai-nguyen', 'Anh Drive');
  const official = await dir('tai-nguyen', 'Ảnh Chính thức', 'SỬA CHI TIẾT');
  const all = async (chapter, d) =>
    (await fs.readdir(d))
      .filter((f) => /\.jpe?g$/i.test(f))
      .sort()
      .map((f) => ({ key: f.replace(/\.[^.]+$/, '').toUpperCase(), chapter, src: path.join(d, f) }));
  // Trang album in: bìa trước, rồi theo số trang
  const book = async (chapter, name, cover) => {
    const d = await dir('tai-nguyen', 'Ảnh Chính thức', name);
    const files = (await fs.readdir(d)).filter((f) => /\d\d\.jpe?g$/i.test(f)).sort();
    return [cover, ...files].map((f, i) => ({ key: `${chapter}-${String(i).padStart(2, '0')}`.toUpperCase(), chapter, src: path.join(d, f) }));
  };
  const studio = await dir('tai-nguyen', 'Ảnh Chính thức', 'IN CD KHANH LINH');
  const prints = { 'PHONG-1': 'anh phong (1).jpg', 'PHONG-2': 'anh phong (2).jpg', 'BAN-1': 'anh ban (1).jpg', 'BAN-2': 'anh ban (2).jpg' };
  return [
    ...(await book('trang-1', 'album 20x30', 'BIA TAP CHI 20x30 docA.jpg')),
    ...(await all('cung-dien', official)),
    ...(await book('trang-2', 'IN CD KHANH LINH', 'bia-doi.jpg')),
    ...Object.entries(prints).map(([key, f]) => ({ key, chapter: 'anh-phong', src: path.join(studio, f) })),
    ...(await all('rose', rose)).filter((p) => !HIDDEN.includes(p.key)),
    ...[
      { key: 'PHONG-BI-1', src: path.join(rose, 'HAN00256.jpg'), box: [24, 20, 60, 50.6] },
      { key: 'PHONG-BI-2', src: path.join(rose, 'HAN00283.jpg'), box: [21, 23, 58, 49] },
      { key: 'GHE-DAI', src: path.join(drive, 'IMG_2719.JPG') },
      { key: 'CO-DAU', src: path.join(drive, 'IMG_2717.JPG'), box: [35, 34.5, 52, 40.8] },
      { key: 'CHU-RE-3997', src: path.join(official, 'HIE03997.jpg'), box: [24, 28.5, 50, 39.6] },
    ].map((p) => ({ ...p, chapter: 'khung' })),
  ];
}

/** Mở ảnh gốc đã xoay đúng chiều và cắt theo box (nếu có), màu sRGB. */
export async function open(sharp, p) {
  const im = sharp(p.src, { limitInputPixels: false });
  if (!p.box) return im.rotate().toColourspace('srgb');
  const m = await im.metadata();
  const [w, h] = (m.orientation ?? 1) >= 5 ? [m.height, m.width] : [m.width, m.height];
  const [x, y, bw, bh] = p.box;
  const px = (v, n) => Math.round((v * n) / 100);
  return im.rotate().extract({ left: px(x, w), top: px(y, h), width: px(bw, w), height: px(bh, h) }).toColourspace('srgb');
}
