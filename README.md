# Rated: Store Rating Platform

A full-stack web app where users rate registered stores from 1 to 5. One login serves three roles (System Administrator, Normal User, Store Owner), and each role sees its own tools.

**Stack:** Express.js · PostgreSQL · React (Vite) · JWT auth · Zod validation

## Quick start

Requirements: Node 18+ and PostgreSQL (or Docker).

```bash
# 1. Database (skip if you already run Postgres)
docker compose up -d

# 2. Backend
cd backend
npm install
cp .env.example .env        # edit DATABASE_URL / JWT_SECRET if needed
npm run db:init             # creates tables + demo data
npm run dev                 # http://localhost:5000

# 3. Frontend (new terminal)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| System Administrator | admin@roxiler.com | Admin@1234 |
| Store Owner | owner@roxiler.com | Password@123 |
| Normal User | user@roxiler.com | Password@123 |

The login page has one-click buttons that fill these in.

## Features by role

**System Administrator**
- Dashboard: total users, total stores, total ratings, plus rating distribution, top stores and latest ratings
- Add stores, normal users, store owners and other admins
- Users list (Name, Email, Address, Role) and Stores list (Name, Email, Address, Rating), both filterable by name, email, address and role
- User details dialog; store owners also show their store's rating
- Log out

**Normal User**
- Sign up (Name, Email, Address, Password) and log in
- Browse all stores, search by name and address
- Each row shows store name, address, overall rating, the user's own rating, and a Rate / Modify rating button
- One rating per store (1 to 5); modifying updates the same rating
- Change password, log out

**Store Owner**
- Log in, change password
- Dashboard: average rating, rating breakdown, and the list of users who rated the store
- Log out

All tables sort ascending and descending on every key column.

## Validation (frontend and backend)

| Field | Rule |
|---|---|
| Name | 20 to 60 characters |
| Address | up to 400 characters |
| Password | 8 to 16 characters, at least one uppercase letter and one special character |
| Email | standard email format |
| Rating | whole number 1 to 5 |

The 20 to 60 character rule is also applied to store names, since the brief lists it as the name rule.

## Database schema

```
users    (id, name, email, password_hash, address, role[admin|user|owner], created_at)
stores   (id, name, email, address, owner_id -> users, created_at)
ratings  (id, user_id -> users, store_id -> stores, rating 1..5, created_at, updated_at,
          UNIQUE(user_id, store_id))
```

Design choices: case-insensitive unique email indexes, CHECK constraints that mirror the validation rules, foreign keys with sensible delete behaviour, and indexes on the columns used for joins and filters. Full SQL is in `database/schema.sql`.

## API

| Method | Path | Access |
|---|---|---|
| POST | /api/auth/signup | public |
| POST | /api/auth/login | public |
| GET | /api/auth/me | any logged-in user |
| PUT | /api/auth/password | any logged-in user |
| GET | /api/admin/stats | admin |
| GET, POST | /api/admin/users | admin (GET accepts `name,email,address,role,sortBy,order`) |
| GET | /api/admin/users/:id | admin |
| GET, POST | /api/admin/stores | admin (GET accepts `name,email,address,sortBy,order`) |
| GET | /api/stores | normal user (`name,address,sortBy,order`) |
| PUT | /api/stores/:id/rating | normal user, body `{ "rating": 1-5 }` |
| GET | /api/owner/dashboard | store owner (`sortBy,order`) |

## Security and best practices

- Passwords hashed with bcrypt; JWT sessions that expire; role checks on every protected route
- All SQL is parameterised, and sort columns are whitelisted, so there is no SQL injection path
- Helmet headers, CORS limited to the frontend origin, rate limiting on auth routes, request size limit
- Validation with Zod on the server, mirrored on the client for instant feedback
- Consistent JSON errors; field-level messages shown next to inputs
- Accessible UI: labelled inputs, keyboard-operable tables and dialogs, visible focus, reduced-motion support, responsive down to phones

## Project structure

```
backend/src   config/ (db, init+seed)  middleware/ (auth, validate, errors)  routes/  utils/
frontend/src  pages/  components/  api.js  auth.jsx  styles.css
database/     schema.sql
```

## Deploying

Set `DATABASE_URL`, `DB_SSL=true` (for hosted Postgres), `JWT_SECRET` and `CLIENT_URL` on the backend. On the frontend set `VITE_API_URL` to your API's `/api` URL before `npm run build`.
