<div align="center">

# AVERRA

### *Discover Beyond the Ordinary*

A full-stack travel discovery mobile platform connecting travelers with local insiders, hidden gems, curated pocket guidebooks, and authentic cultural experiences.

![Expo](https://img.shields.io/badge/Expo-SDK%2058-123524?style=for-the-badge&logo=expo&logoColor=EFE3C2)
![React Native](https://img.shields.io/badge/React%20Native-0.88-3E7B27?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-123524?style=for-the-badge&logo=typescript&logoColor=EFE3C2)
![Node.js](https://img.shields.io/badge/Express-5.1-3E7B27?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2B%202dsphere-85A947?style=for-the-badge&logo=mongodb&logoColor=white)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Design System](#design-system)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Seeding the Data Pack](#seeding-the-data-pack)
- [Building an Android APK (EAS)](#building-an-android-apk-eas)
- [Demo Accounts](#demo-accounts)
- [API Overview](#api-overview)

---

## Overview

**AVERRA** is built with an **Expo Router + React Native (TypeScript)** mobile client and a **Node.js + Express 5 + MongoDB + Socket.IO** REST & real-time backend. It supports three user roles (**Tourist**, **Local Insider**, and **Admin**) with JWT access/refresh token rotation, geospatial discovery (`2dsphere`), media uploads (Cloudinary with local static fallback), and curated destination guidebooks.

---

## Features

### Traveler Experience
- **Animated Splash & Auth Flow** — Deep Forest branded splash screen with silent session restoration, inline-validated Login, and multi-field Sign Up (username availability, password strength, country selector, Tourist/Local Insider role toggle).
- **Country-Filtered Home (`Discover`)** — Persistent bottom-sheet `CountryPickerSheet` (137 countries), auto-advancing vertical promo carousel with Sponsored badges, **Hidden Gems**, transparently ranked **Popular Destinations**, and paginated **All Travel Locations** feed.
- **Geospatial Explore** — Live GPS nearby discovery (`$near` / `2dsphere`) with distance badges (`km`), hidden gem highlights, debounced search across posts and users, recent searches, and graceful permission-denied fallback.
- **Create & Share Places** — Multi-photo upload (up to 10 images via camera or gallery), interactive map pin picker, current-location autofill, category & hashtag chips, Hidden Gem toggle, privacy controls, and draft saving.
- **Rich Post & Place Details** — Swipeable photo gallery, optimistic Follow/Following toggle with spring animation & haptics, Like & Save-to-Collection sheets, **Pocket Insider Guidebook** accordion, privacy-aware Map preview, and paginated 1–5 star reviews.
- **Collections & Profiles** — Create, rename, and delete custom collections, browse 3-column saved grids, edit profile & avatar, and inspect Followers / Following lists with search.
- **Real-Time Messaging & Notifications** — Socket.IO powered conversations and notifications.

### Local Insider & Admin Tools
- **Local Insider** — Manage hosted experiences, incoming booking requests, and profile verification status.
- **Admin** — Review pending locations/experiences/verifications and handle moderation & user reports.

---

## Design System

AVERRA uses a centralized theme token system (`Frontend/src/constants/theme.ts`) built around an editorial nature palette:

| Token | Hex | Usage |
|---|---|---|
| **Deep Forest** | `#123524` | Primary headers, splash background, primary text |
| **Forest Green** | `#3E7B27` | Primary buttons, active tab/follow states |
| **Sage Green** | `#85A947` | Accents, category chips, hidden gem highlights |
| **Warm Cream** | `#EFE3C2` | App background, logo containers, text on dark |
| **Surface / Muted** | `#FFFFFF` / `#F6F0E1` | Cards, bottom sheets, secondary surfaces |

---

## Tech Stack

- **Frontend (`Frontend/`)**: Expo SDK 58, React Native 0.88, Expo Router, TypeScript, React Navigation, `expo-image`, `expo-location`, `expo-image-picker`, `expo-secure-store`, `react-native-maps`, `react-native-reanimated`, `react-native-gesture-handler`, `socket.io-client`, Axios, Feather Icons.
- **Backend (`Backend/`)**: Node.js (ESM), Express 5, MongoDB & Mongoose 8 (`2dsphere` geospatial indexes), JWT + bcryptjs, Socket.IO, Multer + Cloudinary (with automatic `/uploads` local disk fallback), Helmet, CORS, Morgan, `express-rate-limit`, `express-validator`.
- **Dataset (`data_pack/`)**: 1,124 global destinations, 1,050 experiences, 1,000 GeoNames-backed locations, 24 pocket guidebooks, 1,200 reviews, categories, FAQs, and policies.

---

## Project Structure

```text
averra/
├── Backend/
│   ├── server.js                    # Express + Socket.IO entry point
│   └── src/
│       ├── app.js                   # Middleware, rate limiters, /uploads static, /api/v1
│       ├── config/                  # MongoDB & Cloudinary/local-upload configuration
│       ├── controllers/             # Auth, Posts, Destinations, Locations, Guidebooks, etc.
│       ├── middlewares/             # JWT auth, validation, error handling
│       ├── models/                  # Mongoose schemas + 2dsphere & text indexes
│       ├── routes/                  # Modular /api/v1 route definitions
│       ├── scripts/                 # seedFromDataPack.js idempotent seeder
│       └── services/                # Business logic layer
├── Frontend/
│   ├── app.json                     # Expo & Android package config
│   ├── eas.json                     # EAS Build profiles (preview APK & production)
│   └── src/
│       ├── app/                     # Expo Router screens (discover, explore, create, post/[id], location/[id], ...)
│       ├── components/              # Shared UI kit (AppButton, PostCard, BottomSheet, GuidebookSection, ...)
│       ├── constants/               # Centralized theme tokens (colors, typography, spacing, shadows)
│       ├── context/                 # AuthContext
│       ├── hooks/                   # Custom hooks (useSelectedCountry, etc.)
│       └── services/                # Typed Axios API clients
├── data_pack/                       # Verified destinations, experiences, locations, guidebooks, FAQs & policies
└── README.md
```

---

## Quick Start

### Prerequisites
- **Node.js** v18+
- **MongoDB** (Atlas or local instance)
- **Expo Go** or Android Emulator / iOS Simulator

### 1. Backend Setup

```bash
cd Backend
npm install
cp .env.example .env
```

Update `Backend/.env` with your configuration:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
CLOUDINARY_CLOUD_NAME=optional_cloudinary_cloud_name
CLOUDINARY_API_KEY=optional_cloudinary_key
CLOUDINARY_API_SECRET=optional_cloudinary_secret
```
> **Note:** If Cloudinary credentials are not configured, uploaded media automatically falls back to local storage served from `/uploads`.

Start the backend server:
```bash
npm run dev     # Development (nodemon)
# or
npm start       # Production
```
The API will be available at `http://localhost:5000/api/v1` (health check: `GET /api/v1/health`).

### 2. Frontend Setup

```bash
cd Frontend
npm install
npx expo start
```

To point the mobile app to a specific backend URL (e.g. your LAN IP or deployed server):
```bash
EXPO_PUBLIC_API_BASE_URL=http://<YOUR_LOCAL_IP>:5000/api/v1 npx expo start
```

---

## Seeding the Data Pack

To populate MongoDB with the destinations, travel posts, hidden gems, and insider avatars from `data_pack/` (idempotent — preserves any existing user data):

```bash
node Backend/src/scripts/seedFromDataPack.js
```

---

## Building an Android APK (EAS)

`Frontend/app.json` and `Frontend/eas.json` are pre-configured for Android APK builds:

```bash
cd Frontend
npx eas-cli login
npx eas-cli build -p android --profile preview
```

Set `EXPO_PUBLIC_API_BASE_URL` in your EAS environment/secrets to your deployed backend URL before building for real-device distribution.

---

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@averra.com` | `Admin123!` |
| **Local Insider** | `aarav@averra.com` | `Host123!` |
| **Tourist** | `tourist@averra.com` | `Tourist123!` |

---

## API Overview

All endpoints are mounted under `/api/v1`:

- **Auth & Sessions:** `POST /auth/register/tourist`, `POST /auth/register/insider`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
- **Discovery & Places:** `GET /destinations/countries`, `GET /destinations/featured`, `GET /destinations`, `GET /locations/:id`, `GET /guidebooks`
- **Posts & Geospatial:** `GET /posts`, `POST /posts`, `GET /posts/nearby`, `GET /posts/search`, `GET /posts/:id`, `POST /posts/:id/like`
- **Reviews & Collections:** `GET /reviews/post/:postId`, `POST /reviews/post/:postId`, `GET /collections`, `POST /collections`, `POST /collections/bookmark`
- **Social & Media:** `POST /follows/:userId`, `GET /follows/:userId/counts`, `GET /providers/:id`, `POST /media/image`, `POST /media/images`
- **Support & Info:** `GET /faqs`, `GET /policies`, `GET /notifications`, `GET /conversations`
