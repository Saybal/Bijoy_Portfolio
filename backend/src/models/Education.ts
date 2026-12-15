import { Schema, model } from 'mongoose';
import { listFields } from './shared.js';

const educationSchema = new Schema(
  {
    period: { type: String, required: true },
    periodNote: { type: String, default: '' },
    degree: { type: String, required: true },
    institution: { type: String, required: true },
    summary: { type: String, default: '' },
    tags: { type: [String], default: [] },
    collapsedTagCount: { type: Number, default: 8, min: 1, max: 50 },
    ...listFields,
  },
  { timestamps: true },
);

export const Education = model('Education', educationSchema);
