You are my project agent. Add a DEV NOTES.md at repo root with:
- Tech stack: Backend FastAPI (Python 3.11), Frontend React+Vite (TypeScript).
- API: OpenAI Chat Completions or Responses API to generate exactly 20 random common Ukrainian nouns (singular nominative).
- Rules: No server secrets in client; use .env for keys; cors enabled for http://localhost:5173; unit tests where sensible.
- Game flow: Start button → fetch & show 20 nouns for 60s → hide nouns → show 20 input fields for 120s → grade → show results (green correct, red missed) + score.
- Timeouts and transitions must survive quick re-renders (single page refresh can reset).
- Accessibility: keyboard friendly, ARIA for timers, focus management between phases.
- i18n ready (uk-UA default).
- Acceptance criteria: See the 8 bullets above as DONE definition.
