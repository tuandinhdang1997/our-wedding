# Thiệp cưới online — Đăng Tuấn & Khánh Linh

Web app thiệp cưới gồm: bìa thiệp có tên riêng từng khách, phần mở đầu, lời ngỏ, cô dâu chú rể, chuyện tình, đếm ngược, các lễ cưới (tự tính ngày âm lịch, chỉ đường, lưu vào lịch), album 68 ảnh chia hai chương, xác nhận tham dự, sổ lưu bút, hộp mừng cưới, lời cảm ơn và nhạc nền.

Ảnh và nhạc gốc nằm ở thư mục cha (`../Rose KLinh`, `../ĐĂNG TUẤN KHÁNH LINH 36 ẢNH AMORY`, `../Music`). App chỉ **đọc** chúng, không sửa.

---

## 1. Chạy trên máy

Cần Node.js **20.19** trở lên.

```bash
npm install
npm run dev
```

Mở http://localhost:5173. Ở chế độ này, các ô chưa có thông tin được **tô vàng** cho dễ thấy.

Thử link mời có tên khách: http://localhost:5173/?to=Anh+Nam+và+Gia+đình

### Ba bản giao diện

| Địa chỉ | Giao diện | Mã nguồn |
|---|---|---|
| `/` | Tông nâu vàng, bìa hai cánh cửa | `src/App.tsx`, `src/components/` |
| `/vow/` | Phù điêu trắng, khung oval, phong bì, tờ lịch | `src/vow/` |
| `/do/` | Đỏ rượu, phong bì mở ra, khung ren, hoa rum, ngọc trai | `src/do/` |

Tất cả dùng chung `src/config/wedding.ts` (tên, ngày giờ, địa điểm, tài khoản, nhạc). Ảnh và lời văn riêng của bản `/vow/` nằm trong `src/config/vow.ts`.

**Link riêng cho từng khách ở bản `/vow/`:** mở https://tuandinhdang1997.github.io/our-wedding/vow/#tao-link, dán danh sách tên rồi sao chép. Kiểu `?to=Anh+Nam` cũng dùng được.

Bản `/vow/` có hai bố cục: máy tính (từ 900px) tràn hết chiều ngang, điện thoại xếp dọc. Ảnh ngang cho máy tính được cắt từ ảnh gốc theo `src/data/wide.json`; sửa file đó rồi chạy `npm run images:wide`.

Hiệu ứng động: bồ câu cắp tà voan (`src/vow/doves/`, đổi nhịp hoặc tắt ở `doves.every` trong `src/config/vow.ts`) và cặp chibi cúi chào ở cuối trang (`src/vow/Chibi.tsx`, nhịp ở các keyframes `ch-*` trong `src/vow/vow.css`).

Bản `/do/`: bố cục theo đúng mẫu của JMII (một cột 420px, cả trên máy tính); nội dung riêng (giờ trong lịch trình, ảnh, màu trang phục) nằm trong `src/config/do.ts`. Hình trang trí và font lấy từ `../tai-nguyen`, là bộ hình của JMII Wedding; chủ dự án xác nhận đã được họ cho phép dùng. Chạy `npm run do:assets` để chuyển lại hình.

Hoa văn (khung, con dấu, hoa giấy, viền ren) được vẽ bằng mã trong `scripts/ornaments/`; chạy `npm run ornaments` để tạo lại.

## 2. Điền thông tin

Mọi nội dung nằm trong **một file duy nhất**: [`src/config/wedding.ts`](src/config/wedding.ts). Ô nào để trống `''` sẽ hiện thành `[CẦN ĐIỀN: …]` trên trang.

| Mục | Cần điền |
|---|---|
| `couple.groom` / `couple.bride` | `fullName` (họ tên đầy đủ), `title` (ví dụ "Trưởng nam", "Thứ nữ") |
| `families` | Tên bố, mẹ và địa chỉ tư gia của Nhà Trai và Nhà Gái |
| `events` | Mỗi lễ gồm `start` (ví dụ `'2026-12-27T10:00:00+07:00'`), `venue`, `address`, `mapUrl`. Lễ có `main: true` được dùng cho phần mở đầu và đếm ngược. Có thể thêm hoặc bớt lễ. |
| `story` | `date` và `text` cho 4 mốc; tiêu đề chỉ là gợi ý, sửa tuỳ ý |
| `gifts` | Ngân hàng, chủ tài khoản, số tài khoản. Mã QR có hai cách: điền `vietqrBankId` (ví dụ `vcb`, `tcb`, `mb`) để tự sinh qua VietQR, **hoặc** đặt ảnh QR vào `public/qr/` rồi ghi `qrImage: '/qr/ten-file.png'`. |
| `rsvp.endpoint` | URL Google Apps Script (xem mục 3) |
| `rsvp.deadline` | Hạn phản hồi (không bắt buộc) |

Ngày âm lịch, thứ trong tuần và link lưu vào lịch được **tính tự động** từ `start`. Không cần gõ tay.

## 3. Kết nối Google Sheet (xác nhận tham dự + sổ lưu bút)

1. Tạo một Google Sheet mới, ví dụ "Thiệp cưới Tuấn & Linh".
2. Vào **Tiện ích mở rộng → Apps Script**. Xoá code mẫu, dán toàn bộ nội dung [`docs/apps-script.gs`](docs/apps-script.gs), rồi bấm **Lưu**.
3. Bấm **Triển khai → Tùy chọn triển khai mới**:
   - Loại: **Ứng dụng web**
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
4. Cấp quyền khi Google hỏi, rồi sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`).
5. Dán URL đó vào `rsvp.endpoint` trong `src/config/wedding.ts`.

Khi có phản hồi, Google Sheet tự tạo hai trang tính:

- **XacNhan**: danh sách khách xác nhận tham dự.
- **LoiChuc**: lời chúc. **Tích ô "Duyệt"** thì lời chúc mới hiện trên trang. Lời chúc chưa duyệt sẽ không hiện công khai.

> Nếu sửa code Apps Script: **Triển khai → Quản lý các lần triển khai → ✏️ → Phiên bản: Mới**. Làm như vậy thì URL giữ nguyên.

## 4. Đưa lên mạng

**Đang dùng: GitHub Pages** — bản mới ở https://tuandinhdang1997.github.io/our-wedding/vow/, bản cũ ở https://tuandinhdang1997.github.io/our-wedding/

Sau khi sửa nội dung, chạy:

```bash
git add -A && git commit -m "Cập nhật nội dung" && git push   # lưu mã nguồn lên nhánh main
npm run deploy                                                 # build và đẩy lên nhánh gh-pages
```

Khoảng 1 phút sau trang sẽ cập nhật. Script `scripts/deploy.mjs` tự build với đường dẫn gốc `/our-wedding/`.

**Cách khác (không cần Git): Netlify Drop**

1. Chạy `npm run build`. Kết quả nằm trong thư mục `dist/`.
2. Kéo thả thư mục `dist` vào https://app.netlify.com/drop. Bạn sẽ nhận được một link dạng `https://ten-ngau-nhien.netlify.app`. Có thể đổi tên link trong phần cài đặt.

**Hoặc Vercel:** đưa thư mục `wedding-app` lên GitHub, rồi vào vercel.com → *Add New Project* → chọn repo. Vercel tự nhận đây là dự án Vite.

**Ảnh xem trước khi gửi link qua Zalo / Messenger:** sau khi có tên miền, ghi tên miền vào file `.env`:

```
VITE_SITE_URL=https://tuan-linh.netlify.app
```

Sau đó chạy `npm run build` và đưa lên lại. Trên Vercel, khai báo biến này trong *Settings → Environment Variables*.

## 5. Gửi thiệp cho khách

Thêm `?to=` cùng tên khách vào cuối link. Dấu cách viết bằng dấu `+`:

```
https://tuandinhdang1997.github.io/our-wedding/?to=Anh+Nam+và+Gia+đình
https://tuandinhdang1997.github.io/our-wedding/?to=Cô+Lan
```

Bìa thiệp sẽ hiện "Trân trọng kính mời *Anh Nam và Gia đình*". Nếu link không có `?to=`, bìa ghi "Quý khách".

## 6. Ảnh và nhạc

- `npm run images`: tạo lại ảnh web từ ảnh gốc (AVIF + WebP, các cỡ 480/960/1600, đã xoá EXIF/GPS) và file `src/data/photos.json`. Những ảnh đã tạo rồi sẽ được bỏ qua; thêm `-- --force` để làm lại tất cả.
- `npm run audio`: chép nhạc vào `public/music/` và nén về 128 kbps (cần `ffmpeg`).
- Sửa mô tả ảnh (alt text) trong `scripts/alt-text.json`, rồi chạy lại `npm run images`.

Ảnh dùng cho từng phần (tham chiếu theo tên file gốc):

| Phần | Ảnh | File |
|---|---|---|
| Bìa thiệp | HAN00422 | `src/components/Cover.tsx` |
| Mở đầu | HIE02424 | `src/components/Hero.tsx` |
| Lời ngỏ | HAN00888 | `src/components/Intro.tsx` |
| Chú rể / Cô dâu | HAN00791 / HAN00205 | `src/config/wedding.ts` |
| Chuyện tình | HAN00046, HAN00707, HIE02546, HIE03875 | `src/config/wedding.ts` |
| Đếm ngược | HIE02963 | `src/components/Countdown.tsx` |
| Sự kiện | HIE03871, HIE03970 | `src/components/Events.tsx` |
| Xác nhận | HAN09707 | `src/components/Rsvp.tsx` |
| Lời cảm ơn | HAN09669 | `src/components/ThankYou.tsx` |
| Album | Toàn bộ 32 ảnh Rose + 36 ảnh Amory | tự động |

**Về nhạc:** cả ba bài hát đều có bản quyền. Trang đã gắn thẻ `noindex` để Google không đưa lên kết quả tìm kiếm. Chỉ nên gửi link cho khách mời.

## 7. Cấu trúc

```
wedding-app/
├─ src/config/wedding.ts     ← THÔNG TIN CẦN ĐIỀN
├─ src/components/           các phần của trang
├─ src/lib/                  lịch âm, ngày giờ, gửi form, ảnh
├─ src/data/photos.json      danh sách ảnh (do script sinh ra)
├─ public/images/            ảnh web đã nén (27 MB, từ 1,1 GB ảnh gốc)
├─ public/music/             nhạc nền (11,7 MB)
├─ scripts/                  script xử lý ảnh và nhạc
└─ docs/apps-script.gs       code dán vào Google Apps Script
```
