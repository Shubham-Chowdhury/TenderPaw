# TenderPaws — Feature Gap Analysis

> **Classification Key:**
> - **A** — Already implemented
> - **B** — Requires UI redesign
> - **C** — Requires new frontend functionality
> - **D** — Requires backend/database development

---

## 1. Module-by-Module Gap Matrix

### Module 1: Branded Entry Experience & Ecosystem Landing
| Feature | Classification | What Exists Today | Gap / Required Work |
|---|---|---|---|
| 3D Dog/Cat mascot welcome splash on fresh entry | **C** | Nothing exists. | Create `MascotWelcomeOverlay` with random dog/cat selection per fresh session (`sessionStorage`), warm cream backdrop, subtle animation, instant skip, `prefers-reduced-motion` support, and pre-rendered 3D WebP mascot assets. |
| Dual smartphone mockup hero (Left: 3D mascot + brand; Right: live app preview) | **B, C** | Text + single static dog photo (`hero-1280.webp`) in `app/[locale]/[[...path]]/page.tsx`. | Redesign hero to feature left/right responsive smartphone frames with interactive/realistic app preview and ecosystem quick-entry CTAs. |
| Ecosystem navigation (Clinic, Shop, Adoption, About, Contact) | **B, C** | Desktop nav has 4 clinic links + Book CTA; mobile menu has broken dismissal & `Menu☰` spacing bug. | Extract `SiteHeader` & `SiteFooter` into `app/[locale]/layout.tsx`, add Shop & Adoption links, active route indicators (`aria-current="page"`), and fix `MobileMenu`. |
| Multilingual routing (`en` / `as` gated by `ASSAMESE_APPROVED`) | **A** | Implemented in `lib/clinic.ts`, `proxy.ts`, and `app/[locale]/`. | Reuse as-is; add Assamese copy keys for new Shop & Adoption UI strings. |

---

### Module 2: Veterinary Clinic (Guest Booking & Clinic Content)
| Feature | Classification | What Exists Today | Gap / Required Work |
|---|---|---|---|
| Guest appointment request (no login, Name + Phone + Pet + Date/Time) | **A, B** | Fully implemented (`app/request-form.tsx`, `POST /api/appointments`, `lib/submit.ts`, `lib/requests.ts`, `requests` table). | **Preserve zero-auth flow.** Fix UI/UX bugs (`768px` grid squeeze, `min`/`max` date bounds, clinic hours hint, helper text placement, empty `services` select, client-side `aria-live` validation) and restyle to Kagosuke/Veterinarie theme. |
| No-JS booking fallback (`/[locale]/received`) | **A, B** | Implemented in `app/[locale]/received/page.tsx` (`303` redirect). | Wrap in shared `app/[locale]/layout.tsx` (currently missing header/footer/skip-link) and style confirmation card. |
| Contact enquiry form (`POST /api/contact`) | **A, B** | Fully implemented. | Standardize layout with Appointments page and apply form UX fixes. |
| Clinic hours & holiday exception schedule | **A, B** | Implemented (`schedule` & `exceptions` tables, `lib/data.ts#isOpen`, `hoursLabel`). | Reuse backend logic; redesign display cards and admin hours editor. |
| CMS-backed Services, Doctors, Journal, Gallery, Stories | **A, B** | Schema (`revisions`), media pipeline (`sharp` + `/api/media/[id]`), and listing/detail routes exist (0 entries currently published). | Redesign cards, detail pages, and section-specific empty states (replace generic fallback text). |
| Guest booking → persistent Customer & Pet linking | **D** | `requests` stores flat `name`, `phone`, `pet`, `animal` strings that expire via `expires_at`. | Add `customers` and `pets` tables and link `requests.customer_id` / `requests.pet_id` without requiring customer login. |

---

### Module 3: Pet Shop
| Feature | Classification | What Exists Today | Gap / Required Work |
|---|---|---|---|
| Product catalogue, categories, search & filters | **C, D** | **0% implemented.** | Create `product_categories`, `products`, `product_images` tables; build `GET /api/shop/products` & RSC pages (`/[locale]/shop`). |
| Product detail page & photo gallery | **C, D** | **0% implemented.** | Build `/[locale]/shop/[slug]` with multi-image gallery, stock status, and Add-to-Cart. |
| Guest shopping cart (drawer + `/shop/cart`) | **C, D** | **0% implemented.** | Create `carts` + `cart_items` tables, HTTP-only signed cart cookie, `GET/POST/PATCH/DELETE /api/shop/cart`, and Cart UI. |
| Guest checkout & order placement | **C, D** | **0% implemented.** | Create `orders` + `order_items` tables, transactional stock deduction + idempotency key (`POST /api/shop/orders`), `/[locale]/shop/checkout`, and order receipt page. |
| Inventory & order management (Admin) | **C, D** | **0% implemented.** | Build `/admin/shop` (Products CRUD, multi-image upload, stock adjustments, Order fulfillment state machine) and `/api/admin/shop/*` or Server Actions. |

---

### Module 4: Pet Adoption (Authenticated Customer Journey)
| Feature | Classification | What Exists Today | Gap / Required Work |
|---|---|---|---|
| Isolated Adopter registration & login | **C, D** | **0% implemented.** (Existing Better Auth is staff-only with `disableSignUp: true` and mandatory TOTP 2FA.) | Create isolated `adopterAuth` instance (`/api/adopter-auth/[...all]`) with separate `adopter_*` tables and cookie prefix; build `/[locale]/adopt/login` and `/[locale]/adopt/register`. |
| Dog & Cat adoption discovery + filters | **C, D** | **0% implemented.** | Create `adoption_pets` & `adoption_pet_photos` tables; build illustrated `/[locale]/adopt` discovery page. |
| Adoptable pet profile page | **C, D** | **0% implemented.** | Build `/[locale]/adopt/[slug]` with photo gallery, medical/vaccination/neutered badges, temperament, and "Apply to Adopt" CTA. |
| Adoption application submission & status tracking | **C, D** | **0% implemented.** | Create `adoption_applications` table, `POST/GET /api/adoption/applications`, application wizard, and `/[locale]/adopt/dashboard`. |
| Adoption visit scheduling | **C, D** | **0% implemented.** | Create `adoption_visits` table (validating against clinic `schedule`/`exceptions`), scheduling UI in adopter dashboard, and staff visit view. |
| Approval / rejection workflow (Admin) | **C, D** | **0% implemented.** | Build `/admin/adoption` for listing CRUD, application review, visit confirmation, and `approved`/`rejected` transitions with audit logging. |

---

### Module 5: Admin & Doctor Management System
| Feature | Classification | What Exists Today | Gap / Required Work |
|---|---|---|---|
| Staff authentication (Email + Password + TOTP 2FA) | **A, B** | Fully implemented (`lib/auth.mjs`, `/admin/login`, `Logout`). | Preserve exact MFA security model; redesign `/admin/login` inside a centered `AdminShell` card. |
| Reception appointment queue & status transitions | **A, B** | Implemented in `app/admin/page.tsx` and `lib/update.ts`. | Redesign into dedicated Reception view with active status pills, desktop queue + detail pane, and customer/pet linking. |
| Staff RBAC & Audit Log | **A, B** | Implemented in `app/admin/staff.tsx`. | Fix nested flat cards, improve checkbox grid, and move to `/admin/staff`. |
| CMS revision & approval workflow | **A, B** | Implemented in `app/admin/content.tsx`. | Split monolithic component into Hours, Editor, and Review Queue; add `.btn.danger` for `Withdraw`. |
| Admin Customers & Pets directory | **C, D** | **0% implemented.** | Build `/admin/customers` backed by new `customers` and `pets` tables. |
| Dedicated Doctor Dashboard (`/doctor`) | **C, D** | `veterinarian` role exists in `staff.roles`, but currently only sees CMS medical approval on `/admin`. | Build role-specific `/doctor` workspace: assigned/confirmed appointments, patient history, consultation notes (`consultations` table), and medical records (`medical_records` table). |

---

## 2. Summary of Readiness

| Layer | Current Coverage | Primary Bottleneck |
|---|---|---|
| **Clinic Public & Guest Booking** | ~80% backend / ~50% target UI | UI redesign, layout decomposition, form UX fixes, Customer/Pet linking. |
| **Staff Auth & RBAC Core** | ~90% backend / ~40% target UI | Role-separated navigation & distinct Admin vs Reception vs Doctor workspaces. |
| **Doctor Clinical Workspace (EMR)** | ~5% (role enum only) | New `customers`, `pets`, `consultations`, `medical_records` tables + `/doctor` UI. |
| **Pet Shop (Catalogue, Cart, Orders)** | 0% | Full database schema, cart/checkout APIs, inventory transactions, storefront + admin UI. |
| **Pet Adoption (Auth, Listings, Apps, Visits)** | 0% | Isolated adopter auth, full adoption schema, illustrated UI + adopter/admin workflows. |
| **3D Mascot Entry & Dual-Mockup Hero** | 0% | 3D mascot visual assets + welcome overlay + hero mockup components. |
