# CanteeniQ Ordering App (Multi-Admin Architecture)

CanteeniQ is a full-stack MERN application that allows students to browse a unified digital menu and place multi-category food orders seamlessly.

This `multiadmin` branch introduces a sophisticated, multi-tenant kitchen pipeline utilizing **RabbitMQ** to automatically dissect unified student orders and distribute them in real-time to independent, isolated Admin fulfillment queues (Fastfood, Snacks, and Drinks)!

## Features
- **Student Dashboard**: Live Cart context, category-filtered menu, and dynamic order progress UI tracking live `PLACED -> READY` stages.
- **Admin Isolation**: 3 isolated admin identities. A FastFood admin cannot view, edit, or see Sales Analytics for the Snack admin.
- **Event-Driven Messaging**: Core integration with scalable `amqplib` (RabbitMQ) handling order decoupling, routing message packets synchronously to designated Admin Queues.
- **Live React Pushes**: Server-Sent Events (SSE) broadcast JSON updates directly to browser instances omitting heavy polling logic.

## Setup Instructions

### 1. Prerequisites
- **Node.js** (v16+ recommended)
- **MongoDB** Instance
- **RabbitMQ Server** (Required for routing functionality)

To easily run RabbitMQ locally via Docker:
```bash
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

### 2. Installation
Install top-level dependencies, then install frontend and backend dependencies respectively.

```bash
# In the root, backend, and frontend directories
cd backend
npm install
cd ../frontend
npm install
```

### 3. Environment Configuration
You must create `.env` files in both the `backend/` and `frontend/` folders. (These are intentionally excluded from git history).

**backend/.env**
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
RABBITMQ_URI=amqp://localhost:5672
```

**frontend/.env**
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Database Seeding
To populate the database with identical isolated Admins (Fastfood, Juice, Snacks) and default Menu Items:
```bash
cd backend
npm run seed
```

### 5. Running the Application
Start both endpoints to utilize the application stack.
```bash
# Backend Server
cd backend
npm run dev

# Frontend React Sandbox
cd frontend
npm run dev
```

Visit the application at `http://localhost:5173`.
- Example Admin Panel Logins: `ADMIN_FASTFOOD`, `ADMIN_JUICE`, `ADMIN_SNACKS`. All use the password `password123`.
