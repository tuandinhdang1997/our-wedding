import type { GiftAccount } from '../config/wedding';

/** Ảnh QR chuyển khoản: ảnh riêng nếu có, không thì sinh qua VietQR. */
export function qrUrl(g: GiftAccount) {
  if (g.qrImage) return g.qrImage;
  if (g.vietqrBankId && g.accountNumber) {
    const q = g.accountName ? `?accountName=${encodeURIComponent(g.accountName)}` : '';
    return `https://img.vietqr.io/image/${encodeURIComponent(g.vietqrBankId)}-${encodeURIComponent(g.accountNumber)}-qr_only.png${q}`;
  }
  return '';
}

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Trình duyệt trong Zalo/Messenger đôi khi chặn clipboard API
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
}
