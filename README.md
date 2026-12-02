# EventHive API

Backend for an event and ticket booking platform. Organizers create events, and users book tickets for them. Seat counts and ticket prices are handled by the server.

- **Live URL:** https://eventhive-api-ruddy.vercel.app
- **Interview video:** https://drive.google.com/file/d/1JglmyOB0Sjm9EedF-vnZ8iSVX2wcqb6x/view?usp=sharing

## Tech Stack

- Node.js 24, TypeScript (strict mode)
- Express 5
- PostgreSQL (Neon) with the `pg` driver, raw parameterized SQL, no ORM
- bcrypt, jsonwebtoken, Zod

## Folder Structure

```
src/
├── app.ts, server.ts
├── config/        env config and pg Pool
├── db/            schema.sql and migrate script
├── middlewares/   auth, validateRequest, error handler, not found
├── modules/
│   ├── auth/      route, controller, service, validation
│   ├── event/
│   └── booking/
├── routes/        mounts all modules under /api/v1
├── types/
└── utils/         AppError, sendResponse, withTransaction
```

## Run Locally

```bash
git clone https://github.com/iammahir2020/B8A2-solution.git
cd B8A2-solution
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

The server runs on `http://localhost:5000`.

## Environment Variables

```
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@host:5432/dbname
JWT_SECRET=your_secret
JWT_EXPIRES_IN=7d
```

## Roles

- **attendee**: browse events, book tickets, see and cancel their own bookings
- **organizer**: everything an attendee can do, plus create, update and delete their own events. An organizer can't book their own event.

## Authentication

Protected routes need the JWT from login in the `Authorization` header. Both formats work:

```
Authorization: Bearer <token>
Authorization: <token>
```

A missing or invalid token returns `401`. A valid token with the wrong role returns `403`.

## API Endpoints

Base URL: `/api/v1` (live: `https://eventhive-api-ruddy.vercel.app/api/v1`)

| # | Method | Endpoint | Access |
|---|---|---|---|
| 1 | POST | `/auth/signup` | Public |
| 2 | POST | `/auth/login` | Public |
| 3 | POST | `/events` | Organizer |
| 4 | GET | `/events` | Public |
| 5 | GET | `/events/:id` | Public |
| 6 | PATCH | `/events/:id` | Organizer (owner) |
| 7 | DELETE | `/events/:id` | Organizer (owner) |
| 8 | POST | `/bookings` | Logged in |
| 9 | GET | `/bookings` | Logged in |
| 10 | PATCH | `/bookings/:id/cancel` | Logged in (owner) |

### 1. Sign up

`POST /api/v1/auth/signup`

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

`role` is optional (`attendee` or `organizer`, default `attendee`).

Response `201`:

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

Errors: `400` validation, `409` email already registered

### 2. Login

`POST /api/v1/auth/login`

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

Response `200`:

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

Errors: `400` validation, `401` invalid email or password

### 3. Create event

`POST /api/v1/events` (organizer)

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

`organizer_id` comes from the token and `available_seats` starts equal to `total_seats`.

Response `201`:

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: `400` validation, `401`, `403` not an organizer

### 4. Get all events

`GET /api/v1/events` or `GET /api/v1/events?search=typescript`

`search` is optional. It matches the title or description (case-insensitive). Results are newest first.

Response `200`:

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

No results returns `"data": []`.

### 5. Get event by id

`GET /api/v1/events/:id`

Response `200`: the event plus its organizer:

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

Errors: `400` invalid id, `404` not found

### 6. Update event

`PATCH /api/v1/events/:id` (organizer who created it)

Send any of `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. At least one is required.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

If `total_seats` changes, `available_seats` becomes `total_seats - confirmed tickets sold`. It can't go below the tickets already sold. A price change only affects new bookings.

Response `200` (assuming no tickets sold yet):

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

Errors: `400` validation, empty body, or total_seats below tickets sold, `401`, `403` not the owner, `404` not found

### 7. Delete event

`DELETE /api/v1/events/:id` (organizer who created it)

An event with confirmed bookings can't be deleted. If it only has cancelled bookings, they are deleted with it.

Response `200`:

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Errors: `400` has confirmed bookings, `401`, `403` not the owner, `404` not found

### 8. Book tickets

`POST /api/v1/bookings` (attendee or organizer)

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

`total_price = tickets_booked * event price`. The event's `available_seats` goes down by `tickets_booked`.

Response `201`:

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

Errors: `400` validation, not enough seats, or the event already passed, `401`, `403` booking your own event, `404` event not found

### 9. My bookings

`GET /api/v1/bookings`

Returns only the logged in user's bookings, newest first.

Response `200`:

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

Errors: `401`

### 10. Cancel booking

`PATCH /api/v1/bookings/:id/cancel` (the user who made the booking)

Sets the status to `cancelled` and gives the seats back to the event. A booking can't be cancelled once the event has started.

Response `200`:

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

Errors: `400` invalid id or the event already started, `401`, `403` not your booking, `404` not found, `409` already cancelled

## Error Format

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "tickets_booked must be at least 1" }]
}
```

`errors` is only included for validation errors. Other errors only have `success` and `message`.
