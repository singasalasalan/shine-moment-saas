import fs from 'fs';
import path from 'path';
import { google } from 'googleapis';

const SUBFOLDERS = ['INVITATION', 'GALLERY', 'PHOTOBOOTH', 'MUSIC', 'UPLOADS'] as const;
export type DriveSubfolder = (typeof SUBFOLDERS)[number];

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'audio/mpeg',
  'audio/mp3',
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'video/mp4',
];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function isGoogleDriveConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_PRIVATE_KEY
  );
}

async function getDriveClient() {
  const auth = new google.auth.JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/drive.file'],
  });
  return google.drive({ version: 'v3', auth });
}

export async function createEventDriveFolders(userId: string, eventId: string): Promise<string> {
  // Always create local mirror directory (use /tmp on Vercel)
  const baseLocal = process.env.VERCEL
    ? path.join('/tmp/shine-moment-uploads', userId, eventId)
    : path.join(process.cwd(), 'public', 'uploads', userId, eventId);
  for (const sub of SUBFOLDERS) {
    fs.mkdirSync(path.join(baseLocal, sub), { recursive: true });
  }

  if (!isGoogleDriveConfigured()) {
    return `local-${userId}-${eventId}`;
  }

  try {
    const drive = await getDriveClient();
    const rootId = process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID!;

    const eventFolder = await drive.files.create({
      requestBody: {
        name: `${userId}_${eventId}`,
        mimeType: 'application/vnd.google-apps.folder',
        parents: [rootId],
      },
      fields: 'id',
    });

    const eventFolderId = eventFolder.data.id!;
    for (const sub of SUBFOLDERS) {
      await drive.files.create({
        requestBody: {
          name: sub,
          mimeType: 'application/vnd.google-apps.folder',
          parents: [eventFolderId],
        },
        fields: 'id',
      });
    }
    return eventFolderId;
  } catch (err) {
    console.error('[GoogleDrive Folder Creation Warning]:', err);
    return `local-${userId}-${eventId}`;
  }
}

export function validateUploadFile(mimeType: string, sizeBytes: number): string | null {
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    return `Format file tidak didukung (${mimeType}). Gunakan JPG, PNG, WEBP, MP3, atau MP4.`;
  }
  if (sizeBytes > MAX_FILE_SIZE_BYTES) {
    return 'Ukuran file melebihi batas maksimal 10 MB.';
  }
  return null;
}

export async function saveUploadedFile(params: {
  userId: string;
  eventId: string;
  subfolder: DriveSubfolder;
  fileName: string;
  mimeType: string;
  buffer: Buffer;
  eventDriveFolderUrl?: string;
}): Promise<{ url: string; driveFileId: string }> {
  const safeName = `${Date.now()}-${params.fileName.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const relDir = path.join('uploads', params.userId, params.eventId, params.subfolder);
  const absDir = process.env.VERCEL
    ? path.join('/tmp/shine-moment-uploads', params.userId, params.eventId, params.subfolder)
    : path.join(process.cwd(), 'public', relDir);
  fs.mkdirSync(absDir, { recursive: true });

  const absPath = path.join(absDir, safeName);
  fs.writeFileSync(absPath, params.buffer);

  const publicUrl = `/${relDir.replace(/\\/g, '/')}/${safeName}`;

  if (process.env.GOOGLE_APPS_SCRIPT_URL) {
    try {
      const res = await fetch(process.env.GOOGLE_APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'uploadFile',
          userId: params.userId,
          eventId: params.eventId,
          eventDriveFolderUrl: params.eventDriveFolderUrl || '',
          subfolder: params.subfolder,
          fileName: safeName,
          mimeType: params.mimeType,
          base64: params.buffer.toString('base64'),
        }),
      });
      const json = await res.json();
      if (json.ok && json.url) {
        return { url: json.url, driveFileId: json.driveFileId };
      }
    } catch (err) {
      console.error('[AppsScript Drive Upload Warning]:', err);
    }
  }

  return {
    url: publicUrl,
    driveFileId: `local-${safeName}`,
  };
}
