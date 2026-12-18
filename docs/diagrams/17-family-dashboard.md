# 17 — Family Emergency Dashboard Diagram

```mermaid
flowchart TD
    Caregiver([Caregiver / Family Account]) --> PrivacyConsent["Explicit Family Consent & Caregiver Permission Controls"]
    PrivacyConsent --> Profiles["Multiple Patient Profiles Under One Family Hub"]
    PrivacyConsent --> Contacts["Family Emergency Contacts Directory"]
    PrivacyConsent --> DonorLinks["Family Donor Connections"]

    Profiles --> SharedReq["Shared Active Blood Request Tracking"]
    Profiles --> History["Patient Transfusion & Request History"]
    Profiles --> Docs["Access-Controlled Medical Documents"]
    SharedReq --> Notif["Real-Time Family Notifications"]
```
