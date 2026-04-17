const CONFIG = {
  incomingSheet: "Incoming",
  operationsSheet: "Operations",
  logSheet: "Sync Log",
  header: ["external_id", "customer", "amount", "status", "submitted_at", "synced_at"],
};

function syncIncomingRows() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const incoming = mustGetSheet_(spreadsheet, CONFIG.incomingSheet);
  const operations = mustGetSheet_(spreadsheet, CONFIG.operationsSheet);

  ensureHeader_(operations, CONFIG.header);

  const incomingValues = incoming.getDataRange().getValues();
  if (incomingValues.length < 2) {
    appendLog("info", "No incoming rows to sync.", { imported: 0 });
    return { imported: 0, skipped: 0 };
  }

  const incomingHeader = incomingValues[0].map(String);
  const rows = incomingValues.slice(1);
  const idIndex = incomingHeader.indexOf("external_id");

  if (idIndex === -1) {
    throw new Error("Incoming sheet must include an external_id column.");
  }

  const existingIds = getExistingIds_(operations);
  const now = new Date();
  const output = [];
  let skipped = 0;

  rows.forEach((row) => {
    const externalId = String(row[idIndex] || "").trim();
    if (!externalId || existingIds.has(externalId)) {
      skipped += 1;
      return;
    }

    output.push([
      externalId,
      pick_(row, incomingHeader, "customer"),
      Number(pick_(row, incomingHeader, "amount") || 0),
      normalizeStatus(pick_(row, incomingHeader, "status")),
      normalizeDate_(pick_(row, incomingHeader, "submitted_at")),
      now,
    ]);
    existingIds.add(externalId);
  });

  if (output.length > 0) {
    operations.getRange(operations.getLastRow() + 1, 1, output.length, output[0].length).setValues(output);
  }

  appendLog("info", "Sync completed.", { imported: output.length, skipped });
  return { imported: output.length, skipped };
}

function normalizeStatus(value) {
  const raw = String(value || "").trim().toLowerCase();
  if (["done", "complete", "completed", "paid"].includes(raw)) return "completed";
  if (["blocked", "error", "failed"].includes(raw)) return "blocked";
  if (["new", "open", "pending", ""].includes(raw)) return "pending";
  return raw.replace(/\s+/g, "-");
}

function appendLog(level, message, meta) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const log = spreadsheet.getSheetByName(CONFIG.logSheet) || spreadsheet.insertSheet(CONFIG.logSheet);
  if (log.getLastRow() === 0) {
    log.appendRow(["timestamp", "level", "message", "meta_json"]);
  }
  log.appendRow([new Date(), level, message, JSON.stringify(meta || {})]);
}

function mustGetSheet_(spreadsheet, name) {
  const sheet = spreadsheet.getSheetByName(name);
  if (!sheet) throw new Error(`Missing sheet: ${name}`);
  return sheet;
}

function ensureHeader_(sheet, header) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(header);
    return;
  }

  const current = sheet.getRange(1, 1, 1, header.length).getValues()[0].map(String);
  const mismatch = header.some((value, index) => current[index] !== value);
  if (mismatch) {
    throw new Error(`Operations header mismatch. Expected: ${header.join(", ")}`);
  }
}

function getExistingIds_(sheet) {
  if (sheet.getLastRow() < 2) return new Set();
  return new Set(
    sheet
      .getRange(2, 1, sheet.getLastRow() - 1, 1)
      .getValues()
      .flat()
      .map((value) => String(value || "").trim())
      .filter(Boolean)
  );
}

function pick_(row, header, key) {
  const index = header.indexOf(key);
  return index === -1 ? "" : row[index];
}

function normalizeDate_(value) {
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed;
}
