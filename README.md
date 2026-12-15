# Bijoy Das – Portfolio (Next.js + Express + MongoDB + Cloudinary)

A pixel-faithful rebuild of the reference portfolio, with every piece of content loaded from MongoDB and
editable from a private admin dashboard.

```
portfolio/
├── backend/    Express + TypeScript + Mongoose API  (port 5000)
└── frontend/   Next.js 15 App Router + Tailwind v4  (port 3000)
```

## 1. Requirements
- Node.js 20+
- A MongoDB database (local, or a free MongoDB Atlas cluster)
- A free Cloudinary account (cloud name, API key, API secret)

## 2. Install & configure

```bash
# API
cd backend
cp .env.example .env        # then fill in the values (see comments in the file)
npm install

# Website + admin
cd ../frontend
cp .env.example .env.local
npm install
```

Generate a JWT secret:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## 3. Seed the database
Uploads the 25 images in `backend/seed/images` to Cloudinary, creates the first admin
(`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`) and fills all sections with the portfolio content.

```bash
cd backend
npm run seed          # only seeds an empty database
npm run seed:reset    # wipes content (and the seeded Cloudinary images) and starts over
```

## 4. Run locally
```bash
cd backend  && npm run dev      # http://localhost:5000
cd frontend && npm run dev      # http://localhost:3000
```
- Public site: http://localhost:3000
- Admin: http://localhost:3000/admin (sign in with the seeded admin account, then change the password under **Account**)

## 5. Using the dashboard
| Section | What you can do |
|---|---|
| Profile & hero | Name, headline, intro, portrait, key numbers, About text, project filter order, SEO title/description |
| Education / Experience / Skills | Add, edit, delete, hide, drag to reorder. Mark entries as "Sample" |
| Projects / Thesis | Same, plus multi-image upload from your device with preview, alt text, replace, delete and reorder |
| Contact & links | Email, location, contact photo, social links, **CV PDF upload** (the *Download CV* buttons appear once a CV exists; social buttons appear once links exist) |
| Account | Change password |

Images are uploaded through the API to Cloudinary (JPG/PNG/WebP ≤ 5 MB, PDF ≤ 5 MB for the CV). Only the hosted URL and metadata are stored in MongoDB.
Replacing, removing or deleting an item also deletes the old file from Cloudinary.

## 6. Architecture notes
- **API proxy:** `next.config.mjs` rewrites `/api/*` to the Express server, so the browser only talks to the site's own origin. The session cookie is therefore first-party and CORS is not involved in normal use.
  **`API_URL` is read at build time** for this rewrite – set it before `npm run build`.
- **Security:** bcrypt-hashed passwords (`bcryptjs`, cost 12) · JWT in an `HttpOnly`, `Secure` (prod), `SameSite` cookie · all `/api/admin/*` routes behind auth middleware · custom-header CSRF check on every state-changing request · login rate limit (10 / 15 min) · Helmet · CORS allow-list · Zod validation with unknown keys stripped and HTML removed from all text · uploads checked by MIME type, size **and** file signature · asset references must belong to your Cloudinary folder · secrets live only in `backend/.env`.
- **Admin guard:** `middleware.ts` redirects anonymous visitors, the protected layout re-verifies the session with the API on every request, and the API enforces auth independently.
- **Data model:** `AdminUser`, `Profile` (singleton: hero, stats, about, contact, socials, CV, categories), `Education`, `Experience`, `Project`, `Thesis`, `Skill`.
- **Public API:** `GET /api/portfolio` (one payload, published items only). Everything else is under `/api/admin`.

## 7. Deployment
1. **MongoDB Atlas:** create a cluster, allow your API host's IP, copy the connection string to `MONGODB_URI`.
2. **API (Render / Railway / Fly / a VPS):** root `backend`, build `npm install && npm run build`, start `npm start`.
   Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLOUDINARY_*`, `CORS_ORIGINS=https://your-site.com`. Run `npm run seed` once (with `ADMIN_*` set).
3. **Website (Vercel / Netlify / a VPS):** root `frontend`, set `API_URL=https://your-api.example.com` (build-time **and** runtime) and `NEXT_PUBLIC_SITE_URL=https://your-site.com`.
   Because requests are proxied through the site, keep `COOKIE_SAMESITE=lax`.
4. Sign in at `/admin`, change the password, upload the CV and add the social links.

## 8. Scripts
| Where | Command | Purpose |
|---|---|---|
| backend | `npm run dev` / `build` / `start` | develop / compile / run |
| backend | `npm run typecheck` | TypeScript check |
| backend | `npm run seed` / `seed:reset` | seed database |
| frontend | `npm run dev` / `build` / `start` | develop / build / run |
| frontend | `npm run typecheck` | TypeScript check |
