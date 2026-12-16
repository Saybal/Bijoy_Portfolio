// import { z } from 'zod';
// import sanitizeHtml from 'sanitize-html';
// import { env } from '../config/env.js';

// /** Strip every HTML tag and control character. Content is plain text and rendered escaped by React. */
// export function clean(input: string): string {
//   const stripped = sanitizeHtml(input, { allowedTags: [], allowedAttributes: {} });
//   return stripped
//     .replace(/&lt;/g, '<')
//     .replace(/&gt;/g, '>')
//     .replace(/&quot;/g, '"')
//     .replace(/&#39;|&#x27;/g, "'")
//     .replace(/&amp;/g, '&')
//     // eslint-disable-next-line no-control-regex
//     .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
// }

// export const text = (max: number) => z.string().trim().max(max, `Max ${max} characters`).transform(clean);
// export const requiredText = (max: number, label = 'This field') =>
//   z.string().trim().min(1, `${label} is required`).max(max, `Max ${max} characters`).transform(clean);
// export const tagList = z.array(requiredText(80)).max(40, 'Max 40 items');

// export const httpUrl = z
//   .string()
//   .trim()
//   .max(500)
//   .url('Enter a valid URL')
//   .refine((u) => /^https?:\/\//i.test(u), 'URL must start with http:// or https://');

// const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id');
// export const reorderSchema = z.object({ ids: z.array(objectId).min(1).max(500) });

// /** Assets must live in our Cloudinary account and folder – prevents pointing at arbitrary URLs or public ids. */
// export const assetSchema = z.object({
//   url: z
//     .string()
//     .url()
//     .refine(
//       (u) => !env.CLOUDINARY_CLOUD_NAME || u.startsWith(`https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/`),
//       'Image must be hosted on Cloudinary',
//     ),
//   publicId: z.string().min(1).max(300).refine((p) => p.startsWith(`${env.CLOUDINARY_FOLDER}/`), 'Invalid asset reference'),
//   width: z.number().int().positive().optional(),
//   height: z.number().int().positive().optional(),
//   format: z.string().max(10).optional(),
//   bytes: z.number().int().nonnegative().optional(),
//   resourceType: z.enum(['image', 'raw']).default('image'),
//   alt: text(200).default(''),
// });

// const listFlags = { published: z.boolean().default(true) };

// export const educationSchema = z.object({
//   period: requiredText(80, 'Period'),
//   periodNote: text(60).default(''),
//   degree: requiredText(160, 'Degree'),
//   institution: requiredText(300, 'Institution'),
//   summary: text(2000).default(''),
//   tags: tagList.default([]),
//   collapsedTagCount: z.number().int().min(1).max(50).default(8),
//   ...listFlags,
// });

// export const experienceSchema = z.object({
//   period: requiredText(80, 'Period'),
//   title: requiredText(160, 'Job title'),
//   organization: requiredText(200, 'Organisation'),
//   description: text(1500).default(''),
//   isSample: z.boolean().default(false),
//   ...listFlags,
// });

// export const projectSchema = z.object({
//   category: requiredText(40, 'Category'),
//   title: requiredText(160, 'Title'),
//   summary: text(1500).default(''),
//   tags: tagList.default([]),
//   images: z.array(assetSchema).max(20).default([]),
//   visibleImageCount: z.number().int().min(1).max(12).default(3),
//   ...listFlags,
// });

// export const thesisSchema = z.object({
//   level: requiredText(60, 'Level'),
//   status: text(60).default(''),
//   title: requiredText(300, 'Title'),
//   summary: text(2000).default(''),
//   tags: tagList.default([]),
//   images: z.array(assetSchema).max(20).default([]),
//   visibleImageCount: z.number().int().min(1).max(12).default(3),
//   ...listFlags,
// });

// export const skillSchema = z.object({
//   title: requiredText(120, 'Title'),
//   description: text(600).default(''),
//   isSample: z.boolean().default(false),
//   ...listFlags,
// });

// export const profileSchema = z.object({
//   siteTitle: text(120).default(''),
//   metaDescription: text(300).default(''),
//   hero: z.object({
//     eyebrow: text(120).default(''),
//     name: requiredText(80, 'Name'),
//     headline: text(200).default(''),
//     tagline: text(400).default(''),
//     primaryCtaLabel: requiredText(40).default('View projects'),
//     secondaryCtaLabel: requiredText(40).default('Download CV'),
//     tertiaryCtaLabel: requiredText(40).default('Get in touch'),
//     image: assetSchema.nullable().default(null),
//     stats: z.array(z.object({ value: requiredText(30), label: requiredText(40) })).max(6).default([]),
//   }),
//   about: text(5000).default(''),
//   projectCategories: z.array(requiredText(40)).max(20).default([]),
//   cvUrl: httpUrl.or(z.literal('')).default(''),
//   cv: assetSchema.nullable().default(null),
//   contact: z.object({
//     headline: text(120).default(''),
//     blurb: text(400).default(''),
//     location: text(120).default(''),
//     email: z.string().trim().max(200).email('Enter a valid email').or(z.literal('')).default(''),
//     image: assetSchema.nullable().default(null),
//   }),
//   socials: z
//     .array(
//       z.object({
//         label: requiredText(40),
//         url: httpUrl,
//         platform: z.enum(['linkedin', 'facebook', 'github', 'instagram', 'x', 'youtube', 'website', 'other']).default('other'),
//       }),
//     )
//     .max(10)
//     .default([]),
// });

// export const loginSchema = z.object({
//   email: z.string().trim().toLowerCase().email().max(200),
//   password: z.string().min(1).max(200),
// });

// export const changePasswordSchema = z.object({
//   currentPassword: z.string().min(1).max(200),
//   newPassword: z
//     .string()
//     .min(10, 'Use at least 10 characters')
//     .max(200)
//     .refine((p) => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p), 'Include upper-case, lower-case and a number'),
// });

// export const deleteUploadSchema = z.object({
//   publicId: z.string().min(1).max(300),
//   resourceType: z.enum(['image', 'raw']).default('image'),
// });


import { z } from 'zod';
import { env } from '../config/env.js';

/**
 * Strip HTML and control characters. All content is plain text that React renders escaped,
 * so removing markup is a defence-in-depth step. Dependency-free on purpose (no ESM-only packages).
 */
export function clean(input: string): string {
  let out = input;
  for (let i = 0; i < 5; i++) {
    const next = out
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\/?[a-z!?][^>]*>/gi, '');
    if (next === out) break; // repeat so nested tricks like "<<b>script>" cannot re-form a tag
    out = next;
  }
  // eslint-disable-next-line no-control-regex
  return out.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

export const text = (max: number) => z.string().trim().max(max, `Max ${max} characters`).transform(clean);
export const requiredText = (max: number, label = 'This field') =>
  z.string().trim().min(1, `${label} is required`).max(max, `Max ${max} characters`).transform(clean);
export const tagList = z.array(requiredText(80)).max(40, 'Max 40 items');

export const httpUrl = z
  .string()
  .trim()
  .max(2000)
  .url('Enter a valid URL')
  .refine((u) => /^https?:\/\//i.test(u), 'URL must start with http:// or https://');

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id');
export const reorderSchema = z.object({ ids: z.array(objectId).min(1).max(500) });

/** Assets must live in our Cloudinary account and folder – prevents pointing at arbitrary URLs or public ids. */
export const assetSchema = z.object({
  url: z
    .string()
    .url()
    .refine(
      (u) => !env.CLOUDINARY_CLOUD_NAME || u.startsWith(`https://res.cloudinary.com/${env.CLOUDINARY_CLOUD_NAME}/`),
      'Image must be hosted on Cloudinary',
    ),
  publicId: z
    .string()
    .min(1)
    .max(300)
    .refine((p) => p.toLowerCase().startsWith(`${env.CLOUDINARY_FOLDER.toLowerCase()}/`), 'Invalid asset reference'),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  format: z.string().max(10).optional(),
  bytes: z.number().int().nonnegative().optional(),
  resourceType: z.enum(['image', 'raw']).default('image'),
  alt: text(200).default(''),
});

const listFlags = { published: z.boolean().default(true) };

export const educationSchema = z.object({
  period: requiredText(80, 'Period'),
  periodNote: text(60).default(''),
  degree: requiredText(160, 'Degree'),
  institution: requiredText(300, 'Institution'),
  summary: text(2000).default(''),
  tags: tagList.default([]),
  collapsedTagCount: z.number().int().min(1).max(50).default(8),
  ...listFlags,
});

export const experienceSchema = z.object({
  period: requiredText(80, 'Period'),
  title: requiredText(160, 'Job title'),
  organization: requiredText(200, 'Organisation'),
  description: text(1500).default(''),
  isSample: z.boolean().default(false),
  ...listFlags,
});

export const projectSchema = z.object({
  category: requiredText(40, 'Category'),
  title: requiredText(160, 'Title'),
  summary: text(1500).default(''),
  tags: tagList.default([]),
  images: z.array(assetSchema).max(20).default([]),
  visibleImageCount: z.number().int().min(1).max(12).default(3),
  ...listFlags,
});

export const thesisSchema = z.object({
  level: requiredText(60, 'Level'),
  status: text(60).default(''),
  title: requiredText(300, 'Title'),
  summary: text(2000).default(''),
  tags: tagList.default([]),
  images: z.array(assetSchema).max(20).default([]),
  visibleImageCount: z.number().int().min(1).max(12).default(3),
  ...listFlags,
});

export const skillSchema = z.object({
  title: requiredText(120, 'Title'),
  description: text(600).default(''),
  isSample: z.boolean().default(false),
  ...listFlags,
});

export const profileSchema = z.object({
  siteTitle: text(120).default(''),
  metaDescription: text(300).default(''),
  hero: z.object({
    eyebrow: text(120).default(''),
    name: requiredText(80, 'Name'),
    headline: text(200).default(''),
    tagline: text(400).default(''),
    primaryCtaLabel: requiredText(40).default('View projects'),
    secondaryCtaLabel: requiredText(40).default('Download CV'),
    tertiaryCtaLabel: requiredText(40).default('Get in touch'),
    image: assetSchema.nullable().default(null),
    stats: z.array(z.object({ value: requiredText(30), label: requiredText(40) })).max(6).default([]),
  }),
  about: text(5000).default(''),
  projectCategories: z.array(requiredText(40)).max(20).default([]),
  cvUrl: httpUrl.or(z.literal('')).default(''),
  cv: assetSchema.nullable().default(null),
  contact: z.object({
    headline: text(120).default(''),
    blurb: text(400).default(''),
    location: text(120).default(''),
    email: z.string().trim().max(200).email('Enter a valid email').or(z.literal('')).default(''),
    image: assetSchema.nullable().default(null),
  }),
  socials: z
    .array(
      z.object({
        label: requiredText(40),
        url: httpUrl,
        platform: z.enum(['linkedin', 'facebook', 'github', 'instagram', 'x', 'youtube', 'website', 'other']).default('other'),
      }),
    )
    .max(10)
    .default([]),
});

export const contactProfileSchema = z.object({
  cvUrl: profileSchema.shape.cvUrl,
  cv: profileSchema.shape.cv,
  contact: profileSchema.shape.contact,
  socials: profileSchema.shape.socials,
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z
    .string()
    .min(10, 'Use at least 10 characters')
    .max(200)
    .refine((p) => /[a-z]/.test(p) && /[A-Z]/.test(p) && /\d/.test(p), 'Include upper-case, lower-case and a number'),
});

export const deleteUploadSchema = z.object({
  publicId: z.string().min(1).max(300),
  resourceType: z.enum(['image', 'raw']).default('image'),
});