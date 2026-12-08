# OakTech Software Hub (Modernized Full-Stack Edition)

Full migration of **OakTech Software Hub** from PHP/MySQL to a modern **React + Vite + Tailwind CSS + Node.js + Express + Prisma + MySQL** stack with **JWT authentication**, preserving all existing UI, colors, content, features, admin management workflows, and live MySQL records.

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
│   ├── prisma/
│   │   ├── migrations/         # Prisma SQL migration (0001_init)
│   │   ├── schema.prisma       # MySQL Prisma schema matching all 9 tables
│   │   └── seed.js             # Idempotent seed script (never overwrites data)
│   ├── src/
│   │   ├── config/env.js       # Environment config
│   │   ├── lib/                # Prisma client & helpers (bcrypt $2y$ compat)
│   │   ├── middleware/         # JWT auth middleware & Multer logo uploads
│   │   ├── routes/             # public.js, auth.js, admin.js
│   │   ├── app.js              # Express app configuration
│   │   └── server.js           # HTTP server entrypoint
│   ├── .env.example
│   └── package.json
├── database/
│   ├── oaktech_software_hub_live.sql      # Complete live MySQL export (all existing records)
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
  - Secure **JWT authentication** (supports both `Authorization: Bearer` and `httpOnly` cookie), IP-based rate limiting (`login_attempts` table, 5 tries / 15 min), and full compatibility with existing PHP `$2y$` bcrypt password hashes.
  - **Dashboard (`/admin`)**: Live counts for Software, IT Services, Categories, and Enquiries.
  - **Software Management (`/admin/software`)**: Create, edit, filter, publish/draft toggle, delete, and upload logos (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, up to 2 MB).
  - **IT Services Management (`/admin/services`)**: Create, edit, categorize, publish/draft toggle, delete.
  - **Website Enquiries (`/admin/enquiries`)**: View submissions, update status (`pending` / `completed`), delete.
  - **Website Settings (`/admin/settings`)**: Update site title, tagline, email, WhatsApp number, office address, social URLs, footer text, and change admin password.

---

## Local Installation Guide

### Prerequisites
- **Node.js** 18+ (verified with Node 26)
- **MySQL 8 / MariaDB 10.4+** (e.g. XAMPP MySQL)

### 1. Database Setup (Preserve Existing Data)

**Option A — Using your existing local XAMPP `oaktech_software_hub` database:**
1. Start **MySQL** in XAMPP Control Panel.
2. Verify `oaktech_software_hub` exists (all existing rows remain untouched).

**Option B — Importing into a fresh MySQL database:**
1. Create database `oaktech_software_hub` in phpMyAdmin or MySQL CLI:
   ```sql
   CREATE DATABASE IF NOT EXISTS oaktech_software_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
2. Import `database/oaktech_software_hub_live.sql` (contains all 30 software entries with configured URLs, 61 services, categories, settings, and admin account).

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit backend/.env with your MySQL DATABASE_URL and strong JWT_SECRET
npm install
npx prisma generate
```

If connecting to an **already populated** `oaktech_software_hub` database (Option A or imported dump), baseline the existing migration without modifying data:
```bash
npx prisma migrate resolve --applied 0001_init
```

If connecting to a **brand-new empty** database:
```bash
npx prisma migrate deploy
npm run prisma:seed
```

Start the backend server:
```bash
npm run dev
```
The API will run at `http://localhost:5000`.

### 3. Frontend Setup

```bash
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
# Local XAMPP (default root with blank password)
DATABASE_URL="mysql://root:@localhost:3306/oaktech_software_hub"

# Local/Production MySQL with password
DATABASE_URL="mysql://DB_USER:DB_PASSWORD@DB_HOST:3306/oaktech_software_hub"

# Managed Cloud MySQL requiring SSL (e.g. Aiven / Railway / DigitalOcean)
DATABASE_URL="mysql://DB_USER:DB_PASSWORD@DB_HOST:PORT/oaktech_software_hub?sslaccept=strict"
```

---

## Online Deployment Guide

### Step 1: Host MySQL Database
Provision a managed MySQL database on **Railway**, **Aiven**, **Clever Cloud**, or **DigitalOcean Managed MySQL**, then import `database/oaktech_software_hub_live.sql` (or run `npx prisma migrate deploy && npm run prisma:seed`).

### Step 2: Deploy Backend on Render or Railway
1. Create a new **Web Service** pointing to the `backend/` root directory (or repo root with Root Directory = `backend`).
2. **Build Command**: `npm install && npx prisma generate`
3. **Start Command**: `npm start`
4. **Environment Variables**:
   - `PORT=5000` (or provider default)
   - `NODE_ENV=production`
   - `DATABASE_URL=<your-hosted-mysql-connection-string>`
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
