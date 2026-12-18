# LIFE BLOOD — External Integrations & Capabilities Matrix (Zero API Keys Policy)

LIFE BLOOD runs locally and in self-hosted deployments with **zero paid or mandatory API keys**.

## 1. Fully Working Local Features (Zero External Keys)
- 12-language selection, instant UI switching, RTL Urdu layout, localized dates/numbers
- Easy Mode (Zero Reading Mode) picture navigation & Web Audio confirmation tones
- Browser-native Text-to-Speech & Speech-to-Text (`Web Speech API`) with full touch/keyboard fallbacks
- Spring Boot 3 REST APIs, JWT auth, RBAC, rate limiting, immutable audit logs
- Flyway relational database migrations (`H2 MySQL-mode` local / `MySQL 8` production)
- Duplicate request detection, Night Availability (11 PM–7 AM midnight-crossing logic), Smart Donor Matching
- QR code generation (`qrcode.react`) for blood requests and blood bag traceability
- Local file upload/download for medical prescriptions & verification documents
- Offline Service Worker cache for app shell, helplines, and verified hospital directories

## 2. Features Using Free Open-Source Infrastructure / Optional Configuration
- **Interactive Maps (`Leaflet` + OpenStreetMap):** Uses free OpenStreetMap tiles (`tile.openstreetmap.org`) when online; gracefully falls back to list view & cached hospital contacts offline.
- **SMS / Email OTP & Alerts:** In local development (`SMS_PROVIDER=local_console_log`), OTPs and notification dispatches are logged cleanly as `[LOCAL DEV SIMULATION]` in server logs and delivered via in-app WebSocket/DB notifications. Production SMS/Email requires configuring your chosen SMTP or telecom SMS gateway via environment variables (`SMTP_HOST`, `SMS_PROVIDER`).

## 3. Features Requiring Institutional Partnerships
- **Hospital & Blood Bank Verification:** Hospitals and blood banks must submit valid government registration/license numbers and documents, verified by authorized `ADMIN` / `SUPER_ADMIN` reviewers before appearing as verified.
- **Real-Time Blood Stock & Transfusion Completion:** Blood stock units and transfusion completion counts update strictly when authorized blood bank or hospital staff confirm them — never fabricated automatically.
- **Official Emergency Dispatch:** LIFE BLOOD coordinates voluntary donors and directories; it does **not** dispatch government ambulances (`108` / `112`).
