import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

const memory = multer.memoryStorage();

export const imageUpload = multer({
  storage: memory,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) =>
    IMAGE_MIMES.has(file.mimetype) ? cb(null, true) : cb(ApiError.badRequest('Only JPG, PNG or WebP images are allowed.')),
});

export const documentUpload = multer({
  storage: memory,
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (_req, file, cb) =>
    file.mimetype === 'application/pdf' ? cb(null, true) : cb(ApiError.badRequest('Only PDF files are allowed.')),
});

/** The declared MIME type can be spoofed; confirm the real file signature too. */
export function matchesSignature(buf: Buffer, kind: 'image' | 'pdf'): boolean {
  if (kind === 'pdf') return buf.subarray(0, 5).toString('latin1') === '%PDF-';
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const isWebp = buf.subarray(0, 4).toString('latin1') === 'RIFF' && buf.subarray(8, 12).toString('latin1') === 'WEBP';
  return isJpeg || isPng || isWebp;
}
