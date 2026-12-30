# Implementation decisions

## ADR 05 — Database-backed images

Store the validated WebP derivative with its revision. This makes withdrawal immediate and avoids a second storage service. Public queries fetch metadata only. A dedicated route checks publication before fetching bytes. Move to managed storage when database backup time or bandwidth warrants it.

## ADR 06 — Shared reception queue

Use one request table with a kind discriminator. Both enquiry types share contact, consent, retry, audit and retention rules. The database requires visit details for appointment records. Confirmed appointments retain the original preferred time. Contact enquiries cannot be confirmed as visits.

## ADR 07 — Staff provisioning and publication

Provision accounts using an operator command. Require TOTP enrollment before inbox access. Store role assignments separately from authentication records. The dashboard permits role management for other staff and revokes their sessions on changes. Each edit creates a new revision requiring new approvals. Clinical review and native review apply to the revision rather than the page.

## ADR 08 — Local verification

Use an in-memory PostgreSQL-compatible test engine for the G: development environment. npm archive extraction and PostgreSQL data files encountered write errors on the synced filesystem. The production target remains PostgreSQL. GitHub Actions runs the migrations and browser workflow against a dedicated PostgreSQL service.
