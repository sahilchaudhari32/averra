# LocalLens Backend API

Node.js + Express.js + MongoDB/Mongoose REST API for the LocalLens travel discovery platform.

## Architecture

MVC (Model-View-Controller) with a service layer for business logic:

```
server/
├── src/
│   ├── config/          # Database connection
│   ├── controllers/     # Route handlers (thin)
│   ├── middleware/      # Auth, validation, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic
│   ├── validators/      # express-validator schemas
│   └── seed/            # Database seed script
├── app.js               # Express app configuration
├── server.js            # Server entry point
└── package.json
```

## Data Models

- **User** - Tourists, insiders, and admins with authentication
- **Experience** - Local experience listings (pending/approved/rejected/inactive)
- **Favourite** - User-saved experiences (unique user+experience)
- **Itinerary** - User-created trip plans with day-grouped items
- **Booking** - Tourist booking requests (pending/accepted/rejected/cancelled)
- **Report** - User-submitted reports against experiences or users

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/auth/register` | Public | Register account |
| POST | `/api/v1/auth/login` | Public | Login and get JWT |
| GET | `/api/v1/auth/me` | Authenticated | Get current user |
| POST | `/api/v1/auth/logout` | Authenticated | Logout |
| PATCH | `/api/v1/users/me` | Authenticated | Update profile |

### Experiences
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/experiences` | Public | List approved experiences (with filters) |
| GET | `/api/v1/experiences/:id` | Public | Experience details |
| POST | `/api/v1/experiences` | Insider | Create experience (pending) |
| PATCH | `/api/v1/experiences/:id` | Owner/Admin | Update experience |
| GET | `/api/v1/experiences/hosts/me/experiences` | Insider | List own experiences |

### Favourites
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/favourites` | Tourist | List saved experiences |
| POST | `/api/v1/favourites/:experienceId` | Tourist | Add favourite |
| DELETE | `/api/v1/favourites/:experienceId` | Tourist | Remove favourite |

### Itineraries
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/itineraries` | Tourist | List own itineraries |
| POST | `/api/v1/itineraries` | Tourist | Create itinerary |
| GET | `/api/v1/itineraries/:id` | Owner | Get itinerary |
| PATCH | `/api/v1/itineraries/:id` | Owner | Update itinerary |
| DELETE | `/api/v1/itineraries/:id` | Owner | Delete itinerary |

### Bookings
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/bookings` | Tourist | Create booking request |
| GET | `/api/v1/bookings/mine` | Tourist | List own bookings |
| GET | `/api/v1/bookings/host` | Insider | List bookings for own experiences |
| PATCH | `/api/v1/bookings/:id/status` | Owner/Admin | Accept/reject booking |

### Reports
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/v1/reports` | Authenticated | Submit report |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/v1/admin/experiences` | Admin | Moderation queue |
| PATCH | `/api/v1/admin/experiences/:id/moderation` | Admin | Approve/reject/deactivate |
| GET | `/api/v1/admin/users` | Admin | List users |
| GET | `/api/v1/admin/reports` | Admin | List reports |

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Express port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/averra` |
| `JWT_ACCESS_SECRET` | JWT signing secret | `long_random_secret` |
| `JWT_ACCESS_EXPIRES_IN` | Token expiry | `1h` |
| `CLIENT_ORIGIN` | CORS allowed origin | `*` |

## Installation & Running

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your values

# Start MongoDB (local or Atlas)
# Run server
npm run dev

# Seed demo data
npm run seed
```

## Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@locallens.demo | Admin123! |
| Insider | maria@locallens.demo | Host123! |
| Tourist | alex@locallens.demo | Tourist123! |

## API Response Format

Success:
```json
{ "success": true, "message": "...", "data": {...}, "meta": {...} }
```

Error:
```json
{ "success": false, "message": "...", "errors": [...] }
```

## Security

- Passwords hashed with bcrypt (cost factor 10)
- JWT access tokens with short expiry
- Role-based authorization on all protected endpoints
- Ownership checks for resource modification
- Rate limiting on auth endpoints (20 req/15min)
- Helmet security headers
- Input validation with express-validator
- No secrets committed to version control
