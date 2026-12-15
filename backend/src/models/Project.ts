import { Schema, model } from 'mongoose';
import { assetSchema, listFields } from './shared.js';

const projectSchema = new Schema(
  {
    category: { type: String, required: true },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    tags: { type: [String], default: [] },
    images: { type: [assetSchema], default: [] },
    visibleImageCount: { type: Number, default: 3, min: 1, max: 12 },
    ...listFields,
  },
  { timestamps: true },
);

export const Project = model('Project', projectSchema);
