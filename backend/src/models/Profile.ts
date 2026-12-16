import { Schema, model } from 'mongoose';
import { assetSchema } from './shared.js';

const stat = new Schema({ value: { type: String, required: true }, label: { type: String, required: true } }, { _id: true });
const social = new Schema(
  {
    label: { type: String, required: true },
    url: { type: String, required: true },
    platform: { type: String, enum: ['linkedin', 'facebook', 'github', 'instagram', 'x', 'youtube', 'website', 'other'], default: 'other' },
  },
  { _id: true },
);

/** Singleton document (key = "main") holding everything that is not a repeating list. */
const profileSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true, immutable: true },
    siteTitle: { type: String, default: '' },
    metaDescription: { type: String, default: '' },
    hero: {
      eyebrow: { type: String, default: '' },
      name: { type: String, required: true },
      headline: { type: String, default: '' },
      tagline: { type: String, default: '' },
      primaryCtaLabel: { type: String, default: 'View projects' },
      secondaryCtaLabel: { type: String, default: 'Download CV' },
      tertiaryCtaLabel: { type: String, default: 'Get in touch' },
      image: { type: assetSchema, default: null },
      stats: { type: [stat], default: [] },
    },
    about: { type: String, default: '' },
    projectCategories: { type: [String], default: [] },
    cvUrl: { type: String, default: '' },
    cv: { type: assetSchema, default: null },
    contact: {
      headline: { type: String, default: '' },
      blurb: { type: String, default: '' },
      location: { type: String, default: '' },
      fullAddress: { type: String, default: '' },
      email: { type: String, default: '' },
      image: { type: assetSchema, default: null },
    },
    socials: { type: [social], default: [] },
  },
  { timestamps: true },
);

export const Profile = model('Profile', profileSchema);
