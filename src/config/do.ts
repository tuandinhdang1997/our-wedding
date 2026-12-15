// =============================================================================
//  NỘI DUNG RIÊNG CỦA TRANG /do/ (bản đỏ rượu)
//  Tên, bố mẹ, ngày giờ, địa điểm, tài khoản, nhạc: sửa trong wedding.ts (dùng chung).
//  Ảnh tham chiếu theo tên file gốc. Ảnh "wide" phải có trong src/data/wide.json.
// =============================================================================

export const red = {
  strip: ['HIE02546', 'HIE02664'],
  hero: { photo: 'HIE02686' },
  where: { wide: 'HIE02424' },

  /** Lịch trong ngày cưới. Giờ để trống '' thì trên trang thật chỉ hiện tên mục. */
  timeline: [
    { icon: 'ic-camera', width: 71, time: '10:15', label: 'Đón khách' },
    { icon: 'ic-rings', width: 66, time: '11:00', label: 'Lễ thành hôn' },
    { icon: 'ic-plate', width: 83, time: '11:15', label: 'Khai tiệc' },
    { icon: 'ic-music', width: 59, time: '13:00', label: 'Âm nhạc' },
  ],
  embrace: 'HIE03871',

  /** Màu trang phục gợi ý cho khách. Để mảng rỗng [] thì ẩn phần này. */
  dressCode: ['#eae6d7', '#e5d79e', '#dcb4be', '#aec0d2'],

  stamp: 'HIE02874',
  /** Chín ảnh nhỏ bao quanh ảnh cô dâu, chú rể (4 trên, 2 hai bên, 3 dưới). */
  around: ['HAN09669', 'HIE03751', 'HAN00583', 'HIE03247', 'HAN00046', 'HIE03698', 'HAN09555', 'HIE02740', 'HAN00746'],
  bride: 'HIE02704',
  groom: 'HIE03109',

  gallery: ['HIE02342', 'HIE02512', 'HIE03025', 'HIE03253', 'HIE02874', 'HIE03072', 'HIE03558', 'HIE03510', 'HIE03729', 'HIE03875', 'HAN00422', 'HAN00888', 'HAN09538', 'HAN00707'],
  thanks: 'HIE03917',
};
