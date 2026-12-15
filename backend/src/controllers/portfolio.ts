import { asyncHandler } from '../utils/asyncHandler.js';
import { Profile } from '../models/Profile.js';
import { Education } from '../models/Education.js';
import { Experience } from '../models/Experience.js';
import { Project } from '../models/Project.js';
import { Thesis } from '../models/Thesis.js';
import { Skill } from '../models/Skill.js';

const visible = { published: { $ne: false } };
const byOrder = { order: 1, createdAt: 1 } as const;

/** One public payload for the whole site: a single round trip from the Next.js server. */
export const getPortfolio = asyncHandler(async (_req, res) => {
  const [profile, education, experience, projects, thesis, skills] = await Promise.all([
    Profile.findOne({ key: 'main' }).select('-__v -createdAt -key').lean(),
    Education.find(visible).sort(byOrder).select('-__v -createdAt -updatedAt').lean(),
    Experience.find(visible).sort(byOrder).select('-__v -createdAt -updatedAt').lean(),
    Project.find(visible).sort(byOrder).select('-__v -createdAt -updatedAt').lean(),
    Thesis.find(visible).sort(byOrder).select('-__v -createdAt -updatedAt').lean(),
    Skill.find(visible).sort(byOrder).select('-__v -createdAt -updatedAt').lean(),
  ]);
  res.set('Cache-Control', 'public, max-age=0, must-revalidate');
  res.json({ profile, education, experience, projects, thesis, skills });
});
