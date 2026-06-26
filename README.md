# TravelEase – Travel Agency Web Application

A full-stack university project built with **React**, **Node.js + Express**, and **MySQL**.

---

## Tech Stack

| Layer    | Technology |
|----------|-----------|
| Frontend | React 18, React Router v6, Axios, Vite |
| Backend  | Node.js, Express.js (OOP modules) |
| Database | MySQL 8 via XAMPP / phpMyAdmin |
| Auth     | JWT + bcrypt |
| Styling  | Custom CSS (no framework) |

---

## Project Structure

```
TarekRoshdy/
├── database/
│   └── schema.sql          ← Import this into phpMyAdmin
├── backend/                ← Node.js API server
│   ├── config/db.js
│   ├── modules/            ← 8 OOP modules
│   │   ├── users/
│   │   ├── destinations/
│   │   ├── trips/
│   │   ├── bookings/
│   │   ├── payments/
│   │   ├── reviews/
│   │   ├── hotels/
│   │   └── guides/
│   ├── middleware/
│   ├── utils/
│   ├── server.js
│   └── .env.example
└── frontend/               ← React app
    └── src/
        ├── pages/          ← 8 pages
        ├── components/
        ├── context/
        └── services/
```

---

## Setup Instructions

### Prerequisites
- [XAMPP](https://www.apachefriends.org/) (Apache + MySQL) — start **Apache** and **MySQL** from the XAMPP Control Panel
- [Node.js](https://nodejs.org/) v18+

---

### Step 1 — Import Database (phpMyAdmin)

1. Open your browser → `http://localhost/phpmyadmin`
2. Click **New** in the sidebar → create database named **`travel_agency`**
3. Click the `travel_agency` database → go to the **Import** tab
4. Click **Choose File** → select `database/schema.sql`
5. Click **Import** at the bottom
6. You should see 8 tables created with seed data

---

### Step 2 — Backend

```bash
cd backend

# Copy env file and edit if needed
cp .env.example .env
# Default settings work with XAMPP root user (empty password)

# Install dependencies
npm install

# Start the server
npm run dev     # with nodemon (auto-restart)
# or
npm start       # plain node
```

> API will be running at: `http://localhost:5000`

---

### Step 3 — Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

> App will be running at: `http://localhost:5173`

---

## Default Credentials

| Role     | Email                  | Password     |
|----------|------------------------|--------------|
| Admin    | admin@travel.com       | Admin@1234   |
| Customer | alice@example.com      | Admin@1234   |
| Customer | bob@example.com        | Admin@1234   |

---

## All API Endpoints

### Authentication (Users)
| Method | Endpoint                     | Auth     | Description |
|--------|------------------------------|----------|-------------|
| POST   | `/api/users/register`        | —        | Register new user |
| POST   | `/api/users/login`           | —        | Login → returns JWT |
| GET    | `/api/users/profile`         | JWT      | Get own profile |
| PATCH  | `/api/users/profile`         | JWT      | Update own profile |
| PATCH  | `/api/users/change-password` | JWT      | Change password |
| GET    | `/api/users`                 | Admin    | List all users |
| DELETE | `/api/users/:id`             | Admin    | Delete user |

### Destinations
| Method | Endpoint                  | Auth  | Description |
|--------|---------------------------|-------|-------------|
| GET    | `/api/destinations`       | —     | List all |
| GET    | `/api/destinations/:id`   | —     | Get one |
| POST   | `/api/destinations`       | Admin | Create |
| PATCH  | `/api/destinations/:id`   | Admin | Update |
| DELETE | `/api/destinations/:id`   | Admin | Delete |

### Trips
| Method | Endpoint                                 | Auth  | Description |
|--------|------------------------------------------|-------|-------------|
| GET    | `/api/trips`                             | —     | List all (with destination info) |
| GET    | `/api/trips/:id`                         | —     | Get one |
| GET    | `/api/trips/destination/:destinationId`  | —     | Trips for a destination |
| POST   | `/api/trips`                             | Admin | Create |
| PATCH  | `/api/trips/:id`                         | Admin | Update |
| DELETE | `/api/trips/:id`                         | Admin | Delete |

### Bookings
| Method | Endpoint                      | Auth     | Description |
|--------|-------------------------------|----------|-------------|
| GET    | `/api/bookings/my`            | JWT      | My bookings |
| POST   | `/api/bookings`               | JWT      | Create booking (decrements seats) |
| PATCH  | `/api/bookings/:id/cancel`    | JWT      | Cancel booking (restores seats) |
| GET    | `/api/bookings`               | Admin    | All bookings |
| PATCH  | `/api/bookings/:id/status`    | Admin    | Update status |
| DELETE | `/api/bookings/:id`           | Admin    | Delete |

### Payments
| Method | Endpoint                          | Auth  | Description |
|--------|-----------------------------------|-------|-------------|
| GET    | `/api/payments`                   | Admin | All payments |
| GET    | `/api/payments/booking/:bookingId`| JWT   | Payment for booking |
| PATCH  | `/api/payments/:id`               | Admin | Update method/status |

### Reviews
| Method | Endpoint                                | Auth | Description |
|--------|-----------------------------------------|------|-------------|
| GET    | `/api/reviews`                          | —    | All reviews |
| GET    | `/api/reviews/destination/:destId`      | —    | Reviews for destination |
| POST   | `/api/reviews`                          | JWT  | Create review |
| PATCH  | `/api/reviews/:id`                      | JWT  | Edit own review |
| DELETE | `/api/reviews/:id`                      | JWT  | Delete own review |

### Hotels
| Method | Endpoint                                | Auth  | Description |
|--------|-----------------------------------------|-------|-------------|
| GET    | `/api/hotels`                           | —     | All hotels |
| GET    | `/api/hotels/destination/:destId`       | —     | Hotels for destination |
| POST   | `/api/hotels`                           | Admin | Create |
| PATCH  | `/api/hotels/:id`                       | Admin | Update |
| DELETE | `/api/hotels/:id`                       | Admin | Delete |

### Guides
| Method | Endpoint                                | Auth  | Description |
|--------|-----------------------------------------|-------|-------------|
| GET    | `/api/guides`                           | —     | All guides |
| GET    | `/api/guides/destination/:destId`       | —     | Guides for destination |
| POST   | `/api/guides`                           | Admin | Create |
| PATCH  | `/api/guides/:id`                       | Admin | Update |
| DELETE | `/api/guides/:id`                       | Admin | Delete |

---

## Password Policy

Passwords must satisfy **all** of:
- At least 8 characters
- At least 1 uppercase letter (A-Z)
- At least 1 lowercase letter (a-z)
- At least 1 number (0-9)
- At least 1 special character (`!@#$%^&*`)

Validation is enforced on **both** frontend and backend.

---

## Features Checklist

- [x] User registration with live password strength indicator
- [x] User login → JWT stored in localStorage
- [x] Protected routes (customer + admin roles)
- [x] Browse destinations with search
- [x] View trip details (hotels, guides, reviews)
- [x] Book a trip → available seats decrease atomically
- [x] Cancel booking → seats restored via DB transaction
- [x] Leave reviews with star rating
- [x] Admin dashboard with 8-entity CRUD management
- [x] Responsive design
- [x] Full form validation with error messages

---

## Troubleshooting

| Problem | Solution |
|---------|---------|
| `ECONNREFUSED` on backend start | Make sure MySQL is running in XAMPP |
| `ER_ACCESS_DENIED` | Check `DB_USER` / `DB_PASSWORD` in `.env` |
| JWT errors on frontend | Clear `localStorage` and log in again |
| Vite proxy 404 | Ensure backend is running on port 5000 |
