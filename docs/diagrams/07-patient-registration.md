# 07 — Patient & Caregiver Registration Flowchart

```mermaid
flowchart TD
    Start([Start Patient / Caregiver Onboarding]) --> Role{"Registering For Self or Family?"}
    Role -->|Self| SeekerAcc["Create Blood Seeker Account"]
    Role -->|Family / Caregiver| FamilyAcc["Create Caregiver Account + Family Group"]

    SeekerAcc --> LangMode["Save Preferred Language & Easy/Normal Mode"]
    FamilyAcc --> LangMode
    LangMode --> Consent["Record Explicit Consent & Privacy Controls"]
    Consent --> PatientProfile["Create Patient Profile (Name/Alias, Blood Group, Hospital/District)"]
    PatientProfile --> MultiCheck{"Add Another Family Patient?"}
    MultiCheck -->|Yes| PatientProfile
    MultiCheck -->|No| EmerContacts["Add Family Emergency Contacts"]
    EmerContacts --> Docs["Optional: Upload Medical / Prescription Documents (Encrypted/Access-Controlled)"]
    Docs --> Dash(["Open Patient / Family Emergency Dashboard"])
```
