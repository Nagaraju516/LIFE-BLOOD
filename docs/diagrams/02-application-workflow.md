# 02 — Application Workflow Diagram

```mermaid
flowchart TD
    Start([Open LIFE BLOOD App]) --> FirstScreen["1. Dedicated Language Selection Screen (12 Languages + Audio)"]
    FirstScreen --> ModePick{"2. Choose Experience Mode"}
    ModePick -->|Easy / Zero Reading Mode| EasyHome["Easy Mode Home: Large Icons + Voice + SOS"]
    ModePick -->|Normal Mode| ActionChoice{"3. Choose Immediate Action"}

    EasyHome --> SOSCheck{"Emergency Need?"}
    ActionChoice -->|Emergency SOS| SOSNoLogin["Emergency SOS Without Login (Confirmation Guard)"]
    ActionChoice -->|Browse Locator / Awareness| PublicTools["Blood Locator Map + Helplines + Awareness Hub"]
    ActionChoice -->|Sign Up / Login| AuthFlow["Role Selection + Auth + Consent"]

    SOSCheck -->|Yes: Red SOS| SOSNoLogin
    SOSCheck -->|I Need Blood| EasyReq["Picture Step-by-Step Blood Request + Voice Confirm"]
    SOSCheck -->|I Want to Donate| EasyDonor["Simple Yes/No Donor Onboarding"]
    SOSCheck -->|Find Hospital| PublicTools
    SOSCheck -->|I Need Help| HelpCenter["Audio Help + Optional Volunteer Call Request"]

    AuthFlow --> RoleDash{"Role-Based Dashboard"}
    RoleDash --> DonorD["Donor Dashboard + Night Availability"]
    RoleDash --> SeekerD["Patient / Caregiver & Family Dashboard"]
    RoleDash --> HospD["Hospital Dashboard (Clinical Verification)"]
    RoleDash --> BankD["Blood Bank Dashboard (Inventory & Cold Chain)"]
    RoleDash --> VolD["Volunteer / NGO / Disaster Dashboard"]
    RoleDash --> AdminD["Admin / Super Admin Dashboard"]

    SOSNoLogin --> ReqTrack["Verified Blood Request Progress Tracker"]
    EasyReq --> ReqTrack
    ReqTrack --> HospVerify["Hospital & Blood Bank Verification"]
    HospVerify --> Completed["Verified Completion Recorded in Impact Analytics"]
```
