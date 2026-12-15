import type { RequestHandler } from 'express';
import { ApiError } from '../utils/ApiError.js';

/**
 * State-changing requests must carry a custom header. Browsers only allow custom headers
 * on cross-origin requests after a CORS preflight, which our allow-list rejects for
 * foreign sites, so forged form posts from other origins cannot pass this check.
 */
const SAFE = new Set(['GET', 'HEAD', 'OPTIONS']);
export const requireCustomHeader: RequestHandler = (req, _res, next) => {
  if (SAFE.has(req.method)) return next();
  if (req.get('x-requested-with') !== 'portfolio-admin') return next(ApiError.forbidden('Missing request header'));
  next();
};
