import { cookies } from 'next/headers';
import type { Session } from './types';

const JWT = 'lr_jwt';
const USER = 'lr_user';
const WEEK = 60 * 60 * 24 * 7;

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const jwt = store.get(JWT)?.value;
  const username = store.get(USER)?.value;
  return jwt && username ? { jwt, username } : null;
}

export async function setSession(jwt: string, username: string) {
  const store = await cookies();
  const opts = { httpOnly: true, sameSite: 'lax' as const, secure: process.env.NODE_ENV === 'production', path: '/', maxAge: WEEK };
  store.set(JWT, jwt, opts);
  store.set(USER, username, opts);
}

export async function clearSession() {
  const store = await cookies();
  store.delete(JWT);
  store.delete(USER);
}
