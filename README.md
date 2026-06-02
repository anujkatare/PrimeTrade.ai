# HotelBnB — Vacation Rental Marketplace

A full-stack vacation rental web application with a secure **Node.js/Express REST API** backend and a **React (Vite) SPA** frontend. Features role-based JWT authentication, full CRUD for listings, an admin user-management panel, request validation, Winston logging, and interactive Swagger API documentation.

---

## Table of Contents

- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Features](#-features)
- [Getting Started (Local Dev)](#-getting-started-local-dev)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [API Endpoints Reference](#-api-endpoints-reference)
- [Running with Docker](#-running-with-docker)
- [Scalability Notes](#-scalability-notes)

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Frontend   | React 19, Vite 8, Lucide-React, Vanilla CSS     |
| Backend    | Node.js, Express 4, ES Modules                  |
| Database   | SQLite (via Sequelize ORM)                      |
| Auth       | JWT (jsonwebtoken), bcryptjs                    |
| Validation | Joi                                             |
| Logging    | Winston + Morgan                                |
| Security   | Helmet, CORS                                    |
| API Docs   | Swagger UI (swagger-ui-express)                 |
| Container  | Docker, Docker Compose                          |

---

## Project Structure

```
hotelbnb/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js           # Sequelize + SQLite connection
│   │   │   ├── logger.js       # Winston logger configuration
│   │   │   └── seeder.js       # Database seed data
│   │   ├── controllers/
│   │   │   ├── authController.js       # Register, Login, Me
│   │   │   ├── listingController.js    # CRUD for listings
│   │   │   └── adminController.js      # Admin user management
│   │   ├── docs/
│   │   │   └── swagger.json    # OpenAPI 3.0 specification
│   │   ├── middleware/
│   │   │   ├── auth.js         # verifyToken, isAdmin guards
│   │   │   ├── errorHandler.js # Global error handler
│   │   │   └── validator.js    # Joi schema validation middleware
│   │   ├── models/
│   │   │   ├── User.js         # User Sequelize model
│   │   │   ├── Listing.js      # Listing Sequelize model
│   │   │   └── index.js        # Model associations
│   │   ├── routes/
│   │   │   ├── authRoutes.js   # /api/v1/auth/*
│   │   │   ├── listingRoutes.js# /api/v1/listings/*
│   │   │   ├── adminRoutes.js  # /api/v1/admin/*
│   │   │   └── index.js        # Route aggregator
│   │   └── server.js           # Express app entry point
│   ├── .env                    # Local environment variables
│   ├── database.sqlite         # SQLite database file (auto-created)
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Top navigation bar
│   │   │   ├── ListingCard.jsx     # Property card
│   │   │   ├── ListingModal.jsx    # Create/Edit listing modal
│   │   │   └── ConfirmModal.jsx    # Delete confirmation dialog
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global auth state + API helpers
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx       # Listings browse + My listings
│   │   │   ├── LoginRegister.jsx   # Auth forms
│   │   │   └── AdminDashboard.jsx  # Admin user management panel
│   │   ├── App.jsx                 # Root component + routing logic
│   │   ├── index.css               # Design system + global styles
│   │   └── main.jsx                # React DOM entry
│   ├── index.html
│   ├── vite.config.js
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## Features

### Authentication
- **Register** with username, email, password, and role (`user` / `admin`)
- **Login** with email + password → receives JWT
- **Protected routes** via `Authorization: Bearer <token>` header
- JWT stored in `localStorage` with auto-logout on token expiry

### Listings (CRUD)
- **Browse all** listings with search, location, and price filters
- **Create** a new listing (authenticated users only)
- **Edit / Delete** own listing (owner) or any listing (admin)
- **View** listing details with image preview

### Admin Panel
- View all registered users
- Promote/demote user roles (`user` ↔ `admin`)
- Delete any user (cascades to their listings)

### Developer Experience
- Structured **Winston** logging to console + file
- **Morgan** HTTP request logging integrated with Winston
- **Joi** request body validation with descriptive error messages
- **Swagger UI** interactive API explorer at `/api-docs`
- Database **auto-seeded** with sample data on first run

---

## Getting Started (Local Dev)

### Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org/)
- **npm** v9 or higher (comes with Node.js)

### 1. Clone the Repository

```bash
git clone https://github.com/anujkatare/hotelbnb.git
cd hotelbnb
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
JWT_SECRET=your_super_secret_key_here
DB_FILE=./database.sqlite
NODE_ENV=development
```

Start the backend dev server (with hot-reload via nodemon):

```bash
npm run dev
```

Backend runs at: **http://localhost:5000**  
Swagger Docs at: **http://localhost:5000/api-docs**

---

### 3. Set Up the Frontend

Open a **new terminal**, then:

```bash
cd frontend
npm install
npm run dev
```

✅ Frontend runs at: **http://localhost:3000**

The frontend is pre-configured to call the backend at `http://localhost:5000/api/v1` — no extra configuration needed.

---

### Default Seeded Accounts

On first run, the database is auto-seeded with:

| Role  | Email                    | Password     |
|-------|--------------------------|--------------|
| Admin | admin@hotelbnb.com       | admin123     |
| User  | host@hotelbnb.com        | password123  |

---

## 🔧 Environment Variables

### Backend (`backend/.env`)

| Variable     | Description                          | Default              |
|--------------|--------------------------------------|----------------------|
| `PORT`       | Port the Express server listens on   | `5000`               |
| `JWT_SECRET` | Secret key for signing JWT tokens    | *(required)*         |
| `DB_FILE`    | Path to the SQLite database file     | `./database.sqlite`  |
| `NODE_ENV`   | Environment (`development`/`production`) | `development`    |


---

##  API Documentation

### Interactive Swagger UI

Once the backend is running, visit:

```
http://localhost:5000/api-docs
```

The Swagger UI lets you:
- Browse all available endpoints
- See request/response schemas
- Authorize with a JWT token (click **Authorize** → paste `Bearer <your_token>`)
- Execute live API calls directly in the browser

### Base URL

```
http://localhost:5000/api/v1
```

---

##  API Endpoints Reference

### Auth Routes — `/api/v1/auth`

| Method | Endpoint    | Auth Required | Description              |
|--------|-------------|---------------|--------------------------|
| POST   | `/register` | ❌            | Register a new user      |
| POST   | `/login`    | ❌            | Login and receive JWT    |
| GET    | `/me`       | ✅ JWT        | Get current user profile |

**Register Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "user"
}
```

**Login Request Body:**
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "uuid", "username": "johndoe", "email": "...", "role": "user" }
}
```

---

### Listing Routes — `/api/v1/listings`

| Method | Endpoint | Auth Required  | Description                        |
|--------|----------|----------------|------------------------------------|
| GET    | `/`      | ❌             | Get all listings (with filters)    |
| GET    | `/:id`   | ❌             | Get single listing by ID           |
| POST   | `/`      | ✅ JWT (user)  | Create a new listing               |
| PUT    | `/:id`   | ✅ JWT (owner/admin) | Update a listing             |
| DELETE | `/:id`   | ✅ JWT (owner/admin) | Delete a listing             |

**Query Parameters for GET `/listings`:**

| Param      | Type    | Description                 |
|------------|---------|-----------------------------|
| `search`   | string  | Search in title/description |
| `location` | string  | Filter by location          |
| `maxPrice` | integer | Maximum price per night     |

**Create/Update Listing Request Body:**
```json
{
  "title": "Cozy Cabin in the Mountains",
  "description": "A beautiful retreat surrounded by nature...",
  "price": 120,
  "location": "Manali, Himachal Pradesh",
  "imageUrl": "https://images.unsplash.com/photo-..."
}
```

---

### Admin Routes — `/api/v1/admin` *(Admin JWT required for all)*

| Method | Endpoint          | Description                     |
|--------|-------------------|---------------------------------|
| GET    | `/users`          | Get list of all users           |
| DELETE | `/users/:id`      | Delete a user + their listings  |
| PATCH  | `/users/:id/role` | Update a user's role            |

**Update Role Request Body:**
```json
{ "role": "admin" }
```

---

## Running with Docker

Make sure **Docker Desktop** is running, then from the project root:

```bash
docker-compose up --build
```

| Service  | URL                          |
|----------|------------------------------|
| Frontend | http://localhost:3000        |
| Backend  | http://localhost:5000        |
| API Docs | http://localhost:5000/api-docs |

To stop all containers:

```bash
docker-compose down
```

> **Note:** The Docker setup runs the frontend as a production build served by Nginx (`nginx.conf`), and the backend in production mode.

---

## Scalability Notes

This project is currently architected as a **monolithic application** suitable for development and small-scale deployments. Below is a roadmap for scaling it to handle production-grade load.

### 1. Database — SQLite → PostgreSQL / MySQL
- Replace SQLite with a production-grade RDBMS (PostgreSQL recommended)
- Use **Sequelize's dialect system** — the ORM already abstracts this; only the `db.js` config changes
- Add **read replicas** for read-heavy workloads and **connection pooling** (e.g., PgBouncer)

### 2. Load Balancing
- Place **Nginx** (or AWS ALB / Cloudflare) in front of multiple backend instances
- The Express app is already **stateless** (JWT-based auth, no server-side sessions), so horizontal scaling requires no session-store changes

### 3. Microservices Decomposition
Decompose into independent services when the team and feature set grows:

```
hotelbnb-auth-service       → Handles register/login/JWT
hotelbnb-listing-service    → Handles listing CRUD
hotelbnb-admin-service      → Handles user management
hotelbnb-notification-service → Email / SMS notifications
```

Use **API Gateway** (Kong, AWS API Gateway) to route traffic to services. Communicate between services via **REST** or **message queues** (RabbitMQ / Kafka for async operations like email on register).

### 4. Caching Layer
- Add **Redis** for:
  - Caching frequently-queried listing pages (TTL-based invalidation)
  - Rate limiting (replacing in-memory counters across instances)
  - JWT blacklist on logout

### 5. Container Orchestration
- Use **Kubernetes (K8s)** with `Deployment` manifests instead of raw Docker Compose
- Configure **Horizontal Pod Autoscaler (HPA)** to scale backend pods based on CPU/memory load
- Use **Helm charts** for reproducible deployments

### 6. Media / File Storage
- Currently, listings reference external image URLs
- Future: integrate **AWS S3** (or Cloudflare R2) for user-uploaded images with pre-signed upload URLs

### 7. Observability
- Structured logging is already in place (Winston)
- Add **distributed tracing** (OpenTelemetry + Jaeger/Tempo) as services multiply
- Set up **metrics dashboards** (Prometheus + Grafana) for monitoring API latency, error rates, and throughput


