'use client';
import { useState } from 'react';
import type { Experience } from '@/lib/types';
import { Section } from './Section';

export function SampleBadge() {
  return <span className="rounded-[3px] border border-accent px-1.5 py-[3px] font-mono text-[10px] uppercase leading-none tracking-wider text-[#b84d12] dark:text-accent">Sample</span>;
}

export function ExperienceSection({ items }: { items: Experience[] }) {
  const [hideSamples, setHide] = useState(false);
  if (items.length === 0) return null;
  const hasSamples = items.some((i) => i.isSample);
  const visible = hideSamples ? items.filter((i) => !i.isSample) : items;

  return (
    <Section
      id="experience"
      title="Experience"
      aside={
        hasSamples ? (
          <button type="button" onClick={() => setHide((v) => !v)} aria-pressed={hideSamples} className="mt-6 rounded-md border border-line bg-surface px-4 py-3 text-[14px] text-ink transition-colors hover:border-accent">
            {hideSamples ? 'Show samples' : 'Hide samples'}
          </button>
        ) : null
      }
    >
      {visible.length === 0 ? (
        <p className="border-y border-line py-10 text-muted">Sample entries are hidden. Select “Show samples” to see them.</p>
      ) : (
        <ol className="border-y border-line">
          {visible.map((e) => (
            <li key={e._id} className="grid gap-3 border-t border-line py-8 first:border-t-0 md:grid-cols-[200px_minmax(0,1fr)] md:gap-0">
              <div className="space-y-2.5 pt-1.5">
                <p className="font-mono text-[13px] uppercase leading-[1.55] tracking-[0.08em] text-muted">{e.period}</p>
                {e.isSample && <SampleBadge />}
              </div>
              <div>
                <h3 className="font-display text-[30px] font-bold leading-[1.1] text-ink md:text-[33px]">{e.title}</h3>
                <p className="mt-2 text-[15.5px] text-muted">{e.organization}</p>
                {e.description && <p className="mt-4 text-[15.5px] text-ink">{e.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
