'use client';
import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { cl } from '@/lib/cloudinary';

interface Props { name: string; avatar?: string; cvUrl?: string; cvLabel: string; links: Array<{ href: string; label: string }> }

export function Header({ name, avatar, cvUrl, cvLabel, links }: Props) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1568px] items-center justify-between gap-4 px-5 sm:px-8 lg:h-[88px] lg:px-10">
        <a href="#top" className="flex items-center gap-3.5">
          {avatar && <img src={cl(avatar, 96)} alt="" width={40} height={40} className="size-10 rounded-full object-cover object-top" />}
          <span className="text-[17px] font-semibold text-ink">{name}</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-[16px] text-ink transition-colors hover:text-accent">{l.label}</a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          {cvUrl && (
            <a href={cvUrl} target="_blank" rel="noopener noreferrer" download className="hidden h-[50px] items-center rounded-md bg-accent px-5 text-[16px] font-medium text-accent-ink transition-[filter] hover:brightness-95 sm:inline-flex">
              {cvLabel}
            </a>
          )}
          <button type="button" className="grid size-[50px] place-items-center rounded-md border border-line bg-surface lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-line bg-bg px-5 py-3 lg:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="block border-b border-line py-3.5 text-[17px] text-ink last:border-0">{l.label}</a>
          ))}
          {cvUrl && <a href={cvUrl} target="_blank" rel="noopener noreferrer" download className="mt-3 flex h-12 items-center justify-center rounded-md bg-accent font-medium text-accent-ink">{cvLabel}</a>}
        </nav>
      )}
    </header>
  );
}
