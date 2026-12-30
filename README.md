# TenderPaws Vet Clinic

Next.js application for the Zoo Road Tiniali clinic in Guwahati. Reception reviews visit requests and records confirmed times after calling pet parents. This repository contains the website, staff dashboard, migration scripts, tests, research and design decisions.

## Local setup

Use Node 24, npm 11 and a dedicated PostgreSQL database. On Windows use PowerShell. Keep the database data directory on a database host. Synced drives can disrupt package extraction and database writes.

1. Set the variables in .env.example in the process environment. Use a random secret of at least 32 characters and keep it out of the synced folder. Set APP_ORIGIN to the exact URL including port, without a trailing slash. Choose a retention period for synthetic tests. Production requires a clinic-approved period.
2. Run `npm ci`, then `npm run migrate`. The migration script prepares Better Auth tables and the application schema.
3. Set STAFF_PASSWORD privately for the provisioning process, then run `npm run staff -- staff@example.invalid "Reception" admin reception editor publisher` with the real staff identity and approved roles. Clear the password environment variable afterwards. Each staff member must enroll an authenticator at /admin/login. Public signup is disabled.
4. Run `npm run dev -- -H 127.0.0.1 -p 3100` and open http://127.0.0.1:3100/en. Use /admin for staff. Keep ASSAMESE_APPROVED and PUBLIC_INDEXING false until sign-off.
5. Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run e2e`. Use a disposable database for browser tests. See TESTING.md and DEPLOYMENT.md.

[Design file](https://www.figma.com/design/SY6HXUbs80rl0XVKLaUgvs) · [Research](RESEARCH_REPORT.md) · [Status](PROJECT_STATUS.md) · [Architecture](ARCHITECTURE.md) · [Content](CONTENT_INVENTORY.md)
