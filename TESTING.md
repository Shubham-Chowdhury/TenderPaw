# Verification

## Native PostgreSQL 16 verification

[GitHub Actions run 52835494459](https://github.com/Shubham-Chowdhury/TenderPaw/actions/runs/52835494459) passed on commit 590a8cb. The disposable PostgreSQL service reported version 16.16. Migrations passed, followed by 14 Vitest tests including seven database integration cases. All 12 Playwright tests passed on Chromium, Firefox and WebKit. The build, lint, type checks and dependency audit passed. Lint reported two image warnings.

## Local Windows verification

Local Windows tests used Node 24, Next.js 16.5.3 and Playwright with Chrome, Firefox and WebKit. All data was synthetic.

- The initial Vitest run passed 11 tests across three suites. The checks included IST conversion, invalid dates, phone format, consent, spam, state transitions, duplicate request keys, contact submission, closing hours, holiday overrides and image re-encoding.
- The full standalone production package compiled, type-checked, generated routes and served /en. Playwright passed four tests per browser on the standalone server, for 12 passes across three engines. The Firefox and WebKit rerun passed all eight cases. The workflow tested anonymous access denial, callback submission, authenticator setup, confirmation and sign-out followed by a 401.
- The homepage passed the tested overflow checks at 320, 360, 390, 768, 1024 and 1440px. The automated axe scan of the homepage at the final width found no violations in the selected WCAG tags. Chrome DevTools reported no console errors or warnings on the final homepage. The original icon 404 and logout format error were corrected.
- ESLint reported zero errors and two warnings for the public media image elements. npm audit reported zero vulnerabilities at check time.
- A local PostgreSQL 16 cluster could not initialize on the synced filesystem, including a retry with sync disabled. The installed service requires an authorized database connection. Tests used PGlite and a local socket bridge. GitHub Actions specifies a PostgreSQL 16 integration environment and three browser engines. The expanded local suite passed 14 tests using PGlite.

Run browser tests only with isolated staff and request data. They create synthetic staff accounts and visit requests. Test on a clean database for each run. The current suite does not establish full WCAG conformance, coverage of all roles, real-world performance, backup recovery, uptime or cross-browser compatibility. Verify these before release.
