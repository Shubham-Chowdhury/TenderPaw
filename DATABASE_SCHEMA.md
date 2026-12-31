# Database

Run scripts/migrate.mjs against a dedicated database. Better Auth generates identity, session, account, verification, rate-limit and two-factor tables. db/001.sql and db/002.sql add the application schema.

- staff references the authentication user and stores active state and roles.
- schedule contains seven weekdays. exceptions overrides individual days. Null opening and closing times indicate closure.
- requests stores contact and visit enquiries, an opaque UUID, retry key, keyed fingerprint, consent time, preferred and confirmed times, state, version and expiry. The queue index covers kind, state and date. UTC instants display in Asia/Kolkata.
- revisions stores one immutable body per edit. A partial unique index allows one published revision per section, slug and locale. Medical and Assamese approval constraints guard publication. Images use WebP bytea, alt text and a rights reference.
- limits holds expiring rate counters. audit records actor, event type, target reference and timestamp.

The retention command deletes expired requests, related audit references, expired sessions, verification records and counters. The audit window defaults to RETENTION_DAYS and can be configured with AUDIT_RETENTION_DAYS. Define backup expiry separately. Test migrations on a restored copy before production changes.
