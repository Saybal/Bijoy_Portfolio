import type { SVGProps } from 'react';
type P = SVGProps<SVGSVGElement>;
const base = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true } as const;

export const LinkedInIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.78-2.06 4.04 0 4.78 2.66 4.78 6.12V21h-4v-4.95c0-1.18-.02-2.7-1.65-2.7-1.65 0-1.9 1.29-1.9 2.62V21h-4V9.75Z" /></svg>
);
export const FacebookIcon = (p: P) => (
  <svg {...base} {...p}><path d="M13.5 21v-7.5h2.52l.4-3H13.5V8.6c0-.87.24-1.46 1.5-1.46h1.6V4.46A21 21 0 0 0 14.27 4.4c-2.3 0-3.87 1.4-3.87 3.97v2.13H7.8v3h2.6V21h3.1Z" /></svg>
);
export const GlobeIcon = (p: P) => (
  <svg {...base} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" /></svg>
);
export const GithubIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.48.09.65-.2.65-.46v-1.6c-2.65.58-3.2-1.27-3.2-1.27-.44-1.1-1.06-1.4-1.06-1.4-.87-.6.07-.58.07-.58.96.07 1.47.99 1.47.99.85 1.46 2.24 1.04 2.78.8.09-.62.33-1.04.6-1.28-2.1-.24-4.34-1.05-4.34-4.68 0-1.03.37-1.88.98-2.54-.1-.24-.43-1.2.1-2.5 0 0 .8-.26 2.62.97a9 9 0 0 1 4.77 0c1.82-1.23 2.62-.97 2.62-.97.53 1.3.2 2.26.1 2.5.6.66.98 1.5.98 2.54 0 3.64-2.24 4.44-4.36 4.67.34.3.65.87.65 1.77v2.6c0 .26.17.56.66.46A9.5 9.5 0 0 0 12 2.5Z" /></svg>
);

import type { SocialPlatform } from '@/lib/types';
export function SocialIcon({ platform, ...p }: { platform: SocialPlatform } & P) {
  if (platform === 'linkedin') return <LinkedInIcon {...p} />;
  if (platform === 'facebook') return <FacebookIcon {...p} />;
  if (platform === 'github') return <GithubIcon {...p} />;
  return <GlobeIcon {...p} />;
}
