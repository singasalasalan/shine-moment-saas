import { NextRequest, NextResponse } from 'next/server';
import { getDb, logActivity, saveDb } from '@/lib/db';
import { createSessionToken, hashPassword, sanitizeUser, setSessionCookie } from '@/lib/auth';
import { User } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password || String(password).length < 6) {
      return NextResponse.json(
        { error: 'Nama, email, dan password (min. 6 karakter) wajib diisi.' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const exists = db.Users.some((u) => u.email.toLowerCase() === String(email).toLowerCase());
    if (exists) {
      return NextResponse.json({ error: 'Email sudah terdaftar.' }, { status: 409 });
    }

    const newUser: User = {
      user_id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password_hash: await hashPassword(String(password)),
      role: 'client',
      status: 'active',
      created_at: new Date().toISOString(),
    };

    db.Users.push(newUser);
    await saveDb(db);
    await logActivity(newUser.user_id, 'REGISTER', `New client registered: ${newUser.email}`);

    const safeUser = sanitizeUser(newUser);
    const token = await createSessionToken(safeUser);
    await setSessionCookie(token);

    return NextResponse.json({ user: safeUser }, { status: 201 });
  } catch (err) {
    console.error('[Register Error]:', err);
    return NextResponse.json({ error: 'Terjadi kesalahan saat registrasi.' }, { status: 500 });
  }
}
