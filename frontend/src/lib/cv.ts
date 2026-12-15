import type { Profile } from './types';

function extractGoogleDriveId(url: URL): string | null {
  if (url.hostname !== 'drive.google.com' && url.hostname !== 'drive.usercontent.google.com') return null;
  const fileMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
  if (fileMatch?.[1]) return fileMatch[1];
  return url.searchParams.get('id');
}

/** Convert a stored CV link (such as a Google Drive share link) into a direct download URL. */
export function toCvDownloadUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    const driveId = extractGoogleDriveId(parsed);
    if (driveId) {
      return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(driveId)}`;
    }
    if (parsed.hostname === 'docs.google.com') {
      const docMatch = parsed.pathname.match(/\/document\/d\/([^/]+)/);
      if (docMatch?.[1]) {
        return `https://docs.google.com/document/d/${encodeURIComponent(docMatch[1])}/export?format=pdf`;
      }
    }
    if (parsed.hostname === 'res.cloudinary.com' && parsed.pathname.includes('/image/upload/') && !parsed.pathname.includes('/fl_attachment')) {
      return trimmed.replace('/image/upload/', '/image/upload/fl_attachment/');
    }
  } catch {
    return trimmed;
  }
  return trimmed;
}

/** Resolve the effective CV download URL from either the stored link or legacy uploaded asset. */
export function getCvDownloadUrl(profile: Pick<Profile, 'cvUrl' | 'cv'>): string {
  const raw = profile.cvUrl?.trim() || profile.cv?.url || '';
  return raw ? toCvDownloadUrl(raw) : '';
}
