# 04 — Easy Mode (Zero Reading Mode) Navigation Diagram

```mermaid
stateDiagram-v2
    [*] --> LanguageAndMode: First Launch / Header Switch
    LanguageAndMode --> EasyHome: Select Easy Mode (Zero Reading)

    state EasyHome {
        [*] --> BigActionCards
        BigActionCards: Red Drop = I NEED BLOOD
        BigActionCards: Green Heart = I WANT TO DONATE
        BigActionCards: Hospital = FIND HOSPITAL
        BigActionCards: Mic = SPEAK TO APP
        BigActionCards: Help = I NEED HELP / VOLUNTEER
        BigActionCards: Always-Visible Red SOS Bar
    }

    EasyHome --> StepNeedBlood: Tap Red Drop (Plays Audio Explanation)
    EasyHome --> StepDonate: Tap Green Heart (Plays Audio Explanation)
    EasyHome --> EasyHospitalList: Tap Hospital Icon
    EasyHome --> VoiceGuideModal: Tap Microphone (or Touch Fallback)
    EasyHome --> EasyHelpAndFeedback: Tap Help Icon
    EasyHome --> EmergencySOSGuard: Tap Red SOS

    state StepNeedBlood {
        [*] --> PickBloodGroupIcons: Large Picture Blood Group Tiles
        PickBloodGroupIcons --> PickUrgencyYesNo: Simple Yes/No Emergency Question
        PickUrgencyYesNo --> AudioConfirmSubmit: Read Back + Audio Confirm
    }

    StepNeedBlood --> EasyHome: Back / Home Always Available
    StepDonate --> EasyHome: Back / Home Always Available
    EasyHospitalList --> EasyHome: Back / Home Always Available
    EasyHelpAndFeedback --> EasyHome: Back / Home Always Available
    EmergencySOSGuard --> EasyHome: Cancel / Return Home
```
