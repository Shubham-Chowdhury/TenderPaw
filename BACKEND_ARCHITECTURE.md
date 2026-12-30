# Backend

lib/auth.mjs initializes a PostgreSQL pool, Drizzle and Better Auth. lib/submit.ts handles both public forms. lib/requests.ts contains Zod input rules and permitted transitions. lib/update.ts locks a matching request version and records its status and audit event together. Staff must check the diary before confirming a time.

lib/staff.ts verifies a database session, active staff identity and enrolled authenticator before retrieving roles. Staff pages and HTTP routes check their permissions independently. The content manager stores revisions, approval identities and publication state. The public reader selects published revisions. Images are validated and re-encoded by lib/media.ts, with the WebP derivative stored in PostgreSQL.

The application uses the reception inbox for notifications. External delivery, background outbox processing and object storage remain future extensions. The database can be backed up as one unit. Larger image libraries will increase backup size.
