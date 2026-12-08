import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  const db = await getDb();
  return NextResponse.json({
    themes: db.InvitationThemes.filter((t) => t.is_active),
    photoboothThemes: db.PhotoboothThemes.filter((p) => p.is_active),
    packages: db.Packages.filter((p) => p.is_active),
    settings: db.Settings,
    gallery: db.Gallery.slice(0, 8),
  });
}
