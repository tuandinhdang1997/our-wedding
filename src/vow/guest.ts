// Link riêng cho từng khách: /vow/#k-<mã>. Mã là tên khách (UTF-8 → base64url) kèm 2 ký tự
// kiểm tra, nên link bị cắt cụt hay gõ sai sẽ hiện "Quý khách" thay vì một cái tên vô nghĩa.
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export const DEFAULT_GUEST = 'Quý khách';
const clean = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, 60);

function check(bytes: Uint8Array) {
  let h = 7;
  for (const b of bytes) h = (h * 31 + b) % 4093;
  return A[h % 64] + A[(h >> 6) % 64];
}

export function encodeGuest(name: string) {
  const bytes = new TextEncoder().encode(clean(name));
  const b64 = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return b64 + check(bytes);
}

export function decodeGuest(code: string): string | null {
  try {
    const body = code.slice(0, -2);
    const bytes = Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    if (!bytes.length || check(bytes) !== code.slice(-2)) return null;
    return clean(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) || null;
  } catch {
    return null;
  }
}

/** Nhận cả hai kiểu link: ?to=Anh+Nam và #k-<mã>. */
export function readGuest(): string | null {
  const to = clean(new URLSearchParams(location.search).get('to') ?? '');
  if (to) return to;
  const m = location.hash.match(/^#k-([\w-]+)$/);
  return m ? decodeGuest(m[1]) : null;
}

export const guestLink = (name: string) => `${location.origin}${location.pathname}#k-${encodeGuest(name)}`;
