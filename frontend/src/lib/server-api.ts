import 'server-only';
import { cookies } from 'next/headers';
import type { AdminUser, Portfolio } from './types';

const API_URL = (process.env.API_URL ?? 'http://localhost:5000').replace(/\/$/, '');

export async function fetchPortfolio(): Promise<Portfolio | null> {
  try {
    const res = await fetch(`${API_URL}/api/portfolio`, { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as Portfolio;
  } catch {
    return null;
  }
}

/** Verifies the admin session with the API, forwarding the visitor's cookie. */
export async function fetchAdmin(): Promise<AdminUser | null> {
  const token = (await cookies()).get('admin_token')?.value;
  if (!token) return null;
  try {
    const res = await fetch(`${API_URL}/api/auth/me`, { headers: { cookie: `admin_token=${token}` }, cache: 'no-store' });
    if (!res.ok) return null;
    return ((await res.json()) as { admin: AdminUser }).admin;
  } catch {
    return null;
  }
}
