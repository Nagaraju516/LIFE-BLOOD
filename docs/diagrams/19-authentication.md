# 19 — Authentication & Session Management Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant Client as React Frontend
    participant Filter as RateLimit & JWT Filter
    participant Auth as AuthService + BCrypt
    participant DB as MySQL (users, sessions, devices, audit_logs)

    User->>Client: Select Language + Mode -> Enter Credentials (or Voice-Assisted Input)
    Client->>Filter: POST /api/v1/auth/login
    Filter->>Auth: Check Login Attempt Lockout / Rate Limit
    alt Too Many Failed Attempts
        Auth-->>Client: 429 / 423 Locked + Suspicious Login Alert Logged
    else Allowed
        Auth->>DB: Load User & Verify BCrypt Hash
        alt Invalid Credentials
            Auth->>DB: Increment Failed Count + Append Audit Log
            Auth-->>Client: 401 Unauthorized (Localized Error + Optional Voice Explanation)
        else Valid Credentials
            Auth->>DB: Record Device + Active Session + Reset Failures
            Auth-->>Client: Short-Lived JWT Access Token + Refresh Token + User Preferences
        end
    end
```
