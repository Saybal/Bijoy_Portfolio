// import express from 'express';
// import cors from 'cors';
// import helmet from 'helmet';
// import morgan from 'morgan';
// import cookieParser from 'cookie-parser';
// import { env } from './config/env.js';
// import router from './routes/index.js';
// import { errorHandler, notFound } from './middleware/error.js';

// export function createApp() {
//   const app = express();
//   app.disable('x-powered-by');
//   app.set('trust proxy', 1);

//   app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
//   app.use(
//     cors({
//       origin(origin, cb) {
//         // No Origin header = same-origin / server-to-server (Next.js server fetches, curl).
//         if (!origin || env.corsOrigins.includes(origin)) return cb(null, true);
//         cb(null, false);
//       },
//       credentials: true,
//       methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
//       allowedHeaders: ['Content-Type', 'X-Requested-With'],
//       maxAge: 600,
//     }),
//   );
//   if (!env.isProd) app.use(morgan('dev'));
//   app.use(express.json({ limit: '200kb' }));
//   app.use(cookieParser());

//   app.get('/api/health', (_req, res) => res.json({ ok: true }));
//   app.use('/api', router);

//   app.use(notFound);
//   app.use(errorHandler);
//   return app;
// }
import express, { type RequestHandler } from 'express';
import cors from 'cors';
import * as helmetModule from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import router from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';

// helmet is a default export in ESM and a bare function in some CommonJS builds.
// Resolving it by hand keeps this file compiling under any TypeScript module setting (e.g. Vercel's).
type HelmetFn = (options?: Record<string, unknown>) => RequestHandler;
const helmetFn = ((helmetModule as unknown as { default?: HelmetFn }).default ?? (helmetModule as unknown as HelmetFn)) as HelmetFn;

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmetFn({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin(origin, cb) {
        // No Origin header = same-origin / server-to-server (Next.js server fetches, curl).
        if (!origin || env.corsOrigins.includes(origin)) return cb(null, true);
        cb(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-Requested-With'],
      maxAge: 600,
    }),
  );
  if (!env.isProd) app.use(morgan('dev'));
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());

  app.get('/', (_req, res) => res.json({ ok: true }));
  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api', router);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}