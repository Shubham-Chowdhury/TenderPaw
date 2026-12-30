# Verification

Local Windows tests used Node 24, Next.js 16.5.3 and Chrome. All data was synthetic.

- Vitest passed 11 tests across three suites. The checks included IST conversion, invalid dates, phone format, consent, spam, state transitions, duplicate request keys, contact submission, closing hours, holiday overrides and image re-encoding.
- The full standalone production package compiled, type-checked, generated routes and served /en. Playwright passed four tests on the standalone server. The workflow tested anonymous access denial, callback submission, authenticator setup, confirmation and sign-out followed by a 401.
- The homepage passed the tested overflow checks at 320, 360, 390, 768, 1024 and 1440px. The automated axe scan of the homepage at the final width found no violations in the selected WCAG tags. Chrome DevTools reported no console errors or warnings on the final homepage. The original icon 404 and logout format error were corrected.
- ESLint reported zero errors and two warnings for the public media image elements. npm audit reported zero vulnerabilities at check time.
- A local PostgreSQL 16 cluster could not initialize on the synced filesystem. Tests used PGlite and a local socket bridge. GitHub Actions specifies a PostgreSQL 16 integration environment and three browser engines.

Run browser tests only with isolated staff and request data. They create synthetic staff accounts and visit requests. Test on a clean database for each run. The current suite does not establish full WCAG conformance, coverage of all roles, real-world performance, backup recovery, uptime or cross-browser compatibility. Verify these before release.
