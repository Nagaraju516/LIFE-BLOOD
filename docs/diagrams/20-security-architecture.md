# 20 — Security & Privacy Architecture Diagram

```mermaid
flowchart TB
    subgraph Transport["1. Perimeter & Transport"]
        HTTPS["TLS / HTTPS + Security Headers (CSP, X-Content-Type-Options, X-Frame-Options)"]
        CORS["Strict CORS Allowed Origins"]
        RL["Sliding-Window API Rate Limiter (Auth & Public SOS Endpoints)"]
    end

    subgraph AppSec["2. Application Security"]
        JWT["Stateless JWT Validation + Revocable Session Registry"]
        RBAC["8-Role RBAC (@PreAuthorize Across Donor/Seeker/Hospital/Bank/Volunteer/NGO/Admin/SuperAdmin)"]
        Val["Jakarta Bean Validation + XSS Input Sanitization + Parameterized JPA (SQLi Prevention)"]
        DocGuard["Authorized Document Download Guard (No Public Medical File URLs)"]
    end

    subgraph DataPriv["3. Privacy & Auditability"]
        Hash["BCrypt Password Hashing + Ephemeral Hashed OTPs (Auto-Purged)"]
        Mask["Phone/Email Masking on Unauthenticated & Public Views"]
        Consent["Granular Consent & Privacy Controls + Account Deletion Workflow"]
        Audit["Append-Only Immutable Audit Logs (Admin Cannot Erase History)"]
    end

    Transport --> AppSec --> DataPriv
```
