# 22 — API Architecture Diagram

```mermaid
flowchart LR
    Frontend["React SPA / PWA"] --> Prefix["/api/v1 & /ws"]

    subgraph PublicAPI["Public & Emergency Endpoints (Rate-Limited, Privacy-Masked)"]
        PubSOS["POST /emergency/sos & GET /emergency/sos/{token}"]
        PubLoc["GET /locator/hospitals, /locator/blood-banks, /locator/helplines"]
        PubAware["GET /awareness/** & GET /impact/public"]
        PubAuth["POST /auth/signup, /auth/login, /auth/otp/**, /auth/refresh"]
    end

    subgraph ProtectedAPI["Authenticated Role-Guarded Endpoints (JWT + RBAC)"]
        DonorAPI["/donors/** & /donors/night-availability"]
        ReqAPI["/requests/** & /matching/** & /documents/**"]
        FamilyAPI["/family/**"]
        InstAPI["/hospitals/** & /blood-banks/**"]
        CommAPI["/volunteers/** & /ngos/** & /disasters/** & /feedback/**"]
        AdminAPI["/admin/** (MODERATOR / ADMIN / SUPER_ADMIN)"]
    end

    Prefix --> PublicAPI
    Prefix --> ProtectedAPI
```
