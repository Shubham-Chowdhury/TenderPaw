# Deployment

The intended target is a standalone Node 24 container and managed PostgreSQL. Keep development, staging and production databases and secrets independent. Use a reverse proxy with HTTPS, origin enforcement, trusted forwarding headers, request limits and trusted X-Real-IP. Set TRUST_PROXY=true only when the proxy replaces X-Real-IP and the application accepts traffic exclusively from that proxy. Configure health checks, privacy-filtered errors and an operator alert channel.

1. Review dependency checks, tests, sign-off and the previous backup. Run npm ci and npm run migrate with a migration identity against the intended environment. Use a dedicated runtime database role for the application.
2. Build the Docker image and provide runtime configuration. Alternatively run npm run build, copy public and .next/static into the matching standalone paths, and run node .next/standalone/server.js. Verify homepage, assets, protected staff routes, callback receipt, confirmation and sign-out.
3. Set RETENTION_DAYS and AUDIT_RETENTION_DAYS to clinic-approved values. Schedule npm run retention daily from an authenticated job environment. Record successful deletions and job failures without personal data.
4. Use automated encrypted backups and a regular restore drill. Agree recovery time and point objectives with the clinic. Restore to an isolated database, verify migrations and sample workflows, and account for expired or deleted records. Keep the previous image for rollback and use compatible schema changes.
5. Check database connections, backup duration, inactivity suspension, bandwidth, storage limits and data location when evaluating free tiers. Verify the production domain, metadata, map pin and all approvals before enabling indexing.

## Disposable PostgreSQL 16 restore drill

The Clinic checks workflow runs scripts/recovery-drill.mjs after migrations and integration tests. The script requires a GitHub Actions service container, a loopback connection and the dedicated clinic_test database. It adds synthetic fixtures and streams a custom-format pg_dump archive in memory. The archive is never uploaded or saved. The test restores to the new clinic_recovery database on that service and checks rollback on a truncated archive, row equality, image integrity, sequence advancement, migration replay, retention, session invalidation and staff sign-in. The service and both databases are discarded at job completion.

For production recovery, use a trusted encrypted archive and an isolated empty database with compatible PostgreSQL tools. Restore atomically with pg_restore --single-transaction --exit-on-error --no-owner --no-privileges. Apply the intended role grants separately. Revoke restored sessions and pending verification records before access, replay migrations, run retention and reconcile deletion requests since the snapshot. Confirm data integrity and access controls before cutover. The CI drill does not test backup storage, point-in-time recovery or production recovery objectives.

No provider, paid service or public deployment has been authorized.
