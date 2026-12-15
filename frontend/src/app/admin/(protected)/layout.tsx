import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { fetchAdmin } from '@/lib/server-api';
import { AdminShell } from '@/components/admin/AdminShell';

export const metadata: Metadata = { title: 'Portfolio admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const admin = await fetchAdmin(); // verified against the API on every request
  if (!admin) redirect('/admin/login');
  return <AdminShell admin={admin}>{children}</AdminShell>;
}
