import fs from 'fs';
import path from 'path';
import { google } from 'googleapis';
import { DatabaseSchema } from '@/types';
import { generateSeedDatabase } from './seed';

const DATA_DIR = process.env.VERCEL ? '/tmp/shine-moment-data' : path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let memoryCache: DatabaseSchema | null = null;
let lastLoadedAt = 0;
const CACHE_TTL_MS = 5000;

function isGoogleSheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY
  );
}

async function getSheetsClient() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  return google.sheets({ version: 'v4', auth });
}

function ensureLocalDb(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = generateSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    return seed;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(raw) as DatabaseSchema;
}

export async function getDb(): Promise<DatabaseSchema> {
  const now = Date.now();
  if (memoryCache && now - lastLoadedAt < CACHE_TTL_MS) {
    return memoryCache;
  }

  // Always maintain local JSON as primary fast store + sync to Google Sheets if configured
  const db = ensureLocalDb();
  memoryCache = db;
  lastLoadedAt = now;
  return db;
}

export async function saveDb(db: DatabaseSchema): Promise<void> {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  memoryCache = db;
  lastLoadedAt = Date.now();

  if (process.env.GOOGLE_APPS_SCRIPT_URL) {
    try {
      await fetch(process.env.GOOGLE_APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'syncTable',
          sheetName: 'Users',
          rows: [
            ['user_id', 'name', 'email', 'password_hash', 'role', 'status', 'created_at'],
            ...db.Users.map((u) => [u.user_id, u.name, u.email, u.password_hash, u.role, u.status, u.created_at]),
          ],
        }),
      });
    } catch (err) {
      console.error('[AppsScript Sync Warning]:', err);
    }
  } else if (isGoogleSheetsConfigured()) {
    try {
      await syncToGoogleSheets(db);
    } catch (err) {
      console.error('[GoogleSheets Sync Warning]:', err);
    }
  }
}

async function syncToGoogleSheets(db: DatabaseSchema): Promise<void> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID!;
  const sheets = await getSheetsClient();

  const sheetPayloads: { range: string; values: (string | number | boolean)[][] }[] = [
    {
      range: 'Users!A1',
      values: [
        ['user_id', 'name', 'email', 'password_hash', 'role', 'status', 'created_at'],
        ...db.Users.map((u) => [u.user_id, u.name, u.email, u.password_hash, u.role, u.status, u.created_at]),
      ],
    },
    {
      range: 'Events!A1',
      values: [
        ['event_id', 'owner_id', 'event_name', 'event_type', 'theme_id', 'event_date', 'invitation_slug', 'status', 'drive_folder_id', 'created_at'],
        ...db.Events.map((e) => [e.event_id, e.owner_id, e.event_name, e.event_type, e.theme_id, e.event_date, e.invitation_slug, e.status, e.drive_folder_id, e.created_at]),
      ],
    },
    {
      range: 'Orders!A1',
      values: [
        ['order_id', 'user_id', 'package_id', 'theme_id', 'amount', 'payment_status', 'order_status', 'created_at'],
        ...db.Orders.map((o) => [o.order_id, o.user_id, o.package_id, o.theme_id, o.amount, o.payment_status, o.order_status, o.created_at]),
      ],
    },
  ];

  await sheets.spreadsheets.values.batchUpdate({
    spreadsheetId,
    requestBody: {
      valueInputOption: 'RAW',
      data: sheetPayloads,
    },
  });
}

export async function logActivity(userId: string, action: string, details: string): Promise<void> {
  const db = await getDb();
  db.ActivityLogs.unshift({
    log_id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    user_id: userId,
    action,
    details,
    created_at: new Date().toISOString(),
  });
  if (db.ActivityLogs.length > 200) {
    db.ActivityLogs = db.ActivityLogs.slice(0, 200);
  }
  await saveDb(db);
}
