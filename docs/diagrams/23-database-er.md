# 23 — Database Entity Relationship (ER) Diagram

> Strictly normalized relational schema with **ZERO financial or payment tables**.

```mermaid
erDiagram
    USERS ||--o{ USER_ROLES : has
    ROLES ||--o{ USER_ROLES : assigned
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines
    USERS ||--|| USER_PREFERENCES : configures
    LANGUAGES ||--o{ USER_PREFERENCES : selected_by
    USERS ||--o{ USER_SESSIONS : holds
    USERS ||--o{ USER_DEVICES : registers
    USERS ||--o| DONOR_PROFILES : owns
    DONOR_PROFILES ||--o{ DONOR_AVAILABILITY : schedules
    DONOR_PROFILES ||--o{ DONATION_APPOINTMENTS : books
    DONOR_PROFILES ||--o{ DONATION_RECORDS : completes
    BLOOD_GROUPS ||--o{ DONOR_PROFILES : classifies
    USERS ||--o{ PATIENTS : manages
    USERS ||--o{ CAREGIVERS : authorizes
    HOSPITALS ||--o{ HOSPITAL_STAFF : employs
    HOSPITALS ||--o{ BLOOD_REQUESTS : verifies
    BLOOD_GROUPS ||--o{ BLOOD_REQUESTS : requires
    BLOOD_COMPONENTS ||--o{ BLOOD_REQUESTS : specifies
    BLOOD_REQUESTS ||--o{ REQUEST_STATUS_HISTORY : tracks
    BLOOD_REQUESTS ||--o| EMERGENCY_CASES : escalates
    BLOOD_REQUESTS ||--o{ UPLOADED_DOCUMENTS : attaches
    BLOOD_BANKS ||--o{ BLOOD_INVENTORY : stocks
    BLOOD_GROUPS ||--o{ BLOOD_INVENTORY : typed_as
    BLOOD_COMPONENTS ||--o{ BLOOD_INVENTORY : stored_as
    USERS ||--o{ VOLUNTEERS : joins_as
    NGOS ||--o{ DONATION_CAMPAIGNS : organizes
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ FEEDBACK : submits
    USERS ||--o{ COMPLAINTS : files
    USERS ||--o{ AUDIT_LOGS : triggers
```
