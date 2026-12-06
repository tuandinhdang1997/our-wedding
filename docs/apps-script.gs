/**
 * Google Apps Script cho thiệp cưới Tuấn & Linh.
 * Nhận "Xác nhận tham dự" và "Lời chúc" từ trang web, ghi vào Google Sheet.
 * Lời chúc chỉ hiện trên trang sau khi được tích ô "Duyệt".
 *
 * Cách cài đặt: xem README.md, mục 3.
 */

const SHEET_RSVP = 'XacNhan';
const SHEET_WISH = 'LoiChuc';
const RSVP_HEADERS = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Tham dự', 'Số người', 'Khách của', 'Lời nhắn'];
const WISH_HEADERS = ['Thời gian', 'Tên', 'Lời chúc', 'Duyệt'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // tránh ghi đè khi nhiều khách gửi cùng lúc
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (data.website) return json({ ok: true }); // bẫy spam

    const now = new Date();
    if (data.type === 'rsvp') {
      const name = clean(data.name, 80);
      if (!name) return json({ ok: false, error: 'missing-name' });
      const guests = Math.min(Math.max(Number(data.guests) || 1, 1), 10);
      const phone = clean(data.phone, 20);
      sheet(SHEET_RSVP, RSVP_HEADERS).appendRow([
        now,
        name,
        phone ? "'" + phone.replace(/^'/, '') : '', // giữ số 0 đầu
        clean(data.attending, 30),
        guests,
        clean(data.side, 20),
        clean(data.message, 500),
      ]);
      const msg = clean(data.message, 300);
      if (msg) addWish(now, name, msg);
    } else if (data.type === 'wish') {
      const name = clean(data.name, 60);
      const msg = clean(data.message, 300);
      if (!name || !msg) return json({ ok: false, error: 'missing-fields' });
      addWish(now, name, msg);
    } else {
      return json({ ok: false, error: 'unknown-type' });
    }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (!e || !e.parameter || e.parameter.action !== 'wishes') return json({ ok: true });
  const rows = sheet(SHEET_WISH, WISH_HEADERS).getDataRange().getValues().slice(1);
  const wishes = rows
    .filter((r) => r[3] === true)
    .reverse()
    .slice(0, 100)
    .map((r) => ({
      time: r[0] instanceof Date ? r[0].toISOString() : String(r[0]),
      name: String(r[1]).replace(/^'/, ''),
      message: String(r[2]).replace(/^'/, ''),
    }));
  return json({ ok: true, wishes });
}

function addWish(time, name, message) {
  const sh = sheet(SHEET_WISH, WISH_HEADERS);
  sh.appendRow([time, name, message, false]);
  sh.getRange(sh.getLastRow(), 4).insertCheckboxes(); // ô "Duyệt" — tích để hiện lên trang
}

function sheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sh;
}

/** Cắt khoảng trắng, giới hạn độ dài, và chặn chèn công thức (=, +, -, @) vào Google Sheet. */
function clean(value, max) {
  let s = String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
