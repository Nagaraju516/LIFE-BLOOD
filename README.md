# LIFE BLOOD

### *"One Drop Can Save a Life"*
**NO MONEY – ONLY HUMANITY. BLOOD DONATION IS VOLUNTARY.**

An accessible, multilingual, full-stack voluntary blood donation and emergency coordination platform designed so that anyone — including non-literate users, elderly users, visually impaired users, and first-time smartphone users — can use it independently through **Zero Reading Mode (Easy Mode)**, picture-based navigation, and multilingual voice assistance.

## Key Capabilities
- **12 Indian Languages (First Screen):** Telugu, English, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, Odia, and Urdu (with full RTL layout), native scripts, audio pronunciation, and instant switching without logout.
- **Zero Reading Mode (Easy Mode):** Large picture buttons, step-by-step yes/no flows, slow TTS playback, repeat instruction button, audio cues, high-contrast/dark modes, and always-visible SOS.
- **Multilingual Voice Assistant:** Voice-guided navigation and form capture with mandatory confirmation read-back before sensitive submissions, plus full touch/keyboard alternatives.
- **Emergency SOS Without Login:** Instant emergency request workflow with accidental-trigger guard, optional location consent, verified hospital/blood bank directory, and honest tracking.
- **8 Role Dashboards:** Blood Donor, Blood Seeker/Caregiver, Hospital, Blood Bank, Volunteer, NGO, Admin, and Super Admin.
- **Night Donor Availability (11:00 PM – 7:00 AM):** Timezone-aware, midnight-crossing time window scheduling for opted-in night donors.
- **Smart Donor Matching & Blood Bank Traceability:** Coordination scoring, component tracking (Whole Blood, PRBC, Platelets, Plasma), cold-chain logs, and verified completion workflow.
- **Offline Emergency Mode:** Cached translations, emergency instructions, helplines, verified hospital contacts with last-updated dates, and sync queue upon reconnection.

## Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Leaflet (OpenStreetMap)
- **Backend:** Java 21, Spring Boot 3, Spring Security (JWT + BCrypt), Spring Data JPA, Spring WebSocket (STOMP), Flyway
- **Database:** MySQL 8 (with H2 MySQL-mode local development fallback)
- **Testing:** JUnit 5, Mockito, Spring Boot Test, Vitest, Playwright

## Documentation Index
- [Policy Charter](docs/POLICY_CHARTER.md)
- [25 Module Diagrams](docs/diagrams/README.md)
- [Installation Guide](docs/INSTALL.md) *(added in Phase 15)*
- [API Documentation](docs/API.md) *(added in Phase 15)*
- [Security Documentation](docs/SECURITY.md) *(added in Phase 15)*
- [User Manual (English)](docs/USER_MANUAL_EN.md) *(added in Phase 15)*
- [User Manual (Telugu)](docs/USER_MANUAL_TE.md) *(added in Phase 15)*
- [Easy Mode Visual Guide](docs/EASY_MODE_VISUAL_GUIDE.md) *(added in Phase 15)*
