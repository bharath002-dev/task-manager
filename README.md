# Task Manager Web Application

## Project Overview
This project is a full-stack Task Manager app with:

- Backend: FastAPI + SQLite + SQLAlchemy ORM
- Authentication: JWT (`python-jose`) + password hashing (`passlib[bcrypt]`)
- Frontend: HTML, CSS, Vanilla JavaScript
- Tests: `pytest` for register, login, create task, and get tasks
- Deployment: Docker-ready setup

## Folder Structure
```text
Task_maker/
├── backend/
│   ├── __init__.py
│   ├── main.py
│   ├── database.py
│   ├── models.py
│   ├── schemas.py
│   ├── auth.py
│   ├── dependencies.py
│   └── routes/
│       ├── __init__.py
│       ├── user.py
│       └── task.py
├── frontend/
│   ├── index.html
│   ├── register.html
│   ├── dashboard.html
│   ├── style.css
│   └── app.js
├── tests/
│   └── test_main.py
├── .env.example
├── requirements.txt
├── Dockerfile
└── README.md
```

## Setup Instructions
1. Create and activate a virtual environment:
```bash
python -m venv .venv
```

Windows PowerShell:
```bash
.venv\Scripts\Activate.ps1
```

macOS/Linux:
```bash
source .venv/bin/activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` from `.env.example`:
```bash
copy .env.example .env
```

4. Update `.env` with your own secure `SECRET_KEY`.

## Run Locally
1. Start backend:
```bash
uvicorn backend.main:app --reload
```

2. Open frontend:
- Open `frontend/index.html` in your browser.
- Navigate to register/login/dashboard through the page links.

3. API docs:
- Swagger UI: `http://127.0.0.1:8000/docs`

## API Endpoints
### Auth
- `POST /register` - Register a user
- `POST /login` - Login and receive JWT

### Tasks (Auth required)
- `POST /tasks` - Create task
- `GET /tasks?skip=0&limit=10&completed=true|false` - List tasks with pagination/filtering
- `GET /tasks/{id}` - Get task by ID
- `PUT /tasks/{id}` - Update task (title and/or completed)
- `DELETE /tasks/{id}` - Delete task

## Authentication Details
- JWT payload includes `user_id`
- JWT expiry default is 60 minutes (configurable via `.env`)
- Add token to header:
```text
Authorization: Bearer <token>
```

## Run Tests
```bash
pytest -q
```

## Deployment with Docker
1. Build image:
```bash
docker build -t task-manager-app .
```

2. Run container:
```bash
docker run -d -p 8000:8000 --env-file .env task-manager-app
```

3. Access:
- API: `http://127.0.0.1:8000`
- Docs: `http://127.0.0.1:8000/docs`

## Deployment on Render
1. Push project to GitHub.
2. In Render, create a new `Web Service` and connect the repo.
3. Configure:
- Environment: `Python`
- Build Command: `pip install -r requirements.txt`
- Start Command: `uvicorn main:app --host 0.0.0.0 --port 10000`
4. Add environment variables in Render dashboard:
- `SECRET_KEY` (required)
- `ALGORITHM=HS256`
- `ACCESS_TOKEN_EXPIRE_MINUTES=60`
- `DATABASE_URL=sqlite:///./task_manager.db`

After deploy, open:
- `https://<your-service>.onrender.com/docs`

## Notes
- Do not use the default `SECRET_KEY` in production.
- Current database uses SQLite (file-based).
- Frontend uses Fetch API and stores JWT in `localStorage`.
- On Render free instances, SQLite is ephemeral. Use a managed DB for persistent production data.
