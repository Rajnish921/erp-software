# iDigiCampus REST API Reference (`/api/v1`)

Base URL: `/api/v1`

---

## 1. Health & SEO Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/health` | Public | API health status |
| `GET` | `/sitemap.xml` | Public | Dynamic XML sitemap including published blogs & static/solution routes |
| `GET` | `/robots.txt` | Public | Dynamic robots policy disallowing `/admin` and `/api/` |

---

## 2. Authentication (`/api/v1/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Public (Rate-limited) | Admin login returning JWT token + user role & permissions |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Fetch authenticated admin profile |
| `POST` | `/api/v1/auth/change-password` | Bearer JWT | Update current admin password |

---

## 3. Public Website & Content Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/website/config` | Returns `WebsiteSettings`, visible `Navigation` items, `SEOSettings`, and Razorpay readiness metadata |
| `GET` | `/api/v1/features` | Returns active ERP features (`?category=...&featured=true`) |
| `GET` | `/api/v1/pricing` | Returns active pricing plans |
| `GET` | `/api/v1/faqs` | Returns published FAQs (`?category=...&scope=...`) |
| `GET` | `/api/v1/testimonials` | Returns published testimonials |
| `GET` | `/api/v1/resources` | Returns published resources (`?type=...`) |
| `GET` | `/api/v1/blog` | Paginated published blog posts (`?page=1&limit=9&category=slug&q=search`) |
| `GET` | `/api/v1/blog/:slug` | Single published article + increments view count + returns related articles |
| `POST` | `/api/v1/analytics/pageview` | Records anonymous route pageview (`{ path, referrer, deviceType }`) |

---

## 4. Public Forms & Support Tracking

All public forms include Zod schema validation, rate limiting (`30 req / 15 min`), and honeypot spam protection (`websiteUrl` must be empty).

| Method | Endpoint | Body / Query | Description |
|---|---|---|---|
| `POST` | `/api/v1/demo` | `fullName, collegeName, officialEmail, phoneNumber, institutionType, studentCount, teacherCount, location, interestedModules[], preferredDemoDate, additionalRequirements` | Creates `DemoRequest` and queues Nodemailer confirmation |
| `POST` | `/api/v1/contact` | `name, email, phone, organization, enquiryType, subject, message` | Creates `ContactEnquiry` (`business`, `sales`, `support`, `partnership`, `software_access`, `general`) |
| `POST` | `/api/v1/support/tickets` | `name, email, institutionName, category, priority, subject, description` | Generates `IDC-...` ticket number and logs `SupportTicket` |
| `GET` | `/api/v1/support/tickets/track` | `?ticketNumber=IDC-...&email=...` | Returns ticket status and resolution notes |

---

## 5. Verified Software Downloads (`/api/v1/downloads`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/downloads/releases` | Returns latest verified & published release per platform (`windows`, `android`, `ios`, `web`) + full published version history |
| `GET` | `/api/v1/downloads/releases/:id/file` | Streams verified installer file (or returns official store redirect JSON) and logs a `DownloadEvent` + increments `downloadCount` |

---

## 6. Protected Admin Endpoints (`/api/v1/admin/*`)

All routes require `Authorization: Bearer <jwt>` and matching RBAC permission:

- `GET /api/v1/admin/dashboard` (`dashboard.view`)
- `GET|PUT /api/v1/admin/website` (`website.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/navigation` (`navigation.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/features` (`features.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/pricing` (`pricing.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/enquiries/demo` (`enquiries.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/enquiries/contact` (`enquiries.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/blog` & `/blog/categories` (`blog.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/resources` (`resources.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/faqs` (`faq.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/testimonials` (`testimonials.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/support/tickets` (`support.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/seo` (`seo.manage`)
- `GET|POST|PUT|DELETE /api/v1/admin/releases` (`releases.manage`, multipart `installerFile` computes SHA-256 checksum automatically; blocks `isPublished: true` unless `isVerified: true`)
- `GET|POST|DELETE /api/v1/admin/media` (`media.manage`, multipart `file`)
- `GET|POST|PUT /api/v1/admin/users` & `/roles` (`users.manage`)
- `GET /api/v1/admin/analytics` (`analytics.view`)
