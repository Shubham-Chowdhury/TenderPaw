# TenderPaws — Revised UI & Application Architecture (v2.0 Ecosystem)

> **Scope:** Revised architecture for transforming TenderPaws from a single veterinary clinic website into a four-module pet-care ecosystem (**Veterinary Clinic**, **Pet Shop**, **Pet Adoption**, and **Role-Based Admin & Doctor Management**), grounded in the actual repository (`TenderPaw-feature-clinic`) and live deployment (`https://tenderpaw-review.onrender.com/en`).  
> **Companion Docs:** [PRODUCT_REQUIREMENTS.md](file:///C:/Users/HP/Downloads/TenderPaw-feature-clinic/TenderPaw-feature-clinic/PRODUCT_REQUIREMENTS.md), [FEATURE_GAP_ANALYSIS.md](file:///C:/Users/HP/Downloads/TenderPaw-feature-clinic/TenderPaw-feature-clinic/FEATURE_GAP_ANALYSIS.md), [AUTHENTICATION_ARCHITECTURE.md](file:///C:/Users/HP/Downloads/TenderPaw-feature-clinic/TenderPaw-feature-clinic/AUTHENTICATION_ARCHITECTURE.md), [DATABASE_CHANGE_PROPOSAL.md](file:///C:/Users/HP/Downloads/TenderPaw-feature-clinic/TenderPaw-feature-clinic/DATABASE_CHANGE_PROPOSAL.md).  
> **Status:** Architecture & Planning only — no source code modified.

---

## 1. Current Baseline (Verified From Repository)
- **Framework & Runtime:** Next.js `16.5.3` (App Router, `output: "standalone"`), React `19.3.1`, TypeScript `5.9`, PostgreSQL + Drizzle ORM `0.45.4`, Better Auth `1.7.32` (staff MFA), Zod `4.6.7`, Sharp `0.35.6`.
- **Styling:** Tailwind CSS v4 (`@tailwindcss/postcss`) imported in `app/globals.css`, currently used only for base reset + a single `mt-8` utility class; all styles live in 77 lines of custom CSS with 7 `:root` tokens and 3 self-hosted variable fonts (`DM`, `Fraunces`, `Assam`).
- **Existing Frontend Footprint:** Only 11 files under `app/` (`layout.tsx`, `page.tsx`, `mobile-menu.tsx`, `request-form.tsx`, `[locale]/[[...path]]/page.tsx`, `[locale]/received/page.tsx`, `admin/page.tsx`, `admin/login/page.tsx`, `admin/content.tsx`, `admin/staff.tsx`, `admin/logout.tsx`).
- **Existing Backend Footprint:** 6 app tables (`staff`, `schedule`, `exceptions`, `requests`, `audit`, `limits`, `revisions`) and 8 API route handlers (`/api/appointments`, `/api/contact`, `/api/health`, `/api/media/[id]`, `/api/auth/[...all]`, `/api/admin/requests`, `/api/admin/requests/[id]`, `/api/admin/media/[id]`).

---

## 2. Target Ecosystem Routing Architecture

Decompose the monolithic `app/[locale]/[[...path]]/page.tsx` into clear module route groups while preserving `/[locale]` bilingual routing and `ASSAMESE_APPROVED` gating:

| Module | Route | Auth | Classification | Purpose |
|---|---|---|---|---|
| **Entry & Landing** | `/[locale]` | Public (Guest) | **B, C** | Branded 3D Dog/Cat mascot welcome overlay (fresh session) + Dual smartphone mockup hero + Ecosystem overview (Clinic, Shop, Adoption, Hours, FAQ, Location). |
| **Veterinary Clinic** | `/[locale]/appointments` | **Guest Only (No Login)** | **A, B** | Zero-auth appointment request (Name + Phone + Pet + Date/Time). |
| | `/[locale]/received` | Public (Guest) | **A, B** | No-JS form fallback confirmation (now inheriting shared `[locale]/layout.tsx`). |
| | `/[locale]/contact`, `/about`, `/faq`, `/privacy`, `/terms` | Public | **A, B** | Clinic info, contact form, FAQ, legal pages. |
| | `/[locale]/services`, `/doctors`, `/journal`, `/gallery`, `/stories` (+ `/[slug]`) | Public | **A, B** | CMS-backed clinic sections & detail pages. |
| **Pet Shop** | `/[locale]/shop` | Public (Guest) | **C, D** | Product catalogue, categories, species/price filters, search. |
| | `/[locale]/shop/[slug]` | Public (Guest) | **C, D** | Product detail page, multi-photo gallery, stock badge, Add to Cart. |
| | `/[locale]/shop/cart` | Public (Guest Cookie) | **C, D** | Full cart view + quantity controls + subtotal. |
| | `/[locale]/shop/checkout` | Public (Guest) | **C, D** | Guest checkout (Name, Phone, Pickup/Delivery, Payment mode). |
| | `/[locale]/shop/orders/[reference]` | Public (Order Ref) | **C, D** | Order confirmation receipt & summary. |
| **Pet Adoption** | `/[locale]/adopt` | Public (Browse) | **C, D** | Illustrated adoption discovery (Dog/Cat toggle, filters). |
| | `/[locale]/adopt/[slug]` | Public (Browse) | **C, D** | Pet profile, medical/vaccinated/neutered badges, "Apply to Adopt". |
| | `/[locale]/adopt/login`, `/[locale]/adopt/register` | Public → Adopter Auth | **C, D** | Isolated adopter registration & sign-in (`/api/adopter-auth/*`). |
| | `/[locale]/adopt/apply/[petId]` | **Adopter Auth Required** | **C, D** | Adoption application questionnaire & preferred visit slot. |
| | `/[locale]/adopt/dashboard` | **Adopter Auth Required** | **C, D** | Adopter's applications, scheduled visits, approval/rejection status. |
| **Management (Admin)** | `/admin/login` | Public → Staff MFA | **A, B** | Existing TOTP MFA staff sign-in, wrapped in `AdminShell`. |
| | `/admin` | Staff (`admin`) | **A, B, C** | Admin overview dashboard (KPIs across Clinic, Shop, Adoption). |
| | `/admin/reception` | Staff (`admin`, `reception`) | **A, B** | Reception appointment & enquiry queue + callback confirmation. |
| | `/admin/customers` | Staff (`admin`, `reception`) | **C, D** | Customers & Pets directory (auto-linked from guest bookings). |
| | `/admin/shop` | Staff (`admin`, `reception` read) | **C, D** | Product CRUD, photo uploads, inventory movements, order fulfillment. |
| | `/admin/adoption` | Staff (`admin`, `reception` visits) | **C, D** | Adoption pet listings, application review, approve/reject, visit management. |
| | `/admin/content` | Staff (`editor`, `translator`, `publisher`, `admin`) | **A, B** | Split CMS hours editor, revision editor, and review queue. |
| | `/admin/staff` | Staff (`admin`) | **A, B** | Staff RBAC permissions & IST audit log. |
| **Management (Doctor)** | `/doctor` | Staff (`veterinarian` MFA) | **C, D** | Dedicated Doctor Dashboard: today's appointments, assigned patients. |
| | `/doctor/patients/[petId]` | Staff (`veterinarian` MFA) | **C, D** | Patient medical timeline, vitals, consultation notes, prescriptions, vaccinations. |
| | `/doctor/consultations/[id]` | Staff (`veterinarian` MFA) | **C, D** | Active consultation workspace + clinical record creation. |

---

## 3. Target Component Hierarchy

```text
Application
└── RootLayout (app/layout.tsx) [RSC]
    │
    ├── LocaleLayout (app/[locale]/layout.tsx) [RSC]
    │   ├── SkipLink
    │   ├── MascotWelcomeOverlay (components/entry/MascotWelcomeOverlay.tsx) [Client — fresh session only]
    │   ├── SiteHeader (components/layout/SiteHeader.tsx)
    │   │   ├── BrandWordmark
    │   │   ├── PrimaryNav (Clinic, Shop, Adopt, About, Contact — with aria-current="page")
    │   │   ├── CartBadgeTrigger [Client — opens CartDrawer]
    │   │   ├── LanguageSwitcher (conditional on locales.length > 1)
    │   │   ├── BookVisitCTA ("Request a visit ↗")
    │   │   └── MobileMenu (app/mobile-menu.tsx) [Client — fixed outside-click/Escape]
    │   ├── CartDrawer (components/shop/CartDrawer.tsx) [Client]
    │   ├── MainContent ({children})
    │   │   ├── LandingPage (/[locale])
    │   │   │   ├── DualMockupHero (Left: 3D Mascot + Brand | Right: Live App Preview)
    │   │   │   ├── EcosystemPillarsStrip (Vet Clinic | Pet Shop | Pet Adoption)
    │   │   │   ├── VisitPlanningBand (Phone + Request a Visit CTA)
    │   │   │   ├── FeaturedClinicAndShopPreview
    │   │   │   └── FaqAccordion + ClinicLocationCard
    │   │   ├── ClinicPages (/[locale]/appointments, /contact, /received, /about, /faq, /services, /doctors, ...)
    │   │   ├── ShopPages (/[locale]/shop, /shop/[slug], /shop/cart, /shop/checkout, /shop/orders/[ref])
    │   │   └── AdoptionPages (/[locale]/adopt, /adopt/[slug], /adopt/login, /adopt/register, /adopt/apply/[id], /adopt/dashboard)
    │   └── SiteFooter (components/layout/SiteFooter.tsx — compact 2-col mobile / 4-col desktop)
    │
    ├── AdminShell (app/admin/layout.tsx) [RSC — Staff MFA Guard]
    │   ├── AdminSidebarNav (role-filtered links: Overview, Reception, Customers, Shop, Adoption, Content, Staff)
    │   ├── AdminTopBar (Role badge, Staff Name, Logout)
    │   └── AdminRouteContent (Overview | Reception | Customers | Shop | Adoption | Content | Staff)
    │
    └── DoctorShell (app/doctor/layout.tsx) [RSC — Veterinarian MFA Guard]
        ├── DoctorTopNav (Today's Schedule, Patients, Medical Approvals, Logout)
        └── DoctorRouteContent (ScheduleQueue | PatientChart | ConsultationWorkspace)
```

---

## 4. Visual Direction & Theme System (Veterinarie + Kagosuke + Adoption)

- **Design Tokens (`app/globals.css`):**
  - **Kagosuke Internal Theme (Core):**
    - `--canvas-cream: #faf6ee` (warm cream page background)
    - `--surface-beige: #efe6d5` (soft beige secondary blocks & phone mockup frames)
    - `--surface-sage: #dde7dc` / `--sage-accent: #87a88d` (sage green cards & badges)
    - `--teal-primary: #174a43` / `--forest: #173d30` (primary headings, buttons, dark bands)
    - `--surface-elevated: #ffffff` (crisp elevated cards inside colored surfaces, eliminating nested flat cards)
    - `--ink: #25312c` (AAA body text)
    - `--coral: #c85a4a` / `--red: #b83d3b` (errors, destructive `Withdraw` buttons, adoption heart accents)
    - `--gold: #d4b886` (warm accent borders & dark-surface links)
  - **Veterinarie Architecture:** Clean rounded cards (`radius: 16px–24px`), clear appointment & service step cards, compact doctor & patient profile headers, structured clinic vitals/consultation forms.
  - **Adoption Visual Layer:** Illustrated warm hero banner on `/[locale]/adopt`, soft pastel species pills (Dog / Cat), friendly trait chips (`Vaccinated`, `Neutered`, `Good with kids`), and warm rounded pet profile cards.
- **3D Mascot Entry & Hero Strategy:**
  - Pre-rendered high-craft 3D mascot illustrations (`public/mascots/dog-3d.webp`, `public/mascots/cat-3d.webp` — plus optional lightweight CSS float/bob animation) instead of heavy WebGL/Three.js, keeping mobile LCP fast and CSP-compliant.
  - `MascotWelcomeOverlay` runs once per browser session (`sessionStorage.getItem("tp_welcomed")`), picks dog or cat randomly on mount, displays a short warm greeting, and smoothly fades out (~1.5s or instant click on "Enter TenderPaws"), while respecting `prefers-reduced-motion: reduce`.

---

## 5. New API Endpoints Required

| Module | Endpoint | Auth | Purpose |
|---|---|---|---|
| **Shop (Public)** | `GET /api/shop/products`, `GET /api/shop/products/[slug]` | Guest | Paginated/filtered product catalogue & detail. |
| | `GET /api/shop/media/[id]` | Guest | Serve product WebP image (`Cache-Control: public, max-age=86400` or `private`). |
| | `GET/POST/PATCH/DELETE /api/shop/cart` | Guest Cookie | Manage server-backed guest cart items. |
| | `POST /api/shop/orders` | Guest | Transactional checkout + atomic stock decrement + idempotency key. |
| **Adoption (Auth & Public)** | `POST /api/adopter-auth/[...all]` | Public / Adopter | Isolated Better Auth endpoints (`sign-up/email`, `sign-in/email`, `sign-out`). |
| | `GET /api/adoption/pets`, `GET /api/adoption/media/[id]` | Guest | Public browse of available dogs/cats & photos. |
| | `GET/POST /api/adoption/applications` | **Adopter** | Submit & list adopter's own applications. |
| | `POST /api/adoption/applications/[id]/visit` | **Adopter** | Schedule meet-and-greet visit during clinic hours. |
| **Admin** | `GET/POST/PATCH /api/admin/customers`, `/api/admin/pets` | Staff (`admin`, `reception`) | Customer & pet CRM CRUD. |
| | `POST/PATCH/DELETE /api/admin/shop/products`, `/api/admin/shop/orders/[id]` | Staff (`admin`) | Product/inventory CRUD & order fulfillment updates. |
| | `POST/PATCH /api/admin/adoption/pets`, `/api/admin/adoption/applications/[id]` | Staff (`admin`, `reception`) | Adoption listing CRUD, approve/reject, visit confirmation. |
| **Doctor** | `GET /api/doctor/appointments`, `GET /api/doctor/patients/[petId]` | Staff (`veterinarian`) | Assigned appointments & full patient clinical history. |
| | `POST/PATCH /api/doctor/consultations`, `POST /api/doctor/medical-records` | Staff (`veterinarian`) | Create/update consultations, diagnoses, prescriptions, vaccinations. |
