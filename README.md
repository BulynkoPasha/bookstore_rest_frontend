# BookStore Frontend

React single-page application for the **BookStore** online bookstore: catalog, cart, personal account and a back office for managers and admins.

> Backend (Spring Boot REST API): [bookstore_rest](https://github.com/BulynkoPasha/bookstore_rest)

## Features

**Storefront**
- Book catalog with debounced search (EN/RU), category filter chips and pagination
- Book page with description, rating, reviews and a favorites button
- Language switch (RU/EN): titles, authors, descriptions and category names are shown in the selected language
- Currency switch (USD / EUR / BYN) applied to all prices
- About page with delivery, payment and contact information

**Account**
- Registration (optional phone in international format), login, show/hide password
- Password recovery: request a link by email, then set a new password
- Personal account: favorites, order history, my reviews, profile settings
- Cart with quantity editing; shipping address is prefilled from the profile

**Manager panel** (`/manager`)
- Books: add, edit, delete, search, sort
- Orders: expandable items, customer contacts, status filter and status change

**Admin panel** (`/admin`)
- Everything in the manager panel, plus:
- Users: edit profile data, toggle Admin / Manager roles, delete
- Action log: who did what and when (books, orders, users)

## Routes

| Path | Page | Access |
|------|------|--------|
| `/`, `/books/:id`, `/about` | Catalog, book details, about | Public |
| `/login`, `/register` | Authentication | Public |
| `/forgot-password`, `/reset-password` | Password recovery | Public |
| `/cart`, `/orders`, `/profile` | Cart, orders, account | Authenticated |
| `/manager` | Manager panel | Manager, Admin |
| `/admin` | Admin panel | Admin |

Roles are read from the JWT payload, and the backend enforces the same rules on every endpoint.

## Tech stack

React 18, Vite, Material UI, React Router, Axios, i18next, Nginx (production), Docker.

## Getting started

### Local development

The backend must be running on `http://localhost:8080` (see the [backend README](https://github.com/BulynkoPasha/bookstore_rest)).

```bash
npm install
npm run dev
```

The app opens on `http://localhost:5173`.

### Production with Docker

The full stack (database + backend + frontend) is started from the backend repository:

```bash
cd ../bookstore_rest
docker-compose up --build
```

The frontend image is built in two stages (Node build, then Nginx). Nginx serves the static files at `http://localhost` and proxies `/api` to the backend, so no CORS setup is needed.

## Configuration

The API base URL is chosen in `src/api/axios.js`:

| Mode | Base URL |
|------|----------|
| `npm run dev` | `http://localhost:8080/api/v1` |
| Production build | `/api/v1` (proxied by Nginx) |
| Custom | set `VITE_API_URL` |

## Project structure

```
src/
├── api/          Axios instance with JWT interceptor
├── components/   Navbar, BookCard
├── context/      AuthContext (JWT, roles), SettingsContext (language, currency)
├── locales/      ru / en translation files
├── pages/        Home, BookDetail, Cart, Orders, Profile, Admin, Manager, auth pages, About
├── utils/        helpers for localized book and category fields
├── App.jsx       routes and route guards
└── i18n.js       i18next setup
```
