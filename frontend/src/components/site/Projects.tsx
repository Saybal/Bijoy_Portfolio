'use client';
import { useMemo, useState } from 'react';
import type { Project } from '@/lib/types';
import { Section } from './Section';
import { ImageGallery } from './ImageGallery';

export function ProjectsSection({ items, categories }: { items: Project[]; categories: string[] }) {
  const [filter, setFilter] = useState('All');
  const chips = useMemo(() => {
    const present = new Set(items.map((p) => p.category));
    const ordered = categories.filter((c) => present.has(c));
    for (const c of present) if (!ordered.includes(c)) ordered.push(c);
    return ['All', ...ordered];
  }, [items, categories]);
  if (items.length === 0) return null;

  // Numbering stays tied to the full list so "P3" never changes when filtering.
  const numbered = items.map((p, i) => ({ p, n: i + 1 }));
  const visible = filter === 'All' ? numbered : numbered.filter(({ p }) => p.category === filter);

  return (
    <Section id="projects" title="Projects">
      <div role="group" aria-label="Filter projects by category" className="flex flex-wrap gap-2.5 border-b border-line pb-6">
        {chips.map((c) => (
          <button key={c} type="button" onClick={() => setFilter(c)} aria-pressed={filter === c}
            className={`h-11 rounded-full border px-5 text-[16px] transition-colors ${filter === c ? 'border-ink bg-surface font-medium text-ink' : 'border-line text-ink hover:border-accent'}`}>
            {c}
          </button>
        ))}
      </div>

      <ol className="mt-12 space-y-14 md:space-y-[72px]">
        {visible.map(({ p, n }) => (
          <li key={p._id} className="grid gap-3 md:grid-cols-[170px_minmax(0,1fr)] md:gap-0">
            <p className="pt-2 font-mono text-[13px] uppercase tracking-[0.08em] text-muted">P{n} · {p.category}</p>
            <article>
              <h3 className="font-display text-[30px] font-bold leading-[1.1] text-ink md:text-[34px]">{p.title}</h3>
              {p.summary && <p className="mt-4 max-w-[900px] text-[17px] leading-[1.6] text-ink">{p.summary}</p>}
              {p.tags.length > 0 && <p className="mt-4 text-[14px] uppercase text-muted">{p.tags.join(' · ')}</p>}
              <ImageGallery images={p.images} visibleCount={p.visibleImageCount} label={p.title} />
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
