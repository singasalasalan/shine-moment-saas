import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity, saveDb } from '@/lib/db';
import { hashPassword, requireAdmin } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { entity, action, payload } = await req.json();
  const db = await getDb();

  if (entity === 'user') {
    if (action === 'create') {
      db.Users.push({
        user_id: `usr-${Date.now()}`,
        name: payload.name,
        email: String(payload.email).toLowerCase(),
        password_hash: await hashPassword(payload.password || 'Shine2026!'),
        role: payload.role || 'client',
        status: 'active',
        created_at: new Date().toISOString(),
      });
    } else if (action === 'toggle_status') {
      const u = db.Users.find((x) => x.user_id === payload.user_id);
      if (u) u.status = u.status === 'active' ? 'inactive' : 'active';
    } else if (action === 'reset_password') {
      const u = db.Users.find((x) => x.user_id === payload.user_id);
      if (u) u.password_hash = await hashPassword(payload.new_password || 'ShineReset2026!');
    }
  } else if (entity === 'theme') {
    if (action === 'create') {
      db.InvitationThemes.push({
        theme_id: `theme-${Date.now()}`,
        name: payload.name,
        adat_category: payload.adat_category || 'jawa',
        adat_label: payload.adat_label || 'Adat Nusantara',
        description: payload.description || '',
        thumbnail_url: payload.thumbnail_url || 'https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80',
        price: Number(payload.price) || 299000,
        demo_slug: payload.demo_slug || 'jawa',
        is_active: true,
        package_ids: payload.package_ids || ['pkg-gold', 'pkg-platinum'],
        palette: payload.palette || { primary: '#D4AF37', secondary: '#4A2C18', accent: '#F3E5AB', bg: '#1A110B' },
      });
    } else if (action === 'toggle') {
      const t = db.InvitationThemes.find((x) => x.theme_id === payload.theme_id);
      if (t) t.is_active = !t.is_active;
    }
  } else if (entity === 'package') {
    if (action === 'update') {
      const p = db.Packages.find((x) => x.package_id === payload.package_id);
      if (p) {
        p.name = payload.name ?? p.name;
        p.price = Number(payload.price ?? p.price);
        p.duration_days = Number(payload.duration_days ?? p.duration_days);
        p.is_active = payload.is_active ?? p.is_active;
      }
    }
  } else if (entity === 'settings') {
    db.Settings = { ...db.Settings, ...payload };
  }

  await saveDb(db);
  await logActivity(auth.user.user_id, `ADMIN_${String(entity).toUpperCase()}_${String(action).toUpperCase()}`, JSON.stringify(payload).slice(0, 120));
  return NextResponse.json({ ok: true });
}
