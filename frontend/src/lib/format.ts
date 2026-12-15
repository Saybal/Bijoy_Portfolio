import type { Social } from './types';
export const findSocial = (socials: Social[], platform: Social['platform']) => socials.find((s) => s.platform === platform);
export const paragraphs = (text: string) => text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
