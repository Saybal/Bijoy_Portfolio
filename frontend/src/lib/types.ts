export interface ImageAsset {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  resourceType: 'image' | 'raw';
  alt?: string;
}

export type SocialPlatform = 'linkedin' | 'facebook' | 'github' | 'instagram' | 'x' | 'youtube' | 'website' | 'other';

export interface Stat { _id?: string; value: string; label: string }
export interface Social { _id?: string; label: string; url: string; platform: SocialPlatform }

export interface Profile {
  siteTitle: string;
  metaDescription: string;
  hero: {
    eyebrow: string; name: string; headline: string; tagline: string;
    primaryCtaLabel: string; secondaryCtaLabel: string; tertiaryCtaLabel: string;
    image: ImageAsset | null; stats: Stat[];
  };
  about: string;
  projectCategories: string[];
  cvUrl?: string;
  cv: ImageAsset | null;
  contact: { headline: string; blurb: string; location: string; fullAddress: string; email: string; image: ImageAsset | null };
  socials: Social[];
}

interface ListItem { _id: string; order: number; published: boolean }
export interface Education extends ListItem {
  period: string; periodNote: string; degree: string; institution: string; logo: ImageAsset | null; summary: string; tags: string[]; collapsedTagCount: number;
}
export interface Experience extends ListItem {
  period: string; title: string; organization: string; description: string; isSample: boolean;
}
export interface Project extends ListItem {
  category: string; title: string; summary: string; tags: string[]; images: ImageAsset[]; visibleImageCount: number;
}
export interface Thesis extends ListItem {
  level: string; status: string; title: string; summary: string; tags: string[]; images: ImageAsset[]; visibleImageCount: number;
}
export interface Skill extends ListItem { title: string; description: string; isSample: boolean }

export interface Portfolio {
  profile: Profile | null;
  education: Education[];
  experience: Experience[];
  projects: Project[];
  thesis: Thesis[];
  skills: Skill[];
}

export interface AdminUser { id: string; email: string; name: string }
