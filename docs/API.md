# LIFE BLOOD — REST & WebSocket API Documentation

Base URL (Local): `http://localhost:8080/api/v1`  
Interactive OpenAPI / Swagger UI (when backend is running): `http://localhost:8080/swagger-ui.html`  
WebSocket STOMP Endpoint: `ws://localhost:8080/ws`

## 1. Authentication & Account (`/api/v1/auth`, `/api/v1/account`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/signup` | Public | Register user (`DONOR`, `SEEKER`, `HOSPITAL`, `BLOOD_BANK`, `VOLUNTEER`, `NGO` only; admin roles blocked) with consent & language/mode preference |
| POST | `/auth/login` | Public | Authenticate with phone/email + password; enforces 5-attempt lockout & records session/device |
| POST | `/auth/logout` | Bearer | Revoke current session token |
| POST | `/auth/otp/request` | Public | Request ephemeral hashed OTP (`LOCAL_DEV_SIMULATION` in local profile) |
| POST | `/auth/otp/verify` | Public | Verify OTP and mark phone/email verified |
| POST | `/auth/password-reset` | Public | Reset password using verified OTP |
| GET | `/account/me` | Bearer | Get masked user profile, roles, and preferences |
| PUT | `/account/preferences` | Bearer | Update language, Easy/Normal mode, high contrast, dark mode, slow voice |
| PUT | `/account/profile` | Bearer | Update name, district, city, PIN, timezone |
| GET / DELETE | `/account/sessions`, `/account/sessions/{id}` | Bearer | List or revoke active sessions |
| GET | `/account/devices` | Bearer | List recognized devices |
| GET / POST | `/account/consents` | Bearer | View or update privacy/location consents |
| POST | `/account/deletion-request` | Bearer | Submit privacy account deletion request |

## 2. Emergency SOS Without Login (`/api/v1/emergency/sos`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/emergency/sos` | Public (Rate-Limited) | Create SOS emergency blood request; requires `confirmedEmergency: true`; masks contact phone |
| GET | `/emergency/sos/{trackingCode}` | Public | Track SOS status, timeline, hospital acknowledgment, and confirmed donor count |
| POST | `/emergency/sos/{trackingCode}/escalate` | Public | Increment emergency escalation level |

## 3. Blood Requests & Smart Donor Matching (`/api/v1/requests`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/requests` | Bearer | Create standard blood request (`WHOLE_BLOOD`, `PRBC`, `PLATELETS`, `PLASMA`) with duplicate detection |
| GET | `/requests/active` | Bearer | List active blood requests (masked contact phones) |
| GET | `/requests/mine` | Bearer | List requester's own requests |
| GET | `/requests/{id}/details` | Bearer | View request details, status timeline, and Smart Donor Matching suggestions |
| POST | `/requests/{id}/cancel` | Bearer | Cancel own request (or admin cancel) |
| POST | `/requests/matches/{matchId}/respond` | `ROLE_DONOR` | Donor accepts/declines coordination suggestion |

## 4. Donors & Night Availability (`/api/v1/donors`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET / PUT | `/donors/me` | Bearer | View/update blood group, availability, last donation date, 11PM–7AM night hours, consent, privacy |
| POST | `/donors/calendar` | Bearer | Set date-specific availability or night slot override |
| POST | `/donors/appointments` | Bearer | Schedule donation appointment |
| POST | `/donors/block` | Bearer | Block/report a donor |
| GET | `/donors/night-search` | Bearer | Search opted-in night donors (timezone & midnight-boundary aware) |

## 5. Family, Hospitals, Blood Banks & Public Locator
- `/api/v1/family/dashboard`, `/caregiver`, `/patients`, `/contacts`
- `/api/v1/hospitals/me`, `/register`, `/branches`, `/staff`, `/requests/{id}/clinical-status` (`ROLE_HOSPITAL`)
- `/api/v1/blood-banks/me`, `/register`, `/inventory`, `/cold-chain`, `/inventory/{bagCode}/reserve`, `/transfers`, `/recalls` (`ROLE_BLOOD_BANK`)
- `/api/v1/locator/hospitals`, `/blood-banks`, `/verified-donors-summary` (Public, verified-only)
- `/api/v1/documents`, `/documents/mine`, `/documents/{id}/download`, `/documents/{id}/verify`
- `/api/v1/community/public`, `/volunteers/profile`, `/volunteers/assist-request`, `/ngos/register`, `/community/campaigns`
- `/api/v1/disasters/public`, `/disasters`
- `/api/v1/feedback`, `/feedback/mine`, `/complaints`, `/complaints/mine`
- `/api/v1/awareness/hub`, `/awareness/helplines`, `/impact/public`, `/languages`
- `/api/v1/admin/overview`, `/users`, `/users/{id}/status`, `/users/{id}/grant-role`, `/hospitals/{id}/verify`, `/blood-banks/{id}/verify`, `/ngos/{id}/verify`, `/feedback/{id}/moderate`, `/complaints/{id}/moderate`

## 6. WebSocket STOMP Topics
- `/topic/emergency-alerts`: Real-time verified SOS emergency broadcasts
- `/topic/user-{userId}`: Targeted in-app donor match and status notifications
