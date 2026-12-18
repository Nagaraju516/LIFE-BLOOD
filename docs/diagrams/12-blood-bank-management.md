# 12 — Blood Bank Management Diagram

```mermaid
flowchart LR
    subgraph Reg["Registration & Verification"]
        BBReg["Blood Bank Registration + License Document"] --> AdminVerify["Admin License Verification"]
    end

    subgraph Inv["Inventory & Traceability"]
        AddUnit["Register Blood Unit (Group, Component, Bag ID, QR/Barcode, Expiry)"]
        TempLog["Cold-Chain Temperature Monitoring Logs"]
        TempAlert["Alert If Temperature Out of Range (2C-6C / Component Spec)"]
        ExpiryCheck["Expiry & Low-Stock Alert Engine"]
        Reserve["Reserve Unit for Verified Hospital Request"]
        Transfer["Inter-Blood-Bank Stock Transfer Record"]
        Recall["Blood Recall Tracking & Traceability Audit"]
    end

    AdminVerify -->|VERIFIED| AddUnit
    AddUnit --> TempLog
    TempLog --> TempAlert
    AddUnit --> ExpiryCheck
    AddUnit --> Reserve
    AddUnit --> Transfer
    AddUnit --> Recall
    Reserve --> PublicStock["Confirm Available Stock Timestamp (Never Unverified Claims)"]
```
