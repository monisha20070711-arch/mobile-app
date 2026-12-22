# MOVIRA – Folk Dance Learning Mobile App

**Tagline:** *Discover. Learn. Celebrate Folk Dance.*

## Project Folders
- `movira/` — React Native + Expo + TypeScript Android mobile application (all 12 screens, offline AsyncStorage persistence, light/dark themes, EN/HI/ES localization, cultural artwork, and EAS Build config).
- `movira-backend/` — Node.js + Express + MongoDB (Mongoose) REST API with JWT authentication, 9 collections, seed data, and automatic in-memory fallback when MongoDB is not running locally.

## Running the Backend (`movira-backend/`)
```bash
cd movira-backend
npm install
# Optional: create .env with MONGODB_URI and JWT_SECRET (see .env.example)
npm start
npm test
```

## Running the Mobile App (`movira/`)
```bash
cd movira
npm install
npx expo start
# Press 'a' for Android emulator or scan the QR code in Expo Go
```

## Building an Android APK with Expo EAS Build
```bash
cd movira
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```
- `eas.json` configures `preview` and `production` profiles with `"buildType": "apk"`.
- `app.json` configures `"name": "MOVIRA"`, `"package": "com.movira.folkdance"`, app icon, splash screen, `expo-video`, and Android permissions (`INTERNET`, `ACCESS_NETWORK_STATE`).
