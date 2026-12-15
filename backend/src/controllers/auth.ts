import bcrypt from 'bcryptjs';
import type { Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { AdminUser } from '../models/AdminUser.js';
import { clearAuthCookie, setAuthCookie, signToken, type AuthedRequest } from '../middleware/auth.js';
import { changePasswordSchema, loginSchema } from '../validators/schemas.js';

// Compared against when the e-mail is unknown so response time doesn't reveal which accounts exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12);

export const login = asyncHandler(async (req, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);
  const user = await AdminUser.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) throw ApiError.unauthorized('Incorrect email or password');
  setAuthCookie(res, signToken(user.id));
  res.json({ admin: { id: user.id, email: user.email, name: user.name } });
});

export const logout = asyncHandler(async (_req, res: Response) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

export const me = asyncHandler(async (req: AuthedRequest, res: Response) => {
  res.json({ admin: req.admin });
});

export const changePassword = asyncHandler(async (req: AuthedRequest, res: Response) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
  const user = await AdminUser.findById(req.admin!.id).select('+passwordHash');
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ ok: true });
});
