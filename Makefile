.PHONY: dev backend frontend install

install:
	cd backend && python3 -m venv venv && venv/bin/pip install -r requirements.txt
	cd frontend && npm install

dev:
	@trap 'kill 0' EXIT INT TERM; \
	(cd backend && venv/bin/uvicorn app.main:app --reload --port 8000) & \
	(cd frontend && npm run dev) & \
	wait

backend:
	cd backend && venv/bin/uvicorn app.main:app --reload --port 8000

frontend:
	cd frontend && npm run dev
