# TenderPaws — Authentication & Access Control Architecture

> **Core Security Principle:** Three completely distinct user trust levels — **Anonymous Guests** (Clinic Booking & Shop), **Authenticated Adopters** (Pet Adoption only), and **MFA-Authenticated Staff & Doctors** (Management Portals) — must never share session cookies, sign-up endpoints, or authorization checks.

---

## 1. Access Model by User Journey

| User Journey | Authentication Required? | Identification / Session Mechanism | Portal / Routes |
|---|---|---|---|
| **Veterinary Clinic Booking & Contact** | **NO (Strictly Guest)** | Name + 10-digit Indian mobile (`+91`) in request payload; UUID `retry_key` idempotency; IP HMAC rate limit (`limits` table). | `/[locale]/appointments`, `/[locale]/contact`, `POST /api/appointments`, `POST /api/contact` |
| **Pet Shop Browsing, Cart & Checkout** | **NO (Strictly Guest)** | Signed HTTP-only `tp_cart` cookie (`uuid` cart token) for cart persistence; Name + Phone + Address at checkout. | `/[locale]/shop/**`, `/api/shop/**` |
| **Pet Adoption Discovery** | **NO (Public Read)** | Publicly readable listings so anyone can browse adoptable dogs and cats. | `/[locale]/adopt`, `/[locale]/adopt/[slug]` |
| **Pet Adoption Applications, Visits & Status** | **YES (Adopter Auth)** | Dedicated Better Auth instance (`adopterAuth`) with separate DB tables (`adopter_*`) and separate cookie prefix (`tp_adopter`). Email + Password (8+ chars, no mandatory TOTP). | `/[locale]/adopt/login`, `/[locale]/adopt/register`, `/[locale]/adopt/dashboard`, `/[locale]/adopt/apply/[petId]`, `/api/adopter-auth/[...all]`, `/api/adoption/**` |
| **Clinic Admin, Reception & Content Staff** | **YES (Staff Auth + Mandatory TOTP MFA)** | Existing Better Auth instance (`auth` in `lib/auth.mjs`) with `disableSignUp: true`, 14-char min password, mandatory `twoFactor` TOTP, `session.mfaVerified = true`, and `staff.roles` RBAC. | `/admin/login`, `/admin/**`, `/api/auth/[...all]`, `/api/admin/**` |
| **Doctors (`veterinarian` role)** | **YES (Staff Auth + Mandatory TOTP MFA)** | Same strict Staff MFA instance (`staff.roles` includes `"veterinarian"`), routed to dedicated `/doctor` clinical workspace. | `/doctor/**`, `/api/doctor/**` |

---

## 2. How Guest Clinic Booking Works Alongside Auth

1. **Zero Friction Preserved:** `POST /api/appointments` and `POST /api/contact` (`lib/submit.ts`) never read or require any auth session cookie.
2. **Safe Customer & Pet Linkage (Zero Data Exposure & Shared-Phone Safety):**
   - Phone-based matching **must never automatically expose existing customer records** to public callers or auto-merge ambiguous identities (e.g., family members sharing one phone number).
   - `customers.phone` is indexed for staff lookup (non-unique or matched only on `(phone, lower(name))` with explicit Reception/Admin confirmation before linking).
   - Public endpoints never return existing customer/pet history, names, or prior visits by phone number. Only authenticated Reception/Admin/Doctor staff can search and link customer/pet profiles inside the management portal.
   - The guest never sees an account prompt, password field, or login wall.

---

## 3. How Adoption Authentication Is Isolated From Staff Authentication

### Why NOT Reuse the Existing `auth` Instance (`lib/auth.mjs`)?
The existing `lib/auth.mjs` and `app/api/auth/[...all]/route.ts` enforce strict security invariants verified by `e2e/clinic.spec.ts` and `e2e/staff.spec.ts`:
- `emailAndPassword.disableSignUp = true` (self-registration is blocked with `403`).
- `minPasswordLength = 14`.
- Mandatory TOTP 2FA (`session.mfaVerified` must be `true`).
- Allowlist in `/api/auth/[...all]` only permits `sign-in/email`, `sign-out`, `two-factor/enable`, `two-factor/verify-totp`.

Relaxing any of these to support public adopter registration would degrade staff security and break existing security tests.

### Recommended Isolation Architecture: Dual Better Auth Instances
Create a second, completely isolated Better Auth instance (`lib/adopter-auth.mjs`):
- **Endpoint:** `/api/adopter-auth/[...all]` (allowlisting `sign-up/email`, `sign-in/email`, `sign-out`, `get-session`).
- **Cookie Isolation:** Distinct `advanced.cookiePrefix = "tp_adopter"` (vs default Better Auth staff cookie). A browser logged in as an adopter sends `tp_adopter.*` cookies, which `staff()` ignores completely; a staff member testing the adoption site can hold both sessions without collision.
- **Database Table Isolation:** Map Better Auth models in `adopterAuth` to dedicated tables (`adopter_user`, `adopter_session`, `adopter_account`, `adopter_verification`) via Better Auth `modelName` config. An adopter row **cannot** exist in `"user"` or `staff`, making privilege escalation structurally impossible.
- **Password & Rate-Limit Policy:** `minPasswordLength: 8`, `disableSignUp: false`, DB-backed rate limiting (`window: 60, max: 15`), strict `validOrigin()` CSRF check, `SameSite=Lax`, `HttpOnly`, `Secure` in HTTPS.
- **Session Helper (`lib/adopter.ts`):** `getAdopter(headers)` verifies `adopterAuth.api.getSession({ headers })` and joins `adopter_profiles`. Used by `/[locale]/adopt/dashboard`, `/[locale]/adopt/apply/[petId]`, and `/api/adoption/**`.
- **Proxy / CSP (`proxy.ts`):** Add `X-Robots-Tag: noindex` for `/doctor`, `/[locale]/adopt/dashboard`, and `/[locale]/adopt/login|register`.

---

## 4. Role-Based Authorization Matrix (Management System)

Retain `staff.roles` (`admin`, `reception`, `veterinarian`, `editor`, `translator`, `publisher`) and enforce role-specific landing routes and guards after MFA login:

| Capability | `admin` | `reception` | `veterinarian` (Doctor) | `editor` / `translator` / `publisher` |
|---|---|---|---|---|
| **Default Post-Login Route** | `/admin` | `/admin/reception` | `/doctor` | `/admin/content` |
| Appointments Queue & Confirmations | Full | Full | Read assigned/confirmed + mark `completed` | None |
| Customers & Pets Directory | Full CRUD | Read + Create/Edit | Read + Clinical view | None |
| Consultations & Medical Records | Read (audit/compliance) | None (clinical privacy) | Full Create/Edit for assigned patients | None |
| Shop Products, Inventory & Orders | Full CRUD | Read Orders + Mark Pickup Ready | None | None |
| Adoption Listings & Applications | Full CRUD + Approve/Reject | Schedule/Confirm Visits | Read medical readiness | None |
| Staff RBAC & Audit Logs | Full | None | None | None |
| Clinic Hours & Holidays | Full | Read | Read | None |
| CMS Revisions & Approvals | Read | None | Clinical approval only | Role-scoped Draft / Translate / Publish |

### Key Security Invariants Preserved
- Every staff/doctor Server Action and API route validates `origin === APP_ORIGIN`, active `staff` row, `session.mfaVerified === true`, and explicit role membership.
- Changing a staff member's roles or deactivating them continues to revoke all their active sessions immediately.
- Medical records (`consultations`, `medical_records`) are restricted to `veterinarian` (write/read) and `admin` (read-only compliance) — Reception and Shop/Content roles cannot read sensitive clinical notes.
- Every sensitive mutation writes to the `audit` table with `actor`, `action`, `target`, and IST timestamp.
