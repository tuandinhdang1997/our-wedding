# Thiệp cưới nhà trai — Đăng Tuấn & Khánh Linh

Trang đang chạy: https://tuandinhdang1997.github.io/our-wedding/

Thiệp nhà gái là dự án riêng, nằm ở thư mục `../wedding-nha-gai` và repo `OurWedding-LinhDay`. Sửa bên này không ảnh hưởng bên kia.

Hai mẫu cũ vẫn mở được ở `/vow/` và `/nau/`. Chúng là bản build sẵn trong thư mục `ban-cu/`, không sửa nội dung được nữa; mã nguồn cũ nằm ở commit `9661bcf`.

## 1. Chạy trên máy

Cần Node.js 20.19 trở lên.

```bash
npm install
npm run dev
```

Khi chạy trên máy, ô nào chưa có thông tin sẽ được tô vàng. Trên trang thật, các ô đó tự ẩn.

## 2. Sửa nội dung

| Muốn sửa | File |
|---|---|
| Tên, bố mẹ, tên lễ, ngày giờ, địa điểm, tài khoản mừng cưới, nhạc | [`src/config/wedding.ts`](src/config/wedding.ts) |
| Timeline, lời Our story, ảnh, màu trang phục | [`src/config/do.ts`](src/config/do.ts) |

Ngày âm lịch, thứ trong tuần và đồng hồ đếm ngược được tính tự động từ `start`.

## 3. Đưa bản mới lên mạng

```bash
git add -A && git commit -m "Cập nhật nội dung" && git push   # lưu mã nguồn lên nhánh main
npm run deploy                                                 # build và đẩy lên nhánh gh-pages
```

Khoảng 1 phút sau trang sẽ cập nhật.

## 4. Gửi thiệp cho khách

Khách mở link sẽ thấy phong bì đóng ghi tên mình (không có tên thì ghi "Quý khách"), chạm vào để mở thiệp và nhạc bắt đầu phát. Phần này nằm ở `src/do/Cover.tsx`; muốn bỏ thì đặt `cover: false` trong `src/config/do.ts`.

Mở https://tuandinhdang1997.github.io/our-wedding/#tao-link, dán danh sách tên (mỗi người một dòng) rồi sao chép link riêng của từng khách. Thêm `?to=Anh+Nam` vào cuối link cũng được.

## 5. Xác nhận tham dự

Phản hồi gửi về Google Sheet dùng chung với thiệp nhà gái. Cột "Khách của" ghi kèm ngày lễ, ví dụ `Nhà Trai (17/01)`, để biết khách trả lời từ thiệp nhà trai. Trong tab **LoiChuc**, lời chúc chỉ hiện lên trang sau khi được tích ô "Duyệt"; lời chúc đã duyệt hiện trên cả hai thiệp.

Code của Google Apps Script: [`docs/apps-script.gs`](docs/apps-script.gs).

## 6. Ảnh, hình trang trí và nhạc

Ảnh và nhạc gốc nằm ở thư mục cha và chỉ được đọc, không bị sửa.

Album mở ra gồm hai chương: các trang album in trong `../tai-nguyen/Ảnh Chính thức/album 20x30` và `../tai-nguyen/Ảnh Chính thức/IN CD KHANH LINH` (giữ nguyên thiết kế), rồi tới ảnh lẻ. Khung ảnh trượt chỉ có 17 ảnh tiêu biểu, chọn ở `slider` trong `src/config/do.ts`. Phần ảnh lẻ trong album dùng 31 ảnh trong `../Rose KLinh` (bỏ HAN09669) và 28 ảnh cung điện trong `../tai-nguyen/Ảnh Chính thức/SỬA CHI TIẾT`. Ảnh ở các khung riêng (phong bì, Our story…) chọn trong `src/config/do.ts`; vị trí cắt gần nằm ở `scripts/photo-sources.mjs`. Hai ảnh tải từ Google Drive lưu ở `../tai-nguyen/Anh Drive`.

- `npm run images`: tạo lại ảnh web và `src/data/photos.json`. Ảnh đã tạo thì bỏ qua; đổi vị trí cắt thì thêm `-- --force`.
- `npm run images:wide`: cắt lại ảnh ngang theo `src/data/wide.json`.
- `npm run do:assets`: chuyển hình trang trí trong `../tai-nguyen` thành ảnh web.
- `npm run audio`: nén nhạc (cần `ffmpeg`).

Bố cục và bộ hình trang trí theo mẫu của JMII Wedding; chủ dự án xác nhận đã được họ cho phép dùng. Ba bài hát nền (A Thousand Years, Beauty and the Beast, So Close) đều có bản quyền, nên trang được gắn `noindex` và chỉ nên gửi link cho khách mời.
