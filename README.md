# Code Review Companion

An AI-powered code review tool that runs your code through a four-step review
workflow — bugs, security, style, and suggestions — and remembers your past
submissions to flag recurring patterns.

Built for the Artificial Intelligence (AI) internship task.

View live here: [Live Demo](https://code-review-companion-bot.vercel.app/)

## Why this project

Most AI demo projects are chatbots wrapped around a single prompt. This one is
built around a **structured, multi-step review pipeline** with **persistent
memory** — closer to how a real developer tool would be designed.

## How it works

1. You paste a code snippet and pick a language.
2. The backend runs **four separate Groq API calls in parallel**, each focused
   on one concern: bugs/logic errors, security issues, style/best practices,
   and general suggestions.
3. A fifth call generates an overall plain-English summary.
4. Results are stored in MongoDB, tagged by a browser-local session ID.
5. On each new submission, the app compares new issues against your past
   submissions and flags **recurring patterns** — e.g. "you've made this same
   mistake in 2 previous submissions."
6. The History page shows stats across all your past reviews: total issues
   found, breakdown by category, and recurring patterns worth fixing.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios
- **Backend:** Node.js, Express
- **AI:** Groq API (Llama 3.3 70B)
- **Database:** MongoDB (Mongoose) — stores review history for the memory feature
- **Memory:** Session-based (no login required), using word-overlap similarity
  to detect recurring issue patterns

## Project Structure

```
code-review-companion/
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── services/
│   │   ├── groqService.js     # multi-step AI review pipeline
│   │   └── memoryService.js    # recurring issue detection
│   └── server.js
└── frontend/
    └── src/
        ├── components/
        ├── pages/
        │   ├── Review.jsx       # main review interface
        │   └── History.jsx      # memory / past submissions
        └── styles/
```

## Setup

### Backend

```bash
cd backend
npm install
cp .env.example .env   # add MONGO_URI and GROQ_API_KEY
npm run dev              # starts on http://localhost:5002
```

Get a free Groq API key at https://console.groq.com

### Frontend

```bash
cd frontend
npm install
cp .env.example .env   # set VITE_API_URL to your backend URL
npm run dev              # starts on http://localhost:5174
```

## Environment Variables

**Backend (`backend/.env`)**

```
PORT=5002
MONGO_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
CLIENT_URL=http://localhost:5174
```

**Frontend (`frontend/.env`)**

```
VITE_API_URL=http://localhost:5002/api
```

## Deployment Notes

- Backend: deploy to Render, set `MONGO_URI`, `GROQ_API_KEY`, `CLIENT_URL`
- Frontend: deploy to Vercel, set `VITE_API_URL` to the Render backend's `/api` path
- `CLIENT_URL` must exactly match the deployed frontend URL (no trailing slash) for CORS

## Author

Himasree Dintakurthy
[GitHub](https://github.com/himasree-d) · [Portfolio](https://himasree-d.github.io/portfolio)
