import { Schema, model } from 'mongoose';
import { listFields } from './shared.js';

const experienceSchema = new Schema(
  {
    period: { type: String, required: true },
    title: { type: String, required: true },
    organization: { type: String, required: true },
    description: { type: String, default: '' },
    isSample: { type: Boolean, default: false },
    ...listFields,
  },
  { timestamps: true },
);

export const Experience = model('Experience', experienceSchema);
