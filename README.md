# OakTech Software Hub (Modernized Full-Stack Edition)

Full migration of **OakTech Software Hub** to a modern **React + Vite + Tailwind CSS + Node.js + Express + Prisma + MongoDB** stack with **JWT authentication**, preserving all existing UI, colors, content, features, admin management workflows, and all live database records.

---

## Project Structure

```text
oaktech-software-hub-modern/
├── frontend/                   # React + Vite + Tailwind CSS SPA
│   ├── public/                 # Favicon, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── components/         # Layout, AdminLayout, AdminGate, PageHero
│   │   ├── pages/              # Public & Admin pages
│   │   ├── api.js              # REST API client + JWT handling
│   │   ├── App.jsx             # React Router routes (+ legacy .php redirects)
│   │   ├── index.css           # Tailwind CSS + OakTech theme tokens
│   │   └── site.jsx            # Global settings/stats context
│   ├── .env.example
│   ├── vercel.json             # SPA fallback routing for Vercel
│   └── package.json
├── backend/                    # Node.js + Express REST API
│   ├── migrations/             # Idempotent MongoDB data migrations & runner
│   │   ├── 0001_init_collections.js
│   │   ├── 0002_seed_existing_data.js
│   │   ├── reset-admin.js      # Helper to reset admin password & rate limits
│   │   └── run.js
│   ├── prisma/
│   │   ├── schema.prisma       # MongoDB Prisma schema matching all collections
│   │   └── seed.js             # Idempotent seed script (never overwrites data)
│   ├── src/
│   │   ├── config/env.js       # Environment config
│   │   ├── lib/                # Prisma client & helpers (ObjectId + bcrypt $2y$ compat)
│   │   ├── middleware/         # JWT auth middleware & Multer logo uploads
│   │   ├── routes/             # public.js, auth.js, admin.js
│   │   ├── app.js              # Express app configuration
│   │   └── server.js           # HTTP server entrypoint
│   ├── .env.example
│   └── package.json
├── database/
│   ├── oaktech_software_hub_live.sql      # Original live SQL backup reference
│   └── oaktech_database_original.sql      # Original starter schema reference
├── uploads/                    # Uploaded software logos
├── .env.example
└── README.md
```

---

## Features Preserved

- **Public Website**:
  - **Home (`/`)**: Hero with live software/service stats, "Why Choose OakTech-Buddy?" 6-card grid, CTA banner.
  - **Software Library (`/software`)**: Real-time search & category filter across all published software, logo/initial badge, Download action, Introduction detail link, YouTube Video Tutorial link (disabled if unconfigured).
  - **Software Details (`/software/:id`)**: Full Roman Urdu introduction & installation guide, Download & YouTube buttons, Download Guide link.
  - **IT Services (`/services`)**: Services grouped by category with "Get a Quote" links pre-filling the Contact form.
  - **About Us (`/about`)**, **Contact Us (`/contact`)**, **Download Guide (`/download-guide`)**, **Privacy Policy (`/privacy`)**, **Terms & Conditions (`/terms`)**.
  - **Floating WhatsApp Button** driven dynamically by Admin Website Settings.
- **Admin Dashboard (`/admin/login` & `/admin/*`)**:
  - Secure **JWT authentication** (supports both `Authorization: Bearer` and `httpOnly` cookie), IP-based rate limiting (`login_attempts` collection, 5 tries / 15 min), case-insensitive username lookup, and full compatibility with existing `$2y$`/`$2a$` bcrypt password hashes.
  - **Dashboard (`/admin`)**: Live counts for Software, IT Services, Categories, and Enquiries.
  - **Software Management (`/admin/software`)**: Create, edit, filter, publish/draft toggle, delete, and upload logos (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, up to 2 MB).
  - **IT Services Management (`/admin/services`)**: Create, edit, categorize, publish/draft toggle, delete.
  - **Website Enquiries (`/admin/enquiries`)**: View submissions, update status (`pending` / `completed`), delete.
  - **Website Settings (`/admin/settings`)**: Update site title, tagline, email, WhatsApp number, office address, social URLs, footer text, and change admin password.

---

## Local Installation Guide

### Prerequisites
- **Node.js** 18+
- **MongoDB Atlas** cluster (or local MongoDB Community Server)

### 1. Backend & MongoDB Migration Setup

```powershell
cd backend
cp .env.example .env
# Edit backend/.env with your MongoDB DATABASE_URL (including database name) and JWT_SECRET
npm install
npx prisma generate
npm run prisma:push
npm run prisma:migrate
```

What the migration commands do:
- `npx prisma generate` generates Prisma Client for MongoDB.
- `npm run prisma:push` creates collections and unique/secondary indexes in MongoDB.
- `npm run prisma:migrate` runs `migrations/run.js`, importing all existing live records (1 admin, 5 categories, 6 service categories, 30 software entries, 61 IT services, and 10 website settings) and recording applied migrations in `_migrations`.

To reset the admin password anytime:
```powershell
npm run admin:reset -- YOUR_NEW_PASSWORD
```

Start the backend server:
```powershell
npm run dev
```
The API will run at `http://localhost:5000`.

### 2. Frontend Setup

```powershell
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## Database Connection Instructions

`DATABASE_URL` format in `backend/.env`:
```env
# MongoDB Atlas (include the database name before `?`)
DATABASE_URL="mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/oaktech_software_hub?retryWrites=true&w=majority"

# Local MongoDB
DATABASE_URL="mongodb://127.0.0.1:27017/oaktech_software_hub"
```

---

## Online Deployment Guide

### Step 1: Host MongoDB Database
Create a MongoDB Atlas cluster, allow network access (`0.0.0.0/0` for cloud hosting), and copy your connection string with the database name included. Run `npx prisma generate`, `npm run prisma:push`, and `npm run prisma:migrate` once against your production `DATABASE_URL`.

### Step 2: Deploy Backend on Render or Railway
1. Create a new **Web Service** pointing to the `backend/` root directory (or repo root with Root Directory = `backend`).
2. **Build Command**: `npm install && npx prisma generate`
3. **Start Command**: `npm start`
4. **Environment Variables**:
   - `PORT=5000` (or provider default)
   - `NODE_ENV=production`
   - `DATABASE_URL=<your-mongodb-atlas-connection-string>`
   - `JWT_SECRET=<strong-random-64-char-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CORS_ORIGIN=https://<your-frontend-domain>.vercel.app`
   - `UPLOAD_DIR=/var/data/uploads` (attach a persistent disk on Render/Railway for uploaded logos, or use `./uploads`)

### Step 3: Deploy Frontend on Vercel
1. Import the repository into **Vercel** and set **Root Directory** to `frontend`.
2. **Framework Preset**: `Vite`
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`
5. **Environment Variables**:
   - `VITE_API_URL=https://<your-backend-service>.onrender.com`
6. `frontend/vercel.json` automatically handles SPA client-side routing rewrites.
