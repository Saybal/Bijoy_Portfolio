import type { Profile } from '@/lib/types';
import { findSocial } from '@/lib/format';

export function Footer({ profile }: { profile: Profile }) {
  const linkedin = findSocial(profile.socials, 'linkedin');
  const link = 'underline underline-offset-4 hover:text-accent';
  return (
    <>
      <div className="border-t border-line bg-line/60" aria-hidden><div className="h-3 w-1/3 bg-accent" /></div>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-5 py-7 font-mono text-[13px] text-ink sm:px-8 lg:px-10">
          <p>© {new Date().getFullYear()} {profile.hero.name}</p>
          <p>
            {linkedin && <><a href={linkedin.url} target="_blank" rel="noopener noreferrer" className={link}>LinkedIn</a><span className="px-2">·</span></>}
            <a href="#top" className={link}>Back to top</a>
          </p>
        </div>
      </footer>
    </>
  );
}
