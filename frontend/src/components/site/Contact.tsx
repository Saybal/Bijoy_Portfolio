'use client';
import { useState } from 'react';
import type { Profile } from '@/lib/types';
import { Section } from './Section';
import { cl } from '@/lib/cloudinary';
import { findSocial } from '@/lib/format';
import { getCvDownloadUrl } from '@/lib/cv';

const primaryBtn = 'inline-flex h-9 items-center justify-center rounded-md bg-accent px-3.5 text-[14px] font-medium text-accent-ink transition-[filter] hover:brightness-95';
const btn = 'inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-ink/50 bg-transparent px-3.5 text-[14px] font-medium text-ink transition-colors hover:border-accent hover:bg-surface';

export function ContactSection({ profile }: { profile: Profile }) {
  const { contact, socials, hero } = profile;
  const subject = 'Hello from your portfolio';
  const mailtoUrl = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}`;
  const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contact.email)}&su=${encodeURIComponent(subject)}`;

  const openEmail = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const ua = navigator.userAgent;
    const isMobile =
      /Android|iPhone|iPad|iPod/i.test(ua) ||
      (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1); // iPads that report themselves as Macs
    if (isMobile) return; // let mailto: open the phone's default mail app
    e.preventDefault(); // laptops and desktops: open Gmail in the browser instead
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
  };
  const [notice, setNotice] = useState('');

  const linkedin = findSocial(socials, 'linkedin');
  const facebook = findSocial(socials, 'facebook');
  const otherSocials = socials.filter((s) => s.platform !== 'linkedin' && s.platform !== 'facebook');
  const cvUrl = getCvDownloadUrl(profile);

  const [copiedAddress, setCopiedAddress] = useState(false);

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(contact.fullAddress);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      window.prompt('Copy this full address:', contact.fullAddress);
    }
  };

  return (
    <Section id="contact" title="Contact" tone="alt" className="md:!py-[60px]">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_338px]">
        <div>
          <h3 className="font-display text-[clamp(40px,4.2vw,56px)] font-bold uppercase leading-[0.95] text-ink">{contact.headline}</h3>
          {contact.blurb && <p className="mt-6 text-[18px] text-ink">{contact.blurb}</p>}
          {contact.location && <p className="mt-3 text-[16px] text-muted">{contact.location}</p>}

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {contact.email && contact.fullAddress && (
              <>
                <a href={mailtoUrl} onClick={openEmail} className={primaryBtn}>Email me</a>
                <button type="button" onClick={copyAddress} className={btn}><span aria-live="polite">{copiedAddress ? 'Copied' : 'Copy address'}</span></button>
              </>
            )}

            {linkedin?.url ? (
              <a href={linkedin.url} target="_blank" rel="noopener noreferrer" className={btn}>
                {linkedin.label || 'LinkedIn'}
              </a>
            ) : (
              <button type="button" onClick={() => setNotice('LinkedIn link has not been added yet. Add it in Admin → Contact & links.')} className={btn}>
                LinkedIn
              </button>
            )}

            {facebook?.url ? (
              <a href={facebook.url} target="_blank" rel="noopener noreferrer" className={btn}>
                {facebook.label || 'Facebook'}
              </a>
            ) : (
              <button type="button" onClick={() => setNotice('Facebook link has not been added yet. Add it in Admin → Contact & links.')} className={btn}>
                Facebook
              </button>
            )}

            {cvUrl ? (
              <a href={cvUrl} target="_blank" rel="noopener noreferrer" download className={btn}>
                {hero.secondaryCtaLabel || 'Download CV'}
              </a>
            ) : (
              <button type="button" onClick={() => setNotice('CV link has not been added yet. Add your Google Drive or PDF link in Admin → Contact & links.')} className={btn}>
                {hero.secondaryCtaLabel || 'Download CV'}
              </button>
            )}

            {otherSocials.map((s) => (
              <a key={s._id ?? s.url} href={s.url} target="_blank" rel="noopener noreferrer" className={btn}>
                {s.label}
              </a>
            ))}
          </div>

          {contact.email && <p className="mt-5 break-all font-mono text-[14.5px] text-muted">{contact.email}</p>}
          {notice && <p className="mt-3 text-[13.5px] text-muted" role="status">{notice}</p>}
        </div>

        {contact.image && (
          <div className="relative mx-auto w-full max-w-[338px] lg:mx-0 lg:border-l lg:border-line lg:pl-[18px] lg:-ml-[18px]">
            <div className="bracket bg-white p-[1px]">
              <span className="bracket-tr" aria-hidden /><span className="bracket-bl" aria-hidden />
              <img src={cl(contact.image.url, 800)} alt={contact.image.alt || `Portrait of ${hero.name}`} loading="lazy" width={contact.image.width} height={contact.image.height} className="w-full" />
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
