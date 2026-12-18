# 18 — Notification Architecture Diagram

```mermaid
flowchart LR
    Event["Domain Event: Emergency SOS / Donor Match / Request Verified / Cold-Chain Alert"] --> RuleCheck["Evaluate User Notification Preferences + Night Window (23:00-07:00) + Consent"]

    RuleCheck --> Persist["Store in notifications Table"]
    RuleCheck --> WS["Push Real-Time Frame via WebSocket STOMP (/topic/alerts, /user/queue/notifications)"]
    RuleCheck --> Optional["Optional Adapters (Zero Mandatory API Keys)"]

    Optional --> LocalSim["Local Dev Mode: Structured Console & Dev Inbox Log (Explicitly Labeled Simulation)"]
    Optional --> ProdExt["Production Optional: SMTP / SMS Gateway / Web Push via Env Vars"]

    Persist --> UI["Notification Center + Easy Mode Spoken Alert"]
    WS --> UI
```
