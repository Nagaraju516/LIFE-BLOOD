# 25 — Testing & QA Workflow Diagram

```mermaid
flowchart TD
    Code(["Code / Feature Branch"]) --> UnitBE["Backend Unit Tests (JUnit 5 + Mockito): Auth, Night Midnight-Boundary, Matching, Duplicate Detection"]
    Code --> IntBE["Backend Integration Tests (Spring Boot Test + MockMvc + H2/Flyway): SOS Without Login, RBAC, Verification, Audit Immutability"]
    Code --> UnitFE["Frontend Component Tests (Vitest + Testing Library): 12 Languages, RTL Urdu, Easy Mode, Voice Confirm, Offline Sync"]
    Code --> E2E["Playwright E2E + Accessibility Audit: Mobile/Desktop Layout, ARIA Landmarks, Zero-Money Check"]

    UnitBE --> Gate{"All 30 Mandatory Test Cases Passing?"}
    IntBE --> Gate
    UnitFE --> Gate
    E2E --> Gate

    Gate -->|No| Fix["Fix Bugs & Re-Run Affected Suites"]
    Fix --> Gate
    Gate -->|Yes| Report["Generate Verified TEST_REPORT.md & FINAL_QUALITY_REPORT.md (Score > 7.0/10)"]
```
