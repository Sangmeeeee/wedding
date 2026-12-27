// In a new private Google Sheet: Extensions > Apps Script, paste this code.
// Run setup() once from the editor, then deploy as a web app (execute as owner).
// Spreadsheet ID is saved only in the script's server-side properties.
const TAB = 'RSVP';
const HEADERS = ['응답 ID','최종 응답 시간','성함','하객 구분','참석 여부','참석 인원','식사 여부','개인정보 동의'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('스프레드시트의 확장 프로그램에서 Apps Script를 열어 주세요.');
  let sheet = ss.getSheetByName(TAB);
  if (!sheet) sheet = ss.insertSheet(TAB);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1,1,1,HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.getRange('B:B').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  } else if (sheet.getRange(1,1,1,HEADERS.length).getValues()[0].join('|') !== HEADERS.join('|')) {
    throw new Error('기존 RSVP 시트의 헤더가 다릅니다. 다른 시트 이름으로 변경해 주세요.');
  }
  PropertiesService.getScriptProperties().setProperty('SPREADSHEET_ID',ss.getId());
}

function doGet() {
  return resultPage_('참석 응답 전용 페이지입니다.', '청첩장으로 돌아가 참석 의사를 전달해 주세요.');
}

function doPost(e) {
  const p = e && e.parameter || {};
  const nonce = String(p.receipt_nonce || '');
  const id = String(p.response_id || '');
  const name = String(p.guest_name || '').trim();
  const side = String(p.side || '');
  const attendance = String(p.attendance || '');
  const count = attendance === '참석' ? Number(p.guest_count) : 0;
  const meal = attendance === '참석' ? String(p.meal || '') : '';
  const valid = e && e.contentLength <= 4096
    && !p.website && p.consent === 'yes'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
    && name.length >= 1 && name.length <= 30 && !/[\x00-\x1f\x7f]/.test(name)
    && ['신랑 측','신부 측'].includes(side)
    && ['참석','불참','미정'].includes(attendance)
    && (attendance !== '참석' || (Number.isInteger(count) && count >= 1 && count <= 30
       && ['예정','안 함','미정'].includes(meal)));
  if (!valid) return resultPage_('응답을 저장하지 못했습니다.', '입력 내용을 확인한 뒤 다시 제출해 주세요.', nonce, false);

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    if (!sheetId) throw new Error('setup required');
    const sheet = SpreadsheetApp.openById(sheetId).getSheetByName(TAB);
    if (!sheet) throw new Error('missing RSVP tab');
    const last = sheet.getLastRow();
    const existing = last > 1 ? sheet.getRange(2,1,last-1,1).createTextFinder(id).matchEntireCell(true).findNext() : null;
    // Treat guest-provided names strictly as text, not executable sheet formulas.
    const safeName = /^[=+@-]/.test(name) ? "'" + name : name;
    const row = [id,new Date(),safeName,side,attendance,count,meal,'동의'];
    sheet.getRange(existing ? existing.getRow() : last+1,1,1,row.length).setValues([row]);
    SpreadsheetApp.flush();
    return resultPage_('참석 응답이 접수되었습니다.', '소중한 마음을 전해 주셔서 감사합니다.', nonce, true);
  } catch (err) {
    // Never return guest data, spreadsheet identifiers or internal errors to visitors.
    return resultPage_('응답을 저장하지 못했습니다.', '잠시 후 다시 시도해 주세요.', nonce, false);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function resultPage_(title, detail, nonce, ok) {
  const embedded = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(nonce || ''));
  const receipt = embedded ? '<script>if(window.top!==window){window.top.postMessage(' + JSON.stringify({type:'wedding-rsvp-receipt',nonce:nonce,ok:ok===true}) + ',"https://sangmeeeee.github.io");}</' + 'script>' : '';
  const page = HtmlService.createHtmlOutput(
    '<!doctype html><html lang="ko"><head><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta charset="utf-8"><title>참석 응답</title><style>body{background:#f7f4ed;color:#262629;font:16px/1.8 sans-serif;text-align:center;padding:64px 25px}h1{font:400 24px/1.5 sans-serif;color:#89192d}p{max-width:300px;margin:0 auto}</style></head>' +
    '<body><h1>'+title+'</h1><p>'+detail+'</p>'+receipt+'</body></html>'
  );
  return embedded ? page.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL) : page;
}
