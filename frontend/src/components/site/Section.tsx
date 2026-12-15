import type { ReactNode } from 'react';

interface Props { id: string; title: string; aside?: ReactNode; children: ReactNode; tone?: 'base' | 'alt'; className?: string }

export function Section({ id, title, aside, children, tone = 'base', className = '' }: Props) {
  return (
    <section id={id} className={`border-t border-line ${tone === 'alt' ? 'bg-bg-alt' : ''}`}>
      <div className={`mx-auto grid max-w-[1400px] gap-8 px-5 py-14 sm:px-8 md:py-20 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-x-[72px] lg:px-10 ${className}`}>
        <div>
          <h2 className="font-display text-[44px] font-bold uppercase leading-none tracking-tight text-ink md:text-[52px]">{title}</h2>
          <span className="tick-rule" aria-hidden />
          {aside}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
