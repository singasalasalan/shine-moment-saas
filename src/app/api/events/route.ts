import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity, saveDb } from '@/lib/db';
import { requireAdmin, requireAuth } from '@/lib/auth';
import { createEventDriveFolders } from '@/lib/drive';
import { createDefaultInvitationData } from '@/lib/seed';
import { EventRecord } from '@/types';

export async function GET() {
  const auth = await requireAuth();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const db = await getDb();
  const events =
    auth.user.role === 'admin'
      ? db.Events
      : db.Events.filter((e) => e.owner_id === auth.user.user_id);

  return NextResponse.json({ events });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const { owner_id, event_name, event_type, theme_id, event_date, invitation_slug } = body;
    if (!owner_id || !event_name || !theme_id) {
      return NextResponse.json({ error: 'owner_id, event_name, dan theme_id wajib diisi.' }, { status: 400 });
    }

    const db = await getDb();
    const eventId = `evt-${Date.now()}`;
    const slug =
      invitation_slug ||
      `${String(event_name).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).slice(2, 6)}`;

    const driveFolderId = await createEventDriveFolders(owner_id, eventId);
    const expires = new Date();
    expires.setDate(expires.getDate() + 180);

    const newEvent: EventRecord = {
      event_id: eventId,
      owner_id,
      event_name,
      event_type: event_type || 'wedding',
      theme_id,
      event_date: event_date || new Date().toISOString().slice(0, 10),
      invitation_slug: slug,
      status: 'active',
      drive_folder_id: driveFolderId,
      expires_at: expires.toISOString().slice(0, 10),
      invitation_data: createDefaultInvitationData(event_name, 'Pasangan', event_date),
      created_at: new Date().toISOString(),
    };

    db.Events.push(newEvent);
    await saveDb(db);
    await logActivity(auth.user.user_id, 'CREATE_EVENT', `Created event ${eventId} for ${owner_id}`);

    return NextResponse.json({ event: newEvent }, { status: 201 });
  } catch (err) {
    console.error('[Create Event Error]:', err);
    return NextResponse.json({ error: 'Gagal membuat event.' }, { status: 500 });
  }
}
