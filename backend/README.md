# Canteen Ordering — Backend

Quick guide to run the backend locally, required environment variables, and main API endpoints with example request bodies.

---

## 🚀 Run locally

1. Install dependencies

   cd backend && npm install

2. Create environment file

   - Copy `.env.example` → `.env` and set values (see **Environment variables** below).

3. Seed admin/chef (optional)

   cd backend && npm run seed

4. Start server

   - Development: `npm run dev` (nodemon)
   - Production: `npm start`

Server default: http://localhost:5000 (configurable via `PORT`)

---

## 🔐 Environment variables

Set these in `backend/.env` (or in your environment):

- `PORT` — server port (default 5000)
- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — JWT signing secret
- `CLIENT_URL` — allowed CORS origin (optional)

Twilio (optional — required for WhatsApp notifications):
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_WHATSAPP_FROM` (WhatsApp-enabled Twilio number, e.g. `whatsapp:+1415...` or `+1415...` depending on config)

---

## 📦 Response shape

All successful responses use:

```
{ "success": true, "data": { ... } }
```

Errors use:

```
{ "success": false, "message": "...", "details": { ... } }
```

---

## 🔁 Useful scripts

- `npm run dev` — start in dev (nodemon)
- `npm run start` — start production
- `npm run seed` — seed an ADMIN and a CHEF user

---

## 📘 API Endpoints (examples)

Base URL: `/api`

### 1) Register — POST /api/auth/register
- Public
- Body (JSON):

```json
{
  "name": "Student Name",
  "rollNo": "STUD001",
  "phone": "+14155552671",   // E.164 required
  "password": "StrongPass123!"
}
```

- Success response (201):

```json
{ "success": true, "data": { "token": "<jwt>", "user": { "id", "name","rollNo","phone","role" } } }
```

---

### 2) Login — POST /api/auth/login
- Public
- Body:

```json
{ "rollNo": "STUD001", "password": "StrongPass123!" }
```

- Success response (200): returns `{ token, user }` (same shape as register)

- Use the returned JWT in `Authorization: Bearer <token>` for protected routes.

---

### 3) Create menu item (ADMIN only) — POST /api/admin/menu
- Protected: `Authorization: Bearer <token>` (ADMIN role)
- Body:

```json
{
  "name": "Veg Sandwich",
  "price": 45.5,
  "category": "Sandwiches",
  "isAvailable": true,
  "imageUrl": "https://.../sandwich.jpg"
}
```

- Success (201): `{ success: true, data: { item } }`

---

### 4) Place order (STUDENT only) — POST /api/orders
- Protected: `Authorization: Bearer <token>` (STUDENT role)
- Body:

```json
{
  "items": [ { "menuItemId": "<menuItemId>", "qty": 2 }, { "menuItemId": "<menuItemId>", "qty": 1 } ],
  "notes": "No onions, please"   // accepted by controller but NOT persisted by default
}
```

- Behavior:
  - Verifies items exist and `isAvailable === true`
  - Creates item *snapshots* (name, price, qty, subtotal)
  - Computes `total`, assigns a daily `tokenNumber` and stores order (status stored as `pending`)

- Success (201): `{ success: true, data: { order } }`

---

### 5) Update order status (CHEF or ADMIN) — PATCH /api/orders/:id/status
- Protected: `Authorization: Bearer <token>` (CHEF or ADMIN)
- Body:

```json
{ "status": "READY" }
```

- Allowed client statuses: `PLACED`, `PREPARING`, `READY`, `COLLECTED`, `CANCELLED`.
- Enforced transitions:
  - PLACED → PREPARING → READY → COLLECTED
  - PLACED → CANCELLED

- Special behavior when status becomes `READY`:
  - The backend attempts to send a WhatsApp via Twilio to the student's phone.
  - If WhatsApp send succeeds: `order.notification.whatsappSent = true` and messageId is recorded.
  - If WhatsApp fails: status remains `READY` but `order.notification.whatsappError` is stored.

- Success (200): `{ success: true, data: { order } }` (order contains status, notification fields)

---

## 🔎 Notes & tips
- Phone numbers must be E.164 (e.g. `+14155552671`) for registration and WhatsApp.
- Admin/chef seed users are created by `npm run seed` (see `backend/src/scripts/seed.js`).
- Menu listing (public): `GET /api/menu` — returns `isAvailable === true` items sorted by category then name.
- Student orders: `GET /api/orders/my` (STUDENT only) — returns user's orders (newest first).
- Chef/Admin queue: `GET /api/orders/active` (CHEF/ADMIN) — returns active orders (oldest first) with student info.

---

If you want, I can add Postman examples or OpenAPI schema next. ✨
