# MOVIRA – Folk Dance Learning Mobile App

**Tagline:** *Discover. Learn. Celebrate Folk Dance.*

Complete React Native + Expo (SDK 58) + TypeScript Android application and Node.js + Express + MongoDB backend for discovering, learning, and celebrating folk dances from India and around the world.

## Repository Structure
- movira/ — Mobile application (all 12 screens, YouTube IFrame Player API tutorials for every dance, offline AsyncStorage cache, light/dark themes, EN/HI/ES languages, cultural artwork, and EAS config).
- movira-backend/ — Node.js + Express + Mongoose REST API (authentication, dances, lessons, gallery, favourites, quiz, and YouTube Data API / live search caching).

## Quick Start

### Backend (movira-backend/)
`powershell
cd movira-backend
npm install
npm start
npm test
`

### Mobile App (movira/)
`powershell
cd movira
npm install
npx tsc --noEmit
npx expo start
`

## Android Release APK (1.0.1, com.movira.folkdance)
- Download MOVIRA-updated.apk (82.63 MB) from the **Releases** page of this repository: https://github.com/monisha20070711-arch/mobile-app/releases/tag/v1.0.1
