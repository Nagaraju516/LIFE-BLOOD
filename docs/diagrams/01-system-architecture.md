# 01 — Overall System Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["Client Layer (Mobile-First PWA: React 18 + TypeScript + Vite + Tailwind)"]
        LangScreen["Language Selection (12 Languages + RTL Urdu)"]
        EasyUI["Zero Reading / Easy Mode UI (Picture + Audio)"]
        NormalUI["Normal Mode Dashboards (8 User Roles)"]
        VoiceEng["Voice Assistant (Browser Web Speech + Touch Fallback)"]
        MapUI["Emergency Blood Locator (Leaflet + OpenStreetMap)"]
        OfflineSW["Service Worker + IndexedDB/LocalStorage Offline Cache"]
    end

    subgraph Edge["Transport & Security Edge"]
        REST["REST API (/api/v1/**) over HTTPS"]
        WS["WebSocket STOMP (/ws) Real-Time Broadcast"]
        SecFilter["Spring Security: JWT + Rate Limiter + CORS + XSS/Validation"]
    end

    subgraph Backend["Backend Layer (Java 21 + Spring Boot 3)"]
        AuthMod["Auth, Sessions, Devices & Consent"]
        DonorMod["Donor Profiles & Night Availability (23:00-07:00)"]
        ReqMod["Blood Requests, SOS & Smart Matching Engine"]
        InstMod["Hospital & Blood Bank Verification + Inventory"]
        CommMod["Community, Volunteers, NGOs & Disaster Network"]
        AdminMod["Admin, Audit Logs (Append-Only) & Impact Analytics"]
        NotifMod["Notification Dispatcher (In-App + WebSocket + Local Dev Sim)"]
    end

    subgraph Data["Persistence & Storage Layer"]
        MySQL[("MySQL 8 / H2 Local Profile + Flyway Migrations")]
        LocalFS["Local Document Storage (Prescriptions & Licenses)"]
    end

    LangScreen --> EasyUI
    LangScreen --> NormalUI
    EasyUI --> VoiceEng
    NormalUI --> MapUI
    Client --> OfflineSW
    Client --> REST
    Client --> WS
    REST --> SecFilter
    WS --> SecFilter
    SecFilter --> Backend
    Backend --> MySQL
    InstMod --> LocalFS
    ReqMod --> LocalFS
    NotifMod --> WS
```

> **Zero Money & Zero API Key Guarantee:** No payment modules, no paid AI/SMS/Map API keys are required for core operation.
