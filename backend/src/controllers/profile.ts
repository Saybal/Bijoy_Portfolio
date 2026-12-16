import { asyncHandler } from '../utils/asyncHandler.js';
import { Profile } from '../models/Profile.js';
import { contactProfileSchema, profileSchema } from '../validators/schemas.js';
import { compact, deleteAssets, removedAssets, type ImageAsset } from '../utils/assets.js';

export const profileAssets = (p: Record<string, any> | null | undefined): ImageAsset[] => // eslint-disable-line @typescript-eslint/no-explicit-any
  p ? compact<ImageAsset>([p.hero?.image, p.contact?.image, p.cv]) : [];

const contactAssets = (p: Record<string, any> | null | undefined): ImageAsset[] => // eslint-disable-line @typescript-eslint/no-explicit-any
  p ? compact<ImageAsset>([p.contact?.image, p.cv]) : [];

export const getProfile = asyncHandler(async (_req, res) => {
  const profile = await Profile.findOne({ key: 'main' }).lean();
  res.json({ profile });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const data = profileSchema.parse(req.body);
  const existing = await Profile.findOne({ key: 'main' });
  const before = profileAssets(existing?.toObject());
  const profile = await Profile.findOneAndUpdate(
    { key: 'main' },
    { $set: data, $setOnInsert: { key: 'main' } },
    { new: true, upsert: true, runValidators: true },
  ).lean();
  await deleteAssets(removedAssets(before, profileAssets(profile)));
  res.json({ profile });
});

export const updateContactProfile = asyncHandler(async (req, res) => {
  const data = contactProfileSchema.parse(req.body);
  const existing = await Profile.findOne({ key: 'main' });
  const before = contactAssets(existing?.toObject());
  const setOnInsert = existing ? { key: 'main' } : { key: 'main', 'hero.name': 'Bijoy Das' };
  const profile = await Profile.findOneAndUpdate(
    { key: 'main' },
    { $set: data, $setOnInsert: setOnInsert },
    { new: true, upsert: true, runValidators: true },
  ).lean();
  await deleteAssets(removedAssets(before, contactAssets(profile)));
  res.json({ profile });
});
