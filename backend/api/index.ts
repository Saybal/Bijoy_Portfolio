import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../src/app.js';
import { connectDb } from '../src/config/db.js';

const app = createApp();
let ready: Promise<void> | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
    ready ??= connectDb().catch((err) => { ready = null; throw err; });
    await ready;
    return app(req, res);
}