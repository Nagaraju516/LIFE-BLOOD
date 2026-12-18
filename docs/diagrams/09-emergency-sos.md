# 09 — Emergency SOS Flowchart (Without Login)

```mermaid
flowchart TD
    Trigger([User Presses Large Red SOS Button]) --> Guard{"Accidental Press Guard: Confirm Emergency? (Tap Confirm or Say YES)"}
    Guard -->|Cancelled| SafeExit([Return Safely Without Submitting])
    Guard -->|Confirmed| OfflineCheck{"Is Device Online?"}

    OfflineCheck -->|Offline| OfflineHelp["Show Cached Helplines (108 / 112 / Blood Helplines), Saved Verified Hospitals, & Clear Warning: Live Server SOS Requires Internet"]
    OfflineCheck -->|Online| CaptureForm["Quick SOS Form (Voice-Guided or Picture Touch): Blood Group, Component, District/City, Optional GPS With Consent, Contact Phone"]

    CaptureForm --> RateCheck["Backend Anti-Abuse Rate Limit + Tracking Token Generation"]
    RateCheck --> PersistSOS["Create EmergencyCase + Unauthenticated BloodRequest (Mask Private Contact Info)"]
    PersistSOS --> Broadcast["Broadcast Real-Time Alert via WebSocket + Queue Verified Nearby Donor/Volunteer Notifications"]
    Broadcast --> ShowDir["Display Nearby Verified Hospitals & Licensed Blood Banks With Last-Updated Timestamp"]
    ShowDir --> HonestTrack["Emergency Case Timeline (Only Show Confirmed Hospital/Donor Responses — Never Fabricate Ambulance Dispatch)"]
    HonestTrack --> Closure["Confirm Case Closure & Record Outcome"]
```
