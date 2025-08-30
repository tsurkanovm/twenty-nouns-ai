# Makefile for Twenty Nouns

.PHONY: boot backend frontend dev fmt test

boot:
	cd backend && poetry install || true
	cd frontend && npm install || true

backend:
	cd backend && poetry run uvicorn app.main:app --reload --port 8000

frontend:
	cd frontend && npm run dev

dev:
	npx concurrently -k -n backend,frontend -c blue,green "cd backend && poetry run uvicorn app.main:app --reload --port 8000" "cd frontend && npm run dev"

fmt:
	cd backend && poetry run black . || true
	cd frontend && npm run fmt || true

test:
	cd frontend && npm run -s test:run || true
