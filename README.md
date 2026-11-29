# Task Manager App

A simple task manager with a React frontend and an Express backend. Tasks are shown in an endless animated carousel.

Requires Node.js 20.19+ (or 22.12+).

## Screenshots

![Desktop](screenshots/desktop.png)

![New task form](screenshots/task-form.png)

<img src="screenshots/mobile.png" alt="Mobile" width="300" />

## Backend Setup

1. `cd backend`
2. `npm install`
3. `npm start` (runs on port 4000)

`npm run dev` starts it with nodemon instead.

## Frontend Setup

1. `cd frontend`
2. `npm install`
3. `npm start` (runs on port 3000)

Start the backend first, then open http://localhost:3000.

## API Endpoints

Base URL: `http://localhost:4000/api/tasks`

| Method | Endpoint | Description | Success |
| ------ | -------- | ----------- | ------- |
| GET | `/api/tasks` | Get all tasks | 200 |
| POST | `/api/tasks` | Create a task | 201 |
| PUT | `/api/tasks/:id` | Update a task | 200 |
| DELETE | `/api/tasks/:id` | Delete a task | 200 |
| PATCH | `/api/tasks/:id/toggle` | Toggle completed | 200 |

Task:

```json
{
  "id": 1,
  "title": "Fix login page bug",
  "description": "Error message does not show",
  "completed": false,
  "createdAt": "2026-11-28T10:45:00.000Z",
  "priority": "high"
}
```

Body for POST and PUT:

```json
{ "title": "Buy milk", "description": "optional", "priority": "low" }
```

Validation:

- `title` is required, 1-100 characters after trimming
- `description` is optional, max 500 characters
- `priority` must be `low`, `medium` or `high` (defaults to `medium` on POST)
- `completed` (optional) must be a boolean
- `:id` must be a positive integer

Errors are returned as `{ "error": "message" }` with:

- `400` for invalid input or a bad id
- `404` when the task or route doesn't exist
- `500` for unexpected errors

DELETE returns `{ "message": "Task deleted", "task": { ... } }`.

## Assumptions and Design Decisions

- Data is kept in an array in memory, so it resets when the server restarts. The server starts with 4 sample tasks.
- PUT replaces title and requires it. Fields that are left out (description, priority, completed) keep their current values. `id` and `createdAt` can't be changed.
- The frontend was set up with Vite, so the files are `.jsx`. The main component is in `src/main-app-layout/App.jsx` and `src/App.jsx` just re-exports it.
- The carousel is built without libraries. The task list is rendered several times in a row and moved with `transform` in a `requestAnimationFrame` loop. When the offset passes one full set it wraps back to the start, which isn't visible because every copy looks the same. The offset is kept in a ref, not state, so the list doesn't re-render every frame.
- The carousel pauses on hover, keyboard focus and while a dialog is open. It supports prev/next buttons, arrow keys and drag/swipe.
- If the OS has "reduce motion" turned on, the carousel doesn't autoplay. Press Play to start it.
- Validation runs on both the client and the server with the same rules.
- Bonus: search (by title and description) and sorting (date, priority, title).

## Time Spent

Based on commit times, about 3.5 hours in total:

- Project setup and backend: ~45 min
- Frontend core (state, carousel, task card, form, filter): ~1 h 40 min
- Styling and responsive layout: ~40 min
- Bonus search and sorting: ~15 min
- README and comments: ~10 min

Testing and debugging were done along the way. Each step was run and checked before it was committed, so that time is included above.
