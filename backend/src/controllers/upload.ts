import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { deleteAsset, uploadBuffer } from '../utils/assets.js';
import { matchesSignature } from '../middleware/upload.js';
import { deleteUploadSchema } from '../validators/schemas.js';
import { env } from '../config/env.js';
import { Profile } from '../models/Profile.js';
import { Project } from '../models/Project.js';
import { Thesis } from '../models/Thesis.js';
import { Education } from '../models/Education.js';

const FOLDERS = new Set(['profile', 'projects', 'thesis', 'contact', 'documents', 'education']);

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No file received. Choose an image to upload.');
  if (!matchesSignature(req.file.buffer, 'image')) throw ApiError.badRequest('That file is not a valid JPG, PNG or WebP image.');
  const folder = FOLDERS.has(String(req.body?.folder)) ? String(req.body.folder) : 'misc';
  const asset = await uploadBuffer(req.file.buffer, { folder, resourceType: 'image' });
  res.status(201).json({ asset });
});

export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest('No file received. Choose a PDF to upload.');
  if (!matchesSignature(req.file.buffer, 'pdf')) throw ApiError.badRequest('That file is not a valid PDF.');
  const base = req.file.originalname.replace(/\.pdf$/i, '').replace(/[^a-z0-9-_]+/gi, '-').slice(0, 60) || 'document';
  const asset = await uploadBuffer(req.file.buffer, { folder: 'documents', resourceType: 'raw', filename: `${base}-${Date.now()}.pdf` });
  res.status(201).json({ asset });
});

/** Used to discard an upload the admin never saved. Refuses anything still referenced by live content. */
export const removeUpload = asyncHandler(async (req, res) => {
  const { publicId, resourceType } = deleteUploadSchema.parse(req.body);
  if (!publicId.toLowerCase().startsWith(`${env.CLOUDINARY_FOLDER.toLowerCase()}/`)) throw ApiError.forbidden('Not an asset managed by this portfolio');
  const [profile, project, thesis, education] = await Promise.all([
    Profile.exists({ $or: [{ 'hero.image.publicId': publicId }, { 'contact.image.publicId': publicId }, { 'cv.publicId': publicId }] }),
    Project.exists({ 'images.publicId': publicId }),
    Thesis.exists({ 'images.publicId': publicId }),
    Education.exists({ 'logo.publicId': publicId })
  ]);
  if (profile || project || thesis || education) throw ApiError.conflict('This file is in use. Remove it from its item and save first.');
  await deleteAsset({ publicId, resourceType });
  res.json({ ok: true });
});
