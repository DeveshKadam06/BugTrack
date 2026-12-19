## Live Demo

- **Frontend (Vercel):** https://bugtrack-smoky.vercel.app
- **Backend API (Render):** https://bugtrack-api-5vyf.onrender.com
- **Backend Health Check:** https://bugtrack-api-5vyf.onrender.com/api/health
- **Database:** MongoDB Atlas (cloud-hosted database)

## Technology Stack

- **Frontend:** React.js, Vite, Axios
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas, Mongoose
- **Deployment:** Vercel (Frontend), Render (Backend)
  
# BugTrack - Software Bug and Issue Management System

BugTrack is a MERN-stack dashboard for reporting, viewing, searching, editing, updating, and deleting software bugs.

It helps a development team record defects, prioritise them, assign categories, track resolution progress and review current issue counts.

## Problem Statement

Software teams need a clear way to record defects, prioritise them, track their status, and review the number of unresolved issues. BugTrack provides a simple single-workspace dashboard for these day-to-day issue-management tasks.

## Features

- Create, edit, delete, and update bug status
- Open bug titles in a details view
- Search bug titles and descriptions
- Combine search with status and priority filters
- Clear search and filters
- Dashboard statistics for total, open, in-progress, and resolved bugs
- Loading, empty, success, and error states
- Responsive desktop and mobile layout
- Profile workspace dropdown with Developer, BugTrack Workspace, and Settings
- Category/module support and combined category filtering
- Sorting by newest, oldest and highest priority
- Paginated bug table
- Form validation and duplicate-submission prevention
- Delete confirmation dialog

## Tech Stack

- React 19
- Vite
- Axios
- Lucide React
- Node.js
- Express 5
- MongoDB Atlas
- Mongoose

## Project Structure

```text
BugTrack/
  client/
    src/
      App.jsx
      App.css
      index.css
      main.jsx
  server/
    src/
      app.js
      server.js
      config/db.js
      controllers/bugController.js
      models/Bug.js
      routes/bugRoutes.js
    test/
  README.md
```

## Application Architecture

The React frontend sends HTTP requests to the Express API through Axios. Express controllers validate requests and perform Mongoose operations against MongoDB Atlas. Mongoose applies the Bug schema, enum values, required fields, length limits, and timestamps. The frontend refreshes both the bug list and dashboard statistics after CRUD and status changes.

```mermaid
flowchart LR
  UI[React + Vite] -->|Axios HTTP| API[Express API]
  API -->|Mongoose| DB[(MongoDB Atlas)]
```

## Installation

Use Node.js 18 or newer.

```powershell
cd C:\Users\Devesh Kadam\OneDrive\Desktop\BugTrack\client
npm install

cd C:\Users\Devesh Kadam\OneDrive\Desktop\BugTrack\server
npm install
```

## Environment Setup

Create `server/.env` using `server/.env.example` as a template. For local frontend configuration, copy `client/.env.example` to `client/.env`.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string_here
FRONTEND_URL=http://localhost:5173
```

```env
VITE_API_URL=http://localhost:5000
```

Keep real MongoDB credentials private. Do not commit `.env`.

## Run the Project

Start the backend:

```powershell
cd C:\Users\Devesh Kadam\OneDrive\Desktop\BugTrack\server
npm run dev
```

Start the frontend in a second terminal:

```powershell
cd C:\Users\Devesh Kadam\OneDrive\Desktop\BugTrack\client
npm run dev
```

Open the Vite URL printed in the terminal. The API runs at `http://localhost:5000`.

## Deployment

### GitHub

1. Initialize or open the existing repository.
2. Confirm `.env` files are ignored and commit only `.env.example` files.
3. Push the `client` and `server` folders in the existing repository; do not push a new copy of the project.
4. Use the repository root as a monorepo and configure each hosting service with the appropriate subdirectory.

### MongoDB Atlas

1. Create or use an existing Atlas cluster.
2. Add the Render backend IP/network configuration or allow the required Atlas network access.
3. Create a database user with the minimum required database permissions.
4. Copy the Atlas connection string into the Render environment variable `MONGODB_URI`.
5. Use a placeholder only in source files and documentation; never commit or paste the real credential.

### Render Backend

Configure a Render Web Service using:

- Root directory: `server`
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Set these Render environment variables:

```text
MONGODB_URI=your_mongodb_connection_string_here
FRONTEND_URL=https://your-vercel-app.vercel.app
PORT=5000
```

Render supplies a dynamic `PORT` value when available. The server listens on `0.0.0.0` and reads `process.env.PORT`.

### Vercel Frontend

Configure a Vercel project using:

- Root directory: `client`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

Set this Vercel environment variable:

```text
VITE_API_URL=https://your-render-service.onrender.com
```

The frontend automatically adds `/api/bugs` to an origin that does not already end with `/api/bugs`. After the backend is available, set `FRONTEND_URL` on Render to the final Vercel URL and redeploy the backend.

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/api/health` | Backend health check |
| GET | `/api/bugs` | List bugs; supports `search`, `status`, `priority`, `category`, and `sort` query parameters |
| GET | `/api/bugs/stats` | Dashboard statistics |
| GET | `/api/bugs/:id` | Get one bug |
| POST | `/api/bugs` | Create a bug |
| PUT | `/api/bugs/:id` | Update bug fields or status |
| DELETE | `/api/bugs/:id` | Delete a bug |

Allowed statuses:

- Open
- In Progress
- Resolved

Allowed priorities:

- Low
- Medium
- High
- Critical

## Validation and Testing

Frontend checks:

```powershell
cd C:\Users\Devesh Kadam\OneDrive\Desktop\BugTrack\client
npm run lint
npm run build
```

Backend tests use Node's built-in test runner and do not connect to MongoDB:

```powershell
cd C:\Users\Devesh Kadam\OneDrive\Desktop\BugTrack\server
npm test
```

## Screenshots

![BugTrack Dashboard](docs/screenshots/dashboard.png)

![Bug Reporting and Editing](docs/screenshots/report%20and%20edit%20bug.png)


## AI Development Experience – Code0

Code0 was used as an AI-assisted development tool to review and improve selected parts of the existing BugTrack project.

### Tasks performed using Code0

1. **Backend Code Review:** Reviewed the existing Express backend structure and bug controller to understand the current implementation.
2. **Validation Improvements:** Identified potential issues involving missing request bodies and invalid or repeated query parameters.
3. **Error Handling:** Helped implement focused validation and error-handling improvements while preserving the existing CRUD operations.
4. **Backend Testing:** Helped add and improve backend tests covering request validation and malformed JSON handling.
5. **Testing and Review:** Ran the backend test suite and reviewed the Git diff to check the changes.

### Independent Verification

I reviewed the proposed changes and verified that the existing CRUD handlers were preserved. The reported backend test result was **16 tests passed and 0 failed**.

Code0 was used as an assistance tool; I reviewed its proposed changes rather than accepting every suggestion blindly.
