// =============================================================================
//  LỊCH TRONG NGÀY, ẢNH VÀ LỜI OUR STORY CỦA THIỆP NHÀ TRAI
//  Tên, bố mẹ, ngày giờ, địa điểm, tài khoản, nhạc: sửa trong wedding.ts.
//  Ảnh tham chiếu theo tên file gốc (HAN…: bộ Rose, HIE…: ảnh cung điện) hoặc tên khung trong scripts/photo-sources.mjs.
//  Ảnh "wide" (khung nằm ngang) phải có trong src/data/wide.json.
// =============================================================================

export const red = {
  /** Phong bì đóng trước khi vào thiệp, khách chạm để mở (và nhạc bắt đầu phát). Ghi false để bỏ. */
  cover: true,

  strip: ['PHONG-BI-1', 'PHONG-BI-2'],
  hero: { photo: 'HAN00871' },
  where: { photo: 'HAN00707' },

  /** Lịch trong ngày cưới. Giờ để trống '' thì trên trang thật chỉ hiện tên mục. */
  timeline: [
    { icon: 'ic-camera', width: 71, time: '10:15', label: 'Đón khách' },
    { icon: 'ic-rings', width: 66, time: '11:00', label: 'Lễ thành hôn' },
    { icon: 'ic-plate', width: 83, time: '11:15', label: 'Khai tiệc' },
    { icon: 'ic-music', width: 59, time: '13:00', label: 'Âm nhạc' },
  ],
  embrace: 'GHE-DAI',

  /** Màu trang phục gợi ý cho khách. Để mảng rỗng [] thì ẩn phần này. */
  dressCode: ['#eae6d7', '#e5d79e', '#dcb4be', '#aec0d2'],

  stamp: 'HIE02874',
  /** Đoạn văn dưới chữ "Our story". Xuống dòng bằng \n. */
  story:
    'Tình yêu của anh và em là một hành trình kỳ diệu, vượt qua bao thử thách để cùng nhau bước đến ngày trọng đại\n– đám cưới của chúng mình.\nĐám cưới này là lời cam kết chân thành, là sự bắt đầu của một chương mới – nơi chúng ta cùng vun đắp tổ ấm, cùng sẻ chia mọi vui buồn và cùng nắm tay nhau đi đến cuối con đường mang tên hạnh phúc.',
  bride: 'CO-DAU',
  groom: 'CHU-RE-3997',

  /** Khung ảnh trượt: ảnh tiêu biểu, hết Lâu đài rồi mới tới Hoa. Bấm vào ảnh đang hiện thì mở album đầy đủ. */
  slider: [
    // Lâu đài
    'HIE02342', 'HIE02424', 'HIE02512', 'HIE03871', 'HIE02546', 'HIE02874', 'HIE02963', 'HIE03510', 'HIE03710', 'HIE03805', 'HIE03751',
    // Hoa
    'HAN00238', 'HAN00422', 'HAN00303', 'HAN00568', 'HAN00583', 'HAN00871',
  ],
  thanks: 'HIE03510',
};
