# LIFE BLOOD — Core Charter & Non-Negotiable Policies

> **"One Drop Can Save a Life"**  
> **NO MONEY – ONLY HUMANITY. BLOOD DONATION IS VOLUNTARY.**

## 1. Zero Money Policy (Mandatory)
LIFE BLOOD is a 100% free, non-commercial, voluntary blood donation and emergency coordination platform.
The following are **strictly prohibited** across code, database schemas, UI, and integrations:
- Payment gateways, UPI, wallets, or financial APIs
- Paid memberships, subscriptions, or commissions
- Fundraising or financial donation flows
- Buying or selling blood or blood components

## 2. Zero Mandatory API Keys Policy
Core features of LIFE BLOOD run locally with **zero paid or mandatory third-party API keys**:
- Open-source OpenStreetMap-compatible mapping (`leaflet`)
- Browser-native Web Speech API (`SpeechSynthesis` & `SpeechRecognition`) with full touch/keyboard fallbacks
- Self-hosted relational database (MySQL 8 in production; H2 MySQL-mode fallback for zero-setup local dev)
- Local file storage for development (`./uploads`)
- Local console/in-app notification simulation clearly labeled as local dev simulation

## 3. Accessibility & Zero Reading Mode Priority
- Dedicated **Language Selection Screen** as the very first screen (12 Indian languages + extensible JSON bundles + RTL Urdu).
- **Easy Mode (Zero Reading Mode)** with oversized picture cards, audio guidance, slow speech playback, repeat button, yes/no steps, and always-visible SOS.
- Never assume microphone access; always provide full touch/keyboard equivalents.

## 4. Medical & Emergency Integrity
- Never auto-declare medical eligibility to donate — qualified professionals decide eligibility.
- Smart Donor Matching is strictly a **coordination assistant**, never a medical compatibility authority.
- Never display fabricated donor locations, fake blood bank stock, or unconfirmed ambulance/hospital responses.
- Never count a blood request as completed merely because a donor accepted; require verified completion workflow.
- Emergency SOS without login protects private personal details and requires confirmation to prevent accidental triggers.
