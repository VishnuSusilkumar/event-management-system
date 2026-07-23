# Event Management System

A small full-stack app for creating and managing events across different timezones. You switch between profiles, each with its own timezone, and see event times the way that person would.

## What’s in here

- **Profiles** — create people (or personas), set their timezone, and switch between them
- **Events** — create events tied to one or more profiles, with start/end times in a chosen timezone
- **Timezone-aware display** — times convert based on the active profile
- **Update history** — edits to an event are logged so you can see what changed

## Stack

| Layer    | Tech                                      |
| -------- | ----------------------------------------- |
| Frontend | React, Vite, Redux Toolkit, Axios, Day.js |
| Backend  | Node.js, Express, Mongoose                |
| Database | MongoDB                                   |

## Project layout

```
event-management-system/
├── backend/          # Express API
│   └── src/
│       ├── controllers/
│       ├── services/
│       ├── repositories/
│       ├── models/
│       ├── routes/
│       └── ...
└── frontend/         # React + Vite UI
    └── src/
        ├── components/
        ├── features/     # Redux slices
        ├── pages/
        └── api/
```

The backend follows a layered setup: routes → controllers → services → repositories.

## Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally, or a MongoDB Atlas connection string

## Setup

### 1. Clone and install

```bash
git clone <repo-url>
cd event-management-system

cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment variables

**Backend** — create `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/event-management
```

**Frontend** — create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Point `VITE_API_URL` at whatever port your backend is using.

### 3. Run it

In one terminal:

```bash
cd backend
npm run dev
```

In another:

```bash
cd frontend
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

For a plain Node start without nodemon:

```bash
cd backend
npm start
```

## API overview

| Method | Endpoint               | What it does              |
| ------ | ---------------------- | ------------------------- |
| GET    | `/api/profiles`        | List profiles             |
| POST   | `/api/profiles`        | Create a profile          |
| PATCH  | `/api/profiles/:id`    | Update a profile          |
| GET    | `/api/events`          | List events (filterable)  |
| POST   | `/api/events`          | Create an event           |
| GET    | `/api/events/:id`      | Get one event             |
| PATCH  | `/api/events/:id`      | Update an event           |
| GET    | `/api/events/:id/logs` | Get that event’s edit log |

A quick health check: `GET /` should respond that the API is running.

## Notes

- Event times are stored in UTC and converted using the event timezone / active profile timezone when shown.
- Make sure MongoDB is up before starting the backend, or the server won’t boot.
