import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db';
import { requireAuth, requireEventOwnership } from '@/lib/auth';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { eventId } = await context.params;
  const ownership = await requireEventOwnership(eventId, auth.user);
  if ('error' in ownership) return NextResponse.json({ error: ownership.error }, { status: ownership.status });

  const db = await getDb();
  return NextResponse.json({ guests: db.Guests.filter((g) => g.event_id === eventId) });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { eventId } = await context.params;
  const ownership = await requireEventOwnership(eventId, auth.user);
  if ('error' in ownership) return NextResponse.json({ error: ownership.error }, { status: ownership.status });

  const { name, phone, group } = await req.json();
  if (!name) return NextResponse.json({ error: 'Nama tamu wajib diisi.' }, { status: 400 });

  const db = await getDb();
  const guest = {
    guest_id: `gst-${Date.now()}`,
    event_id: eventId,
    name: String(name).trim(),
    phone: String(phone || '').trim(),
    group: String(group || 'Umum').trim(),
    qr_token: `SM-${eventId.slice(-3).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
    checked_in: false,
    created_at: new Date().toISOString(),
  };
  db.Guests.push(guest);
  await saveDb(db);
  return NextResponse.json({ guest }, { status: 201 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { eventId } = await context.params;
  const ownership = await requireEventOwnership(eventId, auth.user);
  if ('error' in ownership) return NextResponse.json({ error: ownership.error }, { status: ownership.status });

  const { guest_id } = await req.json();
  const db = await getDb();
  db.Guests = db.Guests.filter((g) => !(g.event_id === eventId && g.guest_id === guest_id));
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
