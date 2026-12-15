/** Insert on-the-fly Cloudinary transformations (auto format/quality, max width). */
export function cl(url: string, width?: number): string {
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) return url;
  const t = ['f_auto', 'q_auto', width ? `c_limit,w_${width}` : ''].filter(Boolean).join(',');
  return url.replace('/image/upload/', `/image/upload/${t}/`);
}
