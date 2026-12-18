# 10 — Night Availability Flowchart (11:00 PM – 7:00 AM)

```mermaid
flowchart TD
    Start([Night Emergency Match Check]) --> ConvertTZ["Convert Current Instant to Donor's Configured Timezone (e.g. Asia/Kolkata)"]
    ConvertTZ --> CheckOptIn{"Donor Night Availability Enabled?"}
    CheckOptIn -->|No| SkipNight["Do Not Send Night Emergency Alert"]
    CheckOptIn -->|Yes| CheckCalendar{"Date Marked Unavailable in Donor Calendar?"}
    CheckCalendar -->|Yes| SkipNight
    CheckCalendar -->|No| ReadWindow["Read Custom or Default Window (Default: 23:00 to 07:00)"]

    ReadWindow --> CrossMid{"Does startTime > endTime? (Midnight Crossing)"}
    CrossMid -->|Yes: e.g. 23:00 to 07:00| CheckCross["Active If localTime >= startTime OR localTime <= endTime"]
    CrossMid -->|No: e.g. 00:00 to 05:00| CheckSame["Active If localTime >= startTime AND localTime <= endTime"]

    CheckCross -->|True| Notify["Eligible for Night Emergency Coordination Notification"]
    CheckSame -->|True| Notify
    CheckCross -->|False| SkipNight
    CheckSame -->|False| SkipNight

    Notify --> Disclaimer["Disclaimer: Availability Does Not Imply Medical Eligibility; Non-Night Donors Are Not Blocked Outside 11 PM-7 AM"]
```
