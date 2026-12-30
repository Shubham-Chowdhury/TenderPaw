# TenderPaws implementation
**Spec:** ARCHITECTURE.md and DESIGN_SYSTEM.md, approved for staff callbacks.

1. Record the design baseline and create Figma screens. Check mobile and desktop legibility. Keep source assets under public.
2. Set up the locked application and CI. Write failing validation tests for local dates, business hours and consent, then implement the shared input schema.
3. Wire the public routes, responsive navigation and progressive forms. Test requests and contact submissions against isolated PostgreSQL, including retries and invalid inputs.
4. Add authenticated staff workflows and content review. Test privilege boundaries, concurrent edits, publication, retraction and retention.
5. Verify localized pages, SEO, responsive layouts, accessibility and production builds. Record results, unresolved approvals and deployment steps before handover.
