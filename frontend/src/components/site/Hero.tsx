'use client';
import { useState } from 'react';
import type { Profile } from '@/lib/types';
import { cl } from '@/lib/cloudinary';
import { getCvDownloadUrl } from '@/lib/cv';

const primaryBtn = 'inline-flex h-[49px] items-center rounded-md bg-accent px-6 text-[17px] font-medium text-accent-ink transition-[filter] hover:brightness-95';
const outlineBtn = 'inline-flex h-[49px] cursor-pointer items-center rounded-md border border-ink/50 bg-transparent px-6 text-[17px] font-medium text-ink transition-colors hover:border-accent hover:bg-surface';

export function Hero({ profile }: { profile: Profile }) {
  const { hero } = profile;
  const cvUrl = getCvDownloadUrl(profile);
  const stats = hero.stats;
  const [cvMissing, setCvMissing] = useState(false);

  return (
    <div id="top" className="hero-grid relative">
      <div className="mx-auto max-w-[1568px] px-5 pb-14 pt-12 sm:px-8 md:pt-20 lg:px-10 lg:pb-20 lg:pt-[110px]">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_405px] lg:gap-16">
          <div className="hero-in">
            {hero.eyebrow && <p className="font-mono text-[13px] uppercase tracking-[0.22em] text-muted">{hero.eyebrow}</p>}
            <h1 className="mt-7 font-display text-[clamp(72px,9vw,124px)] font-bold uppercase leading-[0.9] tracking-[-0.01em] text-ink">{hero.name}</h1>
            <span className="tick-rule" style={{ width: 116 }} aria-hidden />
            {hero.headline && <p className="mt-9 max-w-[1000px] text-[22px] font-medium leading-snug text-ink md:text-[27px]">{hero.headline}</p>}
            {hero.tagline && <p className="mt-6 max-w-[640px] text-[18px] leading-[1.7] text-ink-soft md:text-[20px]">{hero.tagline}</p>}
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a href="#projects" className={primaryBtn}>{hero.primaryCtaLabel}</a>
              {cvUrl ? (
                <a href={cvUrl} target="_blank" rel="noopener noreferrer" download className={outlineBtn}>
                  {hero.secondaryCtaLabel || 'Download CV'}
                </a>
              ) : (
                <button type="button" onClick={() => setCvMissing(true)} className={outlineBtn}>
                  {hero.secondaryCtaLabel || 'Download CV'}
                </button>
              )}
              <a href="#contact" className={outlineBtn}>{hero.tertiaryCtaLabel}</a>
            </div>
            {cvMissing && !cvUrl && (
              <p className="mt-3 text-[14px] text-muted" role="status">
                CV link has not been added yet. Add your Google Drive or PDF link in Admin → Contact &amp; links.
              </p>
            )}
          </div>

          {hero.image && (
            <figure className="hero-in mx-auto w-full max-w-[405px] border border-line bg-surface p-[13px] lg:mx-0" style={{ animationDelay: '0.12s' }}>
              <img src={cl(hero.image.url, 900)} alt={hero.image.alt || `Portrait of ${hero.name}`} width={hero.image.width} height={hero.image.height} className="aspect-[4/5] w-full object-cover object-top" />
            </figure>
          )}
        </div>

        {stats.length > 0 && (
          <dl className="mt-14 grid border border-line bg-surface sm:grid-cols-3 lg:mt-[72px]">
            {stats.map((s, i) => (
              <div key={s._id ?? i} className="border-line px-5 py-5 sm:border-l sm:first:border-l-0 max-sm:border-t max-sm:first:border-t-0">
                <dd className="font-display text-[34px] font-bold uppercase leading-none text-ink">{s.value}</dd>
                <dt className="mt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
