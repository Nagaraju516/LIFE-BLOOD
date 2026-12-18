# 21 — Offline Synchronization Diagram

```mermaid
flowchart TD
    Online([Device Online]) --> Cache["Service Worker + IndexedDB Caches: 12 Locale JSONs, Emergency Instructions, Helplines, Verified Hospitals (With Last-Updated Date), Educational Pages"]
    Cache --> NetDrop{"Network Connection Lost?"}
    NetDrop -->|Yes| Banner["Show High-Contrast Offline Status Banner + Limitations Notice"]

    Banner --> OfflineAllowed["Allowed Offline: Browse Cached Guide, Switch Cached Languages, Use Emergency Helplines, View Last-Updated Hospitals, Queue Draft Feedback/Profile Edits"]
    Banner --> OfflineBlocked["Blocked Offline With Clear Explanation: Submitting Live Emergency SOS or Blood Requests Requires Active Internet for Server Coordination"]

    OfflineAllowed --> Reconnect{"Internet Reconnected?"}
    Reconnect -->|Yes| Sync["Pending Action Queue Auto-Syncs Safe Drafts/Feedback to Spring Boot API"]
    Sync --> RefreshCache["Refresh Hospital Directory & Timestamps"]
```
