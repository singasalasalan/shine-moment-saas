import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity, saveDb } from '@/lib/db';
import { requireAdmin, requireAuth, requireEventOwnership } from '@/lib/auth';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { eventId } = await context.params;
  const ownership = await requireEventOwnership(eventId, auth.user);
  if ('error' in ownership) {
    return NextResponse.json({ error: ownership.error }, { status: ownership.status });
  }

  const db = await getDb();
  const rsvps = db.RSVP.filter((r) => r.event_id === eventId);
  const guests = db.Guests.filter((g) => g.event_id === eventId);
  const gallery = db.Gallery.filter((g) => g.event_id === eventId);

  return NextResponse.json({ event: ownership.event, rsvps, guests, gallery });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { eventId } = await context.params;
  const ownership = await requireEventOwnership(eventId, auth.user);
  if ('error' in ownership) {
    return NextResponse.json({ error: ownership.error }, { status: ownership.status });
  }

  const body = await req.json();
  const db = await getDb();
  const idx = db.Events.findIndex((e) => e.event_id === eventId);
  if (idx === -1) {
    return NextResponse.json({ error: 'Event tidak ditemukan.' }, { status: 404 });
  }

  const current = db.Events[idx];
  // Clients can update event_name, event_date, invitation_data; only Admin can change owner_id, status, expires_at
  db.Events[idx] = {
    ...current,
    event_name: body.event_name ?? current.event_name,
    event_date: body.event_date ?? current.event_date,
    theme_id: auth.user.role === 'admin' ? body.theme_id ?? current.theme_id : current.theme_id,
    status: auth.user.role === 'admin' ? body.status ?? current.status : current.status,
    expires_at: auth.user.role === 'admin' ? body.expires_at ?? current.expires_at : current.expires_at,
    invitation_data: body.invitation_data
      ? { ...current.invitation_data, ...body.invitation_data }
      : current.invitation_data,
  };

  await saveDb(db);
  await logActivity(auth.user.user_id, 'UPDATE_EVENT', `Updated event ${eventId}`);
  return NextResponse.json({ event: db.Events[idx] });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAdmin();
  if ('error' in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { eventId } = await context.params;
  const db = await getDb();
  db.Events = db.Events.filter((e) => e.event_id !== eventId);
  await saveDb(db);
  await logActivity(auth.user.user_id, 'DELETE_EVENT', `Deleted event ${eventId}`);
  return NextResponse.json({ ok: true });
}
