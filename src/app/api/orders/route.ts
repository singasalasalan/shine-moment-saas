import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity, saveDb } from '@/lib/db';
import { hashPassword, requireAdmin } from '@/lib/auth';
import { createEventDriveFolders } from '@/lib/drive';
import { createDefaultInvitationData } from '@/lib/seed';
import { EventRecord, Order, User } from '@/types';

export async function GET() {
  const auth = await requireAdmin();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const db = await getDb();
  return NextResponse.json({ orders: db.Orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customer_name, customer_email, customer_phone, package_id, theme_id, event_name, event_date } = body;

    if (!customer_name || !customer_email || !package_id || !theme_id || !event_name) {
      return NextResponse.json({ error: 'Semua field pemesanan wajib diisi.' }, { status: 400 });
    }

    const db = await getDb();
    const pkg = db.Packages.find((p) => p.package_id === package_id);
    if (!pkg) return NextResponse.json({ error: 'Paket tidak ditemukan.' }, { status: 404 });

    const existingUser = db.Users.find((u) => u.email.toLowerCase() === String(customer_email).toLowerCase());
    const order: Order = {
      order_id: `ORD-${Date.now().toString().slice(-6)}`,
      user_id: existingUser ? existingUser.user_id : '',
      customer_name: String(customer_name).trim(),
      customer_email: String(customer_email).toLowerCase().trim(),
      customer_phone: String(customer_phone || '').trim(),
      package_id,
      theme_id,
      event_name: String(event_name).trim(),
      event_date: event_date || new Date().toISOString().slice(0, 10),
      amount: pkg.price,
      payment_status: 'pending',
      order_status: 'pending',
      created_at: new Date().toISOString(),
    };

    db.Orders.unshift(order);
    await saveDb(db);
    await logActivity(existingUser?.user_id || 'guest', 'CREATE_ORDER', `Order ${order.order_id} created by ${order.customer_email}`);

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error('[Order POST Error]:', err);
    return NextResponse.json({ error: 'Gagal membuat pesanan.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin();
  if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { order_id, order_status, payment_status } = await req.json();
  const db = await getDb();
  const idx = db.Orders.findIndex((o) => o.order_id === order_id);
  if (idx === -1) return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404 });

  const order = db.Orders[idx];
  order.order_status = order_status ?? order.order_status;
  order.payment_status = payment_status ?? order.payment_status;

  let generatedPassword: string | null = null;
  let createdEvent: EventRecord | null = null;

  if (order.order_status === 'approved') {
    let user = db.Users.find((u) => u.email.toLowerCase() === order.customer_email.toLowerCase());
    if (!user) {
      generatedPassword = `Shine${Math.random().toString(36).slice(2, 8)}!`;
      user = {
        user_id: `usr-${Date.now()}`,
        name: order.customer_name,
        email: order.customer_email,
        password_hash: await hashPassword(generatedPassword),
        role: 'client',
        status: 'active',
        created_at: new Date().toISOString(),
      };
      db.Users.push(user);
    }
    order.user_id = user.user_id;

    // Create event if not already created for this order
    const eventId = `evt-${Date.now()}`;
    const driveFolderId = await createEventDriveFolders(user.user_id, eventId);
    const pkg = db.Packages.find((p) => p.package_id === order.package_id);
    const expires = new Date();
    expires.setDate(expires.getDate() + (pkg?.duration_days || 180));

    createdEvent = {
      event_id: eventId,
      owner_id: user.user_id,
      event_name: order.event_name,
      event_type: 'wedding',
      theme_id: order.theme_id,
      event_date: order.event_date,
      invitation_slug: `${order.event_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Math.random().toString(36).slice(2, 5)}`,
      status: 'active',
      drive_folder_id: driveFolderId,
      expires_at: expires.toISOString().slice(0, 10),
      invitation_data: createDefaultInvitationData(order.customer_name, 'Pasangan', order.event_date),
      created_at: new Date().toISOString(),
    };
    db.Events.push(createdEvent);

    db.Payments.unshift({
      payment_id: `PAY-${Date.now().toString().slice(-6)}`,
      order_id: order.order_id,
      user_id: user.user_id,
      amount: order.amount,
      method: 'Manual Verification',
      status: 'verified',
      created_at: new Date().toISOString(),
    });
  }

  db.Orders[idx] = order;
  await saveDb(db);
  await logActivity(auth.user.user_id, 'APPROVE_ORDER', `Order ${order.order_id} -> ${order.order_status}`);

  return NextResponse.json({ order, generatedPassword, createdEvent });
}
