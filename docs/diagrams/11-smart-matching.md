# 11 — Smart Donor Matching Flowchart

```mermaid
flowchart TD
    Req([Verified Blood Request: Group, Rh, Component, Location, Priority]) --> FilterConsent["1. Filter Donors: Active + Explicit Consent + Not Temporarily Unavailable + Not Blocked"]
    FilterConsent --> FilterGroup["2. Filter Compatible ABO / Rh Group & Component Readiness"]
    FilterGroup --> FilterTime["3. Evaluate Day/Night Availability Window in Donor Timezone"]
    FilterTime --> Score["4. Score Candidates: Exact Match > Compatible Match, Verified Donor Bonus, Distance Proximity, Priority Weight"]
    Score --> Rank["5. Produce Ranked Suggestion List + Backup Suggestions"]
    Rank --> Disclaimer["Show Mandatory Banner: Coordination Assistant Only — Final Compatibility & Transfusion Decisions Belong to Qualified Medical Staff & Blood Banks"]
    Disclaimer --> Notify["Dispatch Notifications & Track Match Status (SUGGESTED -> NOTIFIED -> ACCEPTED / DECLINED)"]
    Notify --> Alt{"Insufficient Responses?"}
    Alt -->|Yes| Expand["Expand Radius + Surface Verified Blood Banks With Confirmed Stock"]
    Alt -->|No| Handoff["Hand Off Accepted Donor to Hospital Verification Workflow"]
```
