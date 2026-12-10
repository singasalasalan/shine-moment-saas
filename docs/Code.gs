/**
 * SHINE MOMENT - Google Apps Script Backend (Sheets + Drive)
 * Cara pakai:
 * 1. Buka Google Spreadsheet Anda -> Extensions -> Apps Script
 * 2. Hapus kode lama, paste seluruh kode ini, lalu Save.
 * 3. Jalankan fungsi `setupSheets` sekali untuk membuat 12 tab otomatis.
 * 4. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Salin Web App URL ke `.env.local` sebagai `GOOGLE_APPS_SCRIPT_URL`.
 */

const ROOT_FOLDER_NAME = 'SHINE MOMENT';
const SHEETS_LIST = [
  { name: 'Users', headers: ['user_id', 'name', 'email', 'password_hash', 'role', 'status', 'created_at'] },
  { name: 'Events', headers: ['event_id', 'owner_id', 'event_name', 'event_type', 'theme_id', 'event_date', 'invitation_slug', 'status', 'drive_folder_id', 'created_at'] },
  { name: 'Orders', headers: ['order_id', 'user_id', 'customer_name', 'customer_email', 'package_id', 'theme_id', 'amount', 'payment_status', 'order_status', 'created_at'] },
  { name: 'InvitationThemes', headers: ['theme_id', 'name', 'adat_category', 'adat_label', 'price', 'demo_slug', 'is_active'] },
  { name: 'PhotoboothThemes', headers: ['pb_theme_id', 'name', 'adat_category', 'frame_style', 'accent_color', 'is_active'] },
  { name: 'Packages', headers: ['package_id', 'name', 'price', 'duration_days', 'is_active'] },
  { name: 'Guests', headers: ['guest_id', 'event_id', 'name', 'phone', 'group', 'created_at'] },
  { name: 'RSVP', headers: ['rsvp_id', 'event_id', 'guest_name', 'attendance', 'guests_count', 'message', 'created_at'] },
  { name: 'Gallery', headers: ['media_id', 'event_id', 'owner_id', 'type', 'url', 'drive_file_id', 'caption', 'created_at'] },
  { name: 'Payments', headers: ['payment_id', 'order_id', 'user_id', 'amount', 'method', 'status', 'created_at'] },
  { name: 'ActivityLogs', headers: ['log_id', 'user_id', 'action', 'details', 'created_at'] },
  { name: 'Settings', headers: ['key', 'value'] }
];

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  SHEETS_LIST.forEach(function (cfg) {
    let sheet = ss.getSheetByName(cfg.name);
    if (!sheet) {
      sheet = ss.insertSheet(cfg.name);
      sheet.appendRow(cfg.headers);
      sheet.getRange(1, 1, 1, cfg.headers.length).setFontWeight('bold');
    }
  });
  getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
}

function extractDriveFolderId_(urlOrId) {
  if (!urlOrId) return '';
  const match = String(urlOrId).match(/[-\w]{25,}/);
  return match ? match[0] : String(urlOrId);
}

function getOrCreateFolder_(parent, name) {
  const folders = parent.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  return parent.createFolder(name);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const action = body.action;

    if (action === 'syncTable') {
      const ss = SpreadsheetApp.getActiveSpreadsheet();
      const sheet = ss.getSheetByName(body.sheetName);
      if (!sheet) throw new Error('Sheet not found: ' + body.sheetName);
      sheet.clearContents();
      if (body.rows && body.rows.length > 0) {
        sheet.getRange(1, 1, body.rows.length, body.rows[0].length).setValues(body.rows);
      }
      return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'uploadFile') {
      let targetFolder = null;
      const customFolderId = extractDriveFolderId_(body.eventDriveFolderUrl);
      if (customFolderId) {
        try {
          const clientBase = DriveApp.getFolderById(customFolderId);
          targetFolder = getOrCreateFolder_(clientBase, body.subfolder || 'PHOTOBOOTH');
        } catch (err) {
          targetFolder = null;
        }
      }

      if (!targetFolder) {
        const root = getOrCreateFolder_(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);
        const usersDir = getOrCreateFolder_(root, 'USERS');
        const userDir = getOrCreateFolder_(usersDir, body.userId);
        const eventsDir = getOrCreateFolder_(userDir, 'EVENTS');
        const eventDir = getOrCreateFolder_(eventsDir, body.eventId);
        targetFolder = getOrCreateFolder_(eventDir, body.subfolder || 'UPLOADS');
      }

      const bytes = Utilities.base64Decode(body.base64);
      const blob = Utilities.newBlob(bytes, body.mimeType, body.fileName);
      const file = targetFolder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

      return ContentService.createTextOutput(
        JSON.stringify({
          ok: true,
          driveFileId: file.getId(),
          url: 'https://lh3.googleusercontent.com/d/' + file.getId()
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService.createTextOutput(JSON.stringify({ error: 'Unknown action' })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ error: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}
