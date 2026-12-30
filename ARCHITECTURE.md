# TenderPaws | Architecture proposal for review

This is a design specification. The repository is empty. Dependency versions, hosting, clinic policies and production configuration remain open.

## ADR 01 — One application for one clinic

Use Next.js App Router, React, strict TypeScript, Tailwind CSS and native HTML controls. Server-render the public pages. Limit client components to navigation, interactive form feedback and staff controls. Use CSS transitions with reduced-motion support. Evaluate an accessible component primitive for complex focus management. Motion adds a runtime cost that the proposed interactions can avoid.

Deploy one Node application with a PostgreSQL database. Keep domain services independent of HTTP, with separate modules for enquiries, identity, schedules, content, media, notifications and audit. Route handlers and server-rendered pages call shared services. A separate API would add deployment, authentication and network overhead for the same team. Revisit if a second client needs an independent release cycle.

    Browser → public pages / staff pages / HTTP handlers
                   ↓ validation, session and permission checks
              domain services → PostgreSQL
                   ↓ approved public media → object storage
              scheduled job → outbox / retention / cleanup

Use Zod for runtime validation. Use Drizzle for typed queries and reviewable SQL migrations. PostgreSQL supports transactional changes to requests, audit and notifications and can coordinate multiple reception users. SQLite is simpler locally but complicates shared deployment and failover. Prisma offers a higher-level client. Drizzle keeps constraints and index choices close to SQL at the cost of more explicit query design.

[Next.js standalone deployment](https://nextjs.org/docs/app/api-reference/config/next-config-js/output) · [React forms](https://react.dev/reference/react/useActionState) · [TypeScript strict mode](https://www.typescriptlang.org/tsconfig/strict.html) · [Tailwind](https://tailwindcss.com/docs/responsive-design) · [Zod](https://zod.dev/basics) · [Drizzle](https://orm.drizzle.team/docs/migrations) · [PostgreSQL locking](https://www.postgresql.org/docs/current/explicit-locking.html)

## Public routes and content

Use /en and /as prefixes with a language selector. Redirect / to the approved default language. Use stable slugs with translated labels and content. Link only available translations. Maintain separate approval states per locale and revision.

- Home /, clinic /about, team /doctors and /doctors/{slug}.
- Services /services and /services/{slug}, patient stories /stories and /stories/{slug}, journal /journal and /journal/{slug}, gallery /gallery.
- FAQ /faq, directions /contact with general enquiry form, visit request /appointments, privacy /privacy and terms /terms.
- Protected /admin with requests, contact inbox, content, media, hours, staff, aggregate reports and audit views. Login lives at /admin/login.

Show verified contact information and directions immediately. Service details should describe the approved scope, visit preparation and enquiry action. Use location-specific titles, descriptions, canonical URLs, Open Graph, reciprocal hreflang and a sitemap limited to published pages. Add verified VeterinaryCare structured data with address, phone and hours. Exclude staff URLs from indexing and enforce authentication independently. Cache public content by locale and invalidate on publication or withdrawal. Keep personalized pages and responses private and uncached.

## ADR 02 — Requests with staff confirmation

Visitors choose a preferred date and time in Asia/Kolkata. Offer a general enquiry and approved services. Validate date, hours, exceptions, text limits and phone server-side. Normalize phone numbers to international format. Use a client-generated request key to deduplicate retries. A repeated key with different data returns a conflict. Reject stale schedule selections with an actionable message.

    received → contacted → confirmed → completed
         ↘         ↘           ↘
             declined or cancelled

Allow confirmation directly from received after a successful call. Require a confirmed time and staff identity. Keep the preferred time intact. Use a version check to reject conflicting edits. For a reschedule, record a new confirmed time and an audit event. The clinic needs to define capacity before automatic slot allocation. The initial workflow relies on staff checking the clinic diary.

Proposed HTTP interface

| Operation | Contract |
| --- | --- |
| POST /api/appointments | Name, phone, pet name, species, service or general enquiry, preference, optional message, consent, retry key. Return 201 with opaque reference and received state. |
| POST /api/contact | Name, phone, short enquiry, consent and retry key. Return receipt only. |
| GET /api/admin/requests | Permission-scoped pagination, date and status filters. |
| PATCH /api/admin/requests/{id} | Allowed transition, expected version and confirmed time where applicable. |
| /api/admin/content, /media, /hours, /staff | Role-checked reads and writes under /api/admin. Separate approval, publish and withdrawal actions. |
| /api/auth/* | Authentication library endpoints with public registration disabled. |

Use 400 for malformed input, 422 for field errors, 401 for missing sessions, 403 for forbidden actions, 409 for concurrent changes and 429 for throttling. Use generic server errors with a request ID. Support normal form submission and redirect to a generic success page without personal data in URLs. No public request lookup.

## Proposed relational model

Use UUID keys, foreign keys, UTC timestamps for instants, local dates and times for operating windows. Index inboxes by status and creation date, revisions by entry and locale, outbox by due time and audit by actor and time.

| Tables | Main fields and constraints |
| --- | --- |
| staff, sessions, accounts, verification | Library identity records, unique email, active flag, role assignments, expiry and revocation. |
| appointments | Contact and pet fields, nullable service ID, preference, confirmed time, state, version, unique retry key, notice revision, consent timestamp, retention deadline. |
| contacts | Name, phone, message, state, retry key, consent record and retention deadline. |
| weekly_hours, date_exceptions | Weekday or local date, opening intervals, closures and effective schedule. Exceptions take precedence. |
| entries, revisions | Kind, stable slug, locale, version, title, structured body, metadata, author and workflow state. Unique kind and slug. Validate fields by content type. |
| approvals, publications | Reviewer, approval kind, exact revision, timestamp, publication pointer by entry and locale. Editing creates a draft. |
| assets, entry_assets | Private object key, dimensions, MIME, rights record, localized alt text, display order, approval and withdrawal state. |
| audit_events, outbox, rate_limits | Minimal event metadata, notification reference and retry state, expiring counters. Avoid raw contact data in these tables. |

Use content types for doctor, service, article, story, testimonial, gallery, FAQ, clinic information and policies. Restrict public queries to approved revisions and approved media. Preserve historical references when a service is withdrawn. Store proof of consent in a restricted location, with a reference on the asset or story.

## ADR 03 — Staff access and publication

Use Better Auth with database-backed sessions, invite-only staff accounts and mandatory MFA. Bootstrap the first administrator through a controlled local command. Use secure HTTP-only cookies, SameSite protection, trusted origins, short session lifetimes and immediate revocation on deactivation. Recheck permissions at each server entry point. Keep authorization in the application so switching identity providers remains possible. [Better Auth security](https://better-auth.com/docs/reference/security)

- Reception handles enquiries and status changes. Editors create drafts and manage media. A verified veterinary reviewer approves medical content. A native reviewer approves Assamese text. A publisher releases revisions only after required approvals.
- Administrators manage staff, schedules and audit access. Assign explicit roles for clinical review and inbox access. Prevent removal of the last active administrator. Record role changes, sensitive reads, approvals and state transitions.
- Validate origin and CSRF tokens for authenticated writes. Apply shared rate limits, request size limits, a honeypot and abuse monitoring to public forms. Use parameterized queries, safe structured rich text, restrictive CSP, frame protection, HTTPS and least-privilege database access.
- Restrict uploads to staff. Check signatures, decode with size and pixel caps, remove metadata, re-encode to safe image formats and generate random keys. Keep originals private and serve approved derivatives only. [Upload guidance](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) [CSRF guidance](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- Require a clinic-approved privacy notice, retention periods and deletion procedure before launch. Keep secrets in deployment settings. Redact logs, traces and monitoring. Use encrypted backups with expiry and a documented restore process.
- Write audit and optional notification events in the same transaction as the business change. A scheduled job claims pending events, retries with bounded backoff and flags failures. Default to the staff inbox. Configure an approved provider only after validating consent, delivery and duplicate handling.

## ADR 04 — Operations and verification

Use separate development, staging and production settings, databases and storage. Package a reproducible standalone Node build in a multi-stage container. Keep source, local caches and test outputs under the confirmed G: root. Verify Git operations and file watching on the synced drive. Keep sensitive configuration and live database files outside shared sync through environment injection and a database service.

Use a protected main branch and short-lived feature branches after approval. GitHub Actions should run lockfile install, lint, type checks, dependency review, migrations against disposable PostgreSQL, Vitest, production build and Playwright. Enable dependency updates and secret scanning where available. Keep deployment manual pending authorization.

- Test time boundaries, holiday overrides, retries, concurrent edits, role escalation, session revocation, missing approvals, draft leakage, upload rejection and retention. Exercise the full request-to-confirmation workflow with synthetic records.
- Test 320, 360, 390, 768, 1024 and 1440px in Chromium, Firefox and WebKit. Use automated accessibility checks plus keyboard, screen-reader and Android testing. Inspect network, console and layout shifts with Chrome DevTools.
- Deliver responsive AVIF/WebP images, reserve space, defer below-fold media and limit client JavaScript. Target Lighthouse mobile performance 90+ and field metrics at the 75th percentile of LCP ≤2.5s, INP ≤200ms and CLS ≤0.1. Record measured results separately.
- Compare provider costs, sleep limits, connection caps, backup retention and data location before selecting hosting. Require a restore drill and clinic agreement on recovery objectives. Document migration rollback, release rollback and alert ownership.

[Playwright projects](https://playwright.dev/docs/test-projects) · [Vitest](https://vitest.dev/guide/) · [Container builds](https://docs.docker.com/build/building/multi-stage/)

## Review decisions

Approve the single-application design, staff-confirmed callback workflow, bilingual publication rules and visual direction. Confirm who manages the inbox and can approve medical and Assamese content. After review, prepare the implementation plan and Figma designs, then build in the requested phase order. Record the remaining project documentation against the actual implementation.