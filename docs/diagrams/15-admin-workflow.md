# 15 — Admin & Super Admin Workflow Diagram

```mermaid
flowchart TD
    AdminLogin([Admin / Moderator / Super Admin Login]) --> RBAC{"Role Permission Level"}

    RBAC -->|MODERATOR| ModTasks["Review Feedback, Complaints, & Awareness Content"]
    RBAC -->|ADMIN| AdminTasks["Verify Hospitals, Blood Banks, NGOs + Monitor Emergencies + Manage Users/Translations"]
    RBAC -->|SUPER_ADMIN| SuperTasks["Manage Admin/Moderator Access + System Health + Security Alerts + Full Governance"]

    ModTasks --> AuditAppend
    AdminTasks --> AuditAppend
    SuperTasks --> AuditAppend

    AuditAppend["Append Immutable Entry to audit_logs (Insert-Only Service; No Delete/Modify Endpoints)"]
```
