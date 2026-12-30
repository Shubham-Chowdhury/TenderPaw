# Security and privacy

Use HTTPS and a dedicated origin. Set APP_ORIGIN to the exact public origin. Better Auth uses database sessions and secure cookies over HTTPS. Staff setup requires password and TOTP. Restrict account provisioning to a trusted operator. Restrict clinical approval to verified professionals. Deactivation and role changes revoke sessions. Never share accounts.

The proxy sets CSP with a request nonce, frame protection, a referrer policy and private no-store caching. Staff mutations use origin checks or framework server action protections. Public forms have a honeypot, bounded payloads and database rate counters. Configure the reverse proxy to overwrite X-Real-IP with the actual client address. Without it, the public rate limit is shared. Limit request sizes and authentication traffic at the edge.

Store secrets in the runtime environment. Keep raw messages, passwords, cookies and request bodies out of monitoring. Restrict database access and encrypt backups. Verify the data retention period, audit expiry, consent notice, access requests, deletion procedure and escalation contacts before launch. Database-backed image permissions require an external record of consent.

Security review should include tampered sessions, MFA resets, role revocation, concurrent admin changes, file upload limits, rate-limit spoofing and retention. The automated tests cover a subset of this review.
