# Canteen Ordering System 🍽️

A modern, full-stack canteen ordering application built with React, Node.js, Express, and MongoDB.

## Features
- **Student Dashboard**: Browse menu, place orders, and track real-time status.
- **Admin Panel**: Manage menu items, availability, and view sales analytics.
- **Chef Queue**: Manage live orders and update status to "Ready".
- **Token System**: Unique tokens for every order for easy collection.
- **Browser Notifications**: Zero-cost, real-time alerts when food is ready.
- **Production-Ready**: Rate limiting, security headers, and graceful shutdowns.

---

## Project Structure
- **/frontend**: React application (Vite).
- **/backend**: Node.js & Express API with MongoDB.

---

## Setup Instructions

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/try/download/community) (Running locally or via Atlas)

### 2. Backend Setup
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` folder and add:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/canteen-ordering
   JWT_SECRET=your_secure_random_secret_here
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```

---

## Running the Application
Once both servers are running:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/health

---

## Roles & Access
- **Students**: Can Register/Login and place orders.
- **Admin/Chef**: Initial users should be seeded or added directly to the database.

---

## License
MIT
