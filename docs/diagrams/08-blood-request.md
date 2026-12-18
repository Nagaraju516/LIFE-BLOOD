# 08 — Blood Request Lifecycle Flowchart

```mermaid
flowchart TD
    Start([Create Blood Request]) --> Input["Select Blood Group, Rh, Component (Whole Blood / PRBC / Platelets / Plasma), Units, Priority, Hospital"]
    Input --> DupCheck{"Duplicate Active Request Detected?"}
    DupCheck -->|Yes| WarnDup["Warn User & Offer Link to Existing Request"]
    WarnDup -->|Proceed Anyway| DocUpload
    DupCheck -->|No| DocUpload["Attach Prescription / Medical Documents (Optional in SOS, Required for Standard Verification)"]

    DocUpload --> Submit["Persist Request (Status: PENDING_VERIFICATION) + Generate QR Token"]
    Submit --> HospReview{"Hospital Verification"}
    HospReview -->|Rejected / Invalid| ClosedRejected(["CLOSED_REJECTED"])
    HospReview -->|Verified & Approved| Verified["Status: VERIFIED_SEARCHING -> Trigger Smart Donor Matching"]

    Verified --> DonorMatch["Notify Opted-In Compatible Donors (Respecting Night Window)"]
    DonorMatch --> DonorResp{"Donor Response"}
    DonorResp -->|Accepted| Coord["Status: DONOR_RESPONDED (Do NOT Count as Completed Donation Yet)"]
    DonorResp -->|Declined / Timeout| Escalate["Suggest Backup Donors & Nearby Blood Banks"]

    Coord --> CrossMatch["Hospital / Licensed Blood Bank Performs Cross-Match & Compatibility Check"]
    CrossMatch --> Transfusion["Hospital Records Verified Transfusion Completion"]
    Transfusion --> Completed(["Status: COMPLETED_VERIFIED -> Counted in Impact Report"])

    Submit -.->|User Cancels| Cancelled(["CANCELLED"])
    Verified -.->|Past Required Date| Expired(["EXPIRED"])
```
