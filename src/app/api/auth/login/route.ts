import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import { createSessionToken, sanitizeUser, setSessionCookie, verifyPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email dan password wajib diisi.' }, { status: 400 });
    }

    const db = await getDb();
    const user = db.Users.find((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user) {
      return NextResponse.json({ error: 'Email atau password salah.' }, { status: 401 });
    }
    if (user.status !== 'active') {
      return NextResponse.json({ error: 'Akun Anda sedang dinonaktifkan. Hubungi admin.' }, { status: 403 });
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: 'Email atau password salah.' }, { status: 401 });
    }

    const safeUser = sanitizeUser(user);
    const token = await createSessionToken(safeUser);
    await setSessionCookie(token);
    await logActivity(user.user_id, 'LOGIN', `${user.email} logged in as ${user.role}`);

    return NextResponse.json({ user: safeUser });
  } catch (err) {
    console.error('[Login Error]:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan saat login.' }, { status: 500 });
  }
}
