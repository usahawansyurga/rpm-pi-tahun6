// ============================================================
// e-RPM Pendidikan Islam — Google Apps Script Backend
// Versi: 2.0 (Google Sheets Storage)
// Arahan: Deploy sebagai Web App dengan akses "Anyone"
// ============================================================

const RECORDS_SHEET_NAME = 'Rekod';
const TOPICS_SHEET_NAME  = 'Tajuk';

// ------------------------------------------------------------
// CORS Helper — tambah header pada setiap respons
// ------------------------------------------------------------
function buildResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ------------------------------------------------------------
// doGet — baca rekod / tajuk
// ------------------------------------------------------------
function doGet(e) {
  try {
    const action = e.parameter.action;

    if (action === 'getRecords') return buildResponse(getRecords());
    if (action === 'getTopics')  return buildResponse(getTopics());

    return buildResponse({ error: 'Tindakan tidak dikenali' });
  } catch (err) {
    return buildResponse({ error: err.toString() });
  }
}

// ------------------------------------------------------------
// doPost — tulis / padam rekod, simpan tajuk
// Gunakan application/x-www-form-urlencoded (elak CORS preflight)
// ------------------------------------------------------------
function doPost(e) {
  try {
    const payload = JSON.parse(e.parameter.payload);
    const action  = payload.action;

    if (action === 'addRecord')    return buildResponse(addRecord(payload.record));
    if (action === 'deleteRecord') return buildResponse(deleteRecord(payload.id));
    if (action === 'saveTopics')   return buildResponse(saveTopics(payload.topics));

    return buildResponse({ error: 'Tindakan tidak dikenali' });
  } catch (err) {
    return buildResponse({ error: err.toString() });
  }
}

// ------------------------------------------------------------
// Utiliti — dapatkan sheet, buat jika tiada
// ------------------------------------------------------------
function getSheet(name) {
  const ss    = SpreadsheetApp.getActiveSpreadsheet();
  let   sheet = ss.getSheetByName(name);

  if (!sheet) {
    sheet = ss.insertSheet(name);
    const headerStyle = sheet.getRange(1, 1, 1, name === RECORDS_SHEET_NAME ? 8 : 2);
    headerStyle.setFontWeight('bold')
               .setBackground('#1B5E20')
               .setFontColor('#FFFFFF')
               .setHorizontalAlignment('center');

    if (name === RECORDS_SHEET_NAME) {
      sheet.appendRow(['id', 'studentName', 'className', 'module', 'topic', 'tp', 'date', 'notes']);
      sheet.setFrozenRows(1);
      sheet.setColumnWidths(1, 8, 160);
    } else {
      sheet.appendRow(['module', 'topics']);
      sheet.setFrozenRows(1);
    }
  }
  return sheet;
}

// ------------------------------------------------------------
// Baca semua rekod (terbaru dahulu)
// ------------------------------------------------------------
function getRecords() {
  const sheet   = getSheet(RECORDS_SHEET_NAME);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return { records: [] };

  const data    = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
  const records = data
    .filter(row => row[0] !== '' && row[0] !== null)
    .map(row => ({
      id          : row[0].toString(),
      studentName : row[1].toString(),
      className   : row[2].toString(),
      module      : row[3].toString(),
      topic       : row[4].toString(),
      tp          : parseInt(row[5]) || 1,
      date        : row[6] instanceof Date
                      ? Utilities.formatDate(row[6], Session.getScriptTimeZone(), 'yyyy-MM-dd')
                      : row[6].toString(),
      notes       : row[7] ? row[7].toString() : ''
    }))
    .reverse(); // terbaru dahulu

  return { records };
}

// ------------------------------------------------------------
// Tambah rekod baru
// ------------------------------------------------------------
function addRecord(record) {
  const sheet = getSheet(RECORDS_SHEET_NAME);
  sheet.appendRow([
    record.id,
    record.studentName,
    record.className,
    record.module,
    record.topic,
    record.tp,
    record.date,
    record.notes || ''
  ]);

  // Warna selang-seli untuk kebolehbacaan
  const lastRow = sheet.getLastRow();
  if (lastRow % 2 === 0) {
    sheet.getRange(lastRow, 1, 1, 8).setBackground('#F1F8E9');
  }

  return { success: true };
}

// ------------------------------------------------------------
// Padam rekod berdasarkan id
// ------------------------------------------------------------
function deleteRecord(id) {
  const sheet   = getSheet(RECORDS_SHEET_NAME);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return { error: 'Tiada rekod untuk dipadam' };

  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (ids[i][0].toString() === id.toString()) {
      sheet.deleteRow(i + 2);
      return { success: true };
    }
  }
  return { error: 'Rekod tidak dijumpai: ' + id };
}

// ------------------------------------------------------------
// Baca senarai tajuk mengikut modul
// ------------------------------------------------------------
function getTopics() {
  const sheet   = getSheet(TOPICS_SHEET_NAME);
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return { topics: {} };

  const data   = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
  const topics = {};
  data
    .filter(row => row[0] !== '')
    .forEach(row => {
      try {
        topics[row[0].toString()] = JSON.parse(row[1] || '[]');
      } catch (e) {
        topics[row[0].toString()] = [];
      }
    });

  return { topics };
}

// ------------------------------------------------------------
// Simpan semua tajuk (ganti semua, bukan tambah sahaja)
// ------------------------------------------------------------
function saveTopics(topics) {
  const sheet   = getSheet(TOPICS_SHEET_NAME);
  const lastRow = sheet.getLastRow();

  // Padam baris data lama (kekalkan header)
  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }

  Object.entries(topics).forEach(([module, topicList]) => {
    sheet.appendRow([module, JSON.stringify(topicList)]);
  });

  return { success: true };
}
