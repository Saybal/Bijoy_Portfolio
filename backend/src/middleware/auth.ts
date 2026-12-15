import type { CookieOptions, Request, RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AdminUser } from '../models/AdminUser.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const COOKIE_NAME = 'admin_token';

export interface AuthedRequest extends Request {
  admin?: { id: string; email: string; name: string };
}

const maxAgeMs = 7 * 24 * 60 * 60 * 1000;

export function cookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProd || env.COOKIE_SAMESITE === 'none',
    sameSite: env.COOKIE_SAMESITE,
    domain: env.COOKIE_DOMAIN,
    path: '/',
    maxAge: maxAgeMs,
  };
}

export function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    algorithm: 'HS256',
  });
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, cookieOptions());
}

export function clearAuthCookie(res: Response) {
  const { maxAge: _maxAge, ...opts } = cookieOptions();
  res.clearCookie(COOKIE_NAME, opts);
}

export const requireAuth: RequestHandler = asyncHandler(async (req: AuthedRequest, _res, next) => {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token || typeof token !== 'string') throw ApiError.unauthorized();
  let payload: jwt.JwtPayload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as jwt.JwtPayload;
  } catch {
    throw ApiError.unauthorized('Session expired. Please sign in again.');
  }
  const user = await AdminUser.findById(payload.sub).select('email name');
  if (!user) throw ApiError.unauthorized();
  req.admin = { id: user.id, email: user.email, name: user.name };
  next();
});
