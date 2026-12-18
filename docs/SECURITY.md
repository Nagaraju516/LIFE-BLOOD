# LIFE BLOOD — Security & Privacy Architecture Documentation

## 1. Authentication & Session Security
- **Password Hashing:** `BCryptPasswordEncoder(strength=12)`. Passwords are never stored or logged in plain text.
- **OTP Handling:** Ephemeral 6-digit OTPs are BCrypt-hashed in `otp_verifications` with 10-minute expiration and single-use `consumed` enforcement.
- **Stateless JWT + Revocable Session Registry:** Every JWT carries a `tid` (token ID) validated against `user_sessions` on every request so logout or admin revocation immediately invalidates active tokens.
- **Brute-Force Lockout & Suspicious Login Alerts:** 5 consecutive failed logins trigger a 15-minute account lock and append an `ALERT` record to `audit_logs`.

## 2. Role-Based Access Control (RBAC)
- Distinct roles enforced via Spring Security `@PreAuthorize`: `DONOR`, `SEEKER`, `HOSPITAL`, `BLOOD_BANK`, `VOLUNTEER`, `NGO`, `MODERATOR`, `ADMIN`, `SUPER_ADMIN`.
- Public signup strictly rejects `MODERATOR`, `ADMIN`, and `SUPER_ADMIN` role codes (`403 Forbidden`).
- Only `ROLE_HOSPITAL` may update clinical cross-match or transfusion completion statuses.

## 3. Input Validation, XSS, SQLi & Rate Limiting
- Parameterized JPA/Hibernate queries and Jakarta validation prevent SQL injection and malformed payloads.
- `PrivacyMaskUtils.sanitizeText()` escapes HTML tags on stored user inputs.
- `RateLimitFilter` enforces per-IP sliding-window limits (`25 req/min` on `/auth/**` and `/emergency/**`; `120 req/min` standard).
- HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`) and strict CORS origins are enabled.

## 4. Privacy & Document Protection
- `PrivacyMaskUtils.maskPhone()` and `maskEmail()` protect contact numbers on public SOS tracking, active request lists, and donor summaries.
- Uploaded prescriptions and licenses are stored outside web root (`./uploads` in dev) with MIME allowlisting (`PDF`, `PNG`, `JPEG`, `WEBP`), path traversal normalization checks, and authenticated owner/clinical/admin download authorization (`403 Forbidden` for unauthorized users).
- Users manage explicit consents, active sessions, devices, and account deletion requests in `/profile`.

## 5. Immutable Audit History
- `AuditService` is strictly append-only (`INSERT` only). Neither `Admin` nor `Super Admin` has any API endpoint to edit or delete `audit_logs`.

## 6. Zero Money Policy Enforcement
- Database migrations (`V1`–`V4`) and backend modules contain zero payment, wallet, UPI, or financial transaction tables or endpoints.
