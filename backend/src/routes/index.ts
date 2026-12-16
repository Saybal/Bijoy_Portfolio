// import { Router } from 'express';
// import rateLimit from 'express-rate-limit';
// import { getPortfolio } from '../controllers/portfolio.js';
// import { changePassword, login, logout, me } from '../controllers/auth.js';
// import { getProfile, updateContactProfile, updateProfile, profileAssets } from '../controllers/profile.js';
// import { makeCrud } from '../controllers/crud.js';
// import { removeUpload, uploadDocument, uploadImage } from '../controllers/upload.js';
// import { requireAuth } from '../middleware/auth.js';
// import { requireCustomHeader } from '../middleware/csrf.js';
// import { documentUpload, imageUpload } from '../middleware/upload.js';
// import { Education } from '../models/Education.js';
// import { Experience } from '../models/Experience.js';
// import { Project } from '../models/Project.js';
// import { Thesis } from '../models/Thesis.js';
// import { Skill } from '../models/Skill.js';
// import { educationSchema, experienceSchema, projectSchema, skillSchema, thesisSchema } from '../validators/schemas.js';
// import type { ImageAsset } from '../utils/assets.js';

// void profileAssets;
// const router = Router();

// // ---------- Public (read-only) ----------
// router.get('/portfolio', getPortfolio);

// // ---------- Auth ----------
// const loginLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   limit: 10,
//   standardHeaders: true,
//   legacyHeaders: false,
//   message: { message: 'Too many sign-in attempts. Try again in 15 minutes.' },
// });
// router.post('/auth/login', loginLimiter, requireCustomHeader, login);
// router.post('/auth/logout', requireCustomHeader, logout);
// router.get('/auth/me', requireAuth, me);

// // ---------- Admin (everything below requires a valid session) ----------
// const admin = Router();
// admin.use(requireAuth, requireCustomHeader);

// admin.post('/password', changePassword);
// admin.get('/profile', getProfile);
// admin.put('/profile', updateProfile);

// const projectAssets = (d: Record<string, unknown>) => (d.images as ImageAsset[] | undefined) ?? [];
// const resources = {
//   education: makeCrud({ model: Education, schema: educationSchema }),
//   experience: makeCrud({ model: Experience, schema: experienceSchema }),
//   projects: makeCrud({ model: Project, schema: projectSchema, assets: projectAssets }),
//   thesis: makeCrud({ model: Thesis, schema: thesisSchema, assets: projectAssets }),
//   skills: makeCrud({ model: Skill, schema: skillSchema }),
// };
// for (const [name, c] of Object.entries(resources)) {
//   admin.get(`/${name}`, c.list);
//   admin.post(`/${name}`, c.create);
//   admin.put(`/${name}/reorder`, c.reorder); // declared before /:id
//   admin.put(`/${name}/:id`, c.update);
//   admin.delete(`/${name}/:id`, c.remove);
// }

// admin.post('/uploads/image', imageUpload.single('file'), uploadImage);
// admin.post('/uploads/document', documentUpload.single('file'), uploadDocument);
// admin.delete('/uploads', removeUpload);

// router.use('/admin', admin);
// export default router;
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { getPortfolio } from '../controllers/portfolio.js';
import { changePassword, login, logout, me } from '../controllers/auth.js';
import { getProfile, updateContactProfile, updateProfile, profileAssets } from '../controllers/profile.js';
import { makeCrud } from '../controllers/crud.js';
import { removeUpload, uploadDocument, uploadImage } from '../controllers/upload.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCustomHeader } from '../middleware/csrf.js';
import { documentUpload, imageUpload } from '../middleware/upload.js';
import { Education } from '../models/Education.js';
import { Experience } from '../models/Experience.js';
import { Project } from '../models/Project.js';
import { Thesis } from '../models/Thesis.js';
import { Skill } from '../models/Skill.js';
import { educationSchema, experienceSchema, projectSchema, skillSchema, thesisSchema } from '../validators/schemas.js';
import type { ImageAsset } from '../utils/assets.js';

void profileAssets;
const router = Router();

// ---------- Public (read-only) ----------
router.get('/portfolio', getPortfolio);

// ---------- Auth ----------
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many sign-in attempts. Try again in 15 minutes.' },
});
router.post('/auth/login', loginLimiter, requireCustomHeader, login);
router.post('/auth/logout', requireCustomHeader, logout);
router.get('/auth/me', requireAuth, me);

// ---------- Admin (everything below requires a valid session) ----------
const admin = Router();
admin.use(requireAuth, requireCustomHeader);

admin.post('/password', changePassword);
admin.get('/profile', getProfile);
admin.put('/profile', updateProfile);
admin.put('/profile/contact', updateContactProfile);

const projectAssets = (d: Record<string, unknown>) => (d.images as ImageAsset[] | undefined) ?? [];
const resources = {
  education: makeCrud({ model: Education, schema: educationSchema }),
  experience: makeCrud({ model: Experience, schema: experienceSchema }),
  projects: makeCrud({ model: Project, schema: projectSchema, assets: projectAssets }),
  thesis: makeCrud({ model: Thesis, schema: thesisSchema, assets: projectAssets }),
  skills: makeCrud({ model: Skill, schema: skillSchema }),
};
for (const [name, c] of Object.entries(resources)) {
  admin.get(`/${name}`, c.list);
  admin.post(`/${name}`, c.create);
  admin.put(`/${name}/reorder`, c.reorder); // declared before /:id
  admin.put(`/${name}/:id`, c.update);
  admin.delete(`/${name}/:id`, c.remove);
}

admin.post('/uploads/image', imageUpload.single('file'), uploadImage);
admin.post('/uploads/document', documentUpload.single('file'), uploadDocument);
admin.delete('/uploads', removeUpload);

router.use('/admin', admin);
export default router;