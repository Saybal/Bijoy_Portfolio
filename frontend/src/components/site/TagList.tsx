'use client';
import { useState } from 'react';

export function TagList({ tags, limit }: { tags: string[]; limit: number }) {
  const [all, setAll] = useState(false);
  if (tags.length === 0) return null;
  const collapsible = tags.length > limit;
  const shown = all || !collapsible ? tags : tags.slice(0, limit);
  return (
    <ul className="mt-5 flex flex-wrap gap-2.5">
      {shown.map((t) => (
        <li key={t} className="rounded-full border border-line px-3.5 py-[9px] text-[13px] leading-none text-ink">{t}</li>
      ))}
      {collapsible && (
        <li>
          <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="rounded-full border border-line bg-surface px-3.5 py-[9px] text-[13px] leading-none text-ink hover:border-accent">
            {all ? 'Show fewer' : 'Show all'}
          </button>
        </li>
      )}
    </ul>
  );
}
