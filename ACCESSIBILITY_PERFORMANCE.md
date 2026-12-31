# TenderPaws accessibility and performance audit

Production build 9286843, Windows Chrome, local standalone-compatible Next.js server and disposable PGlite database. Assamese was enabled only for the audit. The [CI run](https://github.com/Shubham-Chowdhury/TenderPaw/actions/runs/52976655952) passed 14 Vitest tests with native PostgreSQL 16.16 and 18 browser tests across Chromium, Firefox and WebKit.

## Accessibility

Axe scanned 29 routes at 390 × 900 and 1440 × 900 with reduced motion. The audit included the home, clinic, doctors, services, stories, journal, gallery, FAQ, contact, appointments, privacy, terms and receipt pages in both languages, plus a synthetic published article, staff sign-in and the authenticated dashboard with expanded sections. Rules included WCAG 2.0 and 2.1 A/AA, WCAG 2.2 AA and best practices.

52 of 58 baseline scans had findings. After fixes, all 58 scans reported zero violations and no horizontal overflow. Navigation landmarks have distinct names, section headings follow a logical hierarchy and related links have larger targets. Keyboard checks at 320, 390 and 1440px verified skip-link focus, Escape dismissal on mobile and invalid phone focus with a linked description. CI also checks focus on receipt.

## Lighthouse 13.9.1

One simulated mobile and desktop run per page. Public pages used a cold cache. The authenticated dashboard reused cached assets after sign-in. LCP is in seconds and TBT in milliseconds. Accessibility scored 100 on every measured page.

| Page | Mobile performance | Mobile LCP | Mobile TBT | Desktop performance | Desktop LCP | Desktop TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Home | 94 | 2.36 | 211 | 100 | 0.50 | 7 |
| Appointment | 98 | 0.89 | 167 | 100 | 0.26 | 8 |
| Contact | 96 | 0.85 | 232 | 100 | 0.22 | 9 |
| Staff sign-in | 97 | 0.93 | 182 | 100 | 0.40 | 2 |
| Dashboard, warm cache | 99 | 0.75 | 116 | 100 | 0.20 | 0 |

The mobile home page improved from 92 to 94 and LCP moved from 2.62 to 2.36 seconds. The measured transfer fell from 457,746 to 412,707 bytes. The build now serves an intermediate 960px WebP and smaller 640px and 1280px variants. The server shares the published content read between page rendering and metadata. The maximum measured CLS was below 0.002.

Chrome reported back/forward cache limitations from browser launch flags and no-store responses. The audit retained the privacy controls. These lab results do not establish field Core Web Vitals, screen-reader usability, physical-device performance or complete WCAG conformance. The detailed local reports are under .local/lighthouse, with axe results in .local/baseline.json and .local/after.json.
