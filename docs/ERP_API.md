# iDigiCampus Multi-Tenant School ERP API (`/api/v1/erp`)

Base URL: `/api/v1/erp`

All existing promotional website and CMS routes under `/api/v1/*` remain unchanged and active.
ERP access tokens carry `typ: "erp_access"` and are strictly isolated from CMS admin tokens.

---

## Roles

- `SUPER_ADMIN` — Platform-wide access across all schools (`schoolId: null`)
- `SCHOOL_ADMIN` — Scoped strictly to their verified school (`schoolId`)
- `TEACHER` — Scoped strictly to their verified school (`schoolId`)
- `STUDENT` — Scoped strictly to their verified school (`schoolId`)

For `SCHOOL_ADMIN`, `TEACHER`, and `STUDENT`, `schoolId` is always derived from the verified authenticated user's database membership. Passing a mismatched `schoolId` via `X-School-Id`, query, route param, or body returns `403` and logs a `TENANT_VIOLATION` audit event.

---

## Phase 2 Endpoints

### 1. Health

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/health` | Public | ERP API health check |

### 2. Authentication (`/api/v1/erp/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/erp/auth/login` | Public (Rate-limited) | Authenticates user, returns short-lived `accessToken` + user/school context, sets `HttpOnly` refresh token cookie |
| `POST` | `/api/v1/erp/auth/refresh` | Refresh Cookie / Body | Rotates refresh token (SHA-256 hashed in DB) with family-based reuse detection |
| `POST` | `/api/v1/erp/auth/logout` | Optional Cookie / Body | Revokes current refresh token and clears cookie |
| `POST` | `/api/v1/erp/auth/logout-all` | ERP Bearer JWT | Increments `tokenVersion`, revokes all refresh tokens for current user |
| `GET` | `/api/v1/erp/auth/me` | ERP Bearer JWT | Returns current authenticated user, role permissions, and active school summary |
| `POST` | `/api/v1/erp/auth/forgot-password` | Public (Rate-limited) | Sends password reset link if active account exists (generic 200 response) |
| `POST` | `/api/v1/erp/auth/reset-password` | Public (Rate-limited) | Validates hashed reset token & expiry, updates password, invalidates existing sessions |
| `POST` | `/api/v1/erp/auth/change-password` | ERP Bearer JWT | Verifies current password, updates password, invalidates existing sessions |

### 3. Super Admin (`/api/v1/erp/super-admin`)

Requires `Authorization: Bearer <erp_access_token>` and role `SUPER_ADMIN`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/erp/super-admin/dashboard` | Platform KPIs (schools by status, users by role, subscriptions, expiring soon, revenue by currency, open tickets, recent logs) |
| `GET` | `/api/v1/erp/super-admin/platform` | Runtime health, maintenance mode, feature flags, and counts |
| `GET` | `/api/v1/erp/super-admin/audit-logs` | Paginated/filtered ERP audit logs (`?schoolId=&action=&actorRole=&q=&page=&limit=`) |
| `GET` | `/api/v1/erp/super-admin/schools` | Paginated list of schools (`?status=&q=&sortBy=&sortOrder=&page=&limit=`) |
| `POST` | `/api/v1/erp/super-admin/schools` | Create school (optionally provisions initial `SCHOOL_ADMIN` user) |
| `GET` | `/api/v1/erp/super-admin/schools/:schoolId` | School details, user counts by role, recent subscriptions |
| `PUT` | `/api/v1/erp/super-admin/schools/:schoolId` | Update school profile, settings, grading scale, and limits |
| `PATCH` | `/api/v1/erp/super-admin/schools/:schoolId/status` | Activate, suspend, or deactivate a school |
| `GET` | `/api/v1/erp/super-admin/subscriptions` | Paginated subscriptions (`?schoolId=&status=&expiringInDays=&page=&limit=`) |
| `POST` | `/api/v1/erp/super-admin/subscriptions` | Assign subscription to a school and sync active subscription/limits |
| `PUT` | `/api/v1/erp/super-admin/subscriptions/:subscriptionId` | Update, renew, suspend, or cancel subscription |
| `GET` | `/api/v1/erp/super-admin/users` | Paginated users across schools (`?schoolId=&role=&status=&q=&page=&limit=`) |
| `POST` | `/api/v1/erp/super-admin/users` | Create ERP user account (`SUPER_ADMIN`, `SCHOOL_ADMIN`, `TEACHER`, `STUDENT`) |
| `PUT` | `/api/v1/erp/super-admin/users/:userId` | Update user profile/status/password (revokes active sessions when suspended or password reset) |
| `GET` | `/api/v1/erp/super-admin/support/tickets` | Unified paginated support tickets list |
| `PUT` | `/api/v1/erp/super-admin/support/tickets/:ticketId` | Update ticket status, priority, and resolution notes |
| `GET` | `/api/v1/erp/super-admin/settings` | Fetch platform system settings |
| `PUT` | `/api/v1/erp/super-admin/settings` | Update platform settings, trial defaults, security policy, and feature flags |

---

## Phase 3 Endpoints (Teachers, Students, Admissions & Private Files)

### 4. Public Online Admission Enquiry (`/api/v1/erp/public`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/v1/erp/public/admissions/:schoolCode` | Public (Rate-limited + honeypot) | Submit an online admission enquiry directly to an active school by its code |

### 5. School Admin People & Admissions (`/api/v1/erp/school-admin`)

Requires `SCHOOL_ADMIN` (own school) or `SUPER_ADMIN` (with `X-School-Id` header or `?schoolId=`).

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/erp/school-admin/teachers` | Paginated teachers (`?status=&departmentId=&q=&sortBy=&sortOrder=`) |
| `POST` | `/api/v1/erp/school-admin/teachers` | Create teacher (enforces `maxTeachers`, optional linked `TEACHER` login) |
| `GET` | `/api/v1/erp/school-admin/teachers/:teacherId` | Teacher details |
| `PUT` | `/api/v1/erp/school-admin/teachers/:teacherId` | Update teacher details & status |
| `PUT` | `/api/v1/erp/school-admin/teachers/:teacherId/assignments` | Update class/section/subject assignments |
| `POST` | `/api/v1/erp/school-admin/teachers/:teacherId/photo` | Upload safe raster photo (`png/jpg/jpeg/webp`, max 5 MB, no `.svg`) |
| `DELETE` | `/api/v1/erp/school-admin/teachers/:teacherId` | Deactivate teacher and revoke linked login sessions |
| `GET` | `/api/v1/erp/school-admin/students` | Paginated students (`?status=&classId=&sectionId=&academicSessionId=&q=`) |
| `POST` | `/api/v1/erp/school-admin/students` | Create student (enforces `maxStudents`, optional linked `STUDENT` login) |
| `GET` | `/api/v1/erp/school-admin/students/:studentId` | Student details |
| `PUT` | `/api/v1/erp/school-admin/students/:studentId` | Update student details & status |
| `POST` | `/api/v1/erp/school-admin/students/:studentId/photo` | Upload safe raster photo (`png/jpg/jpeg/webp`, max 5 MB, no `.svg`) |
| `DELETE` | `/api/v1/erp/school-admin/students/:studentId` | Deactivate student and revoke linked login sessions |
| `GET` | `/api/v1/erp/school-admin/admissions` | Paginated admissions (`?status=&source=&appliedClassId=&q=`) |
| `POST` | `/api/v1/erp/school-admin/admissions` | Create admission application |
| `GET` | `/api/v1/erp/school-admin/admissions/:admissionId` | Admission application details |
| `PUT` | `/api/v1/erp/school-admin/admissions/:admissionId` | Edit non-enrolled admission application |
| `PATCH` | `/api/v1/erp/school-admin/admissions/:admissionId/review` | Review application (`under_review`, `approved`, `rejected`) |
| `POST` | `/api/v1/erp/school-admin/admissions/:admissionId/documents` | Upload admission document (`pdf/png/jpg/jpeg/webp`, max 10 MB) |
| `PATCH` | `/api/v1/erp/school-admin/admissions/:admissionId/documents/:docId/verify` | Mark document verified/unverified |
| `DELETE` | `/api/v1/erp/school-admin/admissions/:admissionId/documents/:docId` | Delete admission document |
| `POST` | `/api/v1/erp/school-admin/admissions/:admissionId/enroll` | Enroll approved admission into a `Student` record (+ optional login) |

### 6. Teacher & Student Self-Service

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/teacher/profile` | `TEACHER` | View own teacher profile |
| `PUT` | `/api/v1/erp/teacher/profile` | `TEACHER` | Update allowed personal contact fields (`phone`, `qualification`, `address`, `emergencyContact`) |
| `GET` | `/api/v1/erp/teacher/students` | `TEACHER` | Read-only student list within teacher's school |
| `GET` | `/api/v1/erp/student/profile` | `STUDENT` | View own student profile |
| `PUT` | `/api/v1/erp/student/profile` | `STUDENT` | Update allowed personal contact fields (`phone`, `address`) |

### 7. Tenant-Scoped Private File Streaming (`/api/v1/erp/files`)

All files are stored outside `express.static` and streamed with `X-Content-Type-Options: nosniff` after verifying tenant ownership and role permissions.

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/files/teachers/:teacherId/photo` | `SUPER_ADMIN`, `SCHOOL_ADMIN`, owning `TEACHER` | Stream teacher photo |
| `GET` | `/api/v1/erp/files/students/:studentId/photo` | `SUPER_ADMIN`, `SCHOOL_ADMIN`, `TEACHER`, owning `STUDENT` | Stream student photo |
| `GET` | `/api/v1/erp/files/admissions/:admissionId/documents/:docId` | `SUPER_ADMIN`, `SCHOOL_ADMIN` | Download admission document (`attachment`) |

---

## Phase 4 Endpoints (Academics, Departments & Timetable)

### 8. School Admin Academic & Timetable Management (`/api/v1/erp/school-admin`)

| Method | Endpoint | Description |
|---|---|---|
| `GET/POST` | `/academic-sessions` | List / create academic sessions (`isCurrent` auto-switches active session per school) |
| `PUT` | `/academic-sessions/:sessionId` | Update academic session |
| `GET/POST` | `/departments` | List / create departments (validates `headTeacherId` belongs to school) |
| `PUT/DELETE` | `/departments/:departmentId` | Update / delete department |
| `GET/POST` | `/classes` | List / create classes |
| `PUT` | `/classes/:classId` | Update class |
| `GET/POST` | `/sections` | List / create sections linked to a class & optional class teacher |
| `PUT` | `/sections/:sectionId` | Update section |
| `GET/POST` | `/subjects` | List / create subjects (`passingMarks <= maxMarks`) |
| `PUT` | `/subjects/:subjectId` | Update subject |
| `GET` | `/timetables` | Filter timetable (`?academicSessionId=&classId=&sectionId=&teacherId=&dayOfWeek=`); returns `{ items, byDay }` |
| `POST` | `/timetables` | Create timetable slot (enforces section, teacher & room overlap clash detection) |
| `PUT/DELETE` | `/timetables/:slotId` | Update (with clash detection) / delete timetable slot |

### 9. Role-Scoped Timetable Views

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/teacher/timetable` | `TEACHER` | Teacher's own weekly schedule (`{ items, byDay }`) |
| `GET` | `/api/v1/erp/student/timetable` | `STUDENT` | Student's class/section weekly schedule (`{ items, byDay }`) |

---

## Phase 5 Endpoints (Attendance, Examinations & Marksheets)

### 10. Attendance Management

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/school-admin/attendance` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Paginated attendance + summary (`?attendeeType=&classId=&sectionId=&studentId=&teacherId=&date=&month=&from=&to=`) |
| `POST` | `/api/v1/erp/school-admin/attendance/students` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Bulk upsert daily student attendance |
| `POST` | `/api/v1/erp/school-admin/attendance/teachers` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Bulk upsert daily teacher attendance |
| `GET` | `/api/v1/erp/teacher/attendance/students` | `TEACHER` | View student attendance & summary |
| `POST` | `/api/v1/erp/teacher/attendance/students` | `TEACHER` | Bulk upsert daily student attendance |
| `GET` | `/api/v1/erp/teacher/attendance/self` | `TEACHER` | View own attendance history & summary |
| `POST` | `/api/v1/erp/teacher/attendance/self` | `TEACHER` | Mark own daily attendance |
| `GET` | `/api/v1/erp/student/attendance` | `STUDENT` | View own attendance history & percentage summary |

### 11. Examination & Marksheet Management

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET/POST` | `/api/v1/erp/school-admin/examinations` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | List / schedule examinations |
| `PUT` | `/api/v1/erp/school-admin/examinations/:examinationId` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Update exam schedule or status |
| `GET/POST` | `/api/v1/erp/school-admin/marksheets` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | List / enter marksheet (auto-computes percentages, grades, PASS/FAIL) |
| `PATCH` | `/api/v1/erp/school-admin/marksheets/:marksheetId/status` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Publish or revert marksheet to draft |
| `GET` | `/api/v1/erp/teacher/examinations` | `TEACHER` | View school examinations |
| `GET/POST` | `/api/v1/erp/teacher/marksheets` | `TEACHER` | View / enter marksheets |
| `GET` | `/api/v1/erp/student/marksheets` | `STUDENT` | List own **published** marksheets |
| `GET` | `/api/v1/erp/student/marksheets/:marksheetId` | `STUDENT` | View single **published** marksheet |

---

## Phase 6 Endpoints (Financial Management, Receipts, Expenses & Razorpay)

### 12. School Admin Financial Management (`/api/v1/erp/school-admin/finance`)

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/finance/summary` | Totals for billed, collected, pending, overdue, extra expenses, net balance & expense breakdown |
| `GET/POST` | `/finance/fee-structures` | List / create fee structures (server computes `totalAmount`) |
| `PUT` | `/finance/fee-structures/:feeStructureId` | Update fee structure |
| `GET` | `/finance/student-fees` | List pending/partial/paid student fees (`?status=&overdue=true&studentId=&academicSessionId=`) |
| `POST` | `/finance/student-fees/assign` | Assign fee structure to a student or an entire class/section (idempotent) |
| `GET/POST` | `/finance/payments` | List payment history / record offline fee payment & generate receipt number |
| `GET` | `/finance/receipts/:paymentId` | Download receipt JSON or printable HTML (`?format=html`) |
| `GET/POST` | `/finance/expenses` | List / record extra school expenses |
| `PUT/DELETE` | `/finance/expenses/:expenseId` | Update / delete extra school expense |

### 13. Teacher Fee Panel & Student Fee Portal

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/teacher/fees` | `TEACHER` | Read-only fee status panel for school students |
| `GET` | `/api/v1/erp/student/fees` | `STUDENT` | Student fee dashboard (summary, fees, payment history) |
| `POST` | `/api/v1/erp/student/fees/razorpay/order` | `STUDENT` | Initiate Razorpay order (returns `503` if gateway keys not configured) |
| `POST` | `/api/v1/erp/student/fees/razorpay/verify` | `STUDENT` | Verify Razorpay HMAC-SHA256 signature (`crypto.timingSafeEqual`) before updating ledger |
| `GET` | `/api/v1/erp/student/receipts/:paymentId` | `STUDENT` | Download own completed payment receipt (JSON or `?format=html`) |

---

## Phase 7 Endpoints (Leave, Announcements, Support & Role Dashboards)

### 14. Role Dashboards

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/school-admin/dashboard` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Student/teacher strength, pending admissions, today's attendance, finance summary, pending leaves, recent announcements & audit logs |
| `GET` | `/api/v1/erp/teacher/dashboard` | `TEACHER` | Today's timetable, pending student leaves, monthly own attendance, announcements |
| `GET` | `/api/v1/erp/student/dashboard` | `STUDENT` | Attendance summary, fee summary, published marksheets count, pending leaves, today's timetable, announcements |

### 15. Leave Requests, Announcements & Support Tickets

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/v1/erp/school-admin/leaves` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | List all school leave requests |
| `PATCH` | `/api/v1/erp/school-admin/leaves/:leaveId/review` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Approve/reject student or teacher leave request |
| `GET` | `/api/v1/erp/teacher/leaves/students` | `TEACHER` | List student leave requests |
| `PATCH` | `/api/v1/erp/teacher/leaves/:leaveId/review` | `TEACHER` | Approve/reject **student** leave requests (blocked for teacher leaves) |
| `GET/POST` | `/api/v1/erp/teacher/leaves/self` | `TEACHER` | View / submit own leave request |
| `PATCH` | `/api/v1/erp/teacher/leaves/self/:leaveId/cancel` | `TEACHER` | Cancel own pending leave request |
| `GET/POST` | `/api/v1/erp/student/leaves` | `STUDENT` | View / submit own leave request |
| `PATCH` | `/api/v1/erp/student/leaves/:leaveId/cancel` | `STUDENT` | Cancel own pending leave request |
| `GET/POST` | `/api/v1/erp/school-admin/announcements` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | List / publish school announcements (`all`, `teachers`, `students`, `class`) |
| `PUT/DELETE` | `/api/v1/erp/school-admin/announcements/:announcementId` | `SCHOOL_ADMIN` / `SUPER_ADMIN` | Update / delete announcement |
| `GET` | `/api/v1/erp/teacher/announcements` | `TEACHER` | Active announcements for teachers (`all`, `teachers`) |
| `GET` | `/api/v1/erp/student/announcements` | `STUDENT` | Active announcements for student (`all`, `students`, student's `classId`) |
| `GET/POST` | `/api/v1/erp/{school-admin,teacher,student}/support/tickets` | Respective Role | Create / view ERP support tickets (unified in Super Admin queue) |

---

## Setup, Seeding & Verification

### Environment Variables (`server/.env`)

```env
ERP_JWT_ACCESS_SECRET=<random 64-char secret>
ERP_JWT_REFRESH_SECRET=<different random 64-char secret>
ERP_ACCESS_TOKEN_EXPIRES_IN=15m
ERP_REFRESH_TOKEN_TTL_DAYS=7
ERP_PASSWORD_RESET_TTL_MINUTES=30
ERP_MAX_LOGIN_ATTEMPTS=5
ERP_LOCKOUT_MINUTES=15
ERP_COOKIE_SECURE=true       # true in production HTTPS
ERP_COOKIE_SAME_SITE=strict  # lax for local dev, strict in production
ERP_REFRESH_COOKIE_NAME=idc_erp_refresh
ERP_SEED_SUPER_ADMIN_EMAIL=superadmin@idigicampus.example
ERP_SEED_SUPER_ADMIN_PASSWORD=<strong password>
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=
```

*(Production startup fails fast if `JWT_SECRET`, `ERP_JWT_ACCESS_SECRET`, or `ERP_JWT_REFRESH_SECRET` are missing or shorter than 32 characters.)*

### Commands

```bash
cd idc/server
npm run seed:erp    # Idempotent ERP Super Admin + SystemSetting seed
npm run test:erp    # Runs Phases 2-8 integration, isolation & security suites
```

### Security Controls Verified

- **Strict Multi-Tenant Isolation**: `schoolId` is always derived from the verified authenticated user's DB membership for `SCHOOL_ADMIN`, `TEACHER`, and `STUDENT`. Mismatched `schoolId` in headers/params/query/body returns `403` and writes a `TENANT_VIOLATION` audit log.
- **Bidirectional Token Isolation**: ERP JWTs carry `typ: "erp_access"` and use dedicated secrets; CMS admin tokens fail on ERP routes and vice versa.
- **Refresh Token Rotation & Replay Detection**: SHA-256 hashed tokens stored in MongoDB with TTL expiry and token-family revocation on reuse.
- **Brute-Force & Password Hygiene**: `bcryptjs` (salt rounds 12), rate limiting, account lockout after max failed attempts, `tokenVersion` invalidation on password change/reset/deactivation.
- **Safe File Uploads**: Private tenant-scoped storage outside `express.static`, strict MIME + extension allow-lists (no `.svg` / executables), path traversal guards, and `X-Content-Type-Options: nosniff`.
- **Payment Integrity**: Constant-time `crypto.timingSafeEqual` HMAC-SHA256 verification for Razorpay payments and webhooks; overpayment blocked server-side.
- **Audit Logging**: Immutable `ErpAuditLogs` recording logins, failures, token reuse, password events, CRUD mutations, status changes, subscription updates, permission denials, and tenant violations.
