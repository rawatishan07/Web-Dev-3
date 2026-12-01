# EventSphere — Campus Event & Registration Management System

> **Web Development 3 – Capstone Project**
> A simple, clean, and industry-oriented full-stack **MERN** application built with **Node.js, Express.js, MongoDB, Mongoose, JWT Authentication, and React**.

---

## Table of Contents

- [A. Problem Statement](#a-problem-statement)
- [B. Solution & Technology Stack](#b-solution--technology-stack)
- [C. How to Run the Application](#c-how-to-run-the-application)
- [D. Actors / User Roles](#d-actors--user-roles)
- [E. Actor-Wise API Documentation](#e-actor-wise-api-documentation)
- [Project Folder Structure](#project-folder-structure)
- [Web Development 3 Concepts Implemented](#web-development-3-concepts-implemented)

---

## A. Problem Statement

### The Problem
Colleges, universities, and student clubs frequently organize workshops, hackathons, cultural nights, sports tournaments, and career sessions. Currently, many campuses rely on scattered Google Forms, spreadsheets, and WhatsApp announcements to manage registrations. This leads to:
- **No real-time seat tracking:** Forms keep accepting submissions even after venue capacity is full.
- **Duplicate entries and manual cleanup:** Organizers have to manually check spreadsheets for duplicate registrations and cancellations.
- **No centralized pass/status tracking:** Students have no single portal to view their registered events, ticket codes, or cancel seats if their plans change.
- **Lack of role-based control:** Manual sheets do not enforce proper separation between regular attendees and event organizers.

### Target Users & Real-World Use Case
- **Students / Attendees (`User`):** Want one place to search upcoming campus events, check remaining seats, register with one click, receive a ticket code, and cancel a seat if needed.
- **Event Organizers / Faculty Coordinators (`Admin`):** Need a secure dashboard to create/edit/delete events, monitor seat capacity automatically, view attendee lists, and mark attendance.

### Why This Application Is Needed
A dedicated full-stack web application solves these issues with centralized database persistence, atomic seat reservation logic, JWT-based authentication, and role-based access control—making event management reliable, transparent, and easy to scale.

---

## B. Solution & Technology Stack

### Proposed Solution
**EventSphere** is a full-stack Event & Registration Management System built on a decoupled **Client–Server (REST API) + MVC Architecture**:
- The **Backend (Express + MongoDB)** exposes clean RESTful endpoints, enforces JWT authentication and role-based authorization (`user` vs `admin`), automatically updates available seat counts when a booking is made or cancelled, and handles errors centrally.
- The **Frontend (React + Vite)** provides an intuitive interface for browsing/filtering events, registering/cancelling seats, updating user profiles, and managing events/attendance from an Admin Dashboard.

### Key Features Implemented
- **User Registration & JWT Login:** Secure account creation and login with `bcryptjs` password hashing and `jsonwebtoken` tokens.
- **Role-Based Access Control (RBAC):** Distinct permissions for `user` and `admin` actors via custom middleware (`protect` and `authorizeRoles`).
- **Event Browsing, Search & Category Filtering:** Query events using `req.query` (`?search=...&category=...&page=...&limit=...`).
- **Atomic Seat Reservation & Cancellation:** Prevents overbooking and duplicate active registrations; releases a seat automatically on cancellation.
- **Unique Ticket Codes:** Generates a unique ticket code (e.g., `EVT-DEMO01`) using Node's built-in `crypto` module.
- **Admin Dashboard & Live Stats:** Event CRUD operations, attendance status updates (`Confirmed`, `Attended`, `Cancelled`), and summary metrics.

### Technology Stack & How Each Tool Solves the Problem

| Layer | Technology / Library | Role in Solving the Problem |
|---|---|---|
| **Runtime** | Node.js (CommonJS) | Runs JavaScript on the server with non-blocking I/O. |
| **Web Framework** | Express.js | Simplifies REST routing (`express.Router`), JSON body parsing (`express.json()`), and middleware chaining. |
| **Database** | MongoDB | Stores flexible JSON-like documents for users, events, and registrations. |
| **ODM** | Mongoose | Enforces schemas, field validation, unique indexes, pre-save hooks, and `.populate()` joins. |
| **Authentication** | `jsonwebtoken` (JWT) & `bcryptjs` | Hashes passwords securely before saving and verifies stateless Bearer tokens on protected routes. |
| **Configuration** | `dotenv` & `cors` | Manages environment secrets (`MONGO_URI`, `JWT_SECRET`) safely and allows cross-origin requests from the React frontend. |
| **Frontend** | React + Vite | Provides a fast, responsive SPA for Users and Admins communicating with the REST API via `fetch`. |

---

## C. How to Run the Application

### 1. Prerequisites
Ensure the following are installed on your machine:
- **Node.js** (v18 or higher recommended) & **npm**
- **MongoDB** (Local MongoDB Community Server running on `mongodb://127.0.0.1:27017` OR a MongoDB Atlas connection string)
- **Git**

### 2. Clone the Repository
```bash
git clone <your-github-repo-url>
cd "Capsone Project"
```

### 3. Backend Setup & Environment Variables
```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` (you can copy `.env.example`):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventsphere_db
JWT_SECRET=eventsphere_super_secret_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 4. Seed the Database (Recommended)
Make sure your MongoDB service is running, then run the seed script from `backend/` to create sample events and demo accounts:
```bash
npm run seed
```
This creates:
- **Admin Demo Account:** `admin@eventsphere.com` / `Password123`
- **User Demo Account:** `user@eventsphere.com` / `Password123`
- **6 Sample Campus Events** and 1 sample registration.

### 5. Run the Backend Server
```bash
# Development mode (with nodemon auto-restart)
npm run dev

# Or standard start
npm start
```
Backend API runs at: `http://localhost:5000` (Health check: `http://localhost:5000/api/health`)

### 6. Frontend Setup & Run
Open a **second terminal** in the project root:
```bash
cd frontend
npm install
```
*(Optional)* Create `frontend/.env` from `frontend/.env.example` if your backend runs on a non-default URL:
```env
VITE_API_URL=http://localhost:5000/api
```
Start the frontend development server:
```bash
npm run dev
```
Frontend application runs at: `http://localhost:5173`

### 7. Application Access URLs
- **Frontend UI:** `http://localhost:5173`
- **Backend Base API URL:** `http://localhost:5000/api`
- **API Health Check:** `http://localhost:5000/api/health`

---

## D. Actors / User Roles

EventSphere uses two clearly separated actors enforced by JWT authentication (`protect`) and role-based authorization (`authorizeRoles`):

| Actor | Role Value | Responsibilities & Permissions |
|---|---|---|
| **User (Student / Attendee)** | `user` | • Register a new account and log in.<br>• View and update their own profile (`name`, `department`).<br>• Browse, search, and filter upcoming events.<br>• Register for an event (reserves 1 seat and generates a ticket code).<br>• View their personal registrations (`My Registrations`) and cancel a confirmed seat. |
| **Admin (Organizer)** | `admin` | • Log in with admin credentials and view/update their profile.<br>• Create new campus events, edit existing events, and delete events.<br>• View dashboard summary statistics (total events, users, confirmed/attended counts).<br>• View all student registrations across events (with optional filters).<br>• Update registration status (`Confirmed`, `Attended`, or `Cancelled`). |

---

## E. Actor-Wise API Documentation

> **Base URL:** `http://localhost:5000`
> **Authentication Header for Protected Routes:** `Authorization: Bearer <your_jwt_token>`

---

### Actor 1: User (Student / Attendee)

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `POST` | `/api/users/register` | Register a new user account | Public |
| `POST` | `/api/users/login` | Log in and receive a JWT token | Public |
| `GET` | `/api/users/profile` | View logged-in user's profile | Yes (`user` or `admin`) |
| `PUT` | `/api/users/profile` | Update logged-in user's name/department | Yes (`user` or `admin`) |
| `GET` | `/api/events` | Browse/search/filter events | Public |
| `GET` | `/api/events/:id` | View details of a single event | Public |
| `POST` | `/api/registrations` | Register for an event (book 1 seat) | Yes (`user`) |
| `GET` | `/api/registrations/my-registrations` | View personal event registrations | Yes (`user`) |
| `PATCH` | `/api/registrations/:id/cancel` | Cancel a confirmed registration | Yes (`user`) |

#### 1. Register a New User
- **Endpoint:** `POST /api/users/register`
- **Auth:** Public
- **Request Body:** `name` (required), `email` (required), `password` (required, min 6 chars), `department` (optional)

```json
{
  "name": "Priya Nair",
  "email": "priya@eventsphere.com",
  "password": "Password123",
  "department": "Information Technology"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "674d1a2b3c4d5e6f7a8b9c01",
      "name": "Priya Nair",
      "email": "priya@eventsphere.com",
      "department": "Information Technology",
      "role": "user",
      "createdAt": "2026-12-01T18:30:00.000Z"
    },
    "token": "<jwt_token>"
  }
}
```

#### 2. Login
- **Endpoint:** `POST /api/users/login`
- **Auth:** Public
- **Request Body:** `email`, `password`

```json
{
  "email": "user@eventsphere.com",
  "password": "Password123"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "674d1a2b3c4d5e6f7a8b9c02",
      "name": "Aarav Sharma",
      "email": "user@eventsphere.com",
      "department": "Computer Science",
      "role": "user",
      "createdAt": "2026-12-01T18:30:00.000Z"
    },
    "token": "<jwt_token>"
  }
}
```

#### 3. View Profile
- **Endpoint:** `GET /api/users/profile`
- **Auth:** Bearer Token (`user` or `admin`)
- **Request Body:** None
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile fetched successfully",
  "data": {
    "id": "674d1a2b3c4d5e6f7a8b9c02",
    "name": "Aarav Sharma",
    "email": "user@eventsphere.com",
    "department": "Computer Science",
    "role": "user",
    "createdAt": "2026-12-01T18:30:00.000Z"
  }
}
```

#### 4. Update Profile
- **Endpoint:** `PUT /api/users/profile`
- **Auth:** Bearer Token (`user` or `admin`)
- **Request Body:** `name`, `department`

```json
{
  "name": "Aarav K. Sharma",
  "department": "AI & Data Science"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "id": "674d1a2b3c4d5e6f7a8b9c02",
    "name": "Aarav K. Sharma",
    "email": "user@eventsphere.com",
    "department": "AI & Data Science",
    "role": "user",
    "createdAt": "2026-12-01T18:30:00.000Z"
  }
}
```

#### 5. Browse / Search Events
- **Endpoint:** `GET /api/events`
- **Auth:** Public
- **Query Parameters (optional):** `search`, `category` (`Tech`, `Workshop`, `Cultural`, `Sports`, `Career`), `page`, `limit`
- **Example Request:** `GET /api/events?category=Tech&search=Hackathon`
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Events fetched successfully",
  "count": 1,
  "total": 1,
  "page": 1,
  "totalPages": 1,
  "data": [
    {
      "_id": "674d1a2b3c4d5e6f7a8b9d10",
      "title": "Hackathon 2026: Build for Campus",
      "description": "24-hour team coding challenge to solve real campus problems with web and mobile apps.",
      "category": "Tech",
      "date": "2026-12-11T18:30:00.000Z",
      "venue": "Main Auditorium",
      "totalSeats": 120,
      "availableSeats": 120,
      "createdBy": {
        "_id": "674d1a2b3c4d5e6f7a8b9c00",
        "name": "Campus Admin",
        "email": "admin@eventsphere.com"
      }
    }
  ]
}
```

#### 6. Get Single Event by ID
- **Endpoint:** `GET /api/events/:id`
- **Auth:** Public
- **URL Parameter:** `id` (MongoDB Event ObjectId)
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Event fetched successfully",
  "data": {
    "_id": "674d1a2b3c4d5e6f7a8b9d10",
    "title": "Hackathon 2026: Build for Campus",
    "description": "24-hour team coding challenge to solve real campus problems with web and mobile apps.",
    "category": "Tech",
    "date": "2026-12-11T18:30:00.000Z",
    "venue": "Main Auditorium",
    "totalSeats": 120,
    "availableSeats": 120
  }
}
```

#### 7. Register for an Event
- **Endpoint:** `POST /api/registrations`
- **Auth:** Bearer Token (`user` role required)
- **Request Body:** `eventId` (required), `notes` (optional)

```json
{
  "eventId": "674d1a2b3c4d5e6f7a8b9d10",
  "notes": "Participating in the Web track"
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Registered for event successfully",
  "data": {
    "_id": "674d1a2b3c4d5e6f7a8b9e55",
    "user": "674d1a2b3c4d5e6f7a8b9c02",
    "event": {
      "_id": "674d1a2b3c4d5e6f7a8b9d10",
      "title": "Hackathon 2026: Build for Campus",
      "category": "Tech",
      "date": "2026-12-11T18:30:00.000Z",
      "venue": "Main Auditorium"
    },
    "ticketCode": "EVT-4A9C12",
    "status": "Confirmed",
    "notes": "Participating in the Web track"
  }
}
```

#### 8. View Personal Registrations
- **Endpoint:** `GET /api/registrations/my-registrations`
- **Auth:** Bearer Token (`user` role required)
- **Request Body:** None
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Your registrations fetched successfully",
  "count": 1,
  "data": [
    {
      "_id": "674d1a2b3c4d5e6f7a8b9e55",
      "ticketCode": "EVT-4A9C12",
      "status": "Confirmed",
      "event": {
        "_id": "674d1a2b3c4d5e6f7a8b9d10",
        "title": "Hackathon 2026: Build for Campus",
        "category": "Tech",
        "date": "2026-12-11T18:30:00.000Z",
        "venue": "Main Auditorium",
        "availableSeats": 119,
        "totalSeats": 120
      }
    }
  ]
}
```

#### 9. Cancel My Registration
- **Endpoint:** `PATCH /api/registrations/:id/cancel`
- **Auth:** Bearer Token (`user` role required)
- **URL Parameter:** `id` (Registration ObjectId)
- **Request Body:** None
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Registration cancelled and seat released",
  "data": {
    "_id": "674d1a2b3c4d5e6f7a8b9e55",
    "ticketCode": "EVT-4A9C12",
    "status": "Cancelled"
  }
}
```

---

### Actor 2: Admin (Organizer)

| Method | Endpoint | Purpose | Auth Required |
|---|---|---|---|
| `POST` | `/api/users/login` | Log in as Admin | Public |
| `POST` | `/api/events` | Create a new event | Yes (`admin`) |
| `PUT` | `/api/events/:id` | Update an existing event | Yes (`admin`) |
| `DELETE` | `/api/events/:id` | Delete an event and its registrations | Yes (`admin`) |
| `GET` | `/api/registrations/stats` | View summary counts for Admin dashboard | Yes (`admin`) |
| `GET` | `/api/registrations` | View all registrations across all events | Yes (`admin`) |
| `PATCH` | `/api/registrations/:id/status` | Update a registration's status | Yes (`admin`) |

*(Note: Admin also has access to `GET /api/users/profile`, `PUT /api/users/profile`, `GET /api/events`, and `GET /api/events/:id`.)*

#### 1. Create a New Event
- **Endpoint:** `POST /api/events`
- **Auth:** Bearer Token (`admin` role required)
- **Request Body:**

```json
{
  "title": "Express & MongoDB Deep Dive",
  "description": "Learn MVC architecture, middleware chaining, and Mongoose modeling.",
  "category": "Workshop",
  "date": "2026-12-20",
  "venue": "Seminar Hall B",
  "totalSeats": 80
}
```
- **Expected Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "_id": "674d1a2b3c4d5e6f7a8b9d99",
    "title": "Express & MongoDB Deep Dive",
    "description": "Learn MVC architecture, middleware chaining, and Mongoose modeling.",
    "category": "Workshop",
    "date": "2026-12-20T00:00:00.000Z",
    "venue": "Seminar Hall B",
    "totalSeats": 80,
    "availableSeats": 80,
    "createdBy": "674d1a2b3c4d5e6f7a8b9c00"
  }
}
```

#### 2. Update an Event
- **Endpoint:** `PUT /api/events/:id`
- **Auth:** Bearer Token (`admin` role required)
- **URL Parameter:** `id` (Event ObjectId)
- **Request Body:** Any fields to update (`title`, `description`, `category`, `date`, `venue`, `totalSeats`)

```json
{
  "venue": "Main Auditorium",
  "totalSeats": 100
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "_id": "674d1a2b3c4d5e6f7a8b9d99",
    "title": "Express & MongoDB Deep Dive",
    "venue": "Main Auditorium",
    "totalSeats": 100,
    "availableSeats": 100
  }
}
```

#### 3. Delete an Event
- **Endpoint:** `DELETE /api/events/:id`
- **Auth:** Bearer Token (`admin` role required)
- **URL Parameter:** `id` (Event ObjectId)
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Event and related registrations deleted successfully",
  "data": {
    "id": "674d1a2b3c4d5e6f7a8b9d99"
  }
}
```

#### 4. View Admin Dashboard Statistics
- **Endpoint:** `GET /api/registrations/stats`
- **Auth:** Bearer Token (`admin` role required)
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Admin stats fetched successfully",
  "data": {
    "totalEvents": 6,
    "totalUsers": 1,
    "totalRegistrations": 1,
    "confirmedCount": 1,
    "attendedCount": 0,
    "cancelledCount": 0
  }
}
```

#### 5. View All Registrations
- **Endpoint:** `GET /api/registrations`
- **Auth:** Bearer Token (`admin` role required)
- **Query Parameters (optional):** `eventId`, `status` (`Confirmed` | `Attended` | `Cancelled`)
- **Example Request:** `GET /api/registrations?status=Confirmed`
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "All registrations fetched successfully",
  "count": 1,
  "data": [
    {
      "_id": "674d1a2b3c4d5e6f7a8b9e01",
      "ticketCode": "EVT-DEMO01",
      "status": "Confirmed",
      "user": {
        "_id": "674d1a2b3c4d5e6f7a8b9c02",
        "name": "Aarav Sharma",
        "email": "user@eventsphere.com",
        "department": "Computer Science"
      },
      "event": {
        "_id": "674d1a2b3c4d5e6f7a8b9d01",
        "title": "MERN Stack Bootcamp",
        "category": "Workshop",
        "date": "2026-12-06T18:30:00.000Z",
        "venue": "Block A - Seminar Hall 2"
      }
    }
  ]
}
```

#### 6. Update Registration Status
- **Endpoint:** `PATCH /api/registrations/:id/status`
- **Auth:** Bearer Token (`admin` role required)
- **URL Parameter:** `id` (Registration ObjectId)
- **Request Body:** `status` (`Confirmed` | `Attended` | `Cancelled`)

```json
{
  "status": "Attended"
}
```
- **Expected Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Registration status updated successfully",
  "data": {
    "_id": "674d1a2b3c4d5e6f7a8b9e01",
    "ticketCode": "EVT-DEMO01",
    "status": "Attended"
  }
}
```

---

## Project Folder Structure

```text
Capsone Project/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection setup
│   ├── controllers/
│   │   ├── authController.js       # Register, login, profile logic
│   │   ├── eventController.js      # Event CRUD, search, filter, pagination
│   │   └── registrationController.js # Seat booking, cancellation, admin stats
│   ├── middleware/
│   │   ├── authMiddleware.js       # protect (JWT) & authorizeRoles (RBAC)
│   │   ├── errorMiddleware.js      # asyncHandler, 404 notFound, global errorHandler
│   │   └── loggerMiddleware.js     # Custom HTTP request logger
│   ├── models/
│   │   ├── User.js                 # User schema + bcrypt password hashing
│   │   ├── Event.js                # Event schema + seat tracking
│   │   └── Registration.js         # Registration schema (User <-> Event ref)
│   ├── routes/
│   │   ├── authRoutes.js           # /api/users routes
│   │   ├── eventRoutes.js          # /api/events routes
│   │   └── registrationRoutes.js   # /api/registrations routes
│   ├── .env.example                # Environment variable template
│   ├── package.json
│   ├── seed.js                     # Sample data seeder
│   └── server.js                   # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AdminDashboard.jsx  # Admin event CRUD & registration status
│   │   │   ├── AuthPage.jsx        # Login / Register with demo buttons
│   │   │   ├── EventsPage.jsx      # Public event browsing, search & booking
│   │   │   ├── MyRegistrationsPage.jsx # User tickets & cancellation
│   │   │   ├── Navbar.jsx          # Role-aware navigation bar
│   │   │   └── ProfilePage.jsx     # View & update profile
│   │   ├── services/
│   │   │   └── api.js              # Centralized fetch API client
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Web Development 3 Concepts Implemented

For quick review during viva / project evaluation:
1. **Node.js & NPM:** CommonJS modules (`require` / `module.exports`), `package.json` scripts (`start`, `dev`, `seed`), `crypto` core module for ticket codes, and `dotenv` for `process.env`.
2. **MVC Architecture:** Clean separation of **Models** (`models/`), **Controllers** (`controllers/`), **Routes** (`routes/`), and **Views** (`frontend/`).
3. **Express.js Routing & REST APIs:** Modular `express.Router()`, resource-based endpoints, `req.params`, `req.query`, `req.body`, `req.headers`, and semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`).
4. **Middleware & Middleware Chaining:** Built-in (`express.json()`), third-party (`cors`), custom (`requestLogger`, `protect`, `authorizeRoles`), 404 fallback (`notFound`), and 4-argument global error middleware (`errorHandler(err, req, res, next)`).
5. **MongoDB & Mongoose:** Schema validation, `enum` constraints, unique compound index (`{ user: 1, event: 1 }`), Mongoose `pre('save')` hooks, `.populate()`, and atomic `$inc` updates.
6. **Authentication & Authorization:** `bcryptjs` password hashing + `jsonwebtoken` (JWT) verification + Role-Based Access Control (`user` vs `admin`).
