import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAdmin, sanitizeUser } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdmin();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const db = await getDb();
  const totalRevenue = db.Orders.filter((o) => o.payment_status === 'paid').reduce((sum, o) => sum + o.amount, 0);

  return NextResponse.json({
    stats: {
      totalCustomers: db.Users.filter((u) => u.role === 'client').length,
      totalEvents: db.Events.length,
      activeInvitations: db.Events.filter((e) => e.status === 'active').length,
      activePhotobooths: db.Events.filter((e) => e.status === 'active').length,
      newOrders: db.Orders.filter((o) => o.order_status === 'pending').length,
      pendingPayments: db.Orders.filter((o) => o.payment_status === 'pending').length,
      totalRevenue,
    },
    users: db.Users.map(sanitizeUser),
    events: db.Events,
    orders: db.Orders,
    themes: db.InvitationThemes,
    photoboothThemes: db.PhotoboothThemes,
    packages: db.Packages,
    gallery: db.Gallery,
    payments: db.Payments,
    logs: db.ActivityLogs,
    settings: db.Settings,
  });
}
