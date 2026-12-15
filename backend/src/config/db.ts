import mongoose from 'mongoose';
import { env } from './env.js';

let cached: Promise<typeof mongoose> | null = null;

export async function connectDb(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  mongoose.set('strictQuery', true);
  cached ??= mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 }).catch((err) => {
    cached = null;
    throw err;
  });
  await cached;
  console.log('MongoDB connected');
}
