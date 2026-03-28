# 🍽️ kmitCanteen — Smart Canteen Ordering System

A full-stack web application for ordering food at KMIT's canteen. Students browse the menu, place orders, and track them live. Admins manage the menu and process orders through a Kanban-style queue.

---

## ✨ Features

| Role | Capabilities |
|---|---|
| **Student** | Sign up / log in, browse menu by category, add to cart, place & track live orders, cancel pending orders, review completed items, manage favourites |
| **Admin** | Manage menu items (add / edit / delete / toggle availability), view live order queue per category (Fast Food · Drinks · Snacks), update order status (Pending → Preparing → Ready → Collected), view analytics dashboard |

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TailwindCSS, Recharts |
| Backend | Node.js, Express, Mongoose (MongoDB ODM) |
| Database | MongoDB |
| Message Broker | RabbitMQ (real-time order push to admin queue) |
| Auth | JWT (JSON Web Tokens) |
| Image Uploads | Multer (stored in `backend/uploads/`) |

---

## 📁 Project Structure

```
canteen-ordering-app/
├── backend/                    # Express API
│   ├── src/
│   │   ├── config/             # DB connection, env loader
│   │   ├── controllers/        # Route handlers (order, auth, menu, admin, review, user)
│   │   ├── middleware/         # auth, role, error middleware
│   │   ├── models/             # Mongoose schemas (User, MenuItem, Order, Counter, Review)
│   │   ├── routes/             # Express routers
│   │   ├── scripts/            # seed.js (create admin users), migrate.js
│   │   ├── services/           # token.service.js, whatsapp.service.js
│   │   ├── utils/              # rabbitmq.js, response helpers
│   │   ├── app.js              # Express app setup
│   │   └── server.js           # HTTP server entry point
│   ├── uploads/                # Uploaded menu item images (gitignored contents)
│   ├── .env.example            # Copy to .env and fill in values
│   ├── Dockerfile
│   └── package.json
│
├── frontend/                   # React + Vite SPA
│   ├── src/
│   │   ├── api/                # Axios instance with auth interceptors
│   │   ├── components/common/  # MainLayout, EmptyState, Loader, ProtectedRoute
│   │   ├── context/            # AuthContext, CartContext, ToastContext
│   │   ├── pages/
│   │   │   ├── admin/          # Dashboard, MenuManage, AddEditItem
│   │   │   ├── auth/           # Login, Signup
│   │   │   ├── chef/           # Queue (order kanban)
│   │   │   └── student/        # Menu, Cart, Orders, Favorites
│   │   ├── routes/             # AppRoutes.jsx
│   │   └── styles/             # Global CSS
│   ├── nginx.conf              # nginx config used in Docker
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml          # Full-stack Docker orchestration
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- [Node.js 18+](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/try/download/community) running locally on port `27017`
- [RabbitMQ](https://www.rabbitmq.com/download.html) running locally on port `5672` _(optional — the server starts fine without it)_

---

### Option A — Run Locally (Development)

#### 1. Clone the repo

```bash
git clone https://github.com/your-username/canteen-ordering-app.git
cd canteen-ordering-app
```

#### 2. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/canteen-ordering
RABBITMQ_URL=amqp://localhost
JWT_SECRET=your_long_random_secret_here
```

#### 3. Install dependencies

```bash
# backend
cd backend && npm install

# frontend (in a new terminal)
cd frontend && npm install
```

#### 4. Seed admin accounts

Run once to create the three Admin accounts (Fast Food / Drinks / Snacks):

```bash
cd backend
node src/scripts/seed.js
```

This creates:

| Roll No | Password | Category |
|---|---|---|
| `ADMIN_FASTFOOD` | `password123` | Fast Food |
| `ADMIN_JUICE` | `password123` | Drinks |
| `ADMIN_SNACKS` | `password123` | Snacks |

Students can register themselves via the Sign Up page.

#### 5. Start the servers

```bash
# Terminal 1 — backend
cd backend && npm run dev

# Terminal 2 — frontend
cd frontend && npm run dev
```

Open **http://localhost:5173** in your browser.

---

### Option B — Run with Docker (Recommended for sharing)

> **Prerequisite:** [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

#### 1. Clone & enter the repo

```bash
git clone https://github.com/your-username/canteen-ordering-app.git
cd canteen-ordering-app
```

#### 2. (Optional) Set a custom JWT secret

```bash
# Windows PowerShell
$env:JWT_SECRET="your_super_secret_key"

# macOS / Linux
export JWT_SECRET="your_super_secret_key"
```

If you skip this, it defaults to `change_me_in_production` (fine for local testing).

#### 3. Build and start all services

```bash
docker compose up --build
```

This starts:

| Service | URL |
|---|---|
| **Frontend** (nginx) | http://localhost |
| **Backend** (API) | http://localhost:5000 |
| **RabbitMQ UI** | http://localhost:15672 (guest / guest) |
| **MongoDB** | localhost:27017 |

#### 4. Seed the admin accounts (first run only)

```bash
docker compose exec backend node src/scripts/seed.js
```

#### 5. Stop everything

```bash
docker compose down          # keeps data
docker compose down -v       # also deletes the MongoDB volume
```

---

## 🔑 Default Accounts

| Type | Roll No / ID | Password |
|---|---|---|
| Fast Food Admin | `ADMIN_FASTFOOD` | `password123` |
| Drinks Admin | `ADMIN_JUICE` | `password123` |
| Snacks Admin | `ADMIN_SNACKS` | `password123` |
| Student | Register via UI | — |

---

## 🌐 API Overview

All API routes are prefixed with `/api/`.

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Create student account |
| POST | `/auth/login` | Public | Login, returns JWT |
| GET | `/menu` | Public | List all menu items |
| POST | `/orders` | Student | Place an order |
| GET | `/orders/my` | Student | Student's own orders |
| PATCH | `/orders/:id/status` | Any auth | Update order status |
| PATCH | `/orders/:orderId/cancel` | Student | Cancel a pending order |
| GET | `/orders/active` | Admin | Active orders queue |
| GET | `/orders/stats` | Admin | Analytics data |
| POST | `/reviews` | Student | Submit a review |

---

## 🐛 Common Issues

### "Cannot place order" / 500 error
- Make sure MongoDB is running: `mongod --dbpath /your/data/path`
- Check backend console for error details

### Order queue not updating in real-time
- RabbitMQ must be running. With Docker Compose this is automatic.
- Without RabbitMQ the admin can still refresh manually — orders still save correctly.

### Images not loading
- Images are served from `backend/uploads/`. When running locally make sure the backend is up.
- In Docker, uploads are persisted via a bind mount.

### JWT errors / redirect to login
- Your JWT_SECRET in `.env` may differ from when the token was issued.
- Clear `localStorage` in the browser and log in again.

---

## 📄 License

MIT — feel free to use and modify for your own canteen 🚀
