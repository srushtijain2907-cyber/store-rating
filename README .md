# Store rating platform

A web app where people rate stores from 1 to 5. There is one login page for everyone, and what you see after logging in depends on your role: system administrator, normal user or store owner. I built it for the Roxiler Systems FullStack Intern coding challenge. The app is called "Rated" in the interface.

It uses Express.js, PostgreSQL and React (built with Vite). Login sessions use JWT.

## Screenshots

<img width="975" height="464" alt="image" src="https://github.com/user-attachments/assets/30a2b1f4-6133-4eae-af92-a3968cf119bf" />

<img width="975" height="491" alt="image" src="https://github.com/user-attachments/assets/d0b560d5-42cc-474e-94f6-059477600280" />

<img width="975" height="488" alt="image" src="https://github.com/user-attachments/assets/a6cbce2b-5582-4f46-9a92-d5abb1f87269" />

<img width="975" height="492" alt="image" src="https://github.com/user-attachments/assets/4dde4b8f-8da5-4f88-aefe-332da9b6af5c" />

<img width="975" height="519" alt="image" src="https://github.com/user-attachments/assets/894060a5-a45f-4361-9776-319b7d7e57c0" />

<img width="975" height="518" alt="image" src="https://github.com/user-attachments/assets/36bda68e-367b-4f01-bc00-d9c180937959" />

## What each role can do

The administrator sees a dashboard with the total number of users, stores and ratings, plus a breakdown of ratings by star count, the top rated stores and the latest ratings. They can add stores, normal users, store owners and other admins. The users list and the stores list can each be filtered by name, email and address (and role, for users) and sorted by any column. Clicking a user opens their details, and for a store owner that includes the average rating of their store.

A normal user can sign up, log in and change their password. They can browse every store and search by name or address. Each store row shows the overall rating, the rating that user gave, and a button to rate or change it. A user has one rating per store, so changing it updates the existing one.

A store owner logs in and lands on a dashboard with their store's average rating, a breakdown by stars, and a table of the users who rated it. They can change their password too.

Every role can log out from the sidebar.

## Running it locally

You need Node.js 18 or newer and either Docker or a local PostgreSQL.

Start the database. With Docker, run this from the project root:

```bash
docker compose up -d
```

This creates a database called `store_rating` with user `postgres` and password `postgres`. If you use a local PostgreSQL instead, create a database named `store_rating` yourself.

Set up and start the backend:

```bash
cd backend
npm install
cp .env.example .env
npm run db:init
npm run dev
```

On Windows Command Prompt, use `copy .env.example .env` instead of `cp`. Open `.env` and set `JWT_SECRET` to any long random string. If your PostgreSQL password is not `postgres`, update `DATABASE_URL` as well. `npm run db:init` creates the tables and adds demo data, and it skips the demo data if users already exist. The API runs on http://localhost:5000.

In a second terminal, start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server forwards `/api` requests to the backend.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| System administrator | admin@roxiler.com | Admin@1234 |
| Store owner | owner@roxiler.com | Password@123 |
| Normal user | user@roxiler.com | Password@123 |

The login page has buttons that fill these in.

## Validation

The same rules run in the browser and on the server, so the server never trusts the form.

| Field | Rule |
|---|---|
| Name | 20 to 60 characters |
| Address | up to 400 characters |
| Password | 8 to 16 characters, with at least one uppercase letter and one special character |
| Email | standard email format |
| Rating | a whole number from 1 to 5 |

The brief gives the name rule without saying which names it covers. I applied it to store names as well as user names.

## Database

There are three tables.

```
users    id, name, email, password_hash, address, role (admin | user | owner), created_at
stores   id, name, email, address, owner_id (references users), created_at
ratings  id, user_id, store_id, rating (1 to 5), created_at, updated_at
         unique on (user_id, store_id)
```

Emails are unique regardless of letter case. Name length and the 1 to 5 rating range are also enforced with CHECK constraints, and address has a 400 character limit, so bad data cannot get in through a path that skips the API. Deleting a user deletes their ratings. Deleting a store owner leaves the store in place with no owner. The full SQL is in `database/schema.sql`.

## API

| Method | Path | Who can call it |
|---|---|---|
| POST | /api/auth/signup | anyone |
| POST | /api/auth/login | anyone |
| GET | /api/auth/me | any logged-in user |
| PUT | /api/auth/password | any logged-in user |
| GET | /api/admin/stats | admin |
| GET, POST | /api/admin/users | admin |
| GET | /api/admin/users/:id | admin |
| GET, POST | /api/admin/stores | admin |
| GET | /api/stores | normal user |
| PUT | /api/stores/:id/rating | normal user |
| GET | /api/owner/dashboard | store owner |

The list endpoints accept filter parameters (`name`, `email`, `address`, and `role` for users) and sorting parameters (`sortBy` and `order`, which is `asc` or `desc`).

## How it is put together

The backend is split into routes, middleware and small utility files. Middleware handles checking the JWT, checking the role and validating request bodies with Zod. Passwords are hashed with bcrypt. Every SQL query uses parameters, and the column used for sorting is picked from a fixed list, so user input never ends up inside the SQL text. The server also uses Helmet, a CORS rule limited to the frontend address, a rate limit on the auth routes and a cap on request size.

On the frontend, `api.js` wraps `fetch` and attaches the token, `auth.jsx` holds the logged-in user, and `App.jsx` has route guards that send people to the page for their role. The sortable table headers, modals, star inputs and toasts live in `components/ui.jsx`. The sign-up form and the admin "add user" form share one component.

```
backend/src    config, middleware, routes, utils
frontend/src   pages, components, api.js, auth.jsx, styles.css
database       schema.sql
```

## Known limits

The lists are not paginated, which is fine for a few hundred rows but would need work beyond that. A store owner's dashboard shows only their first store, because the brief describes one store per owner. There are no automated tests yet. I tested the main flows by hand in the browser against a real PostgreSQL database: logging in as each role, filtering and sorting the tables, rating and re-rating a store, and the validation messages.

## Deploying

On the backend, set `DATABASE_URL`, `JWT_SECRET` and `CLIENT_URL`, and set `DB_SSL=true` if your hosted PostgreSQL needs SSL. On the frontend, set `VITE_API_URL` to the public address of the API (ending in `/api`) before running `npm run build`.
