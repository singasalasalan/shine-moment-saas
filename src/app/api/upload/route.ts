import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity, saveDb } from '@/lib/db';
import { requireAuth, requireEventOwnership } from '@/lib/auth';
import { DriveSubfolder, saveUploadedFile, validateUploadFile } from '@/lib/drive';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const eventId = String(formData.get('event_id') || '');
    const subfolder = (String(formData.get('subfolder') || 'UPLOADS') as DriveSubfolder);
    const caption = String(formData.get('caption') || '');
    const isPhotoboothGuest = formData.get('photobooth_guest') === 'true';

    if (!file || !eventId) {
      return NextResponse.json({ error: 'File dan event_id wajib disertakan.' }, { status: 400 });
    }

    const db = await getDb();
    let ownerId = '';
    let eventDriveFolderUrl = '';

    if (isPhotoboothGuest && subfolder === 'PHOTOBOOTH') {
      // Public photobooth guest upload: verify event exists and is active
      const evt = db.Events.find((e) => e.event_id === eventId && e.status === 'active');
      if (!evt) {
        return NextResponse.json({ error: 'Event photobooth tidak aktif.' }, { status: 404 });
      }
      ownerId = evt.owner_id;
      eventDriveFolderUrl = evt.google_drive_folder_url || '';
    } else {
      const auth = await requireAuth();
      if ('error' in auth) {
        return NextResponse.json({ error: auth.error }, { status: auth.status });
      }
      const ownership = await requireEventOwnership(eventId, auth.user);
      if ('error' in ownership) {
        return NextResponse.json({ error: ownership.error }, { status: ownership.status });
      }
      ownerId = ownership.event.owner_id;
      eventDriveFolderUrl = ownership.event.google_drive_folder_url || '';
    }

    const validationError = validateUploadFile(file.type, file.size);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const saved = await saveUploadedFile({
      userId: ownerId,
      eventId,
      subfolder,
      fileName: file.name,
      mimeType: file.type,
      buffer,
      eventDriveFolderUrl,
    });

    const mediaItem = {
      media_id: `med-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      event_id: eventId,
      owner_id: ownerId,
      type: subfolder === 'PHOTOBOOTH' ? ('photobooth' as const) : ('photo' as const),
      url: saved.url,
      drive_file_id: saved.driveFileId,
      caption: caption || file.name,
      created_at: new Date().toISOString(),
    };

    db.Gallery.unshift(mediaItem);
    await saveDb(db);
    await logActivity(ownerId, 'UPLOAD_MEDIA', `Uploaded ${file.name} to ${eventId}/${subfolder}`);

    return NextResponse.json({ media: mediaItem }, { status: 201 });
  } catch (err) {
    console.error('[Upload Error]:', err);
    return NextResponse.json({ error: 'Gagal mengunggah file.' }, { status: 500 });
  }
}
