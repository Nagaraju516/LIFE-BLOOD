# LIFE BLOOD — Installation Guide

## Prerequisites
- **Java:** JDK 21 (`21.0.12.1` LTS verified)
- **Maven:** Apache Maven 3.9+ (or Maven Wrapper)
- **Node.js:** Node 20+ / 26+ (`v26.15.0` verified) & `npm` (`11.21.3`)
- **Database (Optional for Local Dev):** MySQL 8.x (Local profile uses H2 in MySQL compatibility mode with zero setup!)

## 1. Zero-API-Key Local Development Setup
1. Copy `.env.example` to `.env` if customizing ports or secrets.
2. **Start Backend (Local H2 MySQL-mode + `[DEMO]` dev seed):**
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=local
   ```
   Backend starts at `http://localhost:8080` (Swagger UI: `http://localhost:8080/swagger-ui.html`).
3. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend opens at `http://localhost:5173`.

## 2. Running With MySQL 8
1. Create database `lifeblood` and user `lifeblood_app` in MySQL 8.
2. Set `SPRING_PROFILES_ACTIVE=mysql`, `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, and a strong 256-bit `JWT_SECRET`.
3. Flyway automatically runs `V1`–`V4` migrations on startup (`db/seed-local` is excluded in `mysql` profile).

## 3. Running Automated Tests
```bash
# Backend JUnit + Mockito + Spring Boot Test
cd backend && mvn test

# Frontend Vitest Component & Accessibility Tests
cd frontend && npm test

# Frontend TypeScript & Production Build
cd frontend && npm run build

# Playwright Desktop & Mobile E2E Tests
cd frontend && npx playwright test
```
