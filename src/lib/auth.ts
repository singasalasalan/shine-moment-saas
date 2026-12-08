import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { getDb } from './db';
import { EventRecord, SafeUser, User } from '@/types';

const SESSION_COOKIE = 'shine_session';
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'shine-moment-super-secret-key-change-in-production-2026'
);

export function sanitizeUser(user: User): SafeUser {
  const { password_hash: _, ...safe } = user;
  return safe;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(user: SafeUser): Promise<string> {
  return new SignJWT({
    user_id: user.user_id,
    email: user.email,
    role: user.role,
    name: user.name,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    const userId = payload.user_id as string;
    if (!userId) return null;

    const db = await getDb();
    const user = db.Users.find((u) => u.user_id === userId && u.status === 'active');
    return user ? sanitizeUser(user) : null;
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<{ user: SafeUser } | { error: string; status: number }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Unauthorized: Silakan login terlebih dahulu.', status: 401 };
  }
  return { user };
}

export async function requireAdmin(): Promise<{ user: SafeUser } | { error: string; status: number }> {
  const auth = await requireAuth();
  if ('error' in auth) return auth;
  if (auth.user.role !== 'admin') {
    return { error: 'Forbidden: Akses khusus Admin Shine Moment.', status: 403 };
  }
  return auth;
}

export async function requireEventOwnership(
  eventId: string,
  user: SafeUser
): Promise<{ event: EventRecord } | { error: string; status: number }> {
  const db = await getDb();
  const event = db.Events.find((e) => e.event_id === eventId);
  if (!event) {
    return { error: 'Event tidak ditemukan.', status: 404 };
  }
  if (user.role !== 'admin' && event.owner_id !== user.user_id) {
    return { error: 'Forbidden: Anda tidak memiliki akses ke event ini.', status: 403 };
  }
  return { event };
}
