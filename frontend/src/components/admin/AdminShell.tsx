'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Briefcase, ExternalLink, FlaskConical, FolderKanban, GraduationCap, LayoutDashboard, LogOut, Mail, Menu, UserCircle, Wrench, X, KeyRound } from 'lucide-react';
import { api } from '@/lib/api';
import type { AdminUser } from '@/lib/types';
import { ToastProvider } from './Toast';
import { ThemeToggle } from '../site/ThemeToggle';

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/profile', label: 'Profile & hero', icon: UserCircle },
  { href: '/admin/education', label: 'Education', icon: GraduationCap },
  { href: '/admin/experience', label: 'Experience', icon: Briefcase },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/thesis', label: 'Thesis & research', icon: FlaskConical },
  { href: '/admin/skills', label: 'Skills', icon: Wrench },
  { href: '/admin/contact', label: 'Contact & links', icon: Mail },
  { href: '/admin/account', label: 'Account', icon: KeyRound },
];

export function AdminShell({ admin, children }: { admin: AdminUser; children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);

  async function logout() {
    setLeaving(true);
    try { await api.post('/auth/logout'); } finally { router.replace('/admin/login'); router.refresh(); }
  }

  const nav = (
    <nav aria-label="Admin sections" className="flex-1 space-y-0.5 overflow-y-auto p-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === '/admin' ? path === '/admin' : path.startsWith(href);
        return (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-[14.5px] ${active ? 'bg-accent/15 font-medium text-ink' : 'text-ink-soft hover:bg-bg-alt'}`}>
            <Icon size={17} className={active ? 'text-accent' : ''} /> {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-bg lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface lg:flex">
          <div className="border-b border-line px-5 py-5"><p className="font-display text-[24px] font-bold uppercase leading-none text-ink">Portfolio admin</p><p className="mt-1.5 truncate text-[12.5px] text-muted">{admin.email}</p></div>
          {nav}
          <SidebarFooter leaving={leaving} onLogout={logout} />
        </aside>

        <div className="lg:min-w-0">
          <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
            <p className="font-display text-[22px] font-bold uppercase text-ink">Portfolio admin</p>
            <button type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="grid size-10 place-items-center rounded-md border border-line">{open ? <X size={18} /> : <Menu size={18} />}</button>
          </div>
          {open && <div className="border-b border-line bg-surface lg:hidden">{nav}<div className="border-t border-line"><SidebarFooter leaving={leaving} onLogout={logout} /></div></div>}
          <main className="mx-auto max-w-[1000px] px-4 py-8 sm:px-8 lg:py-10">{children}</main>
        </div>
      </div>
    </ToastProvider>
  );
}

function SidebarFooter({ leaving, onLogout }: { leaving: boolean; onLogout: () => void }) {
  return (
    <div className="space-y-2.5 border-t border-line p-4">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-accent px-4 text-[14.5px] font-semibold text-accent-ink shadow-sm transition hover:-translate-y-px hover:shadow-md hover:brightness-95"
      >
        <ExternalLink size={16} /> View site
      </a>

      <button
        type="button"
        onClick={onLogout}
        disabled={leaving}
        className="flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-red-300 bg-red-50 px-4 text-[14.5px] font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
      >
        <LogOut size={16} /> {leaving ? 'Signing out…' : 'Sign out'}
      </button>

      <div className="flex items-center justify-between pt-1">
        <span className="text-[13px] text-muted">Theme</span>
        <ThemeToggle />
      </div>
    </div>
  );
}
