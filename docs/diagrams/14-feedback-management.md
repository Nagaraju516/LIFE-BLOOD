# 14 — Feedback & Complaint Management Diagram

```mermaid
stateDiagram-v2
    [*] --> Submitted: Normal Mode (Text/Stars/Image) OR Easy Mode (Picture/Voice/Anonymous)

    Submitted --> PENDING: Persisted with Category (Donor/Patient/Hospital/BloodBank/Volunteer/App)
    PENDING --> REVIEWED: Admin / Moderator Reviews & Posts Reply
    REVIEWED --> RESOLVED: Issue Addressed / Closure Recorded

    note right of PENDING
        Feedback Analytics aggregates ratings (1-5),
        complaints, and suggestions without exposing
        anonymous reporter identities.
    end note
```
