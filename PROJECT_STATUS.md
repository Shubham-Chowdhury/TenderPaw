# Project status

The implementation and Figma screens are ready for clinic review. The release remains on hold pending clinic sign-off and hosting configuration. No live deployment or paid hosting was initiated.

Completed areas include the localized page hierarchy, responsive contact and appointment forms, database-backed staff inbox, MFA, permissions, content revisions, media validation, weekly and exception hours, local metadata and CI definitions. The website serves English by default. Assamese remains gated for native review.

The research and architectural proposal precede implementation. The implementation uses database-backed media, a shared request table, an inbox rather than external notifications, and one content revision model. See BACKEND_ARCHITECTURE.md and DATABASE_SCHEMA.md for current behavior.

The [security checks](SECURITY.md), [accessibility and performance audit](ACCESSIBILITY_PERFORMANCE.md) and [PostgreSQL recovery drill](DEPLOYMENT.md) cover the application in isolated test environments. Browser tests exercise role changes, publishing, exception editing, callback confirmation and session revocation.

Launch blockers include clinic approval of contact details, policies, retention periods, the hero image and wordmark. Confirm staff roles, credentials and service claims before publishing. Assamese remains disabled pending native review. Configure production HTTPS, monitoring, database access, scheduled cleanup, backup storage and a staging restore. Validate mobile hardware and assistive technology before release.

The development directory is a Google Drive mount. npm extraction and database initialization encountered filesystem errors there. The local dependency installation used lockfile-verified extraction. The database test used in-memory PGlite through a loopback PostgreSQL connection. The temporary server and test database were stopped after verification.
