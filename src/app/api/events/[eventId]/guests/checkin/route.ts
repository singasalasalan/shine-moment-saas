import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity, saveDb } from '@/lib/db';
import { requireAuth, requireEventOwnership } from '@/lib/auth';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const auth = await requireAuth();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { eventId } = await context.params;
  const ownership = await requireEventOwnership(eventId, auth.user);
  if ('error' in ownership) return NextResponse.json({ error: ownership.error }, { status: ownership.status });

  const { guest_id, qr_token, checked_in } = await req.json();
  const db = await getDb();
  const guest = db.Guests.find(
    (g) =>
      g.event_id === eventId &&
      ((guest_id && g.guest_id === guest_id) ||
        (qr_token && (g.qr_token === qr_token || g.guest_id === qr_token)))
  );

  if (!guest) {
    return NextResponse.json({ error: 'Tamu atau QR Token tidak ditemukan pada event ini.' }, { status: 404 });
  }

  guest.checked_in = checked_in !== undefined ? Boolean(checked_in) : true;
  guest.checked_in_at = guest.checked_in ? new Date().toISOString() : undefined;
  await saveDb(db);
  await logActivity(auth.user.user_id, 'GUEST_CHECKIN', `Guest ${guest.name} check-in=${guest.checked_in} (${eventId})`);

  return NextResponse.json({ guest });
}
