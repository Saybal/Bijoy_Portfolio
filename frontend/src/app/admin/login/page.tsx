import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { fetchAdmin } from '@/lib/server-api';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Sign in · Portfolio admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await fetchAdmin()) redirect('/admin');
  return (
    <main className="grid min-h-screen place-items-center bg-bg px-4">
      <div className="w-full max-w-[400px]">
        <p className="font-display text-[34px] font-bold uppercase leading-none text-ink">Portfolio admin</p>
        <span className="tick-rule" aria-hidden />
        <p className="mt-5 text-[14.5px] text-ink-soft">Sign in to edit your portfolio content.</p>
        <LoginForm />
      </div>
    </main>
  );
}
