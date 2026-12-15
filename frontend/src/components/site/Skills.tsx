import type { Skill } from '@/lib/types';
import { Section } from './Section';
import { SampleBadge } from './Experience';

export function SkillsSection({ items }: { items: Skill[] }) {
  if (items.length === 0) return null;
  return (
    <Section id="skills" title="Skills">
      <ul className="grid gap-3 md:grid-cols-2">
        {items.map((s) => (
          <li key={s._id} className={`border p-6 ${s.isSample ? 'border-accent/25 bg-accent-wash' : 'border-line bg-surface'}`}>
            <h3 className="flex items-center gap-3 font-display text-[26px] font-bold leading-tight text-ink">
              {s.title}
              {s.isSample && <SampleBadge />}
            </h3>
            {s.description && <p className="mt-3.5 text-[15.5px] leading-[1.55] text-ink">{s.description}</p>}
          </li>
        ))}
      </ul>
    </Section>
  );
}
