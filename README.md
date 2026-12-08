# MediSlot Clinic Appointment Booking System (ITUE301 Set B)

- **Student Roll No:** D25DIT078
- **Batch:** C
- **Course:** ITUE301 — Advanced Web Development Frameworks (Open-Book Practical Examination)
- **Tech Stack:** React (Vite) + Express.js + MongoDB (Mongoose) + `jsonwebtoken`, `bcrypt`, `node-cache`, Node.js `events`

---

## 1. MongoDB Setup

1. Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or use a MongoDB Atlas URI in MongoDB Compass).
2. Create `backend/.env` from `.env.example` (never commit `.env`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_jwt_secret_key
   ```
3. Seed sample doctors (4 doctors, including 1 unavailable) and test accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   Seeded test accounts:
   - **Patient:** `patient@medislot.com` / `Password@123`
   - **Doctor:** `doctor@medislot.com` / `Password@123`

---

## 2. Running Backend & Frontend

### Backend (`/backend`)
```bash
cd backend
npm install
npm start        # or: node server.js
```
Backend listens on `http://localhost:5000`.

### Frontend (`/frontend`)
Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Run the development server or production build:
```bash
cd frontend
npm install
npm run dev      # development server
npm run build    # production build (dist/)
```

---

## 3. Richardson Maturity Model Analysis (Task 3)

This API reaches **Level 2 (HTTP Verbs & Status Codes)** of the Richardson Maturity Model. It models resources with plural noun URIs under `/api/v1/` (`/doctors`, `/appointments`), uses appropriate HTTP methods (`GET`, `POST`, `PATCH`), and returns meaningful HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), while stopping short of Level 3 because responses do not embed HATEOAS hypermedia control links.

---

## 4. Lazy Loading Bundle Size Measurement (Task 2)

Measured using `npm run build` (`vite build`) in `/frontend`:

| Build State | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
| --- | --- | --- |
| Before lazy loading (eager import) | `178.06 kB` (`57.60 kB` gzip) | None (bundled into main JS) |
| After `React.lazy` + `Suspense` | `178.56 kB` (`57.97 kB` gzip)* | `0.93 kB` (`0.52 kB` gzip) |

*\*Note: `DoctorPanel` is split into its own separate chunk (`DoctorPanel-*.js`) loaded on demand only when `/doctor` is opened; the ~0.50 kB difference in `index` is Vite's dynamic-import preload helper.*

---

## 5. Cache Response-Time Measurement (Task 5b)

Measured against `GET /api/v1/doctors` (with cache invalidated between MISS samples via `PATCH /api/v1/doctors/:id`):

| Run | `X-Cache: MISS` (Server / End-to-End) | `X-Cache: HIT` (Server / End-to-End) |
| --- | --- | --- |
| Run 1 | `4 ms` (13.74 ms E2E) | `1 ms` (2.79 ms E2E) |
| Run 2 | `3 ms` (14.76 ms E2E) | `1 ms` (13.97 ms E2E) |
| Run 3 | `5 ms` (11.89 ms E2E) | `1 ms` (12.17 ms E2E) |
| **Average** | **`4.00 ms`** (`13.46 ms` E2E) | **`1.00 ms`** (`9.64 ms` E2E) |

**Interpretation:** Cache hits skip the MongoDB query and BSON-to-JS deserialization completely, reducing server processing time by ~75% (`4.00 ms` down to `1.00 ms`) and delivering consistent sub-millisecond handler execution under load.

---

## 6. Multi-Instance Scaling Analysis (Task 5d)

Running 3 Express instances behind a load balancer breaks all three in-memory mechanisms because stateless services must not rely on per-process state. First, `node-cache` creates 3 isolated caches: a `PATCH /doctors/:id` invalidation only clears the cache on the single instance that handled the write, leaving stale availability on the other two instances — replace `node-cache` with a shared distributed cache such as **Redis** (`GET`/`DEL` across all instances). Second, an in-process `EventEmitter` only executes listeners inside the emitting process and loses queued 2-second reminders if that instance restarts or crashes — replace it with a durable external message queue/broker (**RabbitMQ**, **BullMQ/Redis**, or **Kafka**) consumed by worker processes. Third, the read-then-insert slot-clash check (`findOne` followed by `create`) suffers a TOCTOU race condition across concurrent instances booking the same slot — enforce atomicity at the database layer using a **MongoDB unique partial compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` (`partialFilterExpression: { status: { $ne: 'cancelled' } }`) or a distributed lock.
