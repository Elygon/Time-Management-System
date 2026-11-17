# Time Management System - Backend API Documentation

Welcome to the **Time Management System API** documentation. This guide is crafted specifically for the Frontend Developer to integrate smoothly with the backend.

---

## 🚀 Base URL & Setup

* **Local Base URL:** `http://localhost:2900`
* **Production Base URL:** `https://your-production-url.onrender.com` (replace with live Render link)

---

## 🔒 Authentication & Global Headers

All routes except Registration, Login, and Password Reset require authentication.
For protected endpoints, **you MUST pass two headers**:

```http
Authorization: Bearer <accessToken>
From: user
Content-Type: application/json
```

> ⚠️ **Important:** Notice the `From: user` header! The backend auth middleware enforces this header. Always include it alongside `Authorization`.

---

## 📦 Response Format

All responses follow a consistent JSON structure:

### Success Response:
```json
{
  "status": "ok" or "success",
  "msg": "Friendly message",
  "data": { ... } // (Optional)
}
```

### Error Response:
```json
{
  "status": "error",
  "msg": "Reason for failure"
}
```

---

## 📋 Table of Endpoints

1. [Authentication (`/auth`)](#1-authentication-auth)
2. [Tasks (`/task`)](#2-tasks-task)
3. [Time Logging & Today Dashboard (`/timeLog`)](#3-time-logging--today-dashboard-timelog)
4. [Projects (`/project`)](#4-projects-project)
5. [User Profile & Settings (`/profile`)](#5-user-profile--settings-profile)

---

## 1. Authentication (`/auth`)

### 1.1 Register User
* **URL:** `POST /auth/register`
* **Headers:** `Content-Type: application/json`
* **Request Body:**
```json
{
  "name": "Jerry Doe",
  "email": "jerry@example.com",
  "password": "Password123"
}
```
* **Success Response (201):**
```json
{
  "status": "success",
  "msg": "success",
  "data": {
    "_id": "6732f...",
    "name": "Jerry Doe",
    "email": "jerry@example.com",
    "preferences": {
      "theme": "system",
      "timeFormat": "24h",
      "weekStartsOn": 1,
      "defaultReminderMins": 10
    },
    "createdAt": "2026-11-16T08:00:00.000Z"
  }
}
```

---

### 1.2 Login
* **URL:** `POST /auth/login`
* **Headers:** `Content-Type: application/json`
* **Request Body:**
```json
{
  "email": "jerry@example.com",
  "password": "Password123"
}
```
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "data": {
    "user": {
      "_id": "6732f...",
      "name": "Jerry Doe",
      "email": "jerry@example.com",
      "preferences": { ... },
      "createdAt": "..."
    },
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi..."
  }
}
```
> 💡 **Store `accessToken` in memory/localStorage and use it for protected calls.** Store `refreshToken` to renew tokens when expired.

---

### 1.3 Refresh Access Token
When the 1-hour `accessToken` expires:
* **URL:** `POST /auth/refresh`
* **Request Body:**
```json
{
  "refreshToken": "eyJhbGciOi..."
}
```
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "data": {
    "accessToken": "eyJhbGciOi..."
  }
}
```

---

### 1.4 Logout
Revokes the current session refresh token:
* **URL:** `POST /auth/logout`
* **Request Body:**
```json
{
  "refreshToken": "eyJhbGciOi..."
}
```
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "Logged out successfully"
}
```

---

### 1.5 Change Password (Logged-in User)
* **URL:** `POST /auth/change-password`
* **Headers:** `Authorization`, `From: user`
* **Request Body:**
```json
{
  "oldPassword": "Password123",
  "newPassword": "NewSecretPassword123",
  "confirmNewPassword": "NewSecretPassword123"
}
```

---

### 1.6 Forgot Password
* **URL:** `POST /auth/forgot-password`
* **Request Body:**
```json
{
  "email": "jerry@example.com"
}
```

---

## 2. Tasks (`/task`)

All task endpoints require `Authorization: Bearer <token>` and `From: user`.

### 2.1 Create Task
* **URL:** `POST /task/create`
* **Request Body:**
```json
{
  "title": "Call the bank",
  "projectId": "6af...",              // Optional: assign to project from Project dropdown
  "category": "work",                 // Optional: 'personal' | 'study' | 'work'
  "duration": 30,                     // Optional: duration in minutes (15, 30, 60, 120)
  "priority": "normal",               // 'low' | 'normal' (or 'medium') | 'high' | 'urgent'
  "startAt": "2026-11-17T10:00:00.000Z",
  "dueAt": "2026-11-17T10:30:00.000Z",// Optional: automatically calculated as startAt + duration if omitted
  "reminderMins": 15,                 // Optional: Minutes before start time
  "reminderEnabled": true,            // Optional: boolean (defaults to true if reminderMins > 0)
  "description": "Discuss overdraft"  // Optional
}
```
* **Success Response (201):**
```json
{
  "status": "ok",
  "msg": "success",
  "data": {
    "_id": "6af40...",
    "projectId": "6af...",
    "title": "Call the bank",
    "category": "work",
    "duration": 30,
    "priority": "medium",
    "startAt": "2026-11-17T10:00:00.000Z",
    "dueAt": "2026-11-17T10:30:00.000Z",
    "reminderEnabled": true,
    "reminderAt": "2026-11-17T09:45:00.000Z",
    "status": "pending",
    "createdAt": "2026-11-17T08:15:00.000Z"
  }
}
```

---

### 2.2 View All Tasks
* **URL:** `POST /task/all`
* **Request Body:** `{}`
* **Response:** Returns an array of tasks and the total `count`.

---

### 2.3 View Single Task
* **URL:** `POST /task/single`
* **Request Body:**
```json
{
  "taskId": "6af40..."
}
```

---

### 2.4 Update Task (or Mark Complete)
* **URL:** `POST /task/update`
* **Request Body:** Send `taskId` and any fields you want to update:
```json
{
  "taskId": "6af40...",
  "status": "completed",               // 'pending' | 'in_progress' | 'completed' | 'cancelled'
  "projectId": "6af...",               // assign / change project
  "duration": 45,
  "priority": "normal",                // 'low' | 'normal' | 'high' | 'urgent'
  "title": "Updated Title"
}
```

---

### 2.5 Delete Task
* **URL:** `POST /task/delete`
* **Request Body:**
```json
{
  "taskId": "6af40..."
}
```

---

### 2.6 Reminders Page (`POST /task/reminders`)
Powers the dedicated **Reminders** view with dynamic overdue/upcoming calculations.
* **URL:** `POST /task/reminders`
* **Request Body:** `{}`
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "count": 2,
  "overdueCount": 1,
  "upcomingCount": 1,
  "data": [
    {
      "_id": "6af...",
      "title": "Email the teacher",
      "category": "study",
      "priority": "medium",
      "status": "pending",
      "startAt": "2026-11-15T15:30:00.000Z",
      "dueAt": "2026-11-15T16:00:00.000Z",
      "reminderAt": "2026-11-15T15:00:00.000Z",
      "reminderMinutesBefore": 30,
      "badge": "Overdue"               // 'Overdue' or 'Upcoming'
    }
  ]
}
```

---

### 2.7 View Tasks by Date (Calendar View)
Powers the **Calendar** screen when clicking on a specific day (e.g. "Wed 11").
* **URL:** `POST /task/byDate`
* **Request Body:**
```json
{
  "date": "2026-11-11"
}
```
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "count": 4,
  "data": [
    {
      "_id": "6af...",
      "title": "Buy groceries",
      "priority": "low",
      "startAt": "2026-11-11T08:00:00.000Z",
      "status": "completed"
    },
    {
      "_id": "6b0...",
      "title": "Finish project report",
      "priority": "urgent",
      "startAt": "2026-11-11T10:00:00.000Z",
      "status": "pending"
    }
  ]
}
```

---

## 3. Time Logging & Today Dashboard (`/timeLog`)

### 3.1 Today Dashboard Data
Powers the **Today** screen: returns all tasks for today, the Next Up card task, and total time worked.
* **URL:** `POST /timeLog/today`
* **Request Body:** `{}`
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "data": {
    "userName": "Jerry",
    "timeWorkedToday": {
      "totalMinutes": 135,
      "formatted": "2 h 15 min"
    },
    "nextUp": {
      "_id": "6af...",
      "title": "Finish project report",
      "startAt": "2026-11-16T10:00:00.000Z",
      "priority": "urgent"
    },
    "tasksCount": 4,
    "tasks": [ ... ]
  }
}
```

---

### 3.2 Start Timer
Starts tracking work time on a task. Only 1 timer can run at a time per user.
* **URL:** `POST /timeLog/start`
* **Request Body:**
```json
{
  "taskId": "6af40...",      // Optional: link to a task
  "note": "Working on chapter 1"
}
```
* **Success Response (201):** Returns newly started `running` timer object.

---

### 3.3 Stop Timer
Stops the currently running timer and calculates total duration.
* **URL:** `POST /timeLog/stop`
* **Request Body:**
```json
{
  "timeLogId": "6af...",     // Optional: stops active timer if omitted
  "note": "Finished early"
}
```
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "data": {
    "_id": "6af...",
    "taskId": "6af...",
    "startAt": "2026-11-16T10:00:00.000Z",
    "endAt": "2026-11-16T11:00:00.000Z",
    "durationMinutes": 60,
    "formatted": "1 h 0 min"
  }
}
```

---

### 3.4 Get Active Running Timer
Check if the user currently has a stopwatch running (e.g. to show running state on page reload).
* **URL:** `POST /timeLog/current`
* **Request Body:** `{}`
* **Response (200):** Returns the running timer object, or `data: null` if no timer is active.

---

### 3.5 Reports Dashboard
Powers the **Reports** screen: returns the last 7 days bar chart, total time worked, today's planned vs actual time, and tasks done/missed stats.
* **URL:** `POST /timeLog/report`
* **Request Body:** `{}`
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "data": {
    "weeklySummary": {
      "totalMinutes": 495,
      "formatted": "8 h 15 min",
      "chart": [
        { "day": "Wed", "date": "2026-11-11", "minutes": 60 },
        { "day": "Thu", "date": "2026-11-12", "minutes": 0 },
        { "day": "Fri", "date": "2026-11-13", "minutes": 90 },
        { "day": "Sat", "date": "2026-11-14", "minutes": 75 },
        { "day": "Sun", "date": "2026-11-15", "minutes": 85 },
        { "day": "Mon", "date": "2026-11-16", "minutes": 80 },
        { "day": "Tue", "date": "2026-11-17", "minutes": 105 }
      ]
    },
    "todayProgress": {
      "plannedMinutes": 225,
      "plannedFormatted": "3 h 45 min",
      "actualMinutes": 135,
      "actualFormatted": "2 h 15 min"
    },
    "stats": {
      "tasksDone": 1,
      "tasksMissed": 1
    }
  }
}
```
> **Frontend Notes:**
> - `weeklySummary.chart` → use `day` for the x-axis label and `minutes` for the bar height on the 7-day bar chart.
> - `weeklySummary.formatted` → display as the big headline e.g. **"You worked 8 h 15 min"**.
> - `todayProgress.plannedFormatted` / `actualFormatted` → use as the label for the two progress bars.
> - To compute progress bar width: `(actualMinutes / plannedMinutes) * 100` capped at 100%.
> - `stats.tasksDone` / `stats.tasksMissed` → show in the two stat cards.

---

### 3.6 Time Log History
Powers the dedicated **Time log** screen: returns the user's completed timer sessions newest-first, formatted duration, human-friendly date labels ("Today", "Yesterday", "9 Nov"), and today's total time worked.
* **URL:** `POST /timeLog/history`
* **Request Body:** `{}`
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "todayTotal": {
    "minutes": 135,
    "formatted": "2 h 15 min"
  },
  "count": 8,
  "data": [
    {
      "_id": "6af...",
      "taskTitle": "Call the bank",
      "dateLabel": "Today",
      "startAt": "2026-11-17T12:00:00.000Z",
      "durationMinutes": 30,
      "durationFormatted": "30 min"
    },
    {
      "_id": "6b0...",
      "taskTitle": "Finish project report",
      "dateLabel": "Today",
      "startAt": "2026-11-17T10:00:00.000Z",
      "durationMinutes": 60,
      "durationFormatted": "1 h 0 min"
    },
    {
      "_id": "6c1...",
      "taskTitle": "Weekly planning",
      "dateLabel": "Yesterday",
      "startAt": "2026-11-16T09:00:00.000Z",
      "durationMinutes": 90,
      "durationFormatted": "1 h 30 min"
    },
    {
      "_id": "6d2...",
      "taskTitle": "Study session",
      "dateLabel": "9 Nov",
      "startAt": "2026-11-09T14:00:00.000Z",
      "durationMinutes": 70,
      "durationFormatted": "1 h 10 min"
    }
  ]
}
```

---

## 4. Projects (`/project`)

Projects allow users to group tasks into categories like **School**, **Work**, **Home**, etc.

### 4.1 Create Project
* **URL:** `POST /project/create`
* **Request Body:**
```json
{
  "name": "Gym"
}
```

---

### 4.2 View All Projects (with Stats)
Returns all projects with dynamic task counters matching the Projects UI:
* **URL:** `POST /project/all`
* **Request Body:** `{}`
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "count": 3,
  "data": [
    {
      "_id": "6af...",
      "name": "School",
      "totalTasks": 3,
      "doneTasks": 0,
      "taskLabel": "3 tasks",
      "doneLabel": "0 done"
    },
    {
      "_id": "6af...",
      "name": "Home",
      "totalTasks": 2,
      "doneTasks": 1,
      "taskLabel": "2 tasks",
      "doneLabel": "1 done"
    }
  ]
}
```

---

### 4.3 View Single Project
Returns project details plus all tasks assigned to that project:
* **URL:** `POST /project/single`
* **Request Body:**
```json
{
  "projectId": "6af..."
}
```

---

### 4.4 Update Project
* **URL:** `POST /project/update`
* **Request Body:**
```json
{
  "projectId": "6af...",
  "name": "Fitness & Gym"
}
```

---

### 4.5 Delete Project
* **URL:** `POST /project/delete`
* **Request Body:**
```json
{
  "projectId": "6af..."
}
```
> Note: Deleting a project unlinks `projectId` from associated tasks (tasks are preserved).

---

## 5. User Profile & Settings (`/profile`)

Endpoints for retrieving and updating user settings, preferences, and personal details.

### 5.1 Get Profile & Settings
Loads the current user profile, preferences, and notification defaults.
* **URL:** `POST /profile/get`
* **Request Body:** `{}`
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "success",
  "data": {
    "_id": "6af...",
    "name": "Jerry",
    "email": "jerry@example.com",
    "preferences": {
      "theme": "dark",
      "timeFormat": "24h",
      "weekStartsOn": 1,
      "defaultReminderMins": 15
    }
  }
}
```

---

### 5.2 Update Profile & Settings
Updates any combination of profile attributes. All fields are optional — only send what changed.
* **URL:** `POST /profile/update`
* **Request Body:**
```json
{
  "name": "Jerry",
  "theme": "dark",                   // 'light' | 'dark' | 'system'
  "defaultReminderMins": 15,          // number (e.g. 10, 15, 30)
  "timeFormat": "12h",                // '12h' | '24h'
  "weekStartsOn": 1                   // 0 (Sun) to 6 (Sat)
}
```
* **Success Response (200):**
```json
{
  "status": "ok",
  "msg": "Profile updated successfully",
  "data": {
    "name": "Jerry",
    "preferences": {
      "theme": "dark",
      "timeFormat": "12h",
      "weekStartsOn": 1,
      "defaultReminderMins": 15
    }
  }
}
```

---

## 💡 Frontend Quick Tips:
1. **Dates:** All dates are stored and returned in standard ISO-8601 UTC format (e.g. `2026-11-16T10:00:00.000Z`). Format them locally in the browser with `toLocaleTimeString()` or libraries like `date-fns`/`dayjs`.
2. **Badges:** Use `task.badge` in `/task/reminders` (`"Overdue"` or `"Upcoming"`) to style warning badges directly.
3. **CORS:** CORS is pre-configured to allow requests from any origin including Vercel and local development.

