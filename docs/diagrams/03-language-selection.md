# 03 — Language Selection Flowchart

```mermaid
flowchart TD
    Open([App Launch]) --> CheckPref{"Saved Language Preference Exists?"}
    CheckPref -->|No| ShowFirst["Render Dedicated Language Selection Screen FIRST"]
    CheckPref -->|Yes| LoadSaved["Load Saved Locale (Allow Instant Switch Anytime)"]

    ShowFirst --> Grid["12 Native-Script Cards: తెలుగు, English, हिन्दी, தமிழ், ಕನ್ನಡ, മലയാളം, বাংলা, मराठी, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, اردو"]
    Grid --> Speaker["Tap Speaker Icon -> Play Native Pronunciation via TTS / Audio Cue"]
    Speaker --> Preview["Preview Greeting + Sample Easy Mode Prompt in Selected Language"]
    Preview --> SelectLang["User Confirms Language"]

    SelectLang --> ApplyFont["Load Language-Specific Font Family"]
    ApplyFont --> CheckRTL{"Is Language Urdu (ur)?"}
    CheckRTL -->|Yes| SetRTL["Set document.dir = 'rtl' & Mirror Layout"]
    CheckRTL -->|No| SetLTR["Set document.dir = 'ltr'"]

    SetRTL --> LocaleFmt["Configure Localized Dates, Numbers & Voice Lang Code"]
    SetLTR --> LocaleFmt
    LocaleFmt --> Persist["Save in localStorage + User Profile (if logged in) + Cache Offline"]
    Persist --> LiveUpdate["Immediate UI & Voice Re-render Without Logout"]
```
