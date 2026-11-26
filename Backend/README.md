# Job updates API

This Express/MongoDB service stores the home-page job update cards. It also
provides a password-protected `/admin` page in the frontend for creating,
editing, and deleting those cards.

## Setup

1. Install a local MongoDB server or create a MongoDB Atlas database.
2. Copy `.env.example` to `.env` and set `MONGODB_URI`, `FRONTEND_ORIGIN`,
   `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and a unique `JWT_SECRET` of at least
   32 characters.
3. From the backend project directory, run `npm install` and then `npm run dev`.
4. Configure the frontend project separately. Local Vite development proxies
   `/api` to `http://localhost:5000`; for a deployed frontend, set
   `VITE_API_URL` to the backend's public URL.
5. Open the frontend URL and visit `/admin` to manage cards.

The API seeds the three existing sample job cards when the database is empty.
New cards are sorted by published date, newest first. The admin session is
stored in an HTTP-only cookie and expires after eight hours. Use HTTPS and
strong unique credentials when deploying. For a frontend hosted on a different
site from the backend, set `COOKIE_SAME_SITE=none` and serve the backend over
HTTPS; set `FRONTEND_ORIGIN` to the exact frontend origin.

## Job applications

The existing `JobUpdate` cards are the job records used by the home page.
Applications reference a card's MongoDB ID in `jobId` and keep a copy of its
title so the admin list remains readable if a card is later removed.

- `POST /api/applications` accepts `{ "applicantName", "email", "contactNumber", "jobId" }`.
  This public endpoint validates the fields and stores an application.
- `GET /api/admin/applications` returns all submissions; add `?jobId=<id>` to
  filter by one job. This endpoint requires the admin session.
- `GET /api/admin/applications/jobs` returns job IDs and titles for the filter.
  This endpoint also requires the admin session.

Applications are stored in the `jobapplications` MongoDB collection. Visit
`/admin` and use the Job applications table to review submissions or filter
them by job. The controller, routes, and Mongoose schema are kept separately
in `controllers/jobApplicationController.js`, `routes/jobApplicationRoutes.js`,
and `models/JobApplication.js`.
