# iDigiCampus — College ERP & Digital Campus Management Platform

> **"Transforming Campuses. Connecting Futures."**
> Founded by **Avneesh Kumar** | Developed by **NovaNectar**

iDigiCampus is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) College ERP, Learning Management System (LMS), and Digital Campus platform featuring SSR/pre-rendered SEO pages, GSAP + Framer Motion animations, a verified Software Download Center, and a role-based Website Admin Panel.

---

## Architecture Overview

```text
idc/
├── client/                  # React 18 + Vite + Tailwind + Framer Motion + GSAP + SSR/Prerender
│   ├── public/              # Custom SVG logo favicon
│   ├── src/
│   │   ├── components/      # Reusable UI, SEOHead, Breadcrumbs, Navbar, Footer, 3D Hero Mockup
│   │   ├── context/         # WebsiteContext (CMS) & AuthContext (JWT RBAC)
│   │   ├── data/            # 15 User Panels, SEO Solution Landing Pages, SSR fallbacks
│   │   ├── pages/           # All Public Pages, Legal Pages, & Protected Admin Panel
│   │   ├── services/        # SSR-safe API client
│   │   ├── entry-server.jsx # React SSR entry
│   │   └── main.jsx         # Client hydration entry
│   └── prerender.mjs        # Build-time static pre-renderer for 23 indexable routes
├── server/                  # Modular Express.js + Mongoose REST API & SSR host
│   ├── src/
│   │   ├── config/          # Environment & MongoDB connection (with optional dev in-memory fallback)
│   │   ├── controllers/     # Auth, Public CMS, Downloads/Releases, Admin CRUD
│   │   ├── jobs/            # Scheduled cleanup helpers
│   │   ├── middleware/      # JWT Auth + RBAC, Helmet/RateLimiter, Multer uploads, Zod validation
│   │   ├── models/          # 20+ Mongoose models (AdminUsers, Roles, SoftwareReleases, etc.)
│   │   ├── routes/          # Versioned /api/v1 routes + dynamic /sitemap.xml & /robots.txt
│   │   ├── services/        # Nodemailer, Storage (Local/S3/Cloudinary), Razorpay-ready, Audit, SEO
│   │   ├── utils/           # ApiError, asyncHandler, SHA-256 checksum, idempotent seed script
│   │   ├── validators/      # Zod request schemas & honeypot spam protection
│   │   ├── app.js           # Express app + production SSR/static serving
│   │   └── server.js        # Entry point + auto-seed + graceful shutdown
│   └── tests/               # Node test runner + Supertest integration suite
└── docs/
    ├── API.md               # Complete REST API documentation
    ├── DEPLOYMENT.md        # Production VPS (Ubuntu + Nginx + PM2 + MongoDB + SSL) guide
    └── TESTING.md           # Automated & manual verification checklist
```

---

## Key Features Implemented

- **All Public Website Pages**:
  - `/` Home (Announcement bar, sticky nav, 3D-style cursor-responsive hero mockup, institution ecosystem, animated counters, problem/solution, 25-module showcase, interactive preview, implementation timeline, 15 user roles, comparison table, security, integrations, sample testimonials, FAQs, CTA, 4-column footer)
  - `/product` Platform architecture & cross-platform availability
  - `/features` All 25 ERP & LMS modules with category filters, search, benefits, highlights, and dashboard preview cards
  - `/user-panels` All 15 dedicated role panels (`Super Admin` through `Placement Officer`)
  - `/download` Verified Software Download Center (Windows `.exe`, Android, iOS, Web Portal, System Requirements, Installation & Setup Guides, Release Notes, Version History, FAQs, Support — displays honest `Coming Soon` / `Request Access` when no verified release is published)
  - `/pricing` Configurable sample tiers (`Starter`, `Professional`, `Enterprise`, `Custom / University`), Monthly/Yearly toggle, 12-row comparison matrix, FAQs
  - `/demo` Validated 11-field Demo Request form with module selector, honeypot spam protection, and email notification hooks
  - `/about` Brand story, Vision, Mission, Philosophy, Founder **Avneesh Kumar** (CMS-configurable bio/photo/LinkedIn), Developer **NovaNectar**
  - `/contact` Department-routed enquiries (`business`, `sales`, `support`, `partnership`, `software_access`), CMS-editable contact info, map embed slot
  - `/resources` Filterable guides, tutorials, documentation, user manuals, product updates, downloadable guides
  - `/blog` & `/blog/:slug` Category-filtered blog with Table of Contents, related articles, social share, and `Article` JSON-LD
  - `/support` Knowledge base, troubleshooting, support ticket submission, and live ticket tracking by Ticket Number & Email
  - `/solutions/:slug` 5 SEO landing pages for core target keywords
  - Legal routes: `/privacy-policy`, `/terms-and-conditions`, `/cookie-policy`, `/refund-policy`, `/data-protection`, `/software-license`
- **Protected Website Admin Panel (`/admin`)**:
  - JWT authentication + RBAC permission filtering (`Super Admin`, `Content Editor`, `Release Manager`, `Support & Leads Analyst`)
  - Live MongoDB Dashboard KPIs, Software Release Manager (with Multer upload + automatic SHA-256 checksum + verify/publish gating + download event analytics), Website/Home/Legal CMS, Navigation, Features, Pricing, Demo & Contact Enquiries, Support Tickets, Blog, Resources, FAQs, Testimonials, Media Library, SEO Settings, Users/Roles, and Audit Logs.

---

## Local Development Setup

### Prerequisites
- Node.js `v20+` (verified on `v24.11.0`)
- npm `v10+`
- MongoDB `7.x` (or set `USE_IN_MEMORY_DB=true` in `server/.env` for local development without a local MongoDB service)

### 1. Configure Environment Variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Edit `server/.env` and set strong secrets for `JWT_SECRET`, `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and your `MONGODB_URI`.

### 2. Install Dependencies

```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed Database (Optional — also auto-runs idempotently on server boot)

```bash
cd server && npm run seed
```

### 4. Start Development Servers

In terminal 1 (Backend API on `http://localhost:5000`):
```bash
cd server && npm run dev
```

In terminal 2 (Frontend Vite dev server on `http://localhost:5173`):
```bash
cd client && npm run dev
```

### 5. Build & Pre-Render for Production

```bash
cd client
npm run build
npm run prerender
```

Then run the Express server in production mode (`NODE_ENV=production node src/server.js`) to serve both the pre-rendered/SSR client and `/api/v1`.

---

## Documentation Index

- [API Documentation](docs/API.md)
- [VPS Deployment Guide](docs/DEPLOYMENT.md)
- [Testing & Verification Guide](docs/TESTING.md)
