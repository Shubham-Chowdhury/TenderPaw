# TenderPaws — Component Inventory (v2.0 Ecosystem)

> **Classification Key:** **A** = Already implemented | **B** = Requires UI redesign | **C** = Requires new frontend functionality | **D** = Requires backend/database development

---

## 1. Existing Repository Files (Audit & Disposition)

| Component / Export | File Path | Boundary | Current Responsibility | Class | Disposition |
|---|---|---|---|---|---|
| `Layout` (RootLayout) | `app/layout.tsx` | Server | `<html lang={locale}>`, imports `globals.css`, sets `metadataBase`. | **A** | **Keep** |
| `Home` | `app/page.tsx` | Server | Redirects `/` → `/en`. | **A** | **Keep** |
| `PublicPage` | `app/[locale]/[[...path]]/page.tsx` | Server | Monolithic catch-all for 12+ public routes, header, footer, hero, FAQ, listings. | **A, B** | **Split** into `[locale]/layout.tsx` + `components/public/*` |
| `Received` | `app/[locale]/received/page.tsx` | Server | No-JS form receipt (currently missing header/footer/skip-link). | **A, B** | **Modify** (inherit `[locale]/layout.tsx` + card) |
| `MobileMenu` | `app/mobile-menu.tsx` | Client | Native `<details>` mobile nav (broken outside-click/Escape, `Menu☰` gap bug). | **A, B** | **Modify** (fix dismissal, gap, close state, active links) |
| `RequestForm` | `app/request-form.tsx` | Client | Guest appointment & contact form (progressive enhancement, idempotency key). | **A, B** | **Modify** (UX/validation/date-bounds fixes; preserve zero-auth flow) |
| `Login` | `app/admin/login/page.tsx` | Client | Staff email/password + TOTP 2FA enrollment/verify flow. | **A, B** | **Modify** (center in `AdminShell` card + route by role after login) |
| `Admin` | `app/admin/page.tsx` | Server | Combined Reception queue + Content + Staff dashboard. | **A, B, C** | **Split** into Role-Based Admin Overview (`/admin`) & `/admin/reception` |
| `Logout` | `app/admin/logout.tsx` | Client | Staff sign-out button. | **A, B** | **Modify** (`.btn.secondary` styling) |
| `ContentManager` | `app/admin/content.tsx` | Server | Clinic hours, holiday exceptions, revision editor, review queue. | **A, B** | **Split** into `ClinicHoursManager`, `RevisionEditor`, `ContentReviewQueue` under `/admin/content` |
| `StaffManager` | `app/admin/staff.tsx` | Server | Staff RBAC roles + IST audit log. | **A, B** | **Modify** (fix nested cards; move to `/admin/staff`) |

---

## 2. New Reusable & Module Components Required

### A. Shared Design System & Layout (`components/ui/`, `components/layout/`)
| Component | Boundary | Class | Responsibility |
|---|---|---|---|
| `SiteHeader` & `NavLink` | Server + Client (`NavLink`) | **B, C** | Ecosystem header (Brand, Clinic/Shop/Adopt/About/Contact, `aria-current="page"`, Cart badge, Language switcher, Book CTA, `MobileMenu`). |
| `SiteFooter` | Server | **B** | Compact responsive footer (2-col mobile / 4-col desktop) with clinic hours, address, phone (`>=48px`), ecosystem links, legal & copyright. |
| `Button` / `ButtonLink` | Server | **B** | Unified button styling (`primary`, `secondary`, `ghost`, `danger`, `min-height: 48px`). |
| `StatusBanner` | Server | **B** | Accessible `role="status"` and `role="alert"` banners for public, shop, adoption, and management portals. |
| `EmptyState` | Server | **B** | Tailored empty-state cards for CMS sections, shop search results, cart, and adoption lists. |

### B. Entry Experience & Ecosystem Landing (`components/entry/`, `components/public/`)
| Component | Boundary | Class | Responsibility |
|---|---|---|---|
| `MascotWelcomeOverlay` | Client | **C** | Fresh-session branded welcome screen displaying randomly selected 3D Dog or Cat mascot, warm message, subtle animation, instant skip, and `prefers-reduced-motion` bypass. |
| `DualMockupHero` | Server + Client (tabs) | **B, C** | Landing hero featuring two smartphone mockups: Left (3D mascot + TenderPaws brand) and Right (realistic preview of the live app). |
| `EcosystemPillars` | Server | **C** | Quick-entry cards for Veterinary Clinic (guest booking), Pet Shop, and Pet Adoption. |
| `VisitBand`, `FaqAccordion`, `ClinicLocationCard`, `ContentCard` | Server | **B** | Extracted, restyled clinic sections currently inlined in `app/[locale]/[[...path]]/page.tsx`. |

### C. Pet Shop Module (`components/shop/`)
| Component | Boundary | Class | Responsibility |
|---|---|---|---|
| `ShopCatalogue` & `CategoryFilterBar` | Server + Client | **C, D** | Category pills, species filter, search input, sort dropdown, responsive product grid. |
| `ProductCard` | Server | **C, D** | Product photo, category/species tag, INR price, stock badge, quick Add-to-Cart. |
| `ProductGallery` & `AddToCartControl` | Client | **C, D** | Multi-photo switcher, quantity selector, server-synced cart mutation. |
| `CartDrawer` & `CartView` | Client | **C, D** | Slide-over cart drawer + `/shop/cart` page with quantity updates, removal, and subtotal. |
| `CheckoutForm` | Client | **C, D** | Guest checkout (Name, `+91` Phone, Pickup vs Local Delivery address, payment method, idempotency key). |
| `OrderReceiptCard` | Server | **C, D** | Order number, itemized summary, fulfillment instructions, clinic phone CTA. |

### D. Pet Adoption Module (`components/adoption/`)
| Component | Boundary | Class | Responsibility |
|---|---|---|---|
| `AdoptionHero` & `PetFilterBar` | Server + Client | **C, D** | Illustrated adoption banner (Adoption reference direction) + Dog/Cat toggle + age/size/vaccinated/neutered filters. |
| `AdoptionPetCard` | Server | **C, D** | Warm rounded pet card with photo, species/age/sex pills, temperament tags, status badge. |
| `AdoptionPetProfile` | Server | **C, D** | Full pet bio, photo gallery, health checklist, and auth-aware "Apply to Adopt" CTA. |
| `AdopterAuthForm` | Client | **C, D** | Login & Registration forms calling `/api/adopter-auth/*` (strictly isolated from staff auth). |
| `AdoptionApplicationForm` | Client | **C, D** | Authenticated questionnaire + preferred clinic meet-and-greet visit slot. |
| `AdopterDashboard` | Server + Client | **C, D** | Application status tracker (`submitted` → `under_review` → `visit_scheduled` → `approved`/`rejected`), visit scheduler, and withdraw action. |

### E. Role-Based Management Portals (`components/admin/`, `components/doctor/`)
| Component | Boundary | Class | Responsibility |
|---|---|---|---|
| `AdminShell` & `AdminSidebar` | Server + Client | **B, C** | Shared management layout with role-filtered navigation, skip link, top bar, and `Logout`. |
| `ReceptionQueue` | Server | **A, B** | Upgraded desktop queue + detail layout with active status filters and Customer/Pet link badges. |
| `CustomerPetDirectory` | Server + Client | **C, D** | Searchable Customers & Pets CRM table + pet profile editor (Admin & Reception). |
| `AdminShopManager` | Server + Client | **C, D** | Product CRUD, multi-photo upload, stock adjustment form, and Order fulfillment queue. |
| `AdminAdoptionManager` | Server + Client | **C, D** | Adoptable pet listing CRUD, application review drawer, approve/reject actions, visit manager. |
| `DoctorShell` & `DoctorScheduleQueue` | Server | **C, D** | Veterinarian-only layout + today's & upcoming confirmed appointments. |
| `PatientClinicalChart` & `ConsultationForm` | Server + Client | **C, D** | Pet history timeline, vitals entry, diagnosis, treatment plan, prescriptions, and vaccination records. |
