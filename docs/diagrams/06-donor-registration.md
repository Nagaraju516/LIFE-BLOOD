# 06 — Donor Registration Flowchart

```mermaid
flowchart TD
    Start([Start Donor Registration]) --> Lang["Confirm Preferred Language & Mode (Easy / Normal)"]
    Lang --> BasicAuth["Enter Name, Phone / Email, Password (or Voice-Guided Steps)"]
    BasicAuth --> Consent["Explicit Voluntary Donor Consent (Zero Money Policy Acknowledged)"]
    Consent --> BloodInfo["Select Blood Group (A, B, AB, O) + Rh Factor (+/-)"]
    BloodInfo --> Location["Set City, District, PIN Code & Preferred Donation Center"]
    Location --> History["Enter Optional Last Donation Date"]
    History --> NightOpt{"Enable Night Availability (11 PM - 7 AM)?"}
    NightOpt -->|Yes| SetNight["Configure Night Window & Timezone"]
    NightOpt -->|No| DayOnly["Standard Availability Only"]
    SetNight --> Save["Save User + DonorProfile in MySQL"]
    DayOnly --> Save
    Save --> Disclaimer["Show Reminder: Medical Eligibility Is Decided Only by Qualified Professionals"]
    Disclaimer --> Dashboard(["Open Blood Donor Dashboard"])
```
