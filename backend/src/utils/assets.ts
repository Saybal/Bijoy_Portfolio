import { cloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { ApiError } from './ApiError.js';

export interface ImageAsset {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
  resourceType: 'image' | 'raw';
  alt?: string;
}

export function uploadBuffer(
  buffer: Buffer,
  opts: { folder: string; resourceType: 'image' | 'raw'; filename?: string },
): Promise<ImageAsset> {
  if (!env.cloudinaryConfigured) {
    throw new ApiError(503, 'Image hosting is not configured. Set the CLOUDINARY_* variables on the server.');
  }
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `${env.CLOUDINARY_FOLDER}/${opts.folder}`,
        resource_type: opts.resourceType,
        unique_filename: true,
        overwrite: false,
        // raw files keep their extension so browsers can open them
        ...(opts.resourceType === 'raw' && opts.filename ? { public_id: opts.filename } : {}),
      },
      (err, result) => {
        if (err || !result) return reject(err ?? new Error('Upload failed'));
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
          resourceType: opts.resourceType,
          alt: '',
        });
      },
    );
    stream.end(buffer);
  });
}

export async function deleteAsset(asset: Pick<ImageAsset, 'publicId' | 'resourceType'>): Promise<void> {
  if (!env.cloudinaryConfigured) return;
  try {
    await cloudinary.uploader.destroy(asset.publicId, {
      resource_type: asset.resourceType ?? 'image',
      invalidate: true,
    });
  } catch (err) {
    // A failed clean-up must never break the admin's save; log and move on.
    console.error('Cloudinary delete failed for', asset.publicId, err);
  }
}

export async function deleteAssets(list: Array<Pick<ImageAsset, 'publicId' | 'resourceType'>>): Promise<void> {
  await Promise.all(list.map(deleteAsset));
}

/** Assets present in `before` but not in `after`. */
export function removedAssets(before: ImageAsset[], after: ImageAsset[]): ImageAsset[] {
  const keep = new Set(after.map((a) => a.publicId));
  return before.filter((a) => a.publicId && !keep.has(a.publicId));
}

export const compact = <T>(list: Array<T | null | undefined>): T[] => list.filter((x): x is T => Boolean(x));
