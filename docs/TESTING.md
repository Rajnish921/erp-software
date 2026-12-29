# iDigiCampus Testing & Verification Documentation

## 1. Automated Backend Integration Suite

Run the full Express + Mongoose + Supertest suite:

```bash
cd server
npm test
```

Covered scenarios (`server/tests/api.test.js`):
1. `GET /api/v1/health` service health check.
2. `GET /api/v1/website/config` seeded brand, founder (**Avneesh Kumar**), developer (**NovaNectar**), and navigation verification.
3. `GET /api/v1/features` verification that all 25 ERP modules are seeded and returned.
4. `GET /api/v1/pricing` verification that all 4 sample pricing plans are returned with `isSamplePricing: true`.
5. `GET /api/v1/downloads/releases` verification that zero fake binary URLs are published initially.
6. `POST /api/v1/demo` validation, honeypot anti-spam rejection, and persistence.
7. `POST /api/v1/contact` enquiry persistence.
8. `POST & GET /api/v1/support/tickets` creation and live ticket tracking.
9. `GET /sitemap.xml` & `GET /robots.txt` SEO endpoint validation.
10. Admin JWT login & RBAC 401/403 enforcement.
11. Software Release upload (`.exe`), SHA-256 checksum computation, unverified-publish rejection (`400`), verified-publish success (`201`), live download streaming (`200`), and `downloadCount` increment.
12. Admin Blog creation with automatic Table of Contents extraction from `<h2>`/`<h3>` headings, public slug lookup, and view-count increment.

---

## 2. Frontend Build, SSR & Static Pre-Render Verification

```bash
cd client
npm run build
npm run prerender
```

Verifies:
- Vite client bundle splits (`vendor`, `motion`, `icons`, lazy `AdminLoginPage`, `AdminDashboardPage`).
- Vite SSR server bundle compiles cleanly (`dist/server/entry-server.js`).
- `prerender.mjs` renders all 23 indexable routes into static HTML with injected `<title>`, `<meta>`, `<link rel="canonical">`, Open Graph, and JSON-LD structured data.

---

## 3. Manual End-to-End Acceptance Checklist

- **Navigation & Mobile**: Verify top announcement bar, sticky header, mobile drawer, and 4-column footer links across desktop (`1440px`), tablet (`768px`), and mobile (`375px`).
- **Home Animations**: Confirm scroll progress bar, hero 3D hover tilt (desktop only), animated counters, interactive 5-tab ERP preview, FAQ accordion, and `prefers-reduced-motion` compliance.
- **Forms**: Submit `/demo`, `/contact`, and `/support` ticket creation + tracking and inspect submissions inside `/admin`.
- **Download Flow**: Confirm `/download` initially displays `Coming Soon` / `Request Early Access`, then upload & verify a package in `/admin` -> **Software Releases**, confirm it appears on `/download` with SHA-256 checksum, download it, and verify download count increments in `/admin`.
