import { NextRequest, NextResponse } from 'next/server';
import { getDb, saveDb } from '@/lib/db';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  const { eventId } = await context.params;
  const db = await getDb();
  const evt = db.Events.find((e) => e.event_id === eventId);
  if (!evt) return NextResponse.json({ error: 'Event not found' }, { status: 404 });

  evt.views_count = (evt.views_count || 0) + 1;
  await saveDb(db);
  return NextResponse.json({ views_count: evt.views_count });
}
