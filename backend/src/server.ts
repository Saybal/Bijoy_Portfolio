import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDb } from './config/db.js';
import { createApp } from './app.js';

async function main() {
  await connectDb();
  const server = createApp().listen(env.PORT, () => console.log(`API listening on http://localhost:${env.PORT}`));
  if (!env.cloudinaryConfigured) console.warn('Cloudinary is not configured: image uploads are disabled.');

  const shutdown = async () => {
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
