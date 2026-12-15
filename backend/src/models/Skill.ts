import { Schema, model } from 'mongoose';
import { listFields } from './shared.js';

const skillSchema = new Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    isSample: { type: Boolean, default: false },
    ...listFields,
  },
  { timestamps: true },
);

export const Skill = model('Skill', skillSchema);
