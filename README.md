# Coy Discover — Part B

A standalone, mobile-first Discover experience for the Coy SDE intern assignment.

## Features
- 30 seeded mock profiles with name, age, photo, bio, city/college and interests.
- Profiles that have already liked the demo user are seeded to make mutual matches possible.
- One profile shown at a time, with touch/mouse drag gestures and desktop Like/Pass buttons.
- A profile is removed from the feed after a swipe and remains removed after reload.
- Mutual-match modal appears only when the user likes a profile that has already liked them.
- Matches page shows only mutual matches; one-sided likes are never exposed.
- Express APIs: `GET /feed`, `POST /swipe`, `GET /matches`.
- JSON persistence in `data/state.json`.
- Home placeholder tab and responsive design.

## Requirements
- Node.js 18 or later
- npm

## Run locally

From the project root:

```bash
npm run install:all
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:4000

## API examples

```http
GET http://localhost:4000/feed
GET http://localhost:4000/matches
POST http://localhost:4000/swipe
Content-Type: application/json

{"profileId":"profile-2","action":"like"}
```

Valid swipe actions are `like` and `pass`.

## Demo reset

Use the circular-arrow button in the top-right corner, or call:

```http
POST http://localhost:4000/reset-demo
```

This resets the local JSON state to the original 30 profiles and seeded incoming likes.

## Notes
- This assignment assumes one logged-in demo user; no authentication is implemented, as permitted by the brief.
- Profile photos use remote Unsplash image URLs and therefore need an internet connection to load.
- `data/state.json` is created automatically on first server start. Keep it out of version control if you do not want to commit local swipe history.
