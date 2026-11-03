# LocalLens Mobile App

Expo SDK 58 + React Native mobile application for discovering authentic local experiences.

## Architecture

Expo Router with file-based routing:

```
mobile/
├── src/
│   ├── app/             # Expo Router screens (file-based routes)
│   │   ├── auth/        # Auth screens (login, signup)
│   │   ├── experience/[id].tsx   # Experience detail
│   │   ├── book/[id].tsx         # Booking request
│   │   ├── host/           # Insider screens
│   │   ├── admin/          # Admin screens
│   │   ├── discover.tsx    # Tourist home
│   │   ├── saved.tsx       # Favourites
│   │   ├── itinerary.tsx   # Trip plans
│   │   ├── bookings.tsx    # Booking history
│   │   ├── profile.tsx     # User profile
│   │   ├── index.tsx       # Role-based redirect
│   │   └── _layout.tsx     # Root layout (AuthProvider)
│   ├── components/      # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Chip.tsx
│   │   ├── ExperienceCard.tsx
│   │   ├── ErrorMessage.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Input.tsx
│   │   ├── Loading.tsx
│   │   └── Card.tsx
│   ├── context/         # React context providers
│   │   └── AuthContext.tsx
│   ├── config/          # App configuration
│   │   └── api.ts
│   ├── constants/       # Design tokens
│   │   └── theme.ts
│   ├── services/        # API service layer
│   │   ├── api.ts            # Axios client
│   │   ├── authService.ts
│   │   ├── experienceService.ts
│   │   ├── bookingService.ts
│   │   ├── favouriteService.ts
│   │   ├── itineraryService.ts
│   │   └── reportService.ts
│   ├── utils/           # Utilities
│   │   └── tokenStorage.ts
│   └── App.tsx
├── package.json
├── app.json
└── tsconfig.json
```

## Routes

| Route | Description | Access |
|-------|-------------|--------|
| `/` | Redirect based on role | All |
| `/login` | Sign in | Public |
| `/signup` | Register account | Public |
| `/discover` | Browse experiences | Tourist |
| `/experience/:id` | Experience detail | Public |
| `/book/:id` | Booking request | Tourist |
| `/saved` | Saved experiences | Tourist |
| `/itinerary` | Trip plans | Tourist |
| `/bookings` | Booking history | Tourist |
| `/profile` | User profile | Authenticated |
| `/host/dashboard` | Host dashboard | Insider |
| `/host/experiences` | Manage listings | Insider |
| `/host/experiences/new` | Create listing | Insider |
| `/host/bookings` | Booking requests | Insider |
| `/admin/moderation` | Content moderation | Admin |

## Design System

Warm editorial travel aesthetic with:
- **Primary**: Deep forest green (#2D5A3E)
- **Secondary**: Teal accent (#0F7B6C)
- **Background**: Warm off-white (#FAF7F2)
- **Surface**: White (#FFFFFF)

8-point spacing scale, reusable components (Button, Input, Card, Chip, ExperienceCard), loading/error/empty states on all data screens.

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `EXPO_PUBLIC_API_BASE_URL` | Backend API URL | `http://localhost:5000/api/v1` |

## Installation & Running

```bash
# Install dependencies
npm install

# Start development server
npx expo start

# Run on Android
npx expo start --android

# Run on web
npx expo start --web

# Typecheck
npx tsc --noEmit

# Lint
npx expo lint
```

## Demo Accounts

Use the credentials seeded by the backend:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@locallens.demo | Admin123! |
| Insider | maria@locallens.demo | Host123! |
| Tourist | alex@locallens.demo | Tourist123! |

## Notes

- `expo-secure-store` is used for token storage (requires development build for native)
- Falls back to `localStorage` on web
- API base URL defaults to `http://localhost:5000/api/v1`
- For physical device testing, use your computer's LAN IP instead of localhost
