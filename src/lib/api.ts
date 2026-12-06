import { wedding } from '../config/wedding';

const endpoint = wedding.rsvp.endpoint.trim();
export const connected = endpoint.length > 0;

export type Wish = { name: string; message: string; time?: string };

/**
 * Gửi dữ liệu tới Google Apps Script. Body là chuỗi (Content-Type text/plain) để
 * trình duyệt không gửi preflight CORS — Apps Script không trả lời được preflight.
 */
export async function send(data: Record<string, unknown>) {
  if (!connected) throw new Error('not-connected');
  const res = await fetch(endpoint, { method: 'POST', body: JSON.stringify(data) });
  const json = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!res.ok || !json?.ok) throw new Error(json?.error ?? `HTTP ${res.status}`);
}

export async function loadWishes(): Promise<Wish[]> {
  if (!connected) return [];
  const res = await fetch(`${endpoint}?action=wishes`);
  const json = (await res.json()) as { wishes?: Wish[] };
  return Array.isArray(json.wishes) ? json.wishes.filter((w) => w && w.message) : [];
}
