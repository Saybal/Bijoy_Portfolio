'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Spinner } from '@/components/admin/ui';

const SECTIONS = [
  { key: 'projects', label: 'Projects' }, { key: 'education', label: 'Education' }, { key: 'experience', label: 'Experience' },
  { key: 'thesis', label: 'Thesis entries' }, { key: 'skills', label: 'Skill cards' },
];

export default function Overview() {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    Promise.all(SECTIONS.map((s) => api.get<{ items: unknown[] }>(`/admin/${s.key}`).then((r) => [s.key, r.items.length] as const)))
      .then((e) => setCounts(Object.fromEntries(e))).catch(() => setCounts({}));
  }, []);
  return (
    <div>
      <h1 className="text-[24px] font-semibold text-ink">Welcome back</h1>
      <p className="mt-1 text-[14px] text-muted">Pick a section to edit. Changes appear on the public site as soon as you save.</p>
      {!counts ? <Spinner /> : (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s) => (
            <li key={s.key}><Link href={`/admin/${s.key}`} className="block rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent">
              <p className="font-display text-[40px] font-bold leading-none text-ink">{counts[s.key] ?? '–'}</p>
              <p className="mt-2 text-[14px] text-ink-soft">{s.label}</p>
            </Link></li>
          ))}
          <li><Link href="/admin/profile" className="block rounded-lg border border-line bg-surface p-5 hover:border-accent"><p className="text-[16px] font-semibold text-ink">Profile & hero</p><p className="mt-1 text-[13.5px] text-muted">Name, headline, photo, stats, about text</p></Link></li>
          <li><Link href="/admin/contact" className="block rounded-lg border border-line bg-surface p-5 hover:border-accent"><p className="text-[16px] font-semibold text-ink">Contact & links</p><p className="mt-1 text-[13.5px] text-muted">Email, social links, CV upload</p></Link></li>
        </ul>
      )}
    </div>
  );
}
