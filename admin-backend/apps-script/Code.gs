/**
 * ARK Shop — backend panelu admina (Google Apps Script Web App).
 *
 * Powiązany z arkuszem sklepu. Obsługuje odczyt/zapis do zakładek przez panel
 * w przeglądarce (koleżanka nie ma dostępu do konektora, więc idzie przez to API).
 *
 * Hasło NIE jest w kodzie — siedzi w Script Property `ADMIN_PASSWORD`
 * (Ustawienia projektu → Właściwości skryptu). Nigdy nie commitować hasła tutaj.
 *
 * Request z frontu: POST, Content-Type: text/plain (żeby uniknąć CORS preflight),
 * body = JSON string. Przykład:
 *   { "action": "createItem", "sheet": "Dinos", "password": "...", "item": {...} }
 */

// Dozwolone zakładki — dokładne nazwy jak w arkuszu (BLUEPRINTS/SERVICES wielkimi!).
var ALLOWED_SHEETS = ['Dinos', 'Weapons', 'Armor', 'Saddles', 'BLUEPRINTS', 'SERVICES'];

function doGet(e) {
  // Health check + odczyt listy (GET nie wymaga hasła — dane i tak są publiczne przez gviz).
  var action = e && e.parameter && e.parameter.action;
  if (action === 'listItems') {
    return jsonOut(handleList(e.parameter.sheet));
  }
  return jsonOut({ ok: true, service: 'ark-shop-admin', ts: new Date().toISOString() });
}

function doPost(e) {
  var body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return jsonOut({ ok: false, error: 'Niepoprawny JSON w body' });
  }

  var action = body.action;

  // login — tylko sprawdza hasło, nic nie zapisuje.
  if (action === 'login') {
    return jsonOut({ ok: checkPassword(body.password) });
  }

  // listItems działa bez hasła (dane publiczne), reszta wymaga hasła.
  if (action === 'listItems') {
    return jsonOut(handleList(body.sheet));
  }

  if (!checkPassword(body.password)) {
    return jsonOut({ ok: false, error: 'Błędne hasło' });
  }

  try {
    switch (action) {
      case 'createItem': return jsonOut(handleCreate(body.sheet, body.item));
      case 'updateItem': return jsonOut(handleUpdate(body.sheet, body.item));
      case 'deleteItem': return jsonOut(handleDelete(body.sheet, body.id));
      default:           return jsonOut({ ok: false, error: 'Nieznana akcja: ' + action });
    }
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

// ---------- Handlery ----------

function handleList(sheetName) {
  var sheet = getSheet(sheetName);
  var headers = getHeaders(sheet);
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return { ok: true, items: [], headers: headers };

  var values = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  var items = values
    .filter(function (row) { return String(row[0]).trim() !== '' || row.some(function (c) { return String(c).trim() !== ''; }); })
    .map(function (row) {
      var obj = {};
      headers.forEach(function (h, i) { obj[h] = row[i]; });
      return obj;
    });
  return { ok: true, items: items, headers: headers };
}

function handleCreate(sheetName, item) {
  var sheet = getSheet(sheetName);
  var headers = getHeaders(sheet);
  var id = Utilities.getUuid();
  item = item || {};
  item.id = id;

  var row = headers.map(function (h) { return item[h] !== undefined && item[h] !== null ? item[h] : ''; });
  sheet.appendRow(row);
  return { ok: true, id: id };
}

function handleUpdate(sheetName, item) {
  var sheet = getSheet(sheetName);
  var headers = getHeaders(sheet);
  var idCol = headers.indexOf('id');
  if (idCol === -1) return { ok: false, error: 'Brak kolumny id w zakładce ' + sheetName };
  if (!item || !item.id) return { ok: false, error: 'Brak id w danych do update' };

  var rowIndex = findRowById(sheet, idCol, item.id);
  if (rowIndex === -1) return { ok: false, error: 'Nie znaleziono wiersza o id ' + item.id };

  // Zbuduj cały wiersz z istniejących + nadpisanych wartości (zachowaj id).
  var existing = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
  var row = headers.map(function (h, i) {
    if (h === 'id') return item.id;
    return item[h] !== undefined ? item[h] : existing[i];
  });
  sheet.getRange(rowIndex, 1, 1, headers.length).setValues([row]);
  return { ok: true, id: item.id };
}

function handleDelete(sheetName, id) {
  var sheet = getSheet(sheetName);
  var headers = getHeaders(sheet);
  var idCol = headers.indexOf('id');
  if (idCol === -1) return { ok: false, error: 'Brak kolumny id w zakładce ' + sheetName };
  if (!id) return { ok: false, error: 'Brak id do usunięcia' };

  var rowIndex = findRowById(sheet, idCol, id);
  if (rowIndex === -1) return { ok: false, error: 'Nie znaleziono wiersza o id ' + id };

  sheet.deleteRow(rowIndex);
  return { ok: true, id: id };
}

// ---------- Helpery ----------

function checkPassword(pw) {
  var stored = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  return stored != null && pw != null && String(pw) === String(stored);
}

function getSheet(sheetName) {
  if (ALLOWED_SHEETS.indexOf(sheetName) === -1) {
    throw new Error('Niedozwolona zakładka: ' + sheetName);
  }
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) throw new Error('Nie znaleziono zakładki: ' + sheetName);
  return sheet;
}

function getHeaders(sheet) {
  var lastCol = sheet.getLastColumn();
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  // Przytnij trailing puste nagłówki.
  while (headers.length && String(headers[headers.length - 1]).trim() === '') headers.pop();
  return headers.map(function (h) { return String(h).trim(); });
}

function findRowById(sheet, idCol, id) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var ids = sheet.getRange(2, idCol + 1, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2; // +2: nagłówek + 1-index
  }
  return -1;
}

function jsonOut(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
