# 05 — Voice Assistant Sequence & Confirmation Flowchart

```mermaid
sequenceDiagram
    actor User
    participant UI as Easy / Normal UI
    participant VA as Voice Assistant Engine
    participant Speech as Browser Web Speech (TTS/STT)
    participant API as Spring Boot Backend

    User->>UI: Tap Microphone / "Speak to App"
    UI->>VA: Open Voice Session (Selected Language e.g. te-IN)
    VA->>Speech: Check Microphone & SpeechRecognition Support
    alt Mic / Speech API Unavailable
        Speech-->>VA: Not Supported / Permission Denied
        VA-->>UI: Show Visual Touch & Keyboard Alternative + Audio Explanation
    else Speech Supported
        VA->>Speech: Speak Prompt ("మీకు ఏ బ్లడ్ గ్రూప్ కావాలి?") [Normal or Slow Rate]
        User-->>Speech: Speaks ("O పాజిటివ్")
        Speech-->>VA: Transcript ("O పాజిటివ్", confidence)
        VA->>VA: Parse Intent & Entity (Blood Group = O+)
        VA->>Speech: Mandatory Confirmation Read-Back ("మీరు O Positive బ్లడ్ అడుగుతున్నారా?")
        VA-->>UI: Show Large YES / NO Touch Buttons Alongside Voice Listen
        User-->>UI: Confirms YES (Voice "అవును" or Tap Green Check)
        VA->>API: Submit Verified Payload Only After Explicit Confirmation
        API-->>VA: Request Created / Search Results
        VA->>Speech: Speak Clear Confirmation & Next Step Audio
    end
```
