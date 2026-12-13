# SportTrack — Sport Task Management System

SportTrack is a web-based task and schedule management system designed for team sports clubs. It follows a **3-tier Client-Server / MVC architecture** and implements three core modules from the project report:
- **Module 1: Authentication** (`Login`, `Logout`, role-based dashboard)
- **Module 4: Schedule** (View, create, and delete training sessions and matches with time conflict detection)
- **Module 6: Submission & Grading** (Players submit task work, coaches review submissions and assign scores with feedback)

## Tech Stack

- **Frontend:** Vue.js 3 (Options API), Vue Router 4, Vite, HTML5 / CSS3
- **Backend:** Node.js, Express.js, CORS
- **Database:** SQLite (`sqlite3`)

## Project Structure

```text
sporttrack/
├── README.md
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── db.js
│   ├── schema.sql
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── scheduleRoutes.js
│   │   └── submissionRoutes.js
│   └── controllers/
│       ├── authController.js
│       ├── scheduleController.js
│       └── submissionController.js
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── index.html
    └── src/
        ├── main.js
        ├── App.vue
        ├── assets/
        │   └── main.css
        ├── router/
        │   └── index.js
        └── views/
            ├── LoginView.vue
            ├── DashboardView.vue
            ├── ScheduleView.vue
            └── SubmissionView.vue
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` (included with Node.js)

## Getting Started

Both the **backend** and the **frontend** must run simultaneously in two separate terminals.

### 1. Start the Backend (Terminal 1)

```bash
cd backend
npm install
npm start
```

The API will run on `http://localhost:3000`.  
On first startup, `db.js` automatically creates the SQLite database (`sporttrack.db`) and initializes all tables and seed data from `schema.sql`.

### 2. Start the Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open the URL displayed by Vite in your browser (usually `http://localhost:5173`).

## Test Accounts

The following demo accounts are automatically created in the database:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@sporttrack.com` | `admin123` | Create & delete schedule events, view schedule and tasks |
| **Coach** | `coach@sporttrack.com` | `coach123` | View schedule, review player submissions, grade tasks & give feedback |
| **Player** | `player@sporttrack.com` | `player123` | View schedule, submit completed tasks, view evaluation scores |

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Authenticate a user with `email` and `password`
- `POST /api/auth/logout` — Log out the current user

### Schedule (`/api/schedules`)
- `GET /api/schedules` — List all scheduled events
- `GET /api/schedules/:scheduleID` — Get details of a specific event
- `POST /api/schedules` — Create a new event (checks for time/location conflicts)
- `DELETE /api/schedules/:scheduleID` — Delete a scheduled event

### Submissions & Grading (`/api/submissions`)
- `GET /api/submissions/tasks` — List all assigned tasks
- `POST /api/submissions/submit` — Submit work for a task (`playerID`, `taskID`, `filePath`)
- `GET /api/submissions/task/:taskID` — View all submissions for a specific task
- `PUT /api/submissions/:submissionID/grade` — Grade a submission (`score`, `feedback`, `maxScore`)