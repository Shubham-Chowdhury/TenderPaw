# TenderPaws — Revised Ecosystem Implementation Plan (v2.0)

> **Execution Policy:** Phase 1 approved to begin after incorporating the 6 mandatory design/security rules below. **No database migrations and no Shop/Adoption backend work in Phase 1.** Visual browser review & screenshots are required after Phase 1 before proceeding to Phase 2.
> **Scope Note:** The previous `14–19 hour` estimate covered only a UI polish of the single-clinic site. Transforming TenderPaws into a four-module full-stack ecosystem (**Clinic + Guest Booking**, **Pet Shop**, **Pet Adoption with Isolated Auth**, **Role-Based Admin & Doctor EMR**) is a **multi-phase full-stack product build** estimated below.

---

## 0. Mandatory Product & Architecture Guardrails (Final Adjustments)
1. **Mascot Experience (Phase 2):** The 3D dog/cat welcome appears whenever a user **freshly opens** the application (`sessionStorage`), never repeatedly during internal navigation. Avoid long loading delays (~1.4s auto-advance or instant dismiss) and provide a clear, accessible Skip button + `prefers-reduced-motion` bypass.
2. **Guest Booking (Preserved Across All Phases):** Customer identification requires **only Name and Phone number**. Pet and appointment details are collected separately as needed. No customer account or login is ever required for clinic booking.
3. **Customer Data Security (Phase 3+):** Phone-based customer matching **must never automatically expose existing customer records** to public users or silently merge distinct people. Handle shared family/household phone numbers and ambiguous identity safely (non-unique phone index + explicit staff-side matching/disambiguation; never auto-overwrite names or return historical data on public endpoints).
4. **Design-First Approach (Phase 1 First):** Establish the complete Kagosuke/Veterinarie/Adoption design system and shared component architecture **before** building new Shop, Adoption, or Doctor modules.
5. **Visual References:** The three visual references (**Veterinarie**, **Kagosuke**, **Adoption reference**) guide the actual visual implementation — warm cream, sage green, deep teal, soft beige, friendly typography, generous rounded geometry, and organic warmth — never generic SaaS templates.
6. **Preserve Existing Functionality:** Keep all existing appointment workflows, reception management, TOTP MFA protections, CSP nonces, progressive enhancement, and backend contracts working uninterrupted throughout the redesign.

---

## 1. Prerequisites & Asset Dependencies (Before Phase 1)
1. **Visual Reference Assets:** Place the 3 visual references (`Veterinarie`, `Kagosuke`, `Adoption reference`) into `docs/references/` so exact spacing, card geometry, and illustration motifs can be matched.
2. **3D Mascot Artwork:** Supply or generate approved high-resolution 3D Dog and Cat mascot WebP assets (`public/mascots/dog-3d.webp`, `public/mascots/cat-3d.webp`) with transparent/warm-cream backgrounds.
3. **Database Backup & Migration Check:** Verify `scripts/migrate.mjs` supports sequential execution of `db/003_clinic_crm_emr.sql`, `db/004_pet_shop.sql`, and `db/005_pet_adoption.sql` cleanly in local/CI PGlite & PostgreSQL.

---

## 2. Recommended Implementation Order & Phases

### Phase 1 — Design System, Shared Layouts & Clinic P0 Fixes
**Why First:** Unblocks every downstream module by replacing the monolithic `PublicPage` and fixing all live P0/P1 usability and responsive bugs while keeping existing tests green.
- **Classification:** **B** (UI redesign) + **A** (reuse clinic backend)
- **Exact Files:**
  - `app/globals.css` (Kagosuke warm cream/sage/teal/beige tokens, elevated surfaces, button variants `.secondary`/`.danger`/`.ghost`, `1024px` `.grid2` fix, `48px` hit targets, `.menu summary` gap)
  - `app/mobile-menu.tsx` (outside-click + `Escape` + focus return + close state)
  - New `app/[locale]/layout.tsx`, `components/layout/SiteHeader.tsx`, `components/layout/SiteFooter.tsx`
  - Refactor `app/[locale]/[[...path]]/page.tsx` → `components/public/*` (`VisitBand`, `FaqAccordion`, `ClinicLocationCard`, `ContentCard`, `SectionEmptyState`)
  - `app/[locale]/received/page.tsx` (inherits shared layout + confirmation card)
  - `app/request-form.tsx` (date `min`/`max`, hours hint, helper-text `aria-describedby`, hide empty `services` select, honeypot `aria-hidden`, client validation; **strictly preserves zero-auth guest booking**)
- **Complexity:** Medium (**20–26 hours**) | **Risk:** Low–Medium (maintain `e2e/clinic.spec.ts` selectors & Axe 0 violations)

### Phase 2 — Branded 3D Mascot Entry & Dual-Mockup Ecosystem Landing
**Why Second:** Establishes the new TenderPaws brand identity and navigation entry points to Clinic, Shop, and Adoption.
- **Classification:** **B, C**
- **Exact Files:**
  - New `public/mascots/dog-3d.webp`, `public/mascots/cat-3d.webp`
  - New `components/entry/MascotWelcomeOverlay.tsx` (random Dog/Cat per fresh `sessionStorage`, warm backdrop, smooth transition, instant skip, `prefers-reduced-motion` support)
  - New `components/public/DualMockupHero.tsx` (Left: 3D mascot + brand; Right: realistic live app preview)
  - New `components/public/EcosystemPillars.tsx`
  - Update `app/[locale]/layout.tsx` & `app/[locale]/[[...path]]/page.tsx`
- **Complexity:** Medium (**16–22 hours**) | **Risk:** Low (avoid WebGL/Three.js; keep LCP fast and CSP-compliant)

### Phase 3 — Clinic CRM/EMR Backend + Role-Based Admin & Doctor Workspaces
**Why Third:** Builds the foundational `customers` and `pets` entities (which both Clinic Guest Booking and Shop Orders link to) and separates Admin, Reception, and Doctor portals.
- **Classification:** **B, C, D**
- **Exact Files:**
  - New `db/003_clinic_crm_emr.sql` (`customers`, `pets`, `consultations`, `medical_records`, nullable FKs on `requests`)
  - Update `lib/submit.ts` (silent phone-based `customers`/`pets` upsert on guest booking — zero auth added)
  - New `lib/doctor.ts`, `lib/customers.ts`
  - New `app/api/admin/customers/**`, `app/api/doctor/**`
  - New `app/admin/layout.tsx` (`AdminShell`), `app/admin/reception/page.tsx`, `app/admin/customers/page.tsx`, `app/admin/content/page.tsx`, `app/admin/staff/page.tsx`
  - Update `app/admin/login/page.tsx` (centered auth card + role-aware redirect: `veterinarian` → `/doctor`, `reception` → `/admin/reception`, `admin` → `/admin`)
  - New `app/doctor/layout.tsx`, `app/doctor/page.tsx`, `app/doctor/patients/[petId]/page.tsx`, `app/doctor/consultations/[id]/page.tsx`
- **Complexity:** High (**36–48 hours**) | **Risk:** Medium–High (strict role isolation for clinical medical records; update `e2e/staff.spec.ts` for new routes while preserving all security checks)

### Phase 4 — Pet Shop (Backend, Storefront, Guest Cart/Checkout & Admin Inventory)
**Why Fourth:** Delivers the e-commerce revenue module with guest browsing, transactional inventory, and Admin order fulfillment.
- **Classification:** **C, D**
- **Exact Files:**
  - New `db/004_pet_shop.sql` (`product_categories`, `products`, `product_images`, `carts`, `cart_items`, `orders`, `order_items`, `inventory_movements`)
  - New `lib/shop.ts`, `lib/cart.ts` (signed HTTP-only guest cart cookie)
  - New `app/api/shop/products/**`, `app/api/shop/cart/route.ts`, `app/api/shop/orders/route.ts`, `app/api/shop/media/[id]/route.ts`, `app/api/admin/shop/**`
  - New `app/[locale]/shop/page.tsx`, `app/[locale]/shop/[slug]/page.tsx`, `app/[locale]/shop/cart/page.tsx`, `app/[locale]/shop/checkout/page.tsx`, `app/[locale]/shop/orders/[reference]/page.tsx`
  - New `components/shop/*` (`ShopCatalogue`, `ProductCard`, `ProductGallery`, `CartDrawer`, `CheckoutForm`, `OrderReceiptCard`)
  - New `app/admin/shop/page.tsx` (Product CRUD, multi-image upload, stock adjustments, order fulfillment)
  - Update `scripts/retention.mjs` (purge expired guest `carts`)
- **Complexity:** High (**42–56 hours**) | **Risk:** High (atomic inventory concurrency under `FOR UPDATE`, idempotent checkout, price integrity in integer paise)

### Phase 5 — Pet Adoption (Isolated Adopter Auth, Illustrated Discovery, Applications & Admin Review)
**Why Fifth:** Adds the authenticated customer journey cleanly isolated from Staff MFA and Guest Clinic/Shop flows.
- **Classification:** **C, D**
- **Exact Files:**
  - New `db/005_pet_adoption.sql` (`adopter_user`, `adopter_session`, `adopter_account`, `adopter_verification`, `adopter_profiles`, `adoption_pets`, `adoption_pet_photos`, `adoption_applications`, `adoption_visits`)
  - New `lib/adopter-auth.mjs` (isolated Better Auth instance, `tp_adopter` cookie prefix, separate tables) & `lib/adopter.ts`
  - New `app/api/adopter-auth/[...all]/route.ts`, `app/api/adoption/**`, `app/api/admin/adoption/**`
  - Update `proxy.ts` (`X-Robots-Tag: noindex` on `/doctor`, `/[locale]/adopt/dashboard`, `/adopt/login|register`)
  - New `app/[locale]/adopt/page.tsx`, `app/[locale]/adopt/[slug]/page.tsx`, `app/[locale]/adopt/login/page.tsx`, `app/[locale]/adopt/register/page.tsx`, `app/[locale]/adopt/apply/[petId]/page.tsx`, `app/[locale]/adopt/dashboard/page.tsx`
  - New `components/adoption/*` (illustrated discovery UI per Adoption reference, pet profile, auth forms, application form, adopter dashboard)
  - New `app/admin/adoption/page.tsx` (listings CRUD, application review, approve/reject, visit scheduling)
- **Complexity:** High (**40–52 hours**) | **Risk:** High (auth boundary isolation verification — ensure adopter cookies can never access `/admin` or `/doctor` and `/api/auth/sign-up/email` stays `403`)

### Phase 6 — Cross-Module QA, Accessibility, Security & Performance Sign-Off
- **Exact Files:** `e2e/clinic.spec.ts`, `e2e/staff.spec.ts`, new `e2e/shop.spec.ts`, `e2e/adoption.spec.ts`, `e2e/doctor.spec.ts`, `tests/*.test.ts`
- **Checks:**
  - Playwright + Axe WCAG 2.2 AA (`0` violations) across all 4 viewports (`1440px`, `1280px`, `768px`, `390px`).
  - Security regression suite: Staff MFA isolation, Adopter auth isolation, guest booking zero-auth verification, cart/checkout stock race tests, CSP compliance.
  - `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` (`output: "standalone"`).
- **Complexity:** Medium (**16–22 hours**) | **Risk:** Medium

---

## 3. Revised Total Complexity & Effort Estimate

| Phase | Scope | Estimated Effort | Risk |
|---|---|---|---|
| **Phase 1** | Design System, Shared Layouts & Clinic P0/P1 Fixes | 20–26 hrs | Low–Medium |
| **Phase 2** | 3D Mascot Entry Experience & Dual-Mockup Hero | 16–22 hrs | Low |
| **Phase 3** | Clinic CRM/EMR DB + Role-Based Admin & Doctor Portals | 36–48 hrs | Medium–High |
| **Phase 4** | Pet Shop (DB, APIs, Guest Cart/Checkout, Admin Inventory) | 42–56 hrs | High |
| **Phase 5** | Pet Adoption (Isolated Auth, Illustrated UI, Apps, Visits) | 40–52 hrs | High |
| **Phase 6** | End-to-End, Security, Accessibility & Multi-Viewport QA | 16–22 hrs | Medium |
| **Total** | **Full 4-Module TenderPaws Ecosystem Transformation** | **170–226 hrs (~5–7 weeks solo / ~3–4 weeks with 2 devs)** | **Medium–High** |

---

## 4. Key Architectural Risks & Mitigations
1. **Auth Boundary Contamination:** Mitigated by dual Better Auth instances with separate DB table prefixes (`adopter_*`) and cookie prefixes (`tp_adopter`), keeping `/api/auth/sign-up/email` strictly `403`.
2. **Guest Booking Friction Regression:** Mitigated by keeping `POST /api/appointments` 100% session-free and performing `customers`/`pets` linking silently on the server.
3. **Shop Overselling / Race Conditions:** Mitigated by `SELECT ... FOR UPDATE` row locking on `products` inside the order creation transaction + UUID `retry_key` idempotency.
4. **PostgreSQL `bytea` Media Growth:** Acceptable for MVP (`sharp` WebP ≤1600px), with clean abstraction behind `/api/shop/media/[id]` and `/api/adoption/media/[id]` so S3/R2 can be swapped in without frontend changes.
5. **Visual Reference Alignment:** Requires the 3 named visual references (`Veterinarie`, `Kagosuke`, `Adoption reference`) and 3D Dog/Cat mascot assets before executing Phase 1–2 visual polish.
