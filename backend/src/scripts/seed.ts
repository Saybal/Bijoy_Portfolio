/**
 * Database seed. Creates the first admin, uploads the portfolio images in /seed/images to
 * Cloudinary and fills MongoDB with the portfolio content.
 *
 *   npm run seed          -> seeds only if the database is empty
 *   npm run seed:reset    -> wipes portfolio content (and removes seeded images) first
 */
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { connectDb } from '../config/db.js';
import { cloudinary } from '../config/cloudinary.js';
import { AdminUser } from '../models/AdminUser.js';
import { Profile } from '../models/Profile.js';
import { Education } from '../models/Education.js';
import { Experience } from '../models/Experience.js';
import { Project } from '../models/Project.js';
import { Thesis } from '../models/Thesis.js';
import { Skill } from '../models/Skill.js';
import { deleteAssets, type ImageAsset } from '../utils/assets.js';
import { profileAssets } from '../controllers/profile.js';
import { buildSeedContent } from './seedContent.js';

const imagesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../seed/images');
const reset = process.argv.includes('--reset');

async function upload(file: string, folder: string, alt: string): Promise<ImageAsset> {
  const res = await cloudinary.uploader.upload(path.join(imagesDir, file), {
    folder: `${env.CLOUDINARY_FOLDER}/${folder}`,
    resource_type: 'image',
    unique_filename: true,
  });
  console.log(`  uploaded ${file}`);
  return {
    url: res.secure_url, publicId: res.public_id, width: res.width, height: res.height,
    format: res.format, bytes: res.bytes, resourceType: 'image', alt,
  };
}

async function main() {
  if (!env.cloudinaryConfigured) {
    throw new Error(
      `These Cloudinary variables are empty or missing: ${env.missingCloudinary.join(', ')}.\n` +
      `  Looked for a .env file in: ${process.cwd()}\n` +
      '  Check the spelling (exactly as in .env.example), that each is on its own line as NAME=value, and that you edited ".env" (not ".env.example").',
    );
  }
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create the first admin.');
  if (env.ADMIN_PASSWORD.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters.');

  await connectDb();

  if (reset) {
    console.log('Resetting portfolio content...');
    const [profile, projects, theses] = await Promise.all([Profile.findOne().lean(), Project.find().lean(), Thesis.find().lean()]);
    await deleteAssets([
      ...profileAssets(profile),
      ...projects.flatMap((p) => p.images as ImageAsset[]),
      ...theses.flatMap((t) => t.images as ImageAsset[]),
    ]);
    await Promise.all([Profile.deleteMany({}), Education.deleteMany({}), Experience.deleteMany({}), Project.deleteMany({}), Thesis.deleteMany({}), Skill.deleteMany({})]);
  } else if (await Profile.exists({ key: 'main' })) {
    console.log('Portfolio already seeded. Use "npm run seed:reset" to start over.');
    await ensureAdmin();
    return;
  }

  await ensureAdmin();
  console.log('Uploading images to Cloudinary...');

  console.log('Uploading images to Cloudinary...');
  const content = await buildSeedContent(upload);

  console.log('Writing content...');
  await Profile.create(content.profile);
  await Education.insertMany(content.education);
  await Experience.insertMany(content.experience);
  await Project.insertMany(content.projects);
  await Thesis.insertMany(content.thesis);
  await Skill.insertMany(content.skills);

  console.log('Seed complete.');
}

async function ensureAdmin() {
  const email = env.ADMIN_EMAIL!.toLowerCase();
  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD!, 12);
  const existing = await AdminUser.findOne({ email });
  if (existing && !reset) {
    console.log(`Admin ${email} already exists (password unchanged).`);
    return;
  }
  await AdminUser.findOneAndUpdate({ email }, { email, name: env.ADMIN_NAME, passwordHash }, { upsert: true });
  console.log(`Admin account ready: ${email}`);
}

main()
  .catch((err) => { console.error('Seed failed:', err.message ?? err); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());