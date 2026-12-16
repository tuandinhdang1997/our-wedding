// =============================================================================
//  THÔNG TIN THIỆP CƯỚI NHÀ TRAI. Thiệp nhà gái là dự án riêng (../wedding-nha-gai).
//  Lịch trong ngày, ảnh và lời Our story: sửa trong do.ts.
//
//  • Ô nào để chuỗi rỗng "" sẽ hiện thành  [CẦN ĐIỀN: …]  trên trang
//    (khi chạy `npm run dev` các ô này được tô vàng cho dễ thấy).
//  • Ngày giờ ghi theo giờ Việt Nam, dạng "2026-12-20T10:00:00+07:00".
//    Ngày âm lịch và thứ trong tuần được tính tự động, không cần gõ.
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
    },
    bride: {
      name: 'Khánh Linh',
      fullName: 'Nguyễn Thị Khánh Linh',
      title: '', // không dùng — để trống thì không hiện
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
      id: 'cuoi',
      title: 'Lễ Cưới',
      host: 'Trân trọng kính mời',
      // Giờ làm lễ. Khách được đón từ 10:15, xem timeline trong do.ts.
      start: '2027-01-17T11:00:00+07:00',
      durationHours: 4,
      venue: 'Trung tâm Tiệc cưới & Hội Nghị Mipec Palace - Tây Sơn',
      address: 'Tầng 3 · 229 phố Tây Sơn, phường Kim Liên, Hà Nội',
      mapUrl: 'https://www.google.com/maps/place/Trung+t%C3%A2m+Ti%E1%BB%87c+c%C6%B0%E1%BB%9Bi+%26+H%E1%BB%99i+Ngh%E1%BB%8B+Mipec+Palace+-+T%C3%A2y+S%C6%A1n/@21.0049986,105.8140782,2116m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3135ac8147919f77:0x10224af144ebb98e!8m2!3d21.0049789!4d105.824378!16s%2Fg%2F11c2kcpvwj?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D',
      main: true,
    },
  ] satisfies WeddingEvent[] as WeddingEvent[],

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

  /** Một bài thì lặp đi lặp lại; thêm bài thì phát lần lượt. */
  music: [
    { title: 'A Thousand Years', artist: 'Christina Perri', src: '/music/a-thousand-years.mp3' },
    { title: 'Beauty and the Beast', artist: 'Ariana Grande & John Legend', src: '/music/beauty-and-the-beast.mp3' },
    { title: 'So Close', artist: 'Jon McLaughlin — Enchanted', src: '/music/so-close.mp3' },
  ],
};

/** Hộp mừng cưới chỉ hiện khi có ít nhất một tài khoản đã điền số tài khoản hoặc ảnh QR. */
export const hasGifts = () => wedding.gifts.some((g) => g.accountNumber.trim() || g.qrImage.trim());

export const mainEvent = () => wedding.events.find((e) => e.main) ?? wedding.events[0];
