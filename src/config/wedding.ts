// =============================================================================
//  THÔNG TIN THIỆP CƯỚI — chỉ cần sửa file này.
//
//  • Ô nào để chuỗi rỗng "" sẽ hiện thành  [CẦN ĐIỀN: …]  trên trang
//    (khi chạy `npm run dev` các ô này được tô vàng cho dễ thấy).
//  • Ngày giờ ghi theo giờ Việt Nam, dạng "2026-12-20T10:00:00+07:00".
//    Ngày âm lịch và thứ trong tuần được tính tự động, không cần gõ.
//  • Ảnh tham chiếu theo tên file gốc (ví dụ "HAN00791", "HIE02424").
// =============================================================================

export type WeddingEvent = {
  id: string;
  title: string;
  /** Dòng nhỏ dưới tiêu đề, ví dụ "Tại tư gia Nhà Gái" */
  host: string;
  /** "2026-12-20T10:00:00+07:00" */
  start: string;
  durationHours: number;
  venue: string;
  address: string;
  /** Link Google Maps (bấm "Chia sẻ" → "Sao chép đường liên kết") */
  mapUrl: string;
  /** Sự kiện dùng cho phần Hero và đếm ngược */
  main?: boolean;
  // Lễ đã qua (giờ bắt đầu + thời lượng < hiện tại) vẫn hiện trên thiệp, kèm nhãn "Đã diễn ra".
};

export type StoryItem = { photo: string; date: string; title: string; text: string };

export type GiftAccount = {
  label: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  /** Mã ngân hàng VietQR (vd "vcb", "tcb", "mb", "acb") — để tự sinh mã QR. Bỏ trống nếu dùng qrImage. */
  vietqrBankId: string;
  /** Hoặc đặt ảnh QR riêng vào thư mục public/qr/ rồi ghi "/qr/ten-file.png" */
  qrImage: string;
};

export const wedding = {
  couple: {
    groom: {
      name: 'Đăng Tuấn',
      fullName: 'Đinh Đăng Tuấn',
      title: '', // không dùng — để trống thì không hiện
      photo: 'HAN00791',
    },
    bride: {
      name: 'Khánh Linh',
      fullName: 'Nguyễn Thị Khánh Linh',
      title: '', // không dùng — để trống thì không hiện
      photo: 'HAN00205',
    },
    short: 'Tuấn & Linh',
  },

  // address để trống thì dòng "Tư gia" không hiện trên trang.
  families: [
    { side: 'Nhà Trai', father: 'Đinh Hữu Dũng', mother: 'Nguyễn Thị Thu Hương', address: '' },
    { side: 'Nhà Gái', father: 'Nguyễn Văn Nam', mother: 'Hồ Thị Hòa', address: '' },
  ],

  events: [
    {
      id: 'dam-ngo',
      title: 'Lễ Dạm Ngõ',
      host: 'Tại tư gia Nhà Gái',
      start: '2026-11-29T10:30:00+07:00',
      durationHours: 4,
      venue: 'Tư gia Nhà Gái',
      address: 'Quỳnh Lưu, Nghệ An',
      mapUrl: '', // không dùng
    },
    {
      id: 'an-hoi',
      title: 'Lễ Ăn Hỏi & Xin Dâu',
      host: 'Trân trọng kính mời',
      start: '2026-12-27T10:00:00+07:00',
      durationHours: 4,
      venue: 'Trung tâm Tổ chức Sự kiện Thành Lộc',
      address: 'Đường Phạm Văn Đồng, phường Hoàng Mai, Nghệ An',
      mapUrl: 'https://www.google.com/maps/place/Trung+t%C3%A2m+h%E1%BB%99i+ngh%E1%BB%8B+v%C3%A0+s%E1%BB%B1+ki%E1%BB%87n+Th%C3%A0nh+L%E1%BB%99c/@19.2580514,105.7162124,774m/data=!3m1!1e3!4m10!1m2!2m1!1zdHJ1bmcgdMOibSB04buVIGNo4bupYyBz4buxIGtp4buHbiB0aMOgbmggbOG7mWM!3m6!1s0x3137750c7021561f:0xd37d35f3c3dbcf8d!8m2!3d19.257471!4d105.7167571!15sCi90cnVuZyB0w6JtIHThu5UgY2jhu6ljIHPhu7Ega2nhu4duIHRow6BuaCBs4buZY1oxIi90cnVuZyB0w6JtIHThu5UgY2jhu6ljIHPhu7Ega2nhu4duIHRow6BuaCBs4buZY5IBCnJlc3RhdXJhbnSaAURDaTlEUVVsUlFVTnZaRU5vZEhsalJqbHZUMnhuTlU1WGRGRlZWa3BXVjBWYU5GZHJaSEJVUjFJMldqSTFUbHB1WXhBQuABAPoBBAgAEB0!16s%2Fg%2F11qld_4n06!5m1!1e1?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D',
    },
    {
      id: 'cuoi',
      title: 'Lễ Cưới',
      host: 'Trân trọng kính mời',
      start: '2027-01-17T11:00:00+07:00',
      durationHours: 4,
      venue: 'Trung tâm Tiệc cưới & Hội Nghị Mipec Palace - Tây Sơn',
      address: 'Tầng 3 · 229 phố Tây Sơn, phường Kim Liên, Hà Nội',
      mapUrl: 'https://www.google.com/maps/place/Trung+t%C3%A2m+Ti%E1%BB%87c+c%C6%B0%E1%BB%9Bi+%26+H%E1%BB%99i+Ngh%E1%BB%8B+Mipec+Palace+-+T%C3%A2y+S%C6%A1n/@21.0049986,105.8140782,2116m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3135ac8147919f77:0x10224af144ebb98e!8m2!3d21.0049789!4d105.824378!16s%2Fg%2F11c2kcpvwj?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D',
      main: true,
    },
  ] satisfies WeddingEvent[] as WeddingEvent[],

  // Câu chuyện tình yêu — Claude viết từ ý của cô dâu chú rể, sửa tuỳ ý.
  story: [
    { photo: 'HAN00046', date: 'Một mùa Trung thu', title: 'Lần đầu gặp gỡ', text: 'Buổi hẹn đầu tiên là một buổi xem phim ở Vincom Nguyễn Chí Thanh, cùng bó hồng 99 bông anh mang đến. Bộ phim hôm ấy có lẽ đã quên, nhưng nụ cười của em khi nhận bó hoa thì anh nhớ mãi.' },
    { photo: 'HAN00707', date: 'Từng ngày, từng mùa', title: 'Những ngày bên nhau', text: 'Có hôm em dỗi, có hôm em đòi quà, có hôm em quạo, rồi lại bắt anh đưa đi shopping. Anh chiều tất cả, vì hạnh phúc giản dị nhất là được ở bên em trong từng điều nhỏ bé ấy.' },
    { photo: 'HIE02546', date: '29 · 11 · 2026', title: 'Lời hứa trọn đời', text: 'Ngày hai gia đình ngồi lại bên nhau trong lễ dạm ngõ, lời hứa của hai đứa trở thành lời hứa trước cả hai bên nội ngoại. Từ đây, chúng mình không chỉ có nhau, mà còn có thêm một gia đình để thương.' },
    { photo: 'HIE03875', date: '17 · 01 · 2027', title: 'Về chung một nhà', text: 'Sau tất cả những mùa thương ấy, chúng mình chọn nắm tay nhau về chung một nhà. Phần đẹp nhất của câu chuyện, chúng mình mong được viết tiếp cùng lời chúc phúc của những người thân yêu.' },
  ] satisfies StoryItem[] as StoryItem[],

  gifts: [
    { label: 'Mừng cưới chú rể', bankName: '', accountName: '', accountNumber: '', vietqrBankId: '', qrImage: '' },
    { label: 'Mừng cưới cô dâu', bankName: '', accountName: '', accountNumber: '', vietqrBankId: '', qrImage: '' },
  ] satisfies GiftAccount[] as GiftAccount[],

  rsvp: {
    /** URL Web App của Google Apps Script (xem README, mục "Kết nối Google Sheet") */
    endpoint: 'https://script.google.com/macros/s/AKfycby2n2MMRy8IU2Ovph8pEbry5S3lbOdPpFWg6B5LrXjqnJoAxjdcCtgLRXT6-Y2zb_84VA/exec',
    /** Hạn phản hồi, ví dụ "15.12.2026". Bỏ trống thì không hiện dòng này. */
    deadline: '',
  },

  music: [
    { title: 'A Thousand Years', artist: 'Christina Perri', src: '/music/a-thousand-years.mp3' },
    { title: 'Beauty and the Beast', artist: 'Ariana Grande & John Legend', src: '/music/beauty-and-the-beast.mp3' },
    { title: 'So Close', artist: 'Jon McLaughlin — Enchanted', src: '/music/so-close.mp3' },
  ],
};

/** Hộp mừng cưới chỉ hiện khi có ít nhất một tài khoản đã điền số tài khoản hoặc ảnh QR. */
export const hasGifts = () => wedding.gifts.some((g) => g.accountNumber.trim() || g.qrImage.trim());

export const mainEvent = () => wedding.events.find((e) => e.main) ?? wedding.events[0];
