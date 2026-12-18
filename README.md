# LIFE BLOOD

### *"One Drop Can Save a Life"*
**NO MONEY – ONLY HUMANITY. BLOOD DONATION IS VOLUNTARY.**

An accessible, multilingual, full-stack voluntary blood donation and emergency coordination platform designed so that **non-literate users, elderly users, visually impaired users, and first-time smartphone users** can use it independently through **Zero Reading Mode (Easy Mode)**, picture-based navigation, and multilingual voice assistance — built with **zero paid or mandatory API keys**.

---

## Core Guarantees
1. **Zero Money Policy:** No payment gateways, UPI, wallets, subscriptions, fundraising, or blood buying/selling anywhere in UI, APIs, or MySQL schema.
2. **Zero Mandatory API Keys:** Core functionality runs locally using Spring Boot 3, H2/MySQL, React/Vite, OpenStreetMap (`leaflet`), browser Web Speech API (with full touch/keyboard fallbacks), and local file storage.
3. **First-Screen 12-Language Selection:** Telugu, English, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, and Urdu (full RTL layout) with native scripts, speaker audio preview, and instant switching without logout.
4. **Zero Reading Mode (Easy Mode):** Giant picture buttons, audio explanations in the user's language, slow voice playback, repeat button, step-by-step Yes/No flows, high-contrast/dark mode, human volunteer assistance request, and always-visible Emergency SOS.
5. **Medical & Data Integrity:** Never auto-declares medical eligibility; smart donor matching is strictly a coordination assistant; never counts donor acceptance as a completed donation; never exposes unauthenticated medical documents or private phone numbers.

---

## Architecture & Tech Stack
- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS 3, React Router 7, Lucide Icons, Leaflet (OpenStreetMap), `qrcode.react`, PWA Service Worker
- **Backend:** Java 21, Spring Boot 3.4.3, Spring Security (JWT + BCrypt-12 + Rate Limiter + CSP/Permissions-Policy), Spring Data JPA, Spring WebSocket (STOMP), Flyway (`V1`–`V4`), SpringDoc OpenAPI
- **Database:** MySQL 8 (production) / H2 MySQL-mode (`local` profile with `[DEMO]` dev seed)
- **Testing:** JUnit 5, Mockito, Spring Boot Test (`MockMvc`), Vitest + Testing Library, Playwright

---

## Quick Start (Zero API Keys)
See [Installation Guide](docs/INSTALL.md) for full details.

```bash
# 1. Backend (runs on http://localhost:8080 with local H2 + Flyway + [DEMO] dev seed)
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=local

# 2. Frontend (runs on http://localhost:5173)
cd frontend
npm install
npm run dev
```

Or run the full stack with MySQL 8 via Docker:
```bash
cp .env.example .env
docker compose up -d --build
```

---

## Complete Documentation & Deliverables
- [Policy Charter](docs/POLICY_CHARTER.md)
- [25 Module Diagrams (Mermaid)](docs/diagrams/README.md)
- [API Documentation](docs/API.md)
- [Security & Privacy Documentation](docs/SECURITY.md)
- [Installation Guide](docs/INSTALL.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [External Integrations Matrix](docs/EXTERNAL_INTEGRATIONS.md)
- [User Manual (English)](docs/USER_MANUAL_EN.md)
- [User Manual (Telugu / తెలుగు)](docs/USER_MANUAL_TE.md)
- [Easy Mode Picture-Based User Guide](docs/EASY_MODE_VISUAL_GUIDE.md)
- [Testing & QA Report](docs/TEST_REPORT.md)
- [Pull Request & Branch Index (100+ PRs)](docs/pull-requests/PR_INDEX.md)
- [Final Quality Evaluation Report](docs/FINAL_QUALITY_REPORT.md)
