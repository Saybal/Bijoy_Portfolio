import type { Request, Response } from 'express';
import { connectDb } from '../src/config/db.js';
import { createApp } from '../src/app.js';

const app = createApp();

/** Vercel serverless entrypoint for the Express API. */
export default async function handler(req: Request, res: Response) {
  await connectDb();
  await new Promise<void>((resolve) => {
    res.once('finish', resolve);
    res.once('close', resolve);
    app(req, res);
  });
}
