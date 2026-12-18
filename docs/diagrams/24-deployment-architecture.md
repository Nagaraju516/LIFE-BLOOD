# 24 — Deployment Architecture Diagram

```mermaid
flowchart TB
    Users["Mobile / Tablet / Desktop Browsers (PWA + Screen Readers)"] --> EdgeProxy["Nginx / Reverse Proxy (TLS Termination, Static PWA Assets, /api & /ws Proxy)"]

    subgraph AppCluster["Application Runtime (Self-Hostable / Zero Paid Keys)"]
        FrontendBuild["Vite Static Bundle (dist/) + Service Worker"]
        SpringApp["Spring Boot 3 JAR (Java 21, REST + WebSocket STOMP)"]
    end

    subgraph Storage["Data & Storage"]
        MySQL8[("MySQL 8.x Primary Database + Flyway Migrations")]
        LocalVol["Persistent Volume (/uploads) for Encrypted/Access-Controlled Docs"]
    end

    subgraph DevMode["Local Development Zero-Setup Mode"]
        ViteDev["Vite Dev Server (:5173)"] --> SpringLocal["Spring Boot Local Profile (:8080)"]
        SpringLocal --> H2Mem[("H2 MySQL-Mode DB + Demo Seed")]
    end

    EdgeProxy --> FrontendBuild
    EdgeProxy --> SpringApp
    SpringApp --> MySQL8
    SpringApp --> LocalVol
```
