import type { WeddingEvent } from '../config/wedding';
import { canChiYear, solarToLunar } from './lunar';

const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export type VnDate = {
  dd: string;
  mm: string;
  yyyy: string;
  time: string;
  weekday: string;
  lunar: string;
};

/** Ngày giờ theo giờ Việt Nam, bất kể khách mở trang ở múi giờ nào. */
export function vnDate(iso: string): VnDate | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(d)
      .map((p) => [p.type, p.value]),
  );
  const day = Number(parts.day);
  const month = Number(parts.month);
  const year = Number(parts.year);
  // Thứ trong tuần tính từ ngày Việt Nam (UTC trưa để tránh lệch múi giờ).
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay()];
  const l = solarToLunar(day, month, year);
  const lunar = `Tức ngày ${String(l.day).padStart(2, '0')} tháng ${String(l.month).padStart(2, '0')}${l.leap ? ' (nhuận)' : ''} năm ${canChiYear(l.year)}`;
  return { dd: parts.day, mm: parts.month, yyyy: parts.year, time: `${parts.hour}:${parts.minute}`, weekday, lunar };
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

function range(ev: WeddingEvent) {
  const start = new Date(ev.start);
  const end = new Date(start.getTime() + ev.durationHours * 3_600_000);
  return { start, end };
}

const titleOf = (ev: WeddingEvent, couple: string) => `${ev.title} — ${couple}`;
const placeOf = (ev: WeddingEvent) => [ev.venue, ev.address].filter(Boolean).join(', ');

export function googleCalendarUrl(ev: WeddingEvent, couple: string) {
  const { start, end } = range(ev);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: titleOf(ev, couple),
    dates: `${stamp(start)}/${stamp(end)}`,
    details: `Trân trọng kính mời quý khách đến dự ${ev.title.toLowerCase()} của ${couple}.`,
    location: placeOf(ev),
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

const icsEscape = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export function downloadIcs(ev: WeddingEvent, couple: string) {
  const { start, end } = range(ev);
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Tuan & Linh//Thiep cuoi//VI',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${ev.id}-${stamp(start)}@thiep-cuoi`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${icsEscape(titleOf(ev, couple))}`,
    `LOCATION:${icsEscape(placeOf(ev))}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT3H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${icsEscape(ev.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${ev.id}.ics`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
