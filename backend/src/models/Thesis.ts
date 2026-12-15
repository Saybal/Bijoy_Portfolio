import { Schema, model } from 'mongoose';
import { assetSchema, listFields } from './shared.js';

const thesisSchema = new Schema(
  {
    level: { type: String, required: true },
    status: { type: String, default: '' },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    tags: { type: [String], default: [] },
    images: { type: [assetSchema], default: [] },
    visibleImageCount: { type: Number, default: 3, min: 1, max: 12 },
    ...listFields,
  },
  { timestamps: true },
);

export const Thesis = model('Thesis', thesisSchema);
