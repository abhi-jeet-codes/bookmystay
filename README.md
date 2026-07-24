# BookMyStay

A full-stack hotel room booking application with a responsive vanilla JavaScript frontend and Node.js/Express/MySQL backend.

## Features

- Search rooms by destination, dates, and guest count
- Availability query that excludes date-overlapping confirmed bookings
- Booking confirmation with transactional concurrency checks
- Booking cancellation endpoint
- MVC project structure and relational MySQL schema with demo hotel data
- Responsive homepage, results area, and booking dialog

## Run locally

1. Create a MySQL database and tables by running `database/schema.sql`.
2. Copy `.env.example` to `.env`, then set your MySQL credentials.
3. Install packages: `npm install`
4. Start the app: `npm start`
5. Visit `http://localhost:3000`.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/rooms?location=Goa&checkIn=2026-08-10&checkOut=2026-08-13&guests=2` | Find rooms, optionally filtering unavailable stays |
| GET | `/api/rooms/:id` | Get one room |
| POST | `/api/bookings` | Create a confirmed booking |
| DELETE | `/api/bookings/:reference` | Cancel a confirmed booking |

### Booking payload

```json
{
  "roomId": 1,
  "guestName": "Aarav Sharma",
  "guestEmail": "aarav@example.com",
  "guestPhone": "+91 98765 43210",
  "checkIn": "2026-08-10",
  "checkOut": "2026-08-13",
  "guests": 2
}
```

The server uses the standard overlap rule `existing.check_in < requested.check_out AND existing.check_out > requested.check_in`. It evaluates that query inside a database transaction and locks matching booking rows before inserting, preventing competing confirmed bookings for a room and date range.
