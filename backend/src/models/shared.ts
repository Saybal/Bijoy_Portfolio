import { Schema } from 'mongoose';

export const assetSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    width: Number,
    height: Number,
    format: String,
    bytes: Number,
    resourceType: { type: String, enum: ['image', 'raw'], default: 'image' },
    alt: { type: String, default: '' },
  },
  { _id: false },
);

/** Fields shared by every orderable, publishable list item. */
export const listFields = {
  order: { type: Number, default: 0, index: true },
  published: { type: Boolean, default: true },
};
