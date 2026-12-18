# 13 — Hospital Management Diagram

```mermaid
sequenceDiagram
    actor Staff as Authorized Hospital Staff
    participant HospUI as Hospital Dashboard
    participant API as HospitalController (RBAC Guard)
    participant DB as MySQL Database
    participant Bank as Licensed Blood Bank

    Staff->>HospUI: Register Hospital + Branches + License Docs
    API->>DB: Save Hospital (PENDING_VERIFICATION)
    Note over DB: Admin verifies license before Hospital appears as Verified

    Staff->>HospUI: Review Patient Blood Request & Prescription
    HospUI->>API: Verify Medical Documents & Approve Emergency Request
    API->>DB: Update Request -> VERIFIED_SEARCHING + Append Audit Log

    Staff->>Bank: Coordinate Component & Cross-Match Request
    Staff->>API: Update Clinical Status (CROSS_MATCH_IN_PROGRESS -> CROSS_MATCH_COMPATIBLE)
    Note over API: Only ROLE_HOSPITAL / Authorized Staff may update clinical status
    Staff->>API: Confirm Transfusion Completion
    API->>DB: Mark Request COMPLETED_VERIFIED + Record Verified Donation
```
