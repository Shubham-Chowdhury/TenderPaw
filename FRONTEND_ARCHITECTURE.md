# Frontend

The App Router renders localized public pages in app/[locale]/[[...path]]/page.tsx. The root redirects to /en. The locale list comes from lib/clinic.ts. Each public route supplies metadata. Published entries provide the service, doctor, journal, gallery and story detail routes. Empty sections use a reception contact path. The homepage hides empty collections.

The header uses a native disclosure on mobile and direct links on large screens. Layout CSS uses Tailwind for base styles and custom responsive rules for the hero, typography, forms and dashboard. Fonts are served locally. The hero uses 640px and 1280px WebP variants. The request form enhances native POST with inline status and retry handling. Admin actions use server forms and explicit role checks. Login and sign-out use JSON requests.

Use the Figma reference for visual changes. Verify the responsive header, call and map links, small-screen date controls, language switching and keyboard paths whenever navigation changes.
