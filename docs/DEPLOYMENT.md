# LIFE BLOOD — Self-Hosted Production Deployment Guide

## Option A: Docker Compose (Recommended Self-Hosted)
1. Copy `.env.example` to `.env` and replace `JWT_SECRET`, `DB_PASSWORD`, and `MYSQL_ROOT_PASSWORD` with strong random values.
2. Build and start MySQL 8.4 + Spring Boot 3 Backend + Nginx Frontend:
   ```bash
   docker compose up -d --build
   ```
3. Configure TLS/HTTPS termination in front of Nginx (e.g., Caddy or Certbot/Nginx) so all traffic, JWTs, and medical documents are encrypted in transit.

## Option B: Manual JVM + Static Bundle
1. Build backend JAR: `cd backend && mvn clean package` -> `java -jar target/lifeblood-backend-1.0.0.jar --spring.profiles.active=mysql`
2. Build frontend static assets: `cd frontend && npm run build` -> serve `frontend/dist/` via Nginx with `/api/` and `/ws` proxied to `:8080`.

## Backup & Recovery
- Schedule daily `mysqldump` backups of the `lifeblood` database and encrypted snapshots of `./uploads`.
- Test restoration quarterly on a staging instance.
