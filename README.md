# Twenty Nouns — Memory Game (Ukrainian Nouns)

A quick, two-phase memory game: first, you study 20 Ukrainian nouns under a countdown; then the list is hidden and you have a limited time to recall as many as you can. Your answers are graded automatically, showing correct, missed, and extra words, plus a score.

## How to Play
- Click Start to begin the Study phase (default 60s). Twenty nouns are displayed.
- When time is up, the list is hidden and the Input phase starts (default 120s).
- Type all the nouns you remember (order doesn’t matter). Duplicates are ignored.
- Click Grade (or wait for the timer) to see your results: correct, missed, extra, and total score.

## Features
- Runs locally with a FastAPI backend and React + Vite frontend.
- Noun generation via OpenAI if OPENAI_API_KEY is provided; otherwise uses a clean, common fallback list.
- Accessible timers (aria-live) and labeled inputs; reasonable defaults for Ukrainian locale (uk-UA).

## Tech Stack
- Backend: FastAPI (Python 3.11)
- Frontend: React + Vite (TypeScript)

## Repository Structure
```
backend/
  app/
    main.py
    nouns_generation.py
  pyproject.toml
frontend/
  index.html
  vite.config.ts
  tsconfig.json
  package.json
  src/
    main.tsx
    App.tsx
    pages/
      Game.tsx
    components/
      Timer.tsx
      NounList.tsx
      InputsGrid.tsx
      Results.tsx
    time/
      TimeProvider.tsx
```

## Backend API
- GET /health → { status: "ok" }
- POST /nouns → body: { count: number } ; returns { nouns: string[], source: "openai"|"fallback" }
- POST /grade → body: { expected: string[], answers: string[] } ; returns { correct, missed, extra, score }

Notes:
- CORS is enabled for http://localhost:5173.
- If environment variable OPENAI_API_KEY is set (and optionally OPENAI_MODEL), backend will attempt to generate nouns via OpenAI. Otherwise it falls back to a shuffled list of common nouns.
- No server secrets are exposed to the client. Keep OPENAI_API_KEY in a backend .env or shell env; do NOT put keys in the frontend.

## Prerequisites
- Python 3.11 + Poetry
- Node.js 18+ + npm

## Setup & Run
1. Backend dependencies via Poetry
   - cd backend
   - which python3.11
   - poetry env use python3.11
   - poetry install
   - Optionally create a .env file (not committed) with:
     - OPENAI_API_KEY=sk-...
     - OPENAI_MODEL=gpt-4o-mini (optional)

2. Frontend dependencies via npm
   - cd frontend
   - npm install

3. Run backend (port 8000)
   - From repo root: make backend
   - Or cd backend && poetry run uvicorn app.main:app --reload --port 8000
   - Quickstart alternative: cd backend && poetry install && uvicorn app.main:app --reload

4. Run frontend (port 5173)
   - From repo root: make frontend
   - Or cd frontend && npm run dev
   - if issue with node - nvm use 22


5. Open the app
   - Visit http://localhost:5173

### Troubleshooting
- If the browser shows "Unable to connect" at http://localhost:5173, try http://127.0.0.1:5173.
- The Vite dev server is configured with `server.host = true` to listen on all interfaces (IPv4/IPv6). If you changed vite.config.ts, restore `host: true`.
- Ensure the frontend dev server is actually running: you should see Vite logs in the terminal after `make frontend`.

## Makefile Targets
- make boot → install deps in both backend (poetry) and frontend (npm)
- make backend → run uvicorn with reload
- make frontend → run Vite dev server
- make fmt → run Black in backend and Prettier in frontend
- make test → placeholder (extend with pytest/vitest)

## Development Notes
- Game flow: Start → shows 20 nouns for 60s → hide → show 20 inputs for 120s → grade → results.
- Timers: Implemented with a simple countdown that survives quick re-renders in a single session. A full hard-refresh will reset; for persistence across full reloads, consider storing timestamps in localStorage.
- Accessibility: timers have role="timer" and aria-live updates; inputs have aria-labels; initial focus moves to the first input during input phase.
- i18n: The UI defaults to Ukrainian (uk-UA). For production, consider adding an i18n library (e.g., i18next) and resource files.

## Testing
- Not included yet. Suggested:
  - Backend: pytest for endpoints (/nouns, /grade, /health)
  - Frontend: vitest for components and basic flow

## Environment
- Frontend can be configured to point to a non-default backend by setting VITE_API_BASE in a .env file inside frontend/ (e.g., VITE_API_BASE=http://localhost:8000)
