import { z, type ZodError } from 'zod';

const req = (label: string, max: number) => z.string().trim().min(1, `${label} is required`).max(max, `Keep ${label.toLowerCase()} under ${max} characters`);
const opt = (max: number) => z.string().trim().max(max, `Keep this under ${max} characters`);
const tags = z.array(z.string().trim().min(1).max(80)).max(40, 'Max 40 items');
const asset = z.object({ url: z.string().url(), publicId: z.string().min(1) }).passthrough();
const url = z.string().trim().url('Enter a full URL, e.g. https://…').refine((u) => /^https?:\/\//i.test(u), 'URL must start with http:// or https://');

export const educationSchema = z.object({
  period: req('Period', 80), periodNote: opt(60), degree: req('Degree', 160), institution: req('Institution', 300),
  logo: asset.nullable(), summary: opt(2000), tags, collapsedTagCount: z.number().int().min(1, 'At least 1').max(50), published: z.boolean(),
});
export const experienceSchema = z.object({
  period: req('Period', 80), title: req('Job title', 160), organization: req('Organisation', 200),
  description: opt(1500), isSample: z.boolean(), published: z.boolean(),
});
export const projectSchema = z.object({
  category: req('Category', 40), title: req('Title', 160), summary: opt(1500), tags,
  images: z.array(asset).max(20, 'Max 20 images'), visibleImageCount: z.number().int().min(1).max(12), published: z.boolean(),
});
export const thesisSchema = z.object({
  level: req('Level', 60), status: opt(60), title: req('Title', 300), summary: opt(2000), tags,
  images: z.array(asset).max(20, 'Max 20 images'), visibleImageCount: z.number().int().min(1).max(12), published: z.boolean(),
});
export const skillSchema = z.object({ title: req('Title', 120), description: opt(600), isSample: z.boolean(), published: z.boolean() });

export const profileSchema = z.object({
  siteTitle: opt(120), metaDescription: opt(300),
  hero: z.object({
    eyebrow: opt(120), name: req('Name', 80), headline: opt(200), tagline: opt(400),
    primaryCtaLabel: req('Button label', 40), secondaryCtaLabel: req('Button label', 40), tertiaryCtaLabel: req('Button label', 40),
    image: asset.nullable(), stats: z.array(z.object({ value: req('Value', 30), label: req('Label', 40) })).max(6),
  }),
  about: opt(5000),
  projectCategories: z.array(req('Category', 40)).max(20),
  cvUrl: url.or(z.literal('')).default(''),
  cv: asset.nullable(),
  contact: z.object({
    headline: opt(120), blurb: opt(400), location: opt(120), fullAddress: opt(500),
    email: z.string().trim().email('Enter a valid email address').or(z.literal('')), image: asset.nullable(),
  }),
  socials: z.array(z.object({ label: req('Label', 40), url, platform: z.string() })).max(10),
});

export const contactProfileSchema = profileSchema.pick({ cvUrl: true, cv: true, contact: true, socials: true });

export const loginSchema = z.object({ email: z.string().trim().email('Enter a valid email address'), password: z.string().min(1, 'Enter your password') });
export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(10, 'Use at least 10 characters').refine((p) => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p), 'Include upper-case, lower-case and a number'),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ['confirm'], message: 'Passwords do not match' });

export function zodErrors(err: ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const i of err.issues) out[i.path.join('.')] ??= i.message;
  return out;
}
