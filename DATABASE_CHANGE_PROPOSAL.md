# TenderPaws — Database Change Proposal

> **Baseline Inspected:** `db/001.sql` and `db/002.sql` (PostgreSQL + Drizzle ORM + Better Auth tables).  
> **Policy:** Strictly additive migrations (`db/003_clinic_crm_emr.sql`, `db/004_pet_shop.sql`, `db/005_pet_adoption.sql`). **Zero destructive drops or breaking changes** to existing tables (`staff`, `schedule`, `exceptions`, `requests`, `audit`, `limits`, `revisions`).

---

## 1. Existing Database Entities (Reused As-Is)

| Table | Source | Current Purpose | Reuse Strategy |
|---|---|---|---|
| `"user"`, `session`, `account`, `verification`, `twoFactor`, `rateLimit` | Better Auth | Staff authentication + TOTP MFA | Keep 100% untouched for Staff & Doctors. |
| `staff` | `db/001.sql` | Staff RBAC (`admin`, `reception`, `editor`, `veterinarian`, `translator`, `publisher`) & `active` | Reuse as-is; `veterinarian` powers `/doctor` workspace. |
| `schedule`, `exceptions` | `db/001.sql` | Weekly clinic hours & holiday overrides | Reuse for both Clinic Appointments and Adoption Visit scheduling. |
| `requests` | `db/001.sql` | Guest appointment & contact requests with optimistic `version` and `state` | Keep all columns & constraints; add nullable FKs `customer_id`, `pet_id`, `assigned_doctor_id`. |
| `revisions` | `db/001.sql` + `002.sql` | Editorial CMS with clinical/language approvals & WebP `media` | Keep for Clinic editorial content (`services`, `doctors`, `journal`, `gallery`, `stories`). |
| `audit`, `limits` | `db/001.sql` | Immutable audit log & HMAC rate limiter | Reuse across Shop, Adoption, and Doctor clinical actions. |

---

## 2. Proposed Migration `db/003_clinic_crm_emr.sql` (Customers, Pets & Doctor EMR)

Supports Admin Customer/Pet management and the Doctor Consultation & Medical Records workspace while keeping guest booking frictionless.

```sql
-- 1. Customers (non-unique phone index to safely support shared family/household phones without auto-merging)
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  email text,
  address text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS customers_by_phone ON customers(phone);

-- 2. Pets (patient profiles owned by a customer)
CREATE TABLE IF NOT EXISTS pets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  name text NOT NULL,
  species text NOT NULL CHECK (species IN ('Dog','Cat','Other')),
  breed text,
  sex text CHECK (sex IN ('male','female','unknown')),
  dob date,
  weight_kg numeric(5,2),
  neutered boolean,
  microchip_id text,
  allergies text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pets_by_customer ON pets(customer_id);

-- 3. Additive nullable links on existing requests table (preserves guest flow & retention)
ALTER TABLE requests ADD COLUMN IF NOT EXISTS customer_id uuid REFERENCES customers(id) ON DELETE SET NULL;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS pet_id uuid REFERENCES pets(id) ON DELETE SET NULL;
ALTER TABLE requests ADD COLUMN IF NOT EXISTS assigned_doctor_id text REFERENCES staff(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS requests_by_doctor ON requests(assigned_doctor_id, confirmed) WHERE state IN ('confirmed','completed');

-- 4. Doctor Consultations
CREATE TABLE IF NOT EXISTS consultations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid REFERENCES requests(id) ON DELETE SET NULL,
  pet_id uuid NOT NULL REFERENCES pets(id) ON DELETE RESTRICT,
  doctor_id text NOT NULL REFERENCES staff(id) ON DELETE RESTRICT,
  visited_at timestamptz NOT NULL DEFAULT now(),
  chief_complaint text NOT NULL,
  vitals jsonb, -- e.g. { "temp_c": 38.5, "weight_kg": 12.4, "heart_rate": 92 }
  diagnosis text,
  treatment_plan text,
  follow_up_date date,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','completed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS consultations_by_pet ON consultations(pet_id, visited_at DESC);
CREATE INDEX IF NOT EXISTS consultations_by_doctor ON consultations(doctor_id, visited_at DESC);

-- 5. Medical Records (Prescriptions, Vaccinations, Lab Notes)
CREATE TABLE IF NOT EXISTS medical_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id uuid REFERENCES consultations(id) ON DELETE CASCADE,
  pet_id uuid NOT NULL REFERENCES pets(id) ON DELETE RESTRICT,
  doctor_id text NOT NULL REFERENCES staff(id) ON DELETE RESTRICT,
  record_type text NOT NULL CHECK (record_type IN ('prescription','vaccination','lab_note','procedure','general')),
  title text NOT NULL,
  details text NOT NULL,
  next_due_date date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS medical_records_by_pet ON medical_records(pet_id, created_at DESC);
```

---

## 3. Proposed Migration `db/004_pet_shop.sql` (Pet Shop, Cart, Orders & Inventory)

Supports guest browsing, server-backed guest carts, atomic stock deduction, and Admin inventory/order management.

```sql
-- 1. Product Categories
CREATE TABLE IF NOT EXISTS product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name_en text NOT NULL,
  name_as text,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true
);

-- 2. Products
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES product_categories(id) ON DELETE RESTRICT,
  slug text UNIQUE NOT NULL,
  sku text UNIQUE NOT NULL,
  name_en text NOT NULL,
  name_as text,
  description_en text NOT NULL,
  description_as text,
  species_tag text CHECK (species_tag IN ('dog','cat','all')),
  price_paise integer NOT NULL CHECK (price_paise >= 0), -- INR in paise to avoid float errors
  stock_qty integer NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  low_stock_threshold integer NOT NULL DEFAULT 5,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_active_cat ON products(category_id, active);

-- 3. Product Images (WebP bytea via sharp pipeline for MVP; replaceable with object_key URL later)
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  media bytea NOT NULL,
  alt_text text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS product_images_by_product ON product_images(product_id, sort_order);

-- 4. Guest Shopping Carts (linked via signed HTTP-only cookie)
CREATE TABLE IF NOT EXISTS carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT now() + interval '14 days'
);

CREATE TABLE IF NOT EXISTS cart_items (
  cart_id uuid NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity > 0 AND quantity <= 20),
  PRIMARY KEY (cart_id, product_id)
);

-- 5. Orders & Order Items (Guest Checkout)
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL, -- e.g. TP-2027-000142
  retry_key uuid UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  fulfillment_mode text NOT NULL CHECK (fulfillment_mode IN ('pickup','delivery')),
  delivery_address text,
  payment_method text NOT NULL CHECK (payment_method IN ('pay_at_clinic','cod','online')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','refunded')),
  status text NOT NULL DEFAULT 'placed' CHECK (status IN ('placed','confirmed','packed','ready_for_pickup','out_for_delivery','delivered','cancelled')),
  subtotal_paise integer NOT NULL CHECK (subtotal_paise >= 0),
  total_paise integer NOT NULL CHECK (total_paise >= 0),
  version integer NOT NULL DEFAULT 1,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS orders_by_status ON orders(status, created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  product_name_snapshot text NOT NULL,
  unit_price_paise integer NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0)
);

-- 6. Inventory Movements Audit
CREATE TABLE IF NOT EXISTS inventory_movements (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  delta integer NOT NULL,
  reason text NOT NULL CHECK (reason IN ('order_placed','order_cancelled','restock','adjustment')),
  reference_id text,
  actor text,
  created_at timestamptz NOT NULL DEFAULT now()
);
```

---

## 4. Proposed Migration `db/005_pet_adoption.sql` (Isolated Adopter Auth & Adoption Workflow)

Supports isolated adopter registration/login, adoptable pet listings, applications, and clinic visit scheduling.

```sql
-- 1. Isolated Adopter Auth tables (managed by Better Auth adopterAuth instance with table prefix)
-- Tables: adopter_user, adopter_session, adopter_account, adopter_verification

-- 2. Adopter Profiles (1:1 with adopter_user)
CREATE TABLE IF NOT EXISTS adopter_profiles (
  user_id text PRIMARY KEY REFERENCES adopter_user(id) ON DELETE CASCADE,
  phone text NOT NULL,
  city text NOT NULL DEFAULT 'Guwahati',
  address text,
  home_type text CHECK (home_type IN ('apartment','independent_house','farmhouse','other')),
  has_other_pets boolean,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Adoptable Pet Listings
CREATE TABLE IF NOT EXISTS adoption_pets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  species text NOT NULL CHECK (species IN ('dog','cat')),
  breed text NOT NULL DEFAULT 'Indian Indie',
  age_months integer CHECK (age_months >= 0),
  sex text NOT NULL CHECK (sex IN ('male','female')),
  size text NOT NULL CHECK (size IN ('small','medium','large')),
  vaccinated boolean NOT NULL DEFAULT false,
  neutered boolean NOT NULL DEFAULT false,
  temperament text[], -- e.g. ARRAY['friendly','good_with_kids','calm']
  story_en text NOT NULL,
  story_as text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','pending','adopted','withdrawn')),
  created_by text NOT NULL REFERENCES staff(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS adoption_pets_public ON adoption_pets(status, species, created_at DESC);

-- 4. Adoption Pet Photos
CREATE TABLE IF NOT EXISTS adoption_pet_photos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid NOT NULL REFERENCES adoption_pets(id) ON DELETE CASCADE,
  media bytea NOT NULL,
  alt_text text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0
);

-- 5. Adoption Applications
CREATE TABLE IF NOT EXISTS adoption_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pet_id uuid NOT NULL REFERENCES adoption_pets(id) ON DELETE RESTRICT,
  adopter_id text NOT NULL REFERENCES adopter_user(id) ON DELETE CASCADE,
  questionnaire jsonb NOT NULL, -- household, work schedule, vet commitment, experience
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','under_review','visit_scheduled','approved','rejected','withdrawn')),
  decision_note text,
  reviewed_by text REFERENCES staff(id),
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (pet_id, adopter_id) -- prevents duplicate active applications for same pet
);
CREATE INDEX IF NOT EXISTS adoption_apps_by_adopter ON adoption_applications(adopter_id, created_at DESC);
CREATE INDEX IF NOT EXISTS adoption_apps_by_status ON adoption_applications(status, created_at DESC);

-- 6. Adoption Clinic Meet-and-Greet Visits
CREATE TABLE IF NOT EXISTS adoption_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES adoption_applications(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled','no_show')),
  staff_notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS adoption_visits_by_app ON adoption_visits(application_id, scheduled_at DESC);
```

---

## 5. Media Storage & Retention Notes
- **MVP Media Storage:** Storing WebP `bytea` (resized to max `1600×1600` q82 via existing `lib/media.ts`) in `product_images` and `adoption_pet_photos` keeps deployment zero-dependency (PostgreSQL-only on Render).
- **Scale Threshold:** Once total product + adoption photos exceed ~500 images (~150–250 MB DB size), introduce an S3/Cloudflare R2 storage adapter storing `object_key` instead of `bytea` without changing frontend `/api/shop/media/[id]` or `/api/adoption/media/[id]` URLs.
- **Retention Job (`scripts/retention.mjs`):** Extend cleanup to purge expired guest `carts` (`expires_at <= now()`). Do **not** auto-expire `customers`, `pets`, `consultations`, `medical_records`, `orders`, or `adoption_applications` (these are durable operational/clinical records).
