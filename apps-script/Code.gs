/**
 * Feedback Wall backend (Google Apps Script, bound to the Google Sheet).
 *
 *   doPost  receives form submissions from feedback.html and appends a row.
 *   doGet   returns approved, publishable rows to index.html (public data only).
 *
 * Optional Script Properties (Project Settings > Script Properties):
 *   NOTIFY_EMAIL      where new-submission alerts go. Defaults to the script owner.
 *   ALLOWED_PROGRAMS  comma-separated program ids, e.g. "playwright,mentorship,youtube".
 *
 * Run `setup` once from the editor to create the header row and checkboxes.
 */

var SHEET_NAME = 'Responses';
var HEADERS = [
  'id', 'timestamp', 'program', 'edition', 'name', 'role', 'linkedin', 'rating', 'text', 'lang',
  'consent', 'likedMost', 'improve', 'approved', 'featured',
];
var CONSENTS = ['named', 'anonymous', 'private'];
var LIMITS = { text: 2000, name: 80, role: 120, linkedin: 300, answer: 1500, id: 60 };

function setup() {
  var sheet = getSheet_();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  var rule = SpreadsheetApp.newDataValidation().requireCheckbox().build();
  var approvedCol = HEADERS.indexOf('approved') + 1;
  sheet.getRange(2, approvedCol, sheet.getMaxRows() - 1, 2).setDataValidation(rule);
  sheet.getRange(2, HEADERS.indexOf('text') + 1, sheet.getMaxRows() - 1, 1).setWrap(true);
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Honeypot: bots fill every field. Pretend success so they don't retry.
    if (body.website) return json_({ ok: true });

    var props = PropertiesService.getScriptProperties();
    var entry = validate_(body, props.getProperty('ALLOWED_PROGRAMS'));
    if (entry.error) return json_({ ok: false, error: entry.error });

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      var row = HEADERS.map(function (key) {
        if (key === 'approved' || key === 'featured') return false;
        return entry[key] == null ? '' : entry[key];
      });
      var sheet = getSheet_();
      sheet.appendRow(row);
      var last = sheet.getLastRow();
      sheet.getRange(last, HEADERS.indexOf('approved') + 1, 1, 2).insertCheckboxes();
    } finally {
      lock.releaseLock();
    }

    notify_(entry, props.getProperty('NOTIFY_EMAIL'));
    return json_({ ok: true, id: entry.id });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  }
}

function doGet() {
  var values = getSheet_().getDataRange().getValues();
  var header = values.shift() || [];
  var col = {};
  header.forEach(function (name, i) { col[name] = i; });

  var feedbacks = values
    .filter(function (r) { return r[col.approved] === true && r[col.consent] !== 'private' && r[col.id]; })
    .map(function (r) {
      var anonymous = r[col.consent] === 'anonymous';
      // Private answers (likedMost / improve) are never included.
      return {
        id: String(r[col.id]),
        timestamp: r[col.timestamp] instanceof Date ? r[col.timestamp].toISOString() : String(r[col.timestamp]),
        program: String(r[col.program]),
        edition: r[col.edition] ? String(r[col.edition]) : null,
        name: anonymous ? null : unescapeCell_(r[col.name]) || null,
        role: anonymous ? null : unescapeCell_(r[col.role]) || null,
        linkedin: anonymous ? null : String(r[col.linkedin] || '') || null,
        rating: Number(r[col.rating]),
        text: unescapeCell_(r[col.text]),
        lang: r[col.lang] === 'ar' ? 'ar' : 'en',
        consent: anonymous ? 'anonymous' : 'named',
        featured: r[col.featured] === true,
      };
    });

  return json_({ ok: true, feedbacks: feedbacks });
}

function validate_(body, allowedPrograms) {
  var program = clean_(body.program, 40);
  var allowed = allowedPrograms ? allowedPrograms.split(',').map(function (s) { return s.trim(); }) : null;
  if (!program || !/^[a-z0-9-]+$/.test(program) || (allowed && allowed.indexOf(program) === -1)) return { error: 'program' };

  var rating = Math.round(Number(body.rating));
  if (!(rating >= 1 && rating <= 5)) return { error: 'rating' };

  var text = clean_(body.text, LIMITS.text);
  if (!text || text.length < 10) return { error: 'text' };

  var consent = CONSENTS.indexOf(body.consent) === -1 ? 'named' : body.consent;
  var name = clean_(body.name, LIMITS.name);
  if (consent === 'named' && !name) return { error: 'name' };

  var linkedin = clean_(body.linkedin, LIMITS.linkedin);
  if (!/^https:\/\/([a-z0-9-]+\.)*linkedin\.com\//i.test(linkedin)) return { error: 'linkedin' };

  var edition = clean_(body.edition, 60);
  if (edition && !/^[a-z0-9-]+$/.test(edition)) edition = '';

  return {
    // "fb" prefix keeps Sheets from reading an all-digit id as a number.
    id: 'fb' + Utilities.getUuid().replace(/-/g, '').slice(0, 10),
    timestamp: new Date(),
    program: program,
    edition: edition,
    name: escapeCell_(name),
    role: escapeCell_(clean_(body.role, LIMITS.role)),
    linkedin: linkedin,
    rating: rating,
    text: escapeCell_(text),
    lang: body.lang === 'ar' ? 'ar' : 'en',
    consent: consent,
    likedMost: escapeCell_(clean_(body.likedMost, LIMITS.answer)),
    improve: escapeCell_(clean_(body.improve, LIMITS.answer)),
  };
}

function clean_(value, max) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

/** Stop user text from being interpreted as a spreadsheet formula. */
function escapeCell_(value) {
  return value && /^[=+\-@\t\r]/.test(value) ? "'" + value : value;
}

function unescapeCell_(value) {
  var s = value == null ? '' : String(value);
  return s.charAt(0) === "'" ? s.slice(1) : s;
}

function notify_(entry, email) {
  try {
    var to = email || Session.getEffectiveUser().getEmail();
    if (!to) return;
    var url = SpreadsheetApp.getActiveSpreadsheet().getUrl();
    var stars = new Array(entry.rating + 1).join('★') + new Array(6 - entry.rating).join('☆');
    var lines = [
      'Program: ' + entry.program + (entry.edition ? ' / ' + entry.edition : ''),
      'Rating: ' + stars,
      'From: ' + (entry.name || '(no name)') + (entry.role ? ' — ' + entry.role : ''),
      'Consent: ' + entry.consent,
      '',
      unescapeCell_(entry.text),
      '',
      entry.likedMost ? 'Liked most: ' + unescapeCell_(entry.likedMost) : '',
      entry.improve ? 'Could improve: ' + unescapeCell_(entry.improve) : '',
      '',
      'Review and approve: ' + url,
    ];
    MailApp.sendEmail({
      to: to,
      subject: 'New feedback ' + stars + ' · ' + entry.program,
      body: lines.join('\n'),
    });
  } catch (err) {
    console.error('notify failed', err);
  }
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
