# TenderPaws — Product Requirements Document (PRD)

> **Version:** 2.0 (Ecosystem Transformation)  
> **Status:** Architecture & Planning — No source code modified  
> **Product Vision:** Transform TenderPaws from a single-clinic brochure and callback-request site into a complete four-module pet-care ecosystem: **Veterinary Clinic**, **Pet Shop**, **Pet Adoption**, and **Role-Based Admin & Doctor Management**.

---

## 1. Product Modules & Core Objectives

### Module 1 — Branded Application Entry & Ecosystem Landing
- **Branded Welcome Experience (Fresh Entry):**
  - Displays a recognizable 3D TenderPaws animal mascot (randomly selecting **Dog** or **Cat** on each fresh browser session).
  - Shows a short, warm welcome message on a soft warm cream/beige canvas with subtle CSS/spring animations.
  - Transitions smoothly into the main application (auto-advance ~1.4–1.8s + instant dismiss/skip button; persisted in `sessionStorage` so internal navigation does not replay it; respects `prefers-reduced-motion`).
  - Zero artificial blocking of SSR HTML or SEO crawlers.
- **Ecosystem Landing Page (`/[locale]`):**
  - Hero featuring **two premium smartphone mockups**:
    - **Left mockup:** 3D Dog/Cat mascot and TenderPaws brand identity.
    - **Right mockup:** Realistic interactive/visual preview of the live TenderPaws application (clinic booking, shop, adoption).
  - Immediate access to the 3 customer-facing pillars: **Book a Vet Visit** (primary CTA), **Shop Pet Essentials**, and **Adopt a Pet**.
  - Clinic hours, Guwahati location/directions, phone call CTA, FAQ, and trust signals preserved.

### Module 2 — Veterinary Clinic (Primary Business Module)
- **Zero-Auth Guest Booking (Mandatory Requirement):**
  - Customers **must not** be required to register or log in to book an appointment or send an enquiry.
  - Minimum customer identification: **Customer Name** and **Phone Number** (validated Indian 10-digit mobile `+91`).
  - Appointment details collected: Pet Name, Animal Type (`Dog`, `Cat`, `Other`), Service / Reason for Visit, Preferred Date (within 90 days, clinic hours), Preferred Time (IST), optional Message, and Contact Consent.
  - Preserves existing request lifecycle states: `received` → `contacted` → `confirmed` (with confirmed IST timestamp) → `completed` | `declined` | `cancelled`.
  - Preserves progressive enhancement (native HTML POST fallback to `/[locale]/received` if JS is disabled) and idempotency key (`retry_key`) protection.
- **Supporting Clinic Pages:** About, Services (with detail pages), Doctors (with profiles), Pet Care Journal, Gallery, Patient Stories, FAQ, Contact & Directions, Privacy, Terms.

### Module 3 — Pet Shop
- **Guest Browsing & Discovery:**
  - Product catalogue (`/[locale]/shop`) with category filtering, search, sort (featured, price low/high, newest), and stock badges (`In Stock`, `Low Stock`, `Out of Stock`).
  - Product detail pages (`/[locale]/shop/[slug]`) with multi-photo gallery, description, category, price (INR), stock availability, and Add-to-Cart control.
- **Shopping Cart:**
  - Guest-friendly persistent cart (HTTP-only signed cart cookie backed by PostgreSQL `carts`/`cart_items` so stock checks and checkout are server-authoritative).
  - Slide-over cart drawer + dedicated `/[locale]/shop/cart` page with quantity controls, item removal, and subtotal calculation.
- **Checkout & Orders:**
  - Guest checkout (`/[locale]/shop/checkout`) requiring Name, Phone (`+91`), Fulfillment Mode (`Clinic Pickup` at Zoo Road Tiniali or `Local Delivery` in Guwahati with address), and Payment Method (`Pay at Clinic` / `Cash on Delivery`, architected cleanly to plug in Razorpay/UPI later).
  - Atomic inventory decrement inside a DB transaction on order placement, with idempotency key protection and order confirmation receipt (`/[locale]/shop/orders/[reference]`).
- **Inventory Management (Admin):**
  - CRUD for categories and products, multi-image upload (reusing `sharp` WebP pipeline), SKU/price/active toggles, stock adjustments with audit trail, and order status fulfillment (`placed` → `confirmed` → `packed` → `ready_for_pickup` / `out_for_delivery` → `delivered` | `cancelled`).

### Module 4 — Pet Adoption (Authenticated Customer Journey)
- **Authentication Scope:**
  - Authentication is **strictly required ONLY** for the Adoption customer journey (saving favorites, submitting adoption applications, scheduling adoption visits, viewing application status).
  - Browsing adoptable dogs and cats (`/[locale]/adopt`, `/[locale]/adopt/[slug]`) is public to maximize pet discovery; clicking **"Apply to Adopt"** or **"My Applications"** prompts Adoption Sign-In / Registration (`/[locale]/adopt/login`, `/[locale]/adopt/register`).
  - Completely isolated from Staff/Doctor authentication (see `AUTHENTICATION_ARCHITECTURE.md`).
- **Adoption Discovery & Profiles:**
  - Illustrated, warm adoption UI (per the Adoption visual reference) with Dog/Cat toggle, age/size/gender/vaccinated/neutered filters, personality tags, and rich pet profile pages with photo galleries.
- **Adoption Application & Visit Workflow:**
  - Structured application form (home type, family/other pets, prior pet experience, care commitment, phone/address).
  - Visit scheduling (pick clinic meet-and-greet date/time within clinic hours).
  - Adopter Dashboard (`/[locale]/adopt/dashboard`) showing submitted applications, scheduled visits, and live status progression: `submitted` → `under_review` → `visit_scheduled` → `approved` | `rejected` | `withdrawn`.

### Module 5 — Role-Based Admin & Doctor Management
- **Distinct Role-Specific Dashboards (Never Identical Across Roles):**
  - **Admin (`/admin`):** Full operational overview — Appointments & Reception queue, Doctors & Staff RBAC management, Customers & Pets directory, Shop Products/Inventory/Orders, Adoption Listings/Applications/Visits, Clinic Hours/Exceptions, CMS Revisions, and Audit Log.
  - **Reception (`/admin/reception`):** Appointment & contact enquiry queue, callback confirmation, customer/pet lookup, adoption visit scheduling coordination, and shop pickup handoffs.
  - **Doctor / Veterinarian (`/doctor`):** Dedicated clinical workspace — Today's & upcoming confirmed appointments, patient (pet) directory & owner contact info, consultation notes, medical records (diagnosis, vitals, prescriptions, vaccinations, follow-up dates), and clinical approval of medical CMS copy.
  - **Content Roles (`editor`, `translator`, `publisher`):** Scoped CMS revision drafting, translation approval, and publishing queue.

---

## 2. Visual Direction & Brand System
- **Visual References:**
  1. **Veterinarie:** Veterinary clinic app screen architecture (clean service cards, appointment flow, doctor & patient cards).
  2. **Kagosuke:** Primary internal application theme (warm cream canvas, sage green surfaces, deep teal accents, soft beige secondary containers, friendly rounded geometry).
  3. **Adoption Reference:** Illustrated, emotionally warm pet discovery and adoption profile experience.
  *(Note: Reference image files are not currently checked into this repository; attach/place them in `docs/references/` before visual implementation begins.)*
- **Core Palette Direction:**
  - Warm Cream canvas (`#F8F4E9` / `#FAF6EE`)
  - Soft Beige secondary surfaces (`#EFE6D5`)
  - Sage Green cards & subtle surfaces (`#DDE7DC` / `#87A88D`)
  - Deep Teal / Forest primary brand & text (`#174A43` / `#173D30`)
  - Warm Coral / Terracotta for alerts & adoption heart accents (`#C85A4A` / `#B83D3B`)
  - Muga Gold accent (`#D4B886`)
- **Typography & Components:** Friendly display serif (`Fraunces`) + clean geometric sans (`DM Sans`) + Assamese (`Noto Sans Bengali`), generous border radii (`16px–28px` cards, pill buttons), warm animal photography, and 3D Dog/Cat mascot branding.

---

## 3. Non-Functional & Compliance Requirements
- **Accessibility:** WCAG 2.2 AA compliance (0 Axe violations), `48px` touch targets, keyboard-navigable menus/drawers/modals, `prefers-reduced-motion` support on 3D mascot welcome screen.
- **Security:** Strict CSP nonces (`proxy.ts`), complete isolation between Staff MFA auth and Adopter customer auth, origin checks, rate limiting, and audit logging on all staff/doctor mutations.
- **Performance:** Zero heavy 3D WebGL runtime libraries for the mascot (use optimized pre-rendered 3D WebP/AVIF assets + CSS motion); keep SSR fast and standalone Docker build lean.
- **Bilingual Readiness:** Keep `en` + `as` locale routing and `ASSAMESE_APPROVED` feature-gating intact across all new modules.
