import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db';
import { requireAuth, requireEventOwnership } from '@/lib/auth';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await context.params;
  const db = await getDb();
  const rsvps = db.RSVP.filter((r) => r.event_id === eventId);
  return NextResponse.json({ rsvps });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await context.params;
    const { guest_name, attendance, guests_count, message } = await req.json();
    if (!guest_name || !attendance) {
      return NextResponse.json({ error: 'Nama tamu dan status kehadiran wajib diisi.' }, { status: 400 });
    }

    const db = await getDb();
    const newRsvp = {
      rsvp_id: `rsvp-${Date.now()}`,
      event_id: eventId,
      guest_name: String(guest_name).trim().slice(0, 80),
      attendance,
      guests_count: Math.min(10, Math.max(1, Number(guests_count) || 1)),
      message: String(message || '').trim().slice(0, 500),
      is_hidden: false,
      created_at: new Date().toISOString(),
    };
    db.RSVP.unshift(newRsvp);
    await saveDb(db);
    return NextResponse.json({ rsvp: newRsvp }, { status: 201 });
  } catch (err) {
    console.error('[RSVP Error]:', err);
    return NextResponse.json({ error: 'Gagal mengirim RSVP.' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { eventId } = await context.params;
  const ownership = await requireEventOwnership(eventId, auth.user);
  if ('error' in ownership) return NextResponse.json({ error: ownership.error }, { status: ownership.status });

  const { rsvp_id, is_hidden } = await req.json();
  const db = await getDb();
  const rsvp = db.RSVP.find((r) => r.event_id === eventId && r.rsvp_id === rsvp_id);
  if (!rsvp) return NextResponse.json({ error: 'Ucapan tidak ditemukan.' }, { status: 404 });

  rsvp.is_hidden = Boolean(is_hidden);
  await saveDb(db);
  return NextResponse.json({ rsvp });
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

  const { rsvp_id } = await req.json();
  const db = await getDb();
  db.RSVP = db.RSVP.filter((r) => !(r.event_id === eventId && r.rsvp_id === rsvp_id));
  await saveDb(db);
  return NextResponse.json({ ok: true });
}
