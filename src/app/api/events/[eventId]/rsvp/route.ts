import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db';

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
      guest_name: String(guest_name).trim(),
      attendance,
      guests_count: Number(guests_count) || 1,
      message: String(message || '').trim(),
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
