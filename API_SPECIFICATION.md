# HTTP interface

All mutations require the configured same origin. Public requests accept JSON or form data, capped at 16 KiB with a required Content-Length. Use a fresh UUID key per new enquiry and reuse it for retries. Form clients submit locale, key, name, phone, consent=yes, message and an empty website honeypot. JSON clients can omit locale and website.

- POST /api/appointments additionally requires pet, animal, date (YYYY-MM-DD) and time (HH:mm in IST). Service is an optional published service title. The visit must fall within the next 90 days and during clinic hours.
- POST /api/contact requires a message of up to 500 characters. No pet details are needed.
- JSON success gives a reference and received state. New requests return 201, identical retries 200. Plain HTML forms redirect to a receipt. Errors include 400 malformed, 403 origin, 409 key conflict, 422 invalid field, 429 rate limit and 503 unavailable.
- GET /api/admin/requests accepts state and offset, returning up to 25 records. PATCH /api/admin/requests/{id} requires version and state. Confirmation also requires confirmed as a local datetime. Success is 204. Missing or stale records return 409.
- GET /api/media/{id} returns approved WebP media. GET /api/admin/media/{id} permits content reviewers to inspect an unpublished derivative.
- POST /api/auth/sign-in/email, /sign-out, /two-factor/enable and /two-factor/verify-totp are the permitted authentication operations. Staff writes for content, schedules and access use Next.js server actions. Missing authentication returns 401 and insufficient privileges return 403 on staff APIs.
