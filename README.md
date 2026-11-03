# LocalLens

**LocalLens** — Authentic local experiences beyond major attractions.

A travel discovery platform that connects travelers with knowledgeable local insiders who reveal hidden gems, authentic cultural experiences, unique neighbourhoods, and unforgettable adventures.

## Project Structure

```
averra/
├── Backend/          # Node.js + Express + MongoDB REST API
├── Frontend/         # Expo SDK 58 + React Native mobile app
└── README.md
```

## Backend

**Tech stack:** Node.js, Express.js, MongoDB/Mongoose, JWT, bcrypt

- MVC architecture with service layer
- REST API at `/api/v1`
- Role-based access control (tourist, insider, admin)
- Input validation, rate limiting, security headers
- Demo data seed script

See [`Backend/README.md`](Backend/README.md) for full API documentation.

## Frontend

**Tech stack:** Expo SDK 58, React Native, Expo Router, TypeScript

- File-based routing with Expo Router
- Role-based navigation (tourist, insider, admin)
- Secure token storage (expo-secure-store)
- Warm editorial travel design system
- All screens with loading, error, empty, and success states

See [`Frontend/README.md`](Frontend/README.md) for full documentation.

## Quick Start

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- Expo CLI (`npm install -g expo-cli`)

### Backend

```bash
cd Backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm run dev        # Start server
npm run seed       # Seed demo data
```

Server runs on `http://localhost:5000`.

### Frontend

```bash
cd Frontend
npm install
EXPO_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1 npx expo start
```

## Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@locallens.demo | Admin123! |
| Insider | maria@locallens.demo | Host123! |
| Tourist | alex@locallens.demo | Tourist123! |

## MVP Scope

**Included:**
- Tourist registration/login and profile management
- Experience discovery with search, filters, and categories
- Experience detail with host information
- Favourites (save/unsave)
- Itinerary creation and management
- Booking requests (submit, track, accept/reject)
- Insider experience listing management (CRUD)
- Insider booking request management
- Admin moderation (approve/reject/deactivate)
- User reporting

**Deferred (future roadmap):**
- Payments and payouts
- Real-time chat and push notifications
- Live maps and GPS navigation
- AI-powered recommendations
- Identity verification
- Reviews and ratings
