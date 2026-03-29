# Mini Event Management System

This project is a submission-ready mini event booking backend built with Node.js, Express, and MySQL. It includes transactional ticket booking, attendance tracking by booking code, OpenAPI documentation, a Postman collection, and optional Docker setup.

## Tech Stack

- Node.js 22
- Express.js
- MySQL 8
- `mysql2` driver
- Swagger UI with OpenAPI 3.0
- Docker and Docker Compose

## Features

- Create users
- Create events
- List upcoming events
- Book tickets with race-condition-safe inventory updates using MySQL transactions
- Generate a unique booking code for each booking
- Fetch all bookings for a user
- Mark attendance using booking code and return the number of booked tickets
- Swagger documentation at `/docs`

## Project Structure

```text
.
|-- db/
|   `-- schema.sql
|-- postman/
|   `-- EventBookingSystem.postman_collection.json
|-- src/
|   |-- config/
|   |-- controllers/
|   |-- middleware/
|   |-- routes/
|   |-- scripts/
|   |-- services/
|   `-- utils/
|-- docker-compose.yml
|-- Dockerfile
|-- package.json
`-- swagger.yaml
```

## Database Design

The schema includes the required entities and relationships:

- `users`: stores user details with unique email enforcement.
- `events`: stores event information and current ticket inventory.
- `bookings`: stores each booking with foreign keys to `users` and `events`.
- `event_attendance`: stores check-in logs for bookings.

Additional fields added to satisfy the business requirements cleanly:

- `bookings.ticket_count`: needed because attendance must return how many tickets were booked.
- `bookings.booking_code`: unique code generated after booking.
- `event_attendance.checked_in_tickets`: records how many tickets were checked in.
- timestamps for auditability.

## API Endpoints

### Required endpoints

- `GET /events` - list upcoming events
- `POST /events` - create an event
- `POST /bookings` - create a booking and update remaining tickets in a transaction
- `GET /users/:id/bookings` - get all bookings by user
- `POST /events/:id/attendance` - mark attendance using booking code

### Helpful extra endpoint

- `POST /users` - create a user for testing and normal usage

## Local Setup Without Docker

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment file

Copy `.env.example` to `.env` and update the values if needed.

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=event_booking_system
DB_USER=root
DB_PASSWORD=root
```

### 3. Create the database schema

Option A: Use your MySQL client and run `db/schema.sql`.

Option B: After configuring `.env`, run:

```bash
npm run db:init
```

### 4. Start the server

```bash
npm install
npm start
```

The API will run at `http://localhost:3000`.

Swagger UI will be available at `http://localhost:3000/docs`.

## Setup With Docker

This project includes Docker support for the optional extra-credit requirement.

```bash
docker compose up --build
```

That will start:

- MySQL on port `3306`
- API on port `3000`

## Sample Testing Flow

1. Create a user with `POST /users`
2. Create an event with `POST /events`
3. Create a booking with `POST /bookings`
4. Copy the returned `bookingCode`
5. Mark attendance with `POST /events/:id/attendance`
6. Verify user bookings with `GET /users/:id/bookings`

## Important Business Logic

- `POST /bookings` uses a database transaction.
- The selected event row is locked with `SELECT ... FOR UPDATE`.
- Ticket inventory is reduced only if enough tickets are available.
- Double attendance for the same booking is prevented with a unique constraint on `event_attendance.booking_id`.

## Deliverables Included

- `README.md`
- `db/schema.sql`
- `swagger.yaml`
- `postman/EventBookingSystem.postman_collection.json`
- Full Node.js backend source code
- Docker support

## Notes

- No authentication layer was added because it was not part of the assignment.
- Validation and error handling are intentionally simple but clean.
- The API documentation matches the implemented request and response formats.
