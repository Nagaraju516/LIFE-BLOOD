# LIFE BLOOD — Local Pull Request & Branch Index (100+ PR Branches)

> **GitHub Remote Limitation Note:** GitHub CLI (`gh`) authentication is unavailable in this local sandbox (`Access denied` on user GitHub CLI config), so all 100+ feature branches (`pr/001-...` through `pr/105-...`) were created, reviewed, and merged cleanly using `--no-ff` merge commits on `main` locally. To push and open/sync PRs on GitHub, run:
> ```bash
> git remote add origin <your-github-repo-url>
> git push -u origin main --all
> ```

## Complete Branch & PR Catalog

| PR # | Branch Name | Scope |
|---|---|---|
| PR 01 | `pr/001-project-charter-setup` | Project root, `.gitignore`, `.env.example`, Zero-Money & Zero-API-Key Charter |
| PR 02 | `pr/002-system-workflow-diagrams` | Diagrams 01–02: Overall System Architecture & Application Workflow |
| PR 03 | `pr/003-accessibility-voice-diagrams` | Diagrams 03–05: Language Selection, Easy Mode Navigation, Voice Assistant |
| PR 04 | `pr/004-registration-request-diagrams` | Diagrams 06–08: Donor Registration, Patient Registration, Blood Request |
| PR 05 | `pr/005-emergency-matching-diagrams` | Diagrams 09–11: Emergency SOS, Night Availability, Smart Matching |
| PR 06 | `pr/006-institution-admin-diagrams` | Diagrams 12–15: Blood Bank, Hospital, Feedback, Admin Workflow |
| PR 07 | `pr/007-disaster-family-notification-diagrams` | Diagrams 16–18: Disaster Response, Family Dashboard, Notification Architecture |
| PR 08 | `pr/008-auth-security-offline-api-diagrams` | Diagrams 19–22: Auth, Security, Offline Sync, API Architecture |
| PR 09 | `pr/009-er-deployment-testing-diagrams` | Diagrams 23–25: Database ER, Deployment, Testing Workflow |
| PR 10 | `pr/010-backend-maven-spring-setup` | Spring Boot 3.4.3 Maven project, profiles (`local` H2 / `mysql`) |
| PR 11 | `pr/011-db-migration-core-auth` | Flyway `V1`: Users, Roles, Permissions, Languages, Preferences, Sessions, Audit Logs |
| PR 12 | `pr/012-db-migration-donor-request` | Flyway `V2`: Blood Groups, Components, Donors, Patients, Requests, SOS, Matches |
| PR 13 | `pr/013-db-migration-bloodbank-community` | Flyway `V3`: Blood Banks, Inventory, Cold Chain, Transfers, Recalls, NGOs, Disasters |
| PR 14 | `pr/014-db-migration-feedback-awareness-indexes` | Flyway `V4`: Documents, Notifications, Feedback, Complaints, Awareness, Indexes |
| PR 15 | `pr/015-frontend-vite-tailwind-design-system` | React 18, TypeScript, Vite 6, Tailwind CSS, Blood Red & High-Contrast Theme |
| PR 16 | `pr/016-i18n-engine-rtl-speech` | Centralized i18n engine, Urdu RTL, localized date/number formatting, Web Speech |
| PR 17 | `pr/017-locales-en-te` | Complete English (`en.json`) & Telugu (`te.json`) translation bundles |
| PR 18 | `pr/018-locales-hi-ta-kn-ml` | Hindi, Tamil, Kannada, and Malayalam JSON bundles |
| PR 19 | `pr/019-locales-bn-mr-gu-pa` | Bengali, Marathi, Gujarati, and Punjabi JSON bundles |
| PR 20 | `pr/020-locales-or-ur-rtl` | Odia and RTL Urdu JSON bundles |
| PR 21 | `pr/021-language-selection-screen` | Dedicated first-screen `LanguageSelectionPage` with audio preview |
| PR 22 | `pr/022-accessibility-context-toolbar` | `AccessibilityContext` & global toolbar (Easy/Normal, Slow Voice, High Contrast, Dark) |
| PR 23 | `pr/023-easy-mode-home-zero-money` | `ZeroMoneyBanner` & 5-tile picture `EasyModeHome` + always-visible SOS |
| PR 24 | `pr/024-easy-blood-request-wizard` | Step-by-step zero-typing picture blood request wizard & API client |
| PR 25 | `pr/025-easy-visual-process-guide` | In-app visual process guide diagram with audio narration |
| PR 26 | `pr/026-easy-help-and-feedback` | Easy Mode human volunteer assistance request & picture/voice feedback |
| PR 27 | `pr/027-easy-donate-guide` | Easy Mode Yes/No voluntary donor onboarding & safety disclaimer |
| PR 28 | `pr/028-offline-status-banner` | Offline cache manager, pending sync queue & reconnection banner |
| PR 29 | `pr/029-backend-auth-audit-entities` | Common exception/privacy utils, immutable `AuditService`, and auth JPA entities |
| PR 30 | `pr/030-backend-security-jwt-ratelimit` | `JwtService`, session-backed `JwtAuthFilter`, `RateLimitFilter`, `SecurityConfig` |
| PR 31 | `pr/031-backend-auth-service-controller` | `AuthService` & `AuthController` (signup, login, logout, OTP, password reset) |
| PR 32 | `pr/032-backend-account-session-management` | `AccountController` (profile, preferences, sessions, devices, consents, deletion) |
| PR 33 | `pr/033-frontend-auth-pages` | `AuthContext` & `AuthPage` (Login, Signup, OTP, Password Reset) |
| PR 34 | `pr/034-frontend-profile-privacy-sessions` | `ProfileAndPrivacyPage` |
| PR 35 | `pr/035-navbar-role-guard` | Responsive `Navbar` & 8-role `RoleGuard` |
| PR 36 | `pr/036-backend-donor-night-availability` | Donor JPA entities & midnight-crossing `NightAvailabilityService` |
| PR 37 | `pr/037-backend-donor-controller` | `DonorController` (calendar, appointments, night search, eligibility reminder) |
| PR 38 | `pr/038-frontend-donor-dashboard` | `DonorDashboardPage` |
| PR 39 | `pr/039-backend-family-patient-module` | `Caregiver`, `Patient`, `EmergencyContact` backend & `FamilyController` |
| PR 40 | `pr/040-frontend-family-dashboard` | `FamilyEmergencyDashboardPage` |
| PR 41 | `pr/041-frontend-night-availability-page` | `NightAvailabilityPage` (11 PM – 7 AM) |
| PR 42 | `pr/042-backend-secure-document-storage` | `DocumentController` with MIME validation & role-protected downloads |
| PR 43 | `pr/043-frontend-document-upload` | `DocumentUploadBox` component |
| PR 44 | `pr/044-backend-blood-request-service` | `BloodRequestService` (4 components, duplicate detection, verified completion) |
| PR 45 | `pr/045-backend-websocket-notifications` | WebSocket STOMP broker & `NotificationService` |
| PR 46 | `pr/046-backend-smart-donor-matching` | `SmartDonorMatchingService` with compatibility, distance & disclaimer |
| PR 47 | `pr/047-backend-request-sos-controllers` | `BloodRequestController` & unauthenticated `EmergencySosController` |
| PR 48 | `pr/048-backend-hospital-bloodbank-entities` | Hospital, Branch, Staff, BloodBank, Inventory, ColdChain, Transfer, Recall entities |
| PR 49 | `pr/049-backend-hospital-bloodbank-locator-controllers` | `HospitalController`, `BloodBankController`, `PublicLocatorController` |
| PR 50 | `pr/050-backend-community-feedback-disaster` | `CommunityAndFeedbackController` (Volunteers, NGOs, Campaigns, Disasters, Feedback, Complaints) |
| PR 51 | `pr/051-backend-awareness-helplines` | `AwarenessController` (Content, Quizzes, Helplines, Appreciation Wall) |
| PR 52 | `pr/052-backend-admin-impact-analytics` | `AdminController` (tiered RBAC) & `ImpactAnalyticsService` |
| PR 53 | `pr/053-backend-local-seed-language-api` | `LocalDevSeedConfig` (`[DEMO]` local profile) & `LanguageController` |
| PR 54 | `pr/054-frontend-voice-assistant` | Multilingual `VoiceAssistantModal` with confirmation read-back & touch fallback |
| PR 55 | `pr/055-frontend-emergency-sos-page` | `EmergencySosPage` with accidental-press confirmation guard & live timeline |
| PR 56 | `pr/056-frontend-blood-requests-matching` | `BloodRequestPage` with QR, Progress Tracker, duplicate guard & Smart Matching |
| PR 57 | `pr/057-frontend-blood-locator-osm` | `BloodLocatorPage` with Leaflet OpenStreetMap, search & verified timestamps |
| PR 58 | `pr/058-frontend-hospital-dashboard` | `HospitalDashboardPage` |
| PR 59 | `pr/059-frontend-blood-bank-dashboard` | `BloodBankDashboardPage` |
| PR 60 | `pr/060-frontend-community-disaster` | `CommunityPage` & `DisasterResponsePage` |
| PR 61 | `pr/061-frontend-awareness-education-hub` | `AwarenessHubPage` (Calendar, Myths/Facts, Quiz, Learning Game, Wall) |
| PR 62 | `pr/062-frontend-feedback-complaints` | `FeedbackCenterPage` |
| PR 63 | `pr/063-frontend-impact-reports` | `ImpactReportPage` with PDF print export |
| PR 64 | `pr/064-frontend-admin-dashboard` | `AdminDashboardPage` |
| PR 65 | `pr/065-app-router-notifications-pwa` | `App` router, `NotificationDrawer`, `NormalHomePage`, PWA Service Worker |
| PR 66–75 | `pr/066` – `pr/075` | 10 Backend JUnit 5 + Spring Boot Test integration & integrity suites |
| PR 76–83 | `pr/076` – `pr/083` | Vitest setup, 5 frontend test suites, Playwright config & E2E spec |
| PR 84 | `pr/084-docker-selfhosted-deployment` | `docker-compose.yml`, backend/frontend `Dockerfile`, Nginx reverse proxy |
| PR 85–87 | `pr/085` – `pr/087` | API, Security, Install, Deployment, External Integrations, EN/TE/Easy Manuals |
| PR 88–90 | `pr/088` – `pr/090` | Build & test fixes (EasyMode imports, Vite types, Node26 storage, JPA mappings, H2 case) |
| PR 91–95 | `pr/091` – `pr/095` | Additional security/Mockito/API/a11y/RBAC automated test suites |
| PR 96–98 | `pr/096` – `pr/098` | Auth lockout transaction fix, 404/405 handler fix, Maven Wrapper & Playwright config |
| PR 99–103 | `pr/099` – `pr/103` | Route code splitting, PWA icon, SOS escalation cap, CSP/Permissions-Policy, offline SOS queue |
| PR 104–106 | `pr/104` – `pr/106` | `TEST_REPORT.md`, `PR_INDEX.md`, polished `README.md`, and `FINAL_QUALITY_REPORT.md` |
