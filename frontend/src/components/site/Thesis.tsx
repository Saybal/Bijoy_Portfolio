import type { Thesis } from '@/lib/types';
import { Section } from './Section';
import { ImageGallery } from './ImageGallery';

export function ThesisSection({ items }: { items: Thesis[] }) {
  if (items.length === 0) return null;
  return (
    <Section id="research" title="Thesis">
      <ol className="border-y border-line">
        {items.map((t) => (
          <li key={t._id} className="grid gap-3 border-t border-line py-10 first:border-t-0 md:grid-cols-[170px_minmax(0,1fr)] md:gap-0 md:py-12">
            <p className="pt-2 font-mono text-[13px] uppercase leading-[1.55] tracking-[0.08em] text-muted">
              {t.level}
              {t.status && <><br />{t.status}</>}
            </p>
            <article>
              <h3 className="max-w-[880px] font-display text-[28px] font-bold leading-[1.12] text-ink md:text-[34px]">{t.title}</h3>
              {t.summary && <p className="mt-4 max-w-[900px] text-[16.5px] leading-[1.6] text-ink">{t.summary}</p>}
              {t.tags.length > 0 && <p className="mt-4 text-[14.5px] text-muted">{t.tags.join(' · ')}</p>}
              <ImageGallery images={t.images} visibleCount={t.visibleImageCount} label={t.title} />
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
