/**
 * SL Packages enquiry endpoint.
 * 1. Create a Google Sheet and name the first sheet "Members".
 * 2. Add this script via Extensions > Apps Script.
 * 3. Deploy > New deployment > Web app. Execute as Me; access Anyone.
 * 4. Paste the deployment URL into SL_WEB_APP_URL in js/data.js.
 * 5. Re-deploy after changing this script.
 */
const SHEET_NAME = 'Members';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (payload.website) return output({ ok: true }); // honeypot
    const data = {
      name: clean(payload.name),
      mobile: clean(payload.mobile).replace(/[\s-]/g, ''),
      email: clean(payload.email),
      address: clean(payload.address),
      city: clean(payload.city),
      pin: clean(payload.pin),
      businessType: clean(payload.businessType),
      consent: payload.consent === true || payload.consent === 'true'
    };
    if (!data.name || !/^(?:\+?91)?[6-9]\d{9}$/.test(data.mobile) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
        data.address.length < 10 || !data.city || !/^\d{6}$/.test(data.pin) || !data.consent) {
      return output({ ok: false, message: 'Please check your details and try again.' });
    }
    lock.waitLock(10000);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) sheet.appendRow(['Timestamp','Name','Mobile','Email','Address','City','PIN','Business type']);
    sheet.appendRow([new Date(), data.name, data.mobile, data.email, data.address, data.city, data.pin, data.businessType].map(safeCell));
    return output({ ok: true, message: 'Thank you! We will contact you soon.' });
  } catch (err) {
    return output({ ok: false, message: 'We could not send this. Please try again or call 8921349696.' });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
function clean(value) { return String(value == null ? '' : value).trim().slice(0, 1500); }
function safeCell(value) {
  const s = String(value == null ? '' : value);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function output(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
}
