# Task Management MERN Assessment

This project implements the requirements in the supplied MobileFirst App Assignment Reference Document:

- MERN stack
- JWT authentication
- bcrypt password hashing
- Per-user task isolation
- Task CRUD
- Search, status/priority/date filters
- Pagination
- Cloudinary file attachments
- OpenWeatherMap weather badge
- Nodemailer task creation/completion emails
- React + Vite + Tailwind CSS UI

## 1. Requirements

Install Node.js 18 or 20 LTS, Git, VS Code and a browser.

You also need:
- MongoDB Atlas
- Cloudinary
- OpenWeatherMap
- SMTP credentials for email (Gmail App Password is one option)
- Postman or Thunder Client for API testing

## 2. Backend

Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env` and fill in the values.

Then:

```bash
npm run dev
```

Backend:
`http://localhost:5000`

Health check:
`http://localhost:5000/api/health`

## 3. Frontend

Open a second terminal in `frontend`:

```bash
npm install
npm run dev
```

Open the URL printed by Vite, normally:
`http://localhost:5173`

## 4. Environment variables

Never commit `.env`.

Backend variables:
- MONGO_URI
- JWT_SECRET
- CLOUDINARY_CLOUD_NAME
- CLOUDINARY_API_KEY
- CLOUDINARY_API_SECRET
- OPENWEATHER_API_KEY
- EMAIL_HOST
- EMAIL_PORT
- EMAIL_USER
- EMAIL_PASS
- EMAIL_FROM
- FRONTEND_URL

Frontend:
- VITE_API_URL=http://localhost:5000/api

## 5. Main API endpoints

### Auth
POST `/api/auth/register`
POST `/api/auth/login`
GET `/api/auth/me`

### Tasks
GET `/api/tasks`
POST `/api/tasks`
PUT `/api/tasks/:id`
DELETE `/api/tasks/:id`
GET `/api/tasks/:id/weather`

All task routes require:
`Authorization: Bearer <JWT>`

## 6. Assessment demo flow

1. Register a new user.
2. Login.
3. Create a task with title, description, status, priority, due date and a city.
4. Upload an image/document.
5. Confirm the task appears only for the logged-in user.
6. Confirm the weather badge appears for the city.
7. Edit the task and change status to DONE.
8. Confirm the completion email is sent if SMTP is configured.
9. Search/filter tasks.
10. Create more than six tasks and test pagination.
11. Delete a task.
12. Test the same account in Postman to demonstrate the protected API.

## 7. Important security points to explain to the evaluator

- Passwords are hashed with bcryptjs before storage.
- JWT is issued after login/register.
- Protected routes verify the JWT.
- Every task query includes `user: req.user._id`, so a user cannot access another user's tasks through normal API calls.
- Secrets are stored in `.env`, not source code.
- CORS restricts the backend to the configured frontend origin.
