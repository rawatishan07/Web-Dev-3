# Secure Connect and Communication Platform (Lab 4)

A clean, modular Node.js + Express + MongoDB + Socket.IO backend featuring JWT authentication, bcrypt password hashing, Role-Based Access Control (RBAC), a protected Notes CRUD API, Node.js `EventEmitter` events, and real-time room chat.

## Tech Stack
- **Node.js & Express.js** – Server & REST routing
- **MongoDB & Mongoose** – User and Note persistence
- **bcrypt** – Secure password hashing
- **jsonwebtoken (JWT)** – Stateless authentication (via `Cookie: token=...` or `Authorization: Bearer ...`)
- **dotenv** – Environment configuration
- **Socket.IO** – Authenticated real-time room chat
- **Node.js `events` (`EventEmitter`)** – Decoupled event-driven logging

## Folder Structure
```text
Web_Dev_Assignment_4/
├── config/db.js              # Connects to MongoDB
├── events/appEvents.js       # Central EventEmitter listeners
├── middleware/authMiddleware.js  # verifyToken (JWT) & authorizeRoles (RBAC)
├── models/
│   ├── User.js               # User schema (username, email, password, role)
│   └── Note.js               # Note schema (title, content, owner, timestamps)
├── controllers/
│   ├── authController.js     # Signup, login, logout, profile
│   ├── noteController.js     # Notes CRUD (owner or admin only)
│   └── adminController.js    # Admin-only user & note listing
├── routes/
│   ├── authRoutes.js         # /api/auth/*
│   ├── noteRoutes.js         # /api/notes/*
│   └── adminRoutes.js        # /api/admin/*
├── sockets/chatSocket.js     # Socket.IO JWT auth + room chat
├── public/index.html         # Built-in browser UI to test everything
├── .env.example              # Sample environment variables
└── server.js                 # App entry point
```

## Quick Start
1. Make sure MongoDB is running locally (`mongodb://127.0.0.1:27017`).
2. Copy `.env.example` to `.env` (already provided) and adjust `JWT_SECRET` if needed.
3. Install dependencies and start the server:
   ```bash
   npm install
   npm start
   ```
4. Open **http://localhost:5000** in two browser tabs to test Auth, Notes, and Real-Time Chat, or test endpoints in Postman.

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | Public | Register a new user (`username`, `email`, `password`, optional `role`) |
| POST | `/api/auth/login` | Public | Verify password, issue JWT cookie + JSON token |
| POST | `/api/auth/logout` | Public | Clear `token` cookie |
| GET | `/api/auth/me` | Protected | Return logged-in user's profile |

### Notes (`/api/notes`) — Protected (JWT required)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/notes` | Authenticated | Create a personal note (`title`, `content`) |
| GET | `/api/notes` | Authenticated | Get all notes belonging to the logged-in user |
| GET | `/api/notes/:id` | Owner / Admin | Get a single note |
| PUT | `/api/notes/:id` | Owner / Admin | Update a note |
| DELETE | `/api/notes/:id` | Owner / Admin | Delete a note |

### Admin (`/api/admin`) — RBAC (`admin` role required)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/admin/users` | Admin only | List all registered users (without passwords) |
| GET | `/api/admin/notes` | Admin only | List all notes across all users |

## Socket.IO Events
- Connect with a valid JWT (automatically sent via cookie after login, or `io({ auth: { token } })`).
- Emit `joinRoom` with a room name (e.g. `"general"`).
- Emit `sendMessage` with `{ room: "general", message: "Hello!" }`.
- Listen for `receiveMessage` and `roomNotice`.
