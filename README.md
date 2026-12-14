# SportTrack — Sport Task Management System

SportTrack is a web-based task, schedule, and team management system designed for team sports clubs. It follows a **3-tier Client-Server / MVC architecture** and implements all six modules from the UML design:
- **Module 1: Authentication** (`Login`, `Logout`, `ChangePassword`, `ResetPassword`, role-based dashboard)
- **Module 2: Account & Roles** (Administrators can list, create, delete user accounts, and update role permissions)
- **Module 3: Tactical Sheets** (Coaches can upload, update, and delete tactical sheets; all team members can view them)
- **Module 4: Schedule & Notifications** (View, create, modify, and delete training sessions and matches with time conflict detection and automatic team notifications)
- **Module 5: Task Management** (Coaches can create and update tasks with instructions, deadlines, and maximum scores)
- **Module 6: Submission & Grading** (Players upload real files or links for assigned tasks; coaches review submissions, save drafts, publish grades with feedback, or flag submissions for resubmission)

## Tech Stack

- **Frontend:** Vue.js 3 (Options API), Vue Router 4, Vite, HTML5 / CSS3
- **Backend:** Node.js, Express.js, CORS, Multer (file uploads)
- **Database:** MySQL (`mysql2`)

## Project Structure

```text
sporttrack/
├── README.md
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── db.js
│   ├── schema.sql
│   ├── uploads/
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── scheduleRoutes.js
│   │   ├── tacticalRoutes.js
│   │   └── submissionRoutes.js
│   └── controllers/
│       ├── authController.js
│       ├── scheduleController.js
│       ├── tacticalController.js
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
            ├── TacticalView.vue
            └── SubmissionView.vue
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` (included with Node.js)
- **MySQL 8+** running locally (make sure your database credentials match `backend/db.js`)

## Getting Started

Both the **backend** and the **frontend** must run simultaneously in two separate terminals.

### 1. Configure & Start the Backend (Terminal 1)

1. Ensure MySQL is running and verify the connection settings (`host`, `user`, `password`, `database`) in `backend/db.js`.
2. Ensure the `backend/uploads/` folder exists (for storing uploaded submission files).
3. Install dependencies and start the server:

```bash
cd backend
npm install
npm start
```

The API will run on `http://localhost:3000`.  
On startup, `db.js` automatically connects to MySQL, creates the `sporttrack` database if it does not exist, and initializes all tables (`User`, `Schedule`, `Task`, `TaskSubmission`, `TacticalSheet`, `Notification`) and seed data from `schema.sql`.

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
| **Administrator** | `admin@sporttrack.com` | `admin123` | Create, update roles & delete user accounts; create, modify & delete schedule events; view schedules, notifications, tactical sheets, and tasks |
| **Coach** | `coach@sporttrack.com` | `coach123` | Manage tactical sheets (upload/edit/delete), create & update tasks, review player submissions, save draft grades, publish scores with feedback, and flag submissions for resubmission |
| **Player** | `player@sporttrack.com` | `player123` | View schedules, notifications, and tactical sheets; submit completed tasks (file upload or URL); view published evaluation scores and feedback |

## API Endpoints

### Authentication & Account Management (`/api/auth`)
- `POST /api/auth/login` — Authenticate a user with `email` and `password`
- `POST /api/auth/logout` — Log out the current user
- `PUT /api/auth/change-password` — Change password for a logged-in user (`userID`, `currentPassword`, `newPassword`)
- `POST /api/auth/reset-password` — Reset a forgotten password (`email`, `newPassword`)
- `GET /api/auth/users` — List all registered user accounts (Administrator)
- `POST /api/auth/users` — Create a new user account (`name`, `email`, `password`, `role`)
- `PUT /api/auth/users/:userID/role` — Update a user's role permissions (`role`)
- `DELETE /api/auth/users/:userID` — Delete a user account

### Tactical Sheets (`/api/tactical-sheets`)
- `GET /api/tactical-sheets` — List all available tactical sheets
- `POST /api/tactical-sheets` — Upload a new tactical sheet (`title`, `description`, `filePath`, `coachID`)
- `PUT /api/tactical-sheets/:sheetID` — Update an existing tactical sheet
- `DELETE /api/tactical-sheets/:sheetID` — Delete a tactical sheet

### Schedule & Notifications (`/api/schedules`)
- `GET /api/schedules` — List all scheduled events
- `GET /api/schedules/notifications` — List the 10 most recent team notifications
- `GET /api/schedules/:scheduleID` — Get details of a specific event
- `POST /api/schedules` — Create a new event (checks for time/location conflicts and creates a notification)
- `PUT /api/schedules/:scheduleID` — Modify an existing scheduled event
- `DELETE /api/schedules/:scheduleID` — Delete a scheduled event

### Tasks, Submissions & Grading (`/api/submissions`)
- `GET /api/submissions/tasks` — List all assigned tasks
- `POST /api/submissions/tasks` — Create a new task (`title`, `instructions`, `deadline`, `maxScore`, `coachID`)
- `PUT /api/submissions/tasks/:taskID` — Update an existing task
- `POST /api/submissions/submit` — Submit work for a task (`multipart/form-data` with optional `file` upload via Multer, or `filePath` URL/text)
- `GET /api/submissions/task/:taskID` — View all submissions for a specific task
- `PUT /api/submissions/:submissionID/grade` — Save a grade as `Draft` or publish as `Graded` (`score`, `feedback`, `maxScore`, `status`)
- `PUT /api/submissions/:submissionID/flag` — Flag a submission as `Resubmission Required`