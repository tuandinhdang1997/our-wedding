// =============================================================================
//  NỘI DUNG RIÊNG CỦA TRANG /vow/
//  Tên, bố mẹ, ngày giờ, địa điểm, số tài khoản, nhạc: sửa trong wedding.ts (dùng chung).
//  Ảnh tham chiếu theo tên file gốc, ví dụ "HIE02664".
// =============================================================================

export const vow = {
  /** Đàn bồ câu cắp tà voan bay ngang màn hình: cứ bao nhiêu giây một lượt. Ghi 0 để tắt. */
  doves: { every: 15 },

  cover: { photo: 'HAN09538', position: '50% 30%' },
  /** photo: ảnh dọc cho điện thoại · wide: ảnh ngang cho máy tính (thêm ảnh ngang mới: xem src/data/wide.json) */
  hero: { photo: 'HIE02664', wide: 'HIE02874', position: '50% 40%' },
  /** Chân dung hai bên thiệp mời, chỉ hiện trên máy tính. */
  portraits: { groom: 'HAN00770', bride: 'HAN00131' },

  where: { background: 'HIE03875', polaroid: 'HAN09669' },
  special: { photo: 'HAN00888', position: '50% 34%' },
  calendar: { photo: 'HIE03805' },

  /** Màu trang phục gợi ý cho khách. Để mảng rỗng [] thì ẩn phần này. */
  dressCode: {
    name: 'Neutral tones',
    colors: ['#f8eedb', '#e2d3bb', '#cdb18a', '#b08a62', '#8d6a50', '#5d483c', '#2b2623'],
  },

  story: {
    photos: ['HAN00707', 'HAN00583', 'HAN00046'],
    text: [
      'Bắt đầu từ một buổi xem phim ở Vincom Nguyễn Chí Thanh và một bó hồng 99 bông. Rồi những hôm dỗi hờn, những lần đòi quà, những buổi shopping không hẹn trước — tất cả đều thành kỷ niệm đáng nhớ nhất.',
      'Giờ chúng mình nắm tay nhau về chung một nhà. Thật vui nếu có bạn ở bên trong ngày đặc biệt ấy.',
    ],
  },

  golden: {
    text: 'Vệt nắng cuối ngày qua ô cửa kính, tà voan bay và bàn tay nắm chặt. Chúng mình giữ lại tất cả ở đây, để mỗi lần mở ra đều thấy ấm như hôm ấy.',
    wide: { mobile: 'HIE02874', desktop: 'HIE02963' },
    left: 'HIE03025',
    rightTop: 'HIE02546',
    rightBottom: 'HIE03871',
    tall: 'HIE02424',
    pair: ['HIE03751', 'HIE03247'],
  },

  bloom: {
    title: 'In full bloom',
    sub: 'Giữa một vườn hoa',
    wide: 'HAN00568',
    pair: ['HAN00256', 'HAN00818'],
    single: 'HAN00890',
    /** Hai ảnh thêm, chỉ hiện trên máy tính. */
    extra: 'HAN00303',
    extraWide: 'HAN00746',
  },

  /** Ba hàng ảnh tự chạy ở phần "Our moments". */
  reels: [
    ['HAN00422', 'HIE02342', 'HAN00131', 'HIE03510', 'HAN00722', 'HIE02686', 'HAN00205', 'HIE03253', 'HAN00895'],
    ['HIE02963', 'HAN00303', 'HIE03558', 'HAN09555', 'HIE02740', 'HAN00534', 'HIE03729', 'HAN00746', 'HIE03072'],
    ['HAN09983', 'HIE02512', 'HAN00192', 'HIE03698', 'HAN00871', 'HIE03087', 'HAN09707', 'HIE02704', 'HAN00283'],
  ],

  /** Ảnh cạnh form xác nhận, chỉ hiện trên máy tính. */
  rsvp: { photo: 'HAN09707' },

  thanks: { photo: 'HIE03917', position: '50% 78%' },
};
