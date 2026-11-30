# Moon Sign Astro – customer mobile app (front end)

Cross-platform Android + iOS app built with **Expo (SDK 58) / React Native + Expo Router + TypeScript**.
Built from *Use Case Document V2* (customer journey, UC-01 to UC-10). All backend data is mocked in `src/lib/`.

## Run it
```bash
npm install
npx expo start          # scan the QR with Expo Go (Android / iOS), or press a / i for emulators
npx expo start --web    # quick look in a browser
npm run typecheck
```
Store builds: `npx eas-cli@latest build -p android` / `-p ios` (needs an Expo account; iOS needs an Apple developer account).

Tip: on the first screen, **"Explore with demo account"** loads a family with history, bookings, wallet and reports.
The normal path (phone → OTP `123456` → profile) starts empty with ₹0 so you can see the recharge-before-booking rule.

## Hosting

### Web build on Cloudflare Pages (free)
1. Sign in at <https://dash.cloudflare.com> (free account).
2. Workers & Pages → Create → **Pages** → Connect to Git → pick `frontend-customer`.
3. Framework preset: *None*. Build command: `npm run build:web`. Build output directory: `dist`.
4. Save and deploy. You get `https://<project>.pages.dev`; every push to `main` redeploys.

`public/_redirects` sends every path to `index.html`, so links like `/wallet` work after a refresh.
To check locally: `npm run build:web && npx serve -s dist`.

### Android / iOS builds with Expo EAS (free plan)
```bash
npx eas-cli@latest login            # free Expo account
npx eas-cli@latest build:configure  # links the project (first time)
npx eas-cli@latest build -p android --profile preview   # installable .apk to share for testing
```
`eas.json` has `preview` (internal .apk) and `production` (store build) profiles. iOS builds and
App Store/Play Store publishing need an Apple Developer ($99/year) / Google Play ($25 once) account.

Note: the app still uses the built-in demo data (`src/lib/data.ts`); connecting it to the hosted
backend is a separate step.

## Screens → use cases
| Screen | File | Use case |
|---|---|---|
| Language, phone, OTP (30s resend, 3 attempts), first profile + recording consent | `src/app/onboarding/*` | UC-01, UC-05 consent |
| Home: daily (moon sign) + weekly horoscope, wallet, next booking, last session, Personal Day | `src/app/(tabs)/index.tsx` | UC-10 |
| Consult tab: slab pricing, upcoming, "consult again" | `src/app/(tabs)/consult.tsx` | UC-03, UC-04 |
| Booking wizard: profile (inline add, 1/day/profile), chat/voice + slabs, 20-min wallet check, age-based categories + common questions + voice-to-text box, 24h slots (greyed when full, current block within first 20 min), confirm | `src/app/booking/new.tsx` | UC-03, UC-04 |
| Booking detail, reschedule rules (first free ≥30 min before; again only ≥12 h before), no-show | `src/app/booking/*` | UC-07, UC-08 |
| Live session: pre-read screen, server timer, slab warnings, 20-min auto end, chat with phone/payment blocking, voice call UI, reconnect, summary + rating | `src/app/session/[id].tsx` | UC-05, UC-06, UC-23 |
| Live tarot: readers online, male/female preference, waiting room with position/ETA, leave → daily reminder | `src/app/(tabs)/tarot.tsx` | UC-06, UC-21 |
| Reports: one-time + monthly, order for a profile, status, read/download | `src/app/(tabs)/reports.tsx`, `src/app/reports/*` | UC-09 |
| Wallet + add money (min top-up, success / failure / delayed-confirmation) | `src/app/wallet/*` | UC-02 |
| Profiles, per-profile history with transcripts and remedies, support tickets, notifications, numerology | `src/app/profiles`, `history`, `support`, `notifications.tsx`, `numerology.tsx` | UC-01, UC-10 |

Prices, minimums, no-show charge and reschedule cut-offs live in `src/lib/data.ts` (admin-controlled values in the real system).

## Not in this app (by design or pending)
- Practitioner and admin screens (UC-20 – UC-34): the document has practitioners working in the browser and admin on the website.
- Real backend, SMS OTP, payment gateway, chat/voice transport, push notifications, speech-to-text: mocked; "Demo:" buttons simulate events.
- Wallet withdrawal / debit note: still "to be confirmed" in the document, so not shown.
