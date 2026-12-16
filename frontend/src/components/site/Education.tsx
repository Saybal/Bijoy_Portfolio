import type { Education } from '@/lib/types';
import { Section } from './Section';
import { TagList } from './TagList';
import { cl } from '@/lib/cloudinary';

export function EducationSection({ items }: { items: Education[] }) {
  if (items.length === 0) return null;
  return (
    <Section id="education" title="Education">
      <ol className="border-y border-line">
        {items.map((e) => (
          <li key={e._id} className="grid gap-3 border-t border-line py-9 first:border-t-0 md:grid-cols-[200px_minmax(0,1fr)] md:gap-0 md:py-[42px]">
            <p className="pt-1.5 font-mono text-[13px] uppercase leading-[1.55] tracking-[0.08em] text-muted">
              {e.period}
              {e.periodNote && <><br />{e.periodNote}</>}
            </p>
            <div className="flex flex-col gap-5 sm:flex-row sm:gap-7">
              {e.logo && (
                <img
                  src={cl(e.logo.url, 320)}
                  alt={e.logo.alt || `${e.institution} logo`}
                  loading="lazy"
                  className="h-[78px] w-[140px] shrink-0 rounded-sm bg-white object-contain p-2"
                />
              )}
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[30px] font-bold leading-[1.1] text-ink md:text-[33px]">{e.degree}</h3>
                <p className="mt-2 text-[15.5px] text-muted">{e.institution}</p>
                {e.summary && <p className="mt-5 max-w-[880px] whitespace-pre-line text-[15.5px] leading-[1.6] text-ink">{e.summary}</p>}
                <TagList tags={e.tags} limit={e.collapsedTagCount} />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}
